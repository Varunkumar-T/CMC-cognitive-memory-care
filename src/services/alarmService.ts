// ==========================================================
// CMC — Heavy Emergency Safety Alarm Service
// ----------------------------------------------------------
// High-decibel, alternating multi-frequency emergency siren
// generated via the Web Audio API without external audio files.
// Handles audio context pre-warming and mobile device vibration.
// ==========================================================

let audioCtx: AudioContext | null = null
let intervalId: number | null = null
let stopTimeoutId: number | null = null
let toneToggle = false

export function unlockAudioContext(): void {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
    if (!AudioCtx) return
    if (!audioCtx || audioCtx.state === 'closed') {
      audioCtx = new AudioCtx()
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume()
    }
  } catch {
    /* noop */
  }
}

function getContext(): AudioContext | null {
  unlockAudioContext()
  return audioCtx
}

function playPiercingPulse(ctx: AudioContext, highTone: boolean) {
  try {
    if (ctx.state === 'suspended') {
      ctx.resume()
    }

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    // Alternating between 880Hz and 1760Hz (classic medical/emergency siren pattern)
    osc.type = 'sawtooth'
    osc.frequency.value = highTone ? 1760 : 880

    const now = ctx.currentTime
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.35, now + 0.04)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + 0.45)
  } catch {
    /* audio playback blocked */
  }
}

/**
 * Plays a loud, alternating safety siren and activates haptic vibration.
 * Continues for `durationMs` (default 12s) or until `stopSafetyAlarm()` is called.
 */
export function playSafetyAlarm(durationMs = 12000): void {
  stopSafetyAlarm()
  const ctx = getContext()
  if (!ctx) return

  // Start haptic feedback if supported on mobile
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate([500, 250, 500, 250, 500, 250, 800])
    } catch {
      /* noop */
    }
  }

  // Play initial burst
  toneToggle = false
  playPiercingPulse(ctx, toneToggle)

  // Repeating siren loop
  intervalId = window.setInterval(() => {
    toneToggle = !toneToggle
    playPiercingPulse(ctx, toneToggle)
  }, 500)

  stopTimeoutId = window.setTimeout(() => {
    stopSafetyAlarm()
  }, durationMs)
}

export function stopSafetyAlarm(): void {
  if (intervalId !== null) {
    window.clearInterval(intervalId)
    intervalId = null
  }
  if (stopTimeoutId !== null) {
    window.clearTimeout(stopTimeoutId)
    stopTimeoutId = null
  }
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(0)
    } catch {
      /* noop */
    }
  }
}

export function isSafetyAlarmActive(): boolean {
  return intervalId !== null
}
