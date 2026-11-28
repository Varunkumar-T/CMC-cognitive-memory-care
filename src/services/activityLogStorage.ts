import type { ActivityLogEntry } from '../types'
import { generateId, readItem, writeItem } from '../utils/storage'

const KEY = 'activity_log'
const MAX_ENTRIES = 200

export function getActivityLog(): ActivityLogEntry[] {
  return readItem<ActivityLogEntry[]>(KEY, [])
}

export function appendActivityLog(message: string): ActivityLogEntry[] {
  const entry: ActivityLogEntry = { id: generateId('log'), timestamp: Date.now(), message }
  const updated = [entry, ...getActivityLog()].slice(0, MAX_ENTRIES)
  writeItem(KEY, updated)
  return updated
}

export function clearActivityLog(): ActivityLogEntry[] {
  writeItem(KEY, [])
  return []
}
