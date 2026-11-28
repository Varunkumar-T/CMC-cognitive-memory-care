import type { AppSettings } from '../types'
import { readItem, writeItem } from '../utils/storage'

const KEY = 'app_settings'

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  largeText: false,
  highContrast: false,
  soundAlerts: true,
  reducedMotion: false,
  notificationsPermission: 'not_requested',
  locationPermission: 'not_requested',
  microphonePermission: 'not_requested',
  inactivityThresholdMinutes: 60,
  reminderIntervalSeconds: 300,
  demoModeTimeScale: true, // ON by default so the demo is fast; toggle off for "production" pacing
}

export function getSettings(): AppSettings {
  return readItem<AppSettings>(KEY, DEFAULT_SETTINGS)
}

export function saveSettings(settings: AppSettings): void {
  writeItem(KEY, settings)
}
