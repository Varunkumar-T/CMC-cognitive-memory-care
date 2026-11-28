// ==========================================================
// CMC — Phone Accelerometer Sensor Service
// ----------------------------------------------------------
// Uses the smartphone's built-in DeviceMotionEvent to detect
// physical movement or prolonged stillness as an accessible,
// zero-hardware-cost alternative for patients without smartbands.
// ==========================================================

export interface MotionDetectionState {
  supported: boolean
  active: boolean
  lastMovement: number
  motionMagnitude: number
  isMoving: boolean
  permissionState: 'granted' | 'denied' | 'prompt' | 'unsupported'
}

let activeListener: ((e: DeviceMotionEvent) => void) | null = null
let lastMovementTime = Date.now()
let lastMotionMagnitude = 0
let isCurrentlyMoving = false
let movementResetTimeout: number | null = null

export function isAccelerometerSupported(): boolean {
  return typeof window !== 'undefined' && 'DeviceMotionEvent' in window
}

export async function requestMotionPermission(): Promise<boolean> {
  if (!isAccelerometerSupported()) return false

  // iOS 13+ permission flow
  if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
    try {
      const response = await (DeviceMotionEvent as any).requestPermission()
      return response === 'granted'
    } catch {
      return false
    }
  }

  // Standard browsers with motion support
  return true
}

export function startMotionTracking(
  onMotionDetected?: (timestamp: number, magnitude: number) => void
): boolean {
  if (!isAccelerometerSupported() || activeListener !== null) {
    return false
  }

  lastMovementTime = Date.now()

  activeListener = (event: DeviceMotionEvent) => {
    const acc = event.accelerationIncludingGravity || event.acceleration
    if (!acc) return

    const x = acc.x ?? 0
    const y = acc.y ?? 0
    const z = acc.z ?? 0

    // Compute net acceleration magnitude
    const magnitude = Math.sqrt(x * x + y * y + z * z)
    // Dynamic delta from Earth gravity (~9.8 m/s²)
    const delta = Math.abs(magnitude - 9.8)

    lastMotionMagnitude = Math.round(magnitude * 10) / 10

    // Threshold of significant physical motion (walking, picking up phone)
    if (delta > 2.0) {
      lastMovementTime = Date.now()
      isCurrentlyMoving = true

      if (movementResetTimeout !== null) {
        window.clearTimeout(movementResetTimeout)
      }
      movementResetTimeout = window.setTimeout(() => {
        isCurrentlyMoving = false
      }, 3000)

      onMotionDetected?.(lastMovementTime, lastMotionMagnitude)
    }
  }

  try {
    window.addEventListener('devicemotion', activeListener, { passive: true })
    return true
  } catch {
    activeListener = null
    return false
  }
}

export function stopMotionTracking(): void {
  if (activeListener !== null) {
    window.removeEventListener('devicemotion', activeListener)
    activeListener = null
  }
  if (movementResetTimeout !== null) {
    window.clearTimeout(movementResetTimeout)
    movementResetTimeout = null
  }
  isCurrentlyMoving = false
}

export function getMotionState(): {
  active: boolean
  lastMovement: number
  magnitude: number
  isMoving: boolean
} {
  return {
    active: activeListener !== null,
    lastMovement: lastMovementTime,
    magnitude: lastMotionMagnitude,
    isMoving: isCurrentlyMoving,
  }
}
