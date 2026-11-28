import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ActivityLogEntry, SafetyAlert, VerificationQuestion, VerificationState, WearableData } from '../types'
import {
  connectDemoBand,
  connectRealBand,
  connectPhoneMotionSensor,
  disconnectBand,
  getWearableData,
  saveWearableData,
  minutesSinceLastMovement,
  simulateInactivity as simulateInactivityService,
  simulateMovement as simulateMovementService,
  simulateNoMovement as simulateNoMovementService,
  simulateHeartRate as simulateHeartRateService,
  simulateBattery as simulateBatteryService,
  resetWearable,
} from '../services/wearableService'
import { evaluateRisk } from '../services/riskEngine'
import { addAlert, acknowledgeAlert, getAlerts } from '../services/alertStorage'
import {
  getDemoLocation, isGeolocationSupported, requestLocation,
  startLiveTracking, stopLiveTracking, type LocationResult,
} from '../services/locationService'
import { playGentleBeep, showNotification, speak } from '../services/notificationService'
import { playSafetyAlarm, stopSafetyAlarm } from '../services/alarmService'
import { appendActivityLog, getActivityLog } from '../services/activityLogStorage'
import { useApp } from './AppContext'

interface SafetyContextValue {
  wearable: WearableData
  minutesInactive: number
  status: ReturnType<typeof evaluateRisk>
  verificationState: VerificationState
  currentQuestion: VerificationQuestion | null
  activityLog: ActivityLogEntry[]
  alerts: SafetyAlert[]
  location: LocationResult | null
  alarmActive: boolean
  liveTracking: boolean
  liveLocation: LocationResult | null
  // wearable & sensor controls
  connectBand: () => Promise<void>
  connectBluetoothBand: () => Promise<{ ok: boolean; message?: string }>
  connectPhoneSensor: () => Promise<void>
  disconnectBandNow: () => void
  simulateMovement: () => void
  simulateNoMovement: () => void
  simulateInactivity: (minutes: number) => void
  simulateHeartRate: () => void
  simulateBattery: () => void
  // verification & emergency controls
  triggerVerification: () => void
  submitResponse: (answer: string) => boolean
  simulateNoResponse: () => void
  advanceReminder: () => void
  triggerFinalAlert: () => void
  triggerSosAlert: () => void
  resetAfterCheck: () => void
  acknowledge: (id: string) => void
  stopAlarm: () => void
  resetSafetyDemo: () => void
  // live location
  startLiveLocationTracking: () => void
  stopLiveLocationTracking: () => void
  refreshLocation: () => void
}

const SafetyContext = createContext<SafetyContextValue | null>(null)

const REMINDER_ORDER: VerificationState[] = ['awaiting_response', 'reminder_1', 'reminder_2', 'reminder_3', 'alert_triggered']

export function SafetyProvider({ children }: { children: React.ReactNode }) {
  const { patient, settings } = useApp()
  const [wearable, setWearable] = useState<WearableData>(() => getWearableData())
  const [verificationState, setVerificationState] = useState<VerificationState>('idle')
  const [currentQuestion, setCurrentQuestion] = useState<VerificationQuestion | null>(null)
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>(() => getActivityLog())
  const [alerts, setAlerts] = useState<SafetyAlert[]>(() => getAlerts())
  const [location, setLocation] = useState<LocationResult | null>(null)
  const [alarmActive, setAlarmActive] = useState(false)
  const [liveTracking, setLiveTracking] = useState(false)
  const [liveLocation, setLiveLocation] = useState<LocationResult | null>(null)

  const verificationStateRef = useRef<VerificationState>('idle')
  const stateChangedAt = useRef<number>(Date.now())
  const patientRef = useRef(patient)
  const settingsRef = useRef(settings)
  const inFlight = useRef(false)
  const watchIdRef = useRef<number | null>(null)
  const initLogged = useRef(false)

  useEffect(() => { verificationStateRef.current = verificationState }, [verificationState])
  useEffect(() => { patientRef.current = patient }, [patient])
  useEffect(() => { settingsRef.current = settings }, [settings])

  useEffect(() => {
    if (!initLogged.current && getActivityLog().length === 0) {
      initLogged.current = true
      setActivityLog(appendActivityLog('CMC Safety & Emergency Monitor initialized.'))
    }
    // Prevent stale inactivity timer from immediately popping up when opening the app fresh
    const current = getWearableData()
    const now = Date.now()
    if (now - current.lastMovement > 10 * 60 * 1000) {
      const refreshed = { ...current, lastMovement: now, timestamp: now }
      setWearable(refreshed)
      saveWearableData(refreshed)
    }
  }, [])

  const log = useCallback((message: string) => {
    setActivityLog(appendActivityLog(message))
  }, [])

  const minutesInactive = wearable.connected ? minutesSinceLastMovement() : 0

  const status = evaluateRisk({
    minutesSinceMovement: minutesInactive,
    inactivityThresholdMinutes: settings.inactivityThresholdMinutes,
    verificationState,
    wearableConnected: wearable.connected,
    locationAvailable: location !== null,
  })

  const setState = useCallback((next: VerificationState) => {
    setVerificationState(next)
    verificationStateRef.current = next
    stateChangedAt.current = Date.now()
  }, [])

  const notifyStep = useCallback((title: string, body: string) => {
    if (settingsRef.current.soundAlerts) {
      playGentleBeep()
      speak(`${title}. ${body}`)
    }
    showNotification(title, body)
  }, [])

  const triggerVerification = useCallback(() => {
    if (inFlight.current) return
    inFlight.current = true

    const questions = patientRef.current.verificationQuestions
    const picked = questions.length > 0 ? questions[Math.floor(Math.random() * questions.length)] : null
    setCurrentQuestion(picked)
    setState('awaiting_response')
    log(`Inactivity detected. Verification question triggered: "${picked?.question || 'Are you okay?'}"`)
    notifyStep(
      `Hi ${patientRef.current.fullName.split(' ')[0]}`,
      picked?.question || 'Are you doing okay? Please respond to confirm you are safe.'
    )
    inFlight.current = false
  }, [log, notifyStep, setState])

  const triggerFinalAlert = useCallback(async () => {
    setState('alert_triggered')
    playSafetyAlarm()
    setAlarmActive(true)
    log('3 reminders sent with no response. Escalated to Final Safety Alert. Local emergency siren activated.')

    let loc: LocationResult | null = null
    if (isGeolocationSupported()) {
      try {
        loc = await requestLocation()
        setLocation(loc)
        log(`Alert location recorded: ${loc.latitude.toFixed(4)}, ${loc.longitude.toFixed(4)}`)
      } catch {
        loc = getDemoLocation()
        setLocation(loc)
        log('Real GPS fix unavailable — using demo location fallback.')
      }
    } else {
      loc = getDemoLocation()
      setLocation(loc)
    }

    const newAlert: Omit<SafetyAlert, 'id'> = {
      timestamp: Date.now(),
      reason: 'No response to three verification reminders after prolonged inactivity.',
      status: 'HIGH ATTENTION',
      lastMovementMinutesAgo: minutesSinceLastMovement(),
      locationAvailable: loc !== null,
      acknowledged: false,
    }
    setAlerts(addAlert(newAlert))
    showNotification(
      'CMC SAFETY ALERT — Attention Required',
      `${patientRef.current.fullName} did not respond to safety check-ins. Please contact them immediately.`
    )
  }, [log, setState])

  // SOS Emergency Trigger (Patient Pressed Help)
  const triggerSosAlert = useCallback(async () => {
    setState('alert_triggered')
    playSafetyAlarm(15000)
    setAlarmActive(true)
    log('EMERGENCY SOS TRIGGERED by Patient! Caregiver & Hospital notified immediately.')

    let loc: LocationResult | null = null
    try {
      loc = await requestLocation()
      setLocation(loc)
    } catch {
      loc = getDemoLocation()
      setLocation(loc)
    }

    const newAlert: Omit<SafetyAlert, 'id'> = {
      timestamp: Date.now(),
      reason: 'EMERGENCY SOS: Patient requested immediate assistance!',
      status: 'HIGH ATTENTION',
      lastMovementMinutesAgo: 0,
      locationAvailable: loc !== null,
      acknowledged: false,
      isSos: true,
    }
    setAlerts(addAlert(newAlert))
    showNotification(
      'EMERGENCY SOS ALERT',
      `${patientRef.current.fullName} has triggered an SOS Emergency Call. Check immediately!`
    )
  }, [log, setState])

  const advanceReminder = useCallback(() => {
    const cur = verificationStateRef.current
    const idx = REMINDER_ORDER.indexOf(cur)
    if (idx === -1) return
    const next = REMINDER_ORDER[idx + 1]
    if (!next || next === 'alert_triggered') {
      triggerFinalAlert()
      return
    }
    setState(next)
    const reminderNum = Number(next.split('_')[1])
    log(`Reminder ${reminderNum} sent — awaiting patient response.`)
    notifyStep(`Reminder ${reminderNum}`, 'Please respond to let CMC know you are okay.')
  }, [log, notifyStep, setState, triggerFinalAlert])

  const simulateNoResponse = useCallback(() => {
    log('No response received to the verification question.')
    advanceReminder()
  }, [advanceReminder, log])

  const submitResponse = useCallback((answer: string): boolean => {
    const trimmed = answer.trim().toLowerCase()
    const correct = currentQuestion
      ? trimmed === currentQuestion.answer.trim().toLowerCase() || trimmed.includes(currentQuestion.answer.trim().toLowerCase())
      : false
    if (correct) {
      setState('verified')
      log('Patient response received and verified. Monitoring returned to normal.')
      const updated = { ...getWearableData(), lastMovement: Date.now(), timestamp: Date.now() }
      setWearable(updated)
      saveWearableData(updated)
    } else {
      setState('unconfirmed')
      log('A response was received but could not be matched — marked "Verification Not Confirmed" (not a diagnosis).')
    }
    return correct
  }, [currentQuestion, log, setState])

  const resetAfterCheck = useCallback(() => {
    const updated = { ...getWearableData(), lastMovement: Date.now(), timestamp: Date.now() }
    setWearable(updated)
    saveWearableData(updated)
    setState('idle')
    setCurrentQuestion(null)
    stopSafetyAlarm()
    setAlarmActive(false)
    log('Caregiver marked the patient as checked. Monitoring reset to normal.')
  }, [log, setState])

  const acknowledge = useCallback((id: string) => {
    setAlerts(acknowledgeAlert(id))
  }, [])

  const stopAlarm = useCallback(() => {
    stopSafetyAlarm()
    setAlarmActive(false)
  }, [])

  const resetSafetyDemo = useCallback(() => {
    stopSafetyAlarm()
    setAlarmActive(false)
    setState('idle')
    setCurrentQuestion(null)
    const fresh = resetWearable()
    setWearable(fresh)
    setLocation(null)
    log('Safety demo reset — ready to run the workflow again.')
  }, [log, setState])

  const connectBand = useCallback(async () => {
    const data = await connectDemoBand()
    setWearable(data)
    log('CMC Demo Wearable connected.')
  }, [log])

  const connectPhoneSensor = useCallback(async () => {
    try {
      const data = await connectPhoneMotionSensor()
      setWearable(data)
      log('Smartphone motion accelerometer connected as movement sensor.')
    } catch (err: any) {
      log(`Motion sensor activation failed: ${err?.message || 'Unsupported browser.'}`)
    }
  }, [log])

  const connectBluetoothBand = useCallback(async (): Promise<{ ok: boolean; message?: string }> => {
    try {
      const data = await connectRealBand()
      setWearable(data)
      log(`Bluetooth device "${data.deviceName}" connected.`)
      return { ok: true, message: data.unavailableNote }
    } catch (err: any) {
      const message = err?.message || 'Bluetooth wearable connection is not supported in this browser.'
      log(`Bluetooth connection attempt failed: ${message}`)
      return { ok: false, message }
    }
  }, [log])

  const disconnectBandNow = useCallback(() => {
    setWearable(disconnectBand())
    log('Wearable/Sensor disconnected.')
  }, [log])

  const simulateMovement = useCallback(() => {
    setWearable(simulateMovementService())
    log('Movement detected.')
  }, [log])

  const simulateNoMovement = useCallback(() => {
    setWearable(simulateNoMovementService())
    log('No movement detected.')
  }, [log])

  const simulateInactivity = useCallback((minutes: number) => {
    setWearable(simulateInactivityService(minutes))
    log(`Inactivity simulated: ${minutes} minutes with no movement.`)
  }, [log])

  const simulateHeartRate = useCallback(() => setWearable(simulateHeartRateService()), [])
  const simulateBattery = useCallback(() => setWearable(simulateBatteryService()), [])

  const startLiveLocationTracking = useCallback(() => {
    if (watchIdRef.current !== null) return
    const id = startLiveTracking(
      (pos) => {
        setLiveLocation(pos)
        log(`Live location ping: ${pos.latitude.toFixed(4)}, ${pos.longitude.toFixed(4)}`)
      },
      (err) => log(`Live tracking notice: ${err}`)
    )
    if (id !== null) {
      watchIdRef.current = id
      setLiveTracking(true)
      log('Live location tracking started by caregiver.')
    } else {
      setLiveLocation(getDemoLocation())
      setLiveTracking(true)
      log('Live tracking started in Demo fallback mode.')
    }
  }, [log])

  const stopLiveLocationTracking = useCallback(() => {
    stopLiveTracking(watchIdRef.current)
    watchIdRef.current = null
    setLiveTracking(false)
    log('Live location tracking stopped by caregiver.')
  }, [log])

  const refreshLocation = useCallback(async () => {
    try {
      const loc = await requestLocation()
      setLocation(loc)
      log(`Location refreshed: ${loc.latitude.toFixed(4)}, ${loc.longitude.toFixed(4)}`)
    } catch {
      setLocation(getDemoLocation())
      log('Location refreshed (demo mode fallback).')
    }
  }, [log])

  // Inactivity auto-check & reminder pacing
  useEffect(() => {
    const id = window.setInterval(() => {
      const cur = verificationStateRef.current
      const inactive = wearable.connected && minutesSinceLastMovement() >= settingsRef.current.inactivityThresholdMinutes

      if (cur === 'idle' && inactive) {
        triggerVerification()
      } else if (['awaiting_response', 'reminder_1', 'reminder_2'].includes(cur)) {
        const reminderMs = settingsRef.current.demoModeTimeScale ? 5000 : settingsRef.current.reminderIntervalSeconds * 1000
        const elapsed = Date.now() - stateChangedAt.current
        if (elapsed >= reminderMs) {
          advanceReminder()
        }
      }
    }, 1000)
    return () => window.clearInterval(id)
  }, [triggerVerification, advanceReminder, wearable.connected])

  useEffect(() => {
    return () => stopLiveTracking(watchIdRef.current)
  }, [])

  return (
    <SafetyContext.Provider
      value={{
        wearable,
        minutesInactive,
        status,
        verificationState,
        currentQuestion,
        activityLog,
        alerts,
        location,
        alarmActive,
        liveTracking,
        liveLocation,
        connectBand,
        connectBluetoothBand,
        connectPhoneSensor,
        disconnectBandNow,
        simulateMovement,
        simulateNoMovement,
        simulateInactivity,
        simulateHeartRate,
        simulateBattery,
        triggerVerification,
        submitResponse,
        simulateNoResponse,
        advanceReminder,
        triggerFinalAlert,
        triggerSosAlert,
        resetAfterCheck,
        acknowledge,
        stopAlarm,
        resetSafetyDemo,
        startLiveLocationTracking,
        stopLiveLocationTracking,
        refreshLocation,
      }}
    >
      {children}
    </SafetyContext.Provider>
  )
}

export function useSafety(): SafetyContextValue {
  const ctx = useContext(SafetyContext)
  if (!ctx) throw new Error('useSafety must be used within SafetyProvider')
  return ctx
}
