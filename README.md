# <img src="docs/mark.svg" width="48" alt=""> Prose

A local-first reader for EPUB and PDF. Your books, notes and reading history stay on your device, with optional sync through your own WebDAV server.

![Prose: the reader on a desktop and the home screen on iPhone](docs/hero.png)

[Download on the App Store](https://apps.apple.com/app/prose-reader/id6785636552) for iPhone and iPad. Mac, Linux and Android are planned.

## Development

Prose is built with Tauri 2, Rust and Vue 3. It needs [Bun](https://bun.sh) and the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/).

```sh
bun install
bun run tauri dev
```

The design is documented in [spec/architecture.md](spec/architecture.md).

## License

[MIT](LICENSE)
