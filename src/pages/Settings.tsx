import React, { useState } from 'react'
import { Type, Contrast, Volume2, Wind, Globe, Bell, MapPin, Timer, RefreshCcw, Mic, Send } from 'lucide-react'
import { Card, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { useApp } from '../context/AppContext'
import { LANGUAGES } from '../data/translations'
import { requestNotificationPermission, sendTestNotification, requestMicrophonePermission } from '../services/notificationService'
import { requestLocation } from '../services/locationService'
import type { LanguageCode, PermissionState } from '../types'

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`w-12 h-7 rounded-full transition-colors relative shrink-0 ${checked ? 'bg-cmc-blue' : 'bg-cmc-sand'}`}
    >
      <span className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : ''}`} />
    </button>
  )
}

function Row({ icon: Icon, title, desc, control }: { icon: any; title: string; desc: string; control: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5 border-b border-cmc-sand last:border-0">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-full bg-cmc-cream flex items-center justify-center text-cmc-blue shrink-0"><Icon size={17} /></div>
        <div>
          <p className="font-medium text-cmc-ink text-sm">{title}</p>
          <p className="text-xs text-cmc-ink/50">{desc}</p>
        </div>
      </div>
      {control}
    </div>
  )
}

function permissionLabel(state: PermissionState): string {
  switch (state) {
    case 'granted': return 'Granted'
    case 'denied': return 'Denied'
    case 'unsupported': return 'Not supported in this browser'
    default: return 'Not requested yet'
  }
}

export default function Settings() {
  const { settings, updateSettings } = useApp()
  const [locationStatus, setLocationStatus] = useState<string | null>(null)
  const [notifStatus, setNotifStatus] = useState<string | null>(null)

  const handleNotificationRequest = async () => {
    const perm = await requestNotificationPermission()
    updateSettings({ notificationsPermission: perm })
  }

  const handleTestNotification = () => {
    const sent = sendTestNotification()
    setNotifStatus(sent ? 'Test notification sent.' : 'Enable notifications first to send a test.')
  }

  const handleLocationRequest = async () => {
    try {
      await requestLocation()
      updateSettings({ locationPermission: 'granted' })
      setLocationStatus('Location permission granted.')
    } catch {
      updateSettings({ locationPermission: 'denied' })
      setLocationStatus('Location unavailable.')
    }
  }

  const handleMicrophoneRequest = async () => {
    const result = await requestMicrophonePermission()
    updateSettings({ microphonePermission: result })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-cmc-ink">Settings</h1>
        <p className="text-cmc-ink/55 mt-1">Accessibility, language and safety configuration.</p>
      </div>

      <Card>
        <CardHeader title="Accessibility" />
        <Row icon={Type} title="Large Text" desc="Increase text size across the app." control={<Toggle checked={settings.largeText} onChange={(v) => updateSettings({ largeText: v })} />} />
        <Row icon={Contrast} title="High Contrast" desc="Boost contrast for easier reading." control={<Toggle checked={settings.highContrast} onChange={(v) => updateSettings({ highContrast: v })} />} />
        <Row icon={Volume2} title="Sound Alerts" desc="Play tones and voice prompts during safety check-ins." control={<Toggle checked={settings.soundAlerts} onChange={(v) => updateSettings({ soundAlerts: v })} />} />
        <Row icon={Wind} title="Reduced Motion" desc="Minimize animations throughout the app." control={<Toggle checked={settings.reducedMotion} onChange={(v) => updateSettings({ reducedMotion: v })} />} />
      </Card>

      <Card>
        <CardHeader title="Language" icon={<Globe size={18} />} />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              onClick={() => updateSettings({ language: l.code as LanguageCode })}
              className={`rounded-xl px-4 py-3 text-sm font-semibold border-2 ${
                settings.language === l.code ? 'bg-cmc-blue text-white border-cmc-blue' : 'border-cmc-sand text-cmc-ink/70'
              }`}
            >
              {l.native}
            </button>
          ))}
        </div>
        <p className="text-xs text-cmc-ink/40 mt-3">English, Tamil, Hindi, Assamese and Bengali are all translated in this prototype. Language switches update the whole app immediately and your choice is saved.</p>
      </Card>

      <Card>
        <CardHeader title="Permissions" subtitle="Permissions are only requested when you tap a button below — never automatically." />
        <Row
          icon={Bell}
          title="Notifications"
          desc={`Current status: ${permissionLabel(settings.notificationsPermission)}`}
          control={<Button size="md" variant="ghost" onClick={handleNotificationRequest}>Enable Notifications</Button>}
        />
        {settings.notificationsPermission === 'granted' && (
          <div className="pb-3.5 -mt-2">
            <Button size="md" variant="ghost" icon={<Send size={14} />} onClick={handleTestNotification}>Test Notification</Button>
            {notifStatus && <p className="text-xs text-cmc-ink/50 mt-2">{notifStatus}</p>}
          </div>
        )}
        <Row
          icon={MapPin}
          title="Location"
          desc={`Current status: ${permissionLabel(settings.locationPermission)}`}
          control={<Button size="md" variant="ghost" onClick={handleLocationRequest}>Enable Location</Button>}
        />
        {locationStatus && <p className="text-xs text-cmc-ink/50 -mt-2 pb-3.5">{locationStatus}</p>}
        <Row
          icon={Mic}
          title="Microphone"
          desc={`Current status: ${permissionLabel(settings.microphonePermission)}. Used only for optional voice responses — CMC never records continuously.`}
          control={<Button size="md" variant="ghost" onClick={handleMicrophoneRequest}>Enable Microphone</Button>}
        />
        <p className="text-xs text-cmc-ink/40 mt-3">CMC never accesses location, notifications or the microphone without explicit permission.</p>
      </Card>

      <Card>
        <CardHeader title="Safety Monitoring Configuration" icon={<Timer size={18} />} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="text-xs font-medium text-cmc-ink/50 mb-1 block">Inactivity Threshold (minutes)</label>
            <input
              type="number"
              min={1}
              className="w-full border-2 border-cmc-sand rounded-xl px-4 py-2.5"
              value={settings.inactivityThresholdMinutes}
              onChange={(e) => updateSettings({ inactivityThresholdMinutes: Math.max(1, Number(e.target.value) || 1) })}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-cmc-ink/50 mb-1 block">Reminder Interval (seconds, production pacing)</label>
            <input
              type="number"
              min={5}
              className="w-full border-2 border-cmc-sand rounded-xl px-4 py-2.5"
              value={settings.reminderIntervalSeconds}
              onChange={(e) => updateSettings({ reminderIntervalSeconds: Math.max(5, Number(e.target.value) || 5) })}
            />
          </div>
        </div>
        <Row
          icon={RefreshCcw}
          title="Demo Mode Timing"
          desc="When on, reminders are sent every 5 seconds so the full workflow can be demonstrated quickly."
          control={<Toggle checked={settings.demoModeTimeScale} onChange={(v) => updateSettings({ demoModeTimeScale: v })} />}
        />
      </Card>
    </div>
  )
}
