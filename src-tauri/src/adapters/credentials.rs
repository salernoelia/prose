//! OS keychain credential store via the `keyring` crate.
//!
//! Secrets live only in the platform's secure store (Keychain on macOS/iOS,
//! Secret Service on Linux, Credential Manager on Windows). Earlier releases
//! also wrote them to a plaintext file, which is moved into the store and
//! removed on startup.
//!
//! `keyring` has no Android backend, so Android still keeps them in a file in
//! the app's private directory.

use std::collections::HashMap;
use std::path::{Path, PathBuf};

use crate::domain::error::DomainError;
use crate::domain::ports::CredentialStore;

const FILE_NAME: &str = ".credentials.json";

/// The platform's secret storage, separated out so migration is testable.
trait Vault: Send + Sync {
    fn set(&self, key: &str, secret: &str) -> Result<(), DomainError>;
    fn get(&self, key: &str) -> Result<Option<String>, DomainError>;
    fn delete(&self, key: &str) -> Result<(), DomainError>;
}

#[cfg(not(target_os = "android"))]
struct Keychain {
    service: String,
}

#[cfg(not(target_os = "android"))]
impl Keychain {
    fn entry(&self, key: &str) -> Result<keyring::Entry, DomainError> {
        keyring::Entry::new(&self.service, key).map_err(storage)
    }
}

#[cfg(not(target_os = "android"))]
impl Vault for Keychain {
    fn set(&self, key: &str, secret: &str) -> Result<(), DomainError> {
        self.entry(key)?.set_password(secret).map_err(storage)
    }

    fn get(&self, key: &str) -> Result<Option<String>, DomainError> {
        match self.entry(key)?.get_password() {
            Ok(secret) => Ok(Some(secret)),
            Err(keyring::Error::NoEntry) => Ok(None),
            Err(e) => Err(storage(e)),
        }
    }

    fn delete(&self, key: &str) -> Result<(), DomainError> {
        match self.entry(key)?.delete_credential() {
            Ok(()) | Err(keyring::Error::NoEntry) => Ok(()),
            Err(e) => Err(storage(e)),
        }
    }
}

/// A JSON map on disk: the Android store, and the legacy file elsewhere.
struct FileVault {
    path: PathBuf,
}

impl FileVault {
    fn read(&self) -> Result<HashMap<String, String>, DomainError> {
        if !self.path.exists() {
            return Ok(HashMap::new());
        }
        let bytes = std::fs::read(&self.path).map_err(storage)?;
        Ok(serde_json::from_slice(&bytes).unwrap_or_default())
    }

    fn write(&self, map: &HashMap<String, String>) -> Result<(), DomainError> {
        if map.is_empty() {
            if self.path.exists() {
                std::fs::remove_file(&self.path).map_err(storage)?;
            }
            return Ok(());
        }
        let json = serde_json::to_vec(map).map_err(storage)?;
        std::fs::write(&self.path, json).map_err(storage)
    }
}

impl Vault for FileVault {
    fn set(&self, key: &str, secret: &str) -> Result<(), DomainError> {
        let mut map = self.read()?;
        map.insert(key.to_string(), secret.to_string());
        self.write(&map)
    }

    fn get(&self, key: &str) -> Result<Option<String>, DomainError> {
        Ok(self.read()?.remove(key))
    }

    fn delete(&self, key: &str) -> Result<(), DomainError> {
        let mut map = self.read()?;
        map.remove(key);
        self.write(&map)
    }
}

/// Credential store backed by the OS keychain.
pub struct KeyringCredentialStore {
    vault: Box<dyn Vault>,
    /// Plaintext file from earlier releases, `None` where it is the store.
    legacy: Option<FileVault>,
}

impl KeyringCredentialStore {
    #[cfg(not(target_os = "android"))]
    pub fn new(service: impl Into<String>, data_dir: impl AsRef<Path>) -> Self {
        let vault = Keychain {
            service: service.into(),
        };
        let legacy = FileVault {
            path: data_dir.as_ref().join(FILE_NAME),
        };
        Self::migrating(Box::new(vault), legacy)
    }

    #[cfg(target_os = "android")]
    pub fn new(_service: impl Into<String>, data_dir: impl AsRef<Path>) -> Self {
        let vault = FileVault {
            path: data_dir.as_ref().join(FILE_NAME),
        };
        KeyringCredentialStore {
            vault: Box::new(vault),
            legacy: None,
        }
    }

    /// Move what is in the legacy file into `vault`. A secret the vault
    /// refuses stays in the file, so a locked keychain never loses it.
    #[cfg(any(test, not(target_os = "android")))]
    fn migrating(vault: Box<dyn Vault>, legacy: FileVault) -> Self {
        for (key, secret) in legacy.read().unwrap_or_default() {
            if vault.set(&key, &secret).is_ok() {
                let _ = legacy.delete(&key);
            }
        }
        KeyringCredentialStore {
            vault,
            legacy: Some(legacy),
        }
    }
}

impl CredentialStore for KeyringCredentialStore {
    fn store(&self, key: &str, secret: &str) -> Result<(), DomainError> {
        self.vault.set(key, secret)?;
        if let Some(legacy) = &self.legacy {
            legacy.delete(key)?;
        }
        Ok(())
    }

    fn retrieve(&self, key: &str) -> Result<Option<String>, DomainError> {
        // An entry still in the legacy file was never accepted by the vault.
        if let Some(legacy) = &self.legacy {
            if let Some(secret) = legacy.get(key)? {
                return Ok(Some(secret));
            }
        }
        self.vault.get(key)
    }

    fn delete(&self, key: &str) -> Result<(), DomainError> {
        if let Some(legacy) = &self.legacy {
            legacy.delete(key)?;
        }
        self.vault.delete(key)
    }
}

fn storage(e: impl std::fmt::Display) -> DomainError {
    DomainError::Storage(e.to_string())
}

#[cfg(test)]
mod tests {
    use std::sync::{Arc, Mutex};

    use super::*;

    #[derive(Clone, Default)]
    struct MemoryVault {
        secrets: Arc<Mutex<HashMap<String, String>>>,
        locked: bool,
    }

    impl Vault for MemoryVault {
        fn set(&self, key: &str, secret: &str) -> Result<(), DomainError> {
            if self.locked {
                return Err(storage("locked"));
            }
            self.secrets
                .lock()
                .unwrap()
                .insert(key.into(), secret.into());
            Ok(())
        }

        fn get(&self, key: &str) -> Result<Option<String>, DomainError> {
            Ok(self.secrets.lock().unwrap().get(key).cloned())
        }

        fn delete(&self, key: &str) -> Result<(), DomainError> {
            self.secrets.lock().unwrap().remove(key);
            Ok(())
        }
    }

    fn legacy_file(name: &str) -> FileVault {
        let path = std::env::temp_dir().join(format!("prose_{name}_{}.json", std::process::id()));
        let file = FileVault { path };
        file.set("password", "hunter2").unwrap();
        file
    }

    #[test]
    fn moves_the_legacy_file_into_the_vault() {
        let legacy = legacy_file("moves");
        let path = legacy.path.clone();
        let vault = MemoryVault::default();

        let store = KeyringCredentialStore::migrating(Box::new(vault.clone()), legacy);

        assert!(!path.exists());
        assert_eq!(vault.get("password").unwrap().as_deref(), Some("hunter2"));
        assert_eq!(
            store.retrieve("password").unwrap().as_deref(),
            Some("hunter2")
        );
    }

    #[test]
    fn keeps_the_secret_when_the_vault_refuses_it() {
        let legacy = legacy_file("refuses");
        let path = legacy.path.clone();
        let vault = MemoryVault {
            locked: true,
            ..Default::default()
        };

        let store = KeyringCredentialStore::migrating(Box::new(vault), legacy);

        assert!(store.store("password", "new").is_err());
        assert_eq!(
            store.retrieve("password").unwrap().as_deref(),
            Some("hunter2")
        );
        store.delete("password").unwrap();
        assert!(!path.exists());
    }
}
