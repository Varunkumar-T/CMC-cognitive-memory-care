export interface LocationResult {
  latitude: number
  longitude: number
  accuracy: number | null
  timestamp: number
  isDemo: boolean
}

export function isGeolocationSupported(): boolean {
  return typeof navigator !== 'undefined' && 'geolocation' in navigator
}

export function requestLocation(): Promise<LocationResult> {
  return new Promise((resolve, reject) => {
    if (!isGeolocationSupported()) {
      reject(new Error('Location unavailable.'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy ?? null,
          timestamp: Date.now(),
          isDemo: false,
        })
      },
      () => reject(new Error('Location unavailable.')),
      { enableHighAccuracy: false, timeout: 8000 }
    )
  })
}

/** Demo location — only used when Demo Mode is explicitly enabled and real location can't be obtained. */
export function getDemoLocation(): LocationResult {
  return {
    // Guwahati, Assam — representative NER coordinates for the demo
    latitude: 26.1445 + (Math.random() - 0.5) * 0.01,
    longitude: 91.7362 + (Math.random() - 0.5) * 0.01,
    accuracy: 25,
    timestamp: Date.now(),
    isDemo: true,
  }
}

/**
 * Live Location Tracking — distinct from a one-off alert location.
 * Uses watchPosition() so the caregiver dashboard can show a continuously
 * updating position. Must be started by explicit caregiver action and
 * stopped explicitly; never started automatically.
 */
export function startLiveTracking(
  onUpdate: (loc: LocationResult) => void,
  onError?: (message: string) => void
): number | null {
  if (!isGeolocationSupported()) {
    onError?.('Location unavailable.')
    return null
  }
  return navigator.geolocation.watchPosition(
    (pos) => {
      onUpdate({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: pos.coords.accuracy ?? null,
        timestamp: Date.now(),
        isDemo: false,
      })
    },
    () => onError?.('Location unavailable.'),
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
  )
}

export function stopLiveTracking(watchId: number | null): void {
  if (watchId !== null && isGeolocationSupported()) {
    navigator.geolocation.clearWatch(watchId)
  }
}

export type LocationPermissionState = 'not_requested' | 'granted' | 'denied' | 'unsupported'

/** Reads current permission state WITHOUT prompting the user. */
export async function queryLocationPermission(): Promise<LocationPermissionState> {
  if (!isGeolocationSupported()) return 'unsupported'
  if (typeof navigator === 'undefined' || !('permissions' in navigator)) return 'not_requested'
  try {
    const status = await navigator.permissions.query({ name: 'geolocation' })
    if (status.state === 'granted') return 'granted'
    if (status.state === 'denied') return 'denied'
    return 'not_requested'
  } catch {
    return 'not_requested'
  }
}
