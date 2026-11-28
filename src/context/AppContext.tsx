import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import type { AppSettings, AuthSession, PatientProfile, UserRole } from '../types'
import { getPatientProfile, savePatientProfile } from '../services/patientStorage'
import { DEFAULT_SETTINGS, getSettings, saveSettings } from '../services/settingsStorage'
import { isOnline, readItem, writeItem, removeItem } from '../utils/storage'
import { t as translate } from '../data/translations'
import { unlockAudioContext } from '../services/alarmService'

const AUTH_KEY = 'auth_session'

interface AppContextValue {
  patient: PatientProfile
  updatePatient: (p: PatientProfile) => void
  settings: AppSettings
  updateSettings: (s: Partial<AppSettings>) => void
  online: boolean
  t: (key: string) => string
  // Role & Authentication
  currentRole: UserRole | null
  session: AuthSession | null
  login: (role: UserRole, userName?: string) => void
  logout: () => void
  quickDemoLogin: (role: UserRole) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [patient, setPatient] = useState<PatientProfile>(() => getPatientProfile())
  const [settings, setSettings] = useState<AppSettings>(() => ({ ...DEFAULT_SETTINGS, ...getSettings() }))
  const [online, setOnline] = useState<boolean>(isOnline())
  const [session, setSession] = useState<AuthSession | null>(() => readItem<AuthSession | null>(AUTH_KEY, null))

  // Unlock audio context on initial user interaction to ensure emergency sirens play reliably
  useEffect(() => {
    const handleFirstGesture = () => {
      unlockAudioContext()
      window.removeEventListener('click', handleFirstGesture)
      window.removeEventListener('touchstart', handleFirstGesture)
    }
    window.addEventListener('click', handleFirstGesture, { passive: true })
    window.addEventListener('touchstart', handleFirstGesture, { passive: true })
    return () => {
      window.removeEventListener('click', handleFirstGesture)
      window.removeEventListener('touchstart', handleFirstGesture)
    }
  }, [])

  useEffect(() => {
    const handleOnline = () => setOnline(true)
    const handleOffline = () => setOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('text-large', settings.largeText)
    root.classList.toggle('high-contrast', settings.highContrast)
    root.classList.toggle('reduced-motion', settings.reducedMotion)
  }, [settings.largeText, settings.highContrast, settings.reducedMotion])

  const updatePatient = useCallback((p: PatientProfile) => {
    setPatient(p)
    savePatientProfile(p)
  }, [])

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch }
      saveSettings(next)
      return next
    })
  }, [])

  const t = useCallback((key: string) => translate(settings.language, key), [settings.language])

  const login = useCallback((role: UserRole, userName?: string) => {
    const names = {
      patient: 'Ravi Kumar',
      caregiver: 'Priya Kumar (Daughter)',
      hospital: 'Dr. Debabrata Barman (Neurology)',
    }
    const newSession: AuthSession = {
      role,
      userName: userName || names[role],
      userId: `user-${role}-001`,
      linkedPatientId: 'demo-patient-001',
      organization: role === 'hospital' ? 'Guwahati Neurological Center' : undefined,
    }
    setSession(newSession)
    writeItem(AUTH_KEY, newSession)
  }, [])

  const quickDemoLogin = useCallback((role: UserRole) => {
    login(role)
  }, [login])

  const logout = useCallback(() => {
    setSession(null)
    removeItem(AUTH_KEY)
  }, [])

  return (
    <AppContext.Provider
      value={{
        patient,
        updatePatient,
        settings,
        updateSettings,
        online,
        t,
        currentRole: session?.role ?? null,
        session,
        login,
        logout,
        quickDemoLogin,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
