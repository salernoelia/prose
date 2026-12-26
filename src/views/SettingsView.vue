<script setup lang="ts">
import { useSettings } from '../composables/useSettings'
import { useSyncForm } from '../composables/useSyncForm'
import { useOnboarding } from '../composables/useOnboarding'
import { PageHeader, SectionBlock, SegmentedControl } from '../components/ui'
import {
  AppearanceSettings,
  TypographySettings,
  SyncSettings,
  ReaderBehaviorSettings,
} from '../components/settings'
import { GOAL_OPTIONS } from '../lib/typography'

const {
  settings,
  loaded,
  theme,
  fontFamily,
  fontSize,
  lineHeight,
  margin,
  textAlign,
  dailyGoal,
  clickZoneSize,
  translationLanguage,
} = useSettings()

const {
  config,
  url,
  username,
  password,
  working,
  message,
  save,
  disconnect,
} = useSyncForm()

const { restart } = useOnboarding()
</script>

<template>
  <div class="flex min-h-full flex-col">
    <PageHeader title="Settings" />

    <div v-if="loaded" class="mx-auto grid w-full max-w-2xl content-start lg:max-w-6xl lg:flex-1 lg:grid-cols-2">
      <div class="rise lg:border-line lg:border-r">
        <AppearanceSettings
          v-model:theme="theme"
          v-model:font-family="fontFamily"
          :settings="settings"
        />
      </div>

      <div class="rise flex flex-col" style="--i: 2">
        <TypographySettings
          v-model:font-size="fontSize"
          v-model:line-height="lineHeight"
          v-model:margin="margin"
          v-model:text-align="textAlign"
        />

        <ReaderBehaviorSettings
          v-model:click-zone-size="clickZoneSize"
          v-model:translation-language="translationLanguage"
        />

        <SectionBlock title="Daily goal">
          <SegmentedControl v-model="dailyGoal" :options="GOAL_OPTIONS" label="Daily goal" />
        </SectionBlock>

        <SyncSettings
          v-model:url="url"
          v-model:username="username"
          v-model:password="password"
          :sync-config="config"
          :sync-working="working"
          :sync-message="message"
          @save="save"
          @disconnect="disconnect"
        />

        <div class="flex justify-center px-6 py-6">
          <button type="button" class="btn text-mute" @click="restart">Show setup again</button>
        </div>
      </div>
    </div>
  </div>
</template>
