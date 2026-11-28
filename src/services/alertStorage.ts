import type { SafetyAlert } from '../types'
import { generateId, readItem, writeItem } from '../utils/storage'

const KEY = 'safety_alerts'

export function getAlerts(): SafetyAlert[] {
  return readItem<SafetyAlert[]>(KEY, [])
}

export function addAlert(alert: Omit<SafetyAlert, 'id'>): SafetyAlert[] {
  const alerts = getAlerts()
  const newAlert: SafetyAlert = { ...alert, id: generateId('alert') }
  const updated = [newAlert, ...alerts]
  writeItem(KEY, updated)
  return updated
}

export function acknowledgeAlert(id: string): SafetyAlert[] {
  const updated = getAlerts().map((a) => (a.id === id ? { ...a, acknowledged: true } : a))
  writeItem(KEY, updated)
  return updated
}
