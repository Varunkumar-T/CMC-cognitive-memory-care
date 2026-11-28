import React from 'react'
import { ShieldAlert, Clapperboard, MapPin, CheckCircle2, RotateCcw, VolumeX, Square } from 'lucide-react'
import { Card, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { StatusBadge } from '../components/ui/StatusBadge'
import { useSafety } from '../context/SafetyContext'
import { useApp } from '../context/AppContext'
import { getDemoLocation } from '../services/locationService'

const CHAIN_STEPS = [
  { key: 'idle', label: 'No Movement Threshold' },
  { key: 'awaiting_response', label: 'Question' },
  { key: 'reminder_1', label: 'Reminder 1' },
  { key: 'reminder_2', label: 'Reminder 2' },
  { key: 'reminder_3', label: 'Reminder 3' },
  { key: 'alert_triggered', label: 'Local + Caregiver Alert' },
]

export default function SafetyMonitor() {
  const {
    status, minutesInactive, wearable, verificationState, activityLog, alerts, location, alarmActive,
    connectBand, simulateMovement, simulateNoMovement, simulateInactivity, triggerVerification, simulateNoResponse,
    advanceReminder, triggerFinalAlert, resetAfterCheck, stopAlarm, resetSafetyDemo,
  } = useSafety()
  const { settings, updateSettings } = useApp()

  const stepIndex = CHAIN_STEPS.findIndex((s) => s.key === verificationState) === -1
    ? (verificationState === 'verified' || verificationState === 'unconfirmed' ? -1 : 0)
    : CHAIN_STEPS.findIndex((s) => s.key === verificationState)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-cmc-ink flex items-center gap-2">
            <ShieldAlert className="text-cmc-coral" size={26} /> Safety Monitor
          </h1>
          <p className="text-cmc-ink/55 mt-1">A safety support signal — not a medical risk prediction.</p>
        </div>
        <StatusBadge status={status.status} size="lg" />
      </div>

      {alarmActive && (
        <Card className="border-2 border-cmc-coral bg-cmc-coral/5 flex items-center justify-between flex-wrap gap-3">
          <p className="font-semibold text-cmc-coral">🔴 Safety alarm is sounding — attention required.</p>
          <Button variant="danger" icon={<VolumeX size={16} />} onClick={stopAlarm}>Stop Alarm</Button>
        </Card>
      )}

      <Card>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-cmc-ink/50">Last Movement</p>
            <p className="font-bold text-cmc-ink">{wearable.connected ? `${minutesInactive} min ago` : 'Wearable offline'}</p>
          </div>
          <div>
            <p className="text-xs text-cmc-ink/50">Verification State</p>
            <p className="font-bold text-cmc-ink capitalize">{verificationState.replace('_', ' ')}</p>
          </div>
          <div>
            <p className="text-xs text-cmc-ink/50">Wearable</p>
            <p className="font-bold text-cmc-ink">{wearable.connected ? wearable.deviceName : 'Disconnected'}</p>
          </div>
          <div>
            <p className="text-xs text-cmc-ink/50">Location</p>
            <p className="font-bold text-cmc-ink">{location ? 'Available' : 'Unavailable'}</p>
          </div>
        </div>
        {status.reasons.length > 0 && (
          <ul className="mt-4 text-sm text-cmc-ink/60 list-disc list-inside space-y-1">
            {status.reasons.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        )}
      </Card>

      <Card>
        <CardHeader title="Reminder Chain" subtitle="No-movement threshold → question → 3 reminders → alert" />
        <div className="flex items-center overflow-x-auto pb-2">
          {CHAIN_STEPS.map((step, i) => (
            <React.Fragment key={step.key}>
              <div className="flex flex-col items-center gap-1.5 shrink-0 w-24">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${
                    i <= stepIndex && stepIndex >= 0 ? 'bg-cmc-coral text-white' : 'bg-cmc-sand text-cmc-ink/40'
                  }`}
                >
                  {i + 1}
                </div>
                <span className="text-[11px] text-center text-cmc-ink/60">{step.label}</span>
              </div>
              {i < CHAIN_STEPS.length - 1 && <div className={`h-0.5 flex-1 min-w-6 ${i < stepIndex ? 'bg-cmc-coral' : 'bg-cmc-sand'}`} />}
            </React.Fragment>
          ))}
        </div>
      </Card>

      <Card className="border-2 border-cmc-lavender/30">
        <CardHeader title="Demo Mode" icon={<Clapperboard size={18} />} subtitle="Demonstrate the full safety workflow in under two minutes. All data below is simulated." />
        <div className="flex flex-wrap gap-3">
          <Button variant="ghost" onClick={connectBand}>Connect Demo Wearable</Button>
          <Button variant="ghost" onClick={simulateMovement}>Simulate Movement</Button>
          <Button variant="ghost" icon={<Square size={16} />} onClick={simulateNoMovement}>Simulate No Movement</Button>
          <Button variant="ghost" onClick={() => simulateInactivity(60)}>Simulate Inactivity</Button>
          <Button variant="secondary" onClick={triggerVerification} disabled={verificationState !== 'idle'}>Trigger Verification</Button>
          <Button variant="ghost" onClick={simulateNoResponse} disabled={!['awaiting_response', 'reminder_1', 'reminder_2'].includes(verificationState)}>Simulate No Response</Button>
          <Button variant="ghost" onClick={advanceReminder} disabled={verificationState !== 'awaiting_response'}>Trigger Reminder 1</Button>
          <Button variant="ghost" onClick={advanceReminder} disabled={verificationState !== 'reminder_1'}>Trigger Reminder 2</Button>
          <Button variant="ghost" onClick={advanceReminder} disabled={verificationState !== 'reminder_2'}>Trigger Reminder 3</Button>
          <Button variant="danger" onClick={triggerFinalAlert} disabled={verificationState !== 'reminder_3'}>Trigger Final Alert</Button>
          <Button variant="ghost" icon={<MapPin size={16} />} onClick={() => alert(`Demo location: ${getDemoLocation().latitude.toFixed(4)}, ${getDemoLocation().longitude.toFixed(4)}`)}>
            Show Demo Location
          </Button>
          <Button variant="ghost" icon={<RotateCcw size={16} />} onClick={resetSafetyDemo}>Reset Safety Demo</Button>
        </div>
        <div className="mt-4 flex items-center gap-3 text-sm text-cmc-ink/60">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={settings.demoModeTimeScale} onChange={(e) => updateSettings({ demoModeTimeScale: e.target.checked })} />
            Fast demo timing (5s between reminders instead of {Math.round(settings.reminderIntervalSeconds / 60)} min)
          </label>
        </div>
      </Card>

      {verificationState !== 'idle' && (
        <Card className="text-center">
          <Button variant="success" icon={<CheckCircle2 size={18} />} onClick={resetAfterCheck}>Mark as Checked — Reset Monitoring</Button>
        </Card>
      )}

      <Card>
        <CardHeader title="Activity Log" />
        {activityLog.length === 0 ? (
          <p className="text-sm text-cmc-ink/40">No safety events yet.</p>
        ) : (
          <ul className="text-sm text-cmc-ink/60 space-y-1.5 max-h-56 overflow-y-auto">
            {activityLog.map((entry) => (
              <li key={entry.id}>{new Date(entry.timestamp).toLocaleTimeString()} — {entry.message}</li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <CardHeader title="Alert History" />
        {alerts.length === 0 ? (
          <p className="text-sm text-cmc-ink/40">No alerts recorded.</p>
        ) : (
          <ul className="divide-y divide-cmc-sand">
            {alerts.map((a) => (
              <li key={a.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-cmc-ink">{a.reason}</p>
                  <p className="text-xs text-cmc-ink/40">{new Date(a.timestamp).toLocaleString()}</p>
                </div>
                <StatusBadge status={a.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
