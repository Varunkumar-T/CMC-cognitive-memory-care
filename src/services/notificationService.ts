export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window
}

export type PermissionState = 'not_requested' | 'granted' | 'denied' | 'unsupported'

export async function requestNotificationPermission(): Promise<PermissionState> {
  if (!isNotificationSupported()) return 'unsupported'
  try {
    const result = await Notification.requestPermission()
    if (result === 'granted') return 'granted'
    if (result === 'denied') return 'denied'
    return 'not_requested'
  } catch {
    return 'denied'
  }
}

export function showNotification(title: string, body: string): void {
  if (!isNotificationSupported() || Notification.permission !== 'granted') return
  try {
    new Notification(title, { body, icon: '/favicon.svg' })
  } catch {
    /* noop — some browsers restrict Notification() in certain contexts */
  }
}

export function sendTestNotification(): boolean {
  if (!isNotificationSupported() || Notification.permission !== 'granted') return false
  showNotification('CMC Safety Notifications Enabled', 'You will be notified here if a safety check-in is missed.')
  return true
}

/** Gentle, non-alarming beep using the Web Audio API. No external audio files needed. */
export function playGentleBeep(): void {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = 528 // soft, calm tone
    gain.gain.setValueAtTime(0.0001, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.05)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.9)
  } catch {
    /* noop */
  }
}

export function speak(text: string, lang = 'en-IN'): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  try {
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = lang
    utter.rate = 0.9
    window.speechSynthesis.speak(utter)
  } catch {
    /* noop — falls back to text-only silently */
  }
}

export function isSpeechRecognitionSupported(): boolean {
  return typeof window !== 'undefined' && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)
}

export function isMicrophoneSupported(): boolean {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia
}

/**
 * Requests microphone access ONLY in response to explicit user action
 * (a Settings button click) — never called automatically on page load.
 * The stream is stopped immediately after the permission check; CMC does
 * not continuously record audio.
 */
export async function requestMicrophonePermission(): Promise<'granted' | 'denied' | 'unsupported'> {
  if (!isMicrophoneSupported()) return 'unsupported'
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    stream.getTracks().forEach((track) => track.stop())
    return 'granted'
  } catch {
    return 'denied'
  }
}
