// Generic, safe localStorage read/write helpers.
// Centralised so the storage layer can later be swapped for
// IndexedDB or a cloud sync backend without touching call sites.

const PREFIX = 'cmc:'

export function readItem<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key)
    if (raw === null) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeItem<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // localStorage may be unavailable (private mode / quota) — fail silently,
    // the app should still function in-memory for the session.
  }
}

export function removeItem(key: string): void {
  try {
    window.localStorage.removeItem(PREFIX + key)
  } catch {
    /* noop */
  }
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}

export function isOnline(): boolean {
  return typeof navigator !== 'undefined' ? navigator.onLine : true
}
