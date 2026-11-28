import React, { useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { Heart, Footprints, Activity, MapPin, Phone, CheckCircle2, Eye, Navigation, Square } from 'lucide-react'
import { Card, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { StatusBadge } from '../components/ui/StatusBadge'
import { useApp } from '../context/AppContext'
import { useSafety } from '../context/SafetyContext'
import { getSessions } from '../services/gameSessionStorage'
import { computeAnalytics } from '../services/cognitiveAnalytics'
import { getTasks, getCompletionPercent } from '../services/taskStorage'

export default function CaregiverDashboard() {
  const { patient } = useApp()
  const {
    status, wearable, minutesInactive, alerts, location, acknowledge, resetAfterCheck, verificationState,
    liveTracking, liveLocation, startLiveLocationTracking, stopLiveLocationTracking, refreshLocation,
  } = useSafety()
  const sessions = useMemo(() => getSessions(), [])
  const analytics = useMemo(() => computeAnalytics(sessions), [sessions])
  const tasks = useMemo(() => getTasks(), [])
  const completion = getCompletionPercent(tasks)

  const chartData = [...sessions]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-10)
    .map((s, i) => ({ name: `#${i + 1}`, score: s.score, accuracy: s.accuracy }))

  const completedTasks = tasks.filter((t) => t.status === 'completed')
  const pendingTasks = tasks.filter((t) => t.status === 'pending' || t.status === 'in_progress')
  const missedTasks = tasks.filter((t) => t.status === 'skipped')

  const activeAlert = alerts.find((a) => !a.acknowledged)
  const caregivers = [...patient.caregivers].sort((a, b) => a.priority - b.priority)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-cmc-ink">CMC Caregiver Monitoring Center</h1>
          <p className="text-cmc-ink/55 mt-1">Patient: <strong className="text-cmc-ink">{patient.fullName}</strong> {patient.isDemo && <span className="text-xs text-cmc-lavender font-semibold ml-1">(Demo Patient)</span>}</p>
        </div>
        <StatusBadge status={status.status} size="lg" />
      </div>

      {activeAlert && (
        <Card className="border-2 border-cmc-coral bg-cmc-coral/5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-cmc-coral uppercase tracking-wide">Patient Safety Alert</p>
              <h3 className="font-display text-lg font-bold text-cmc-ink mt-1">{patient.fullName}</h3>
              <p className="text-sm text-cmc-ink/60 mt-1">Reason: {activeAlert.reason}</p>
              <p className="text-sm text-cmc-ink/60">Last movement: {activeAlert.lastMovementMinutesAgo} minutes ago</p>
              <p className="text-sm text-cmc-ink/60">Location: {activeAlert.locationAvailable ? 'Available' : 'Unavailable'}</p>
            </div>
            <div className="flex flex-col gap-2 min-w-[180px]">
              <Button variant="ghost" size="md" icon={<Eye size={16} />} onClick={() => document.getElementById('location-section')?.scrollIntoView({ behavior: 'smooth' })}>View Location</Button>
              {caregivers[0]?.phone ? (
                <a href={`tel:${caregivers[0].phone}`}>
                  <Button variant="ghost" size="md" fullWidth icon={<Phone size={16} />}>Call {caregivers[0].role} Caregiver</Button>
                </a>
              ) : (
                <p className="text-xs text-cmc-ink/40">No caregiver phone number on file.</p>
              )}
              <Button variant="success" size="md" icon={<CheckCircle2 size={16} />} onClick={() => { acknowledge(activeAlert.id); resetAfterCheck() }}>Mark as Checked</Button>
            </div>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Metric label="Memory Score" value={`${analytics.averageScore}/100`} />
        <Metric label="Average Accuracy" value={`${analytics.averageAccuracy}%`} />
        <Metric label="Games Completed" value={String(analytics.gamesCompleted)} />
        <Metric label="Daily Task Completion" value={`${completion}%`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Cognitive Performance" subtitle="Score &amp; accuracy across recent sessions" />
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3EEE3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#3E6E9E" strokeWidth={2.5} dot={{ r: 2 }} />
                <Line type="monotone" dataKey="accuracy" stroke="#4FA79A" strokeWidth={2.5} dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-3 space-y-1.5 max-h-32 overflow-y-auto text-sm">
            {sessions.slice(0, 5).map((s) => (
              <li key={s.id} className="flex justify-between text-cmc-ink/60">
                <span className="capitalize">{s.gameId.replace('-', ' ')}</span>
                <span>{s.score} pts · {s.accuracy}%</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader title="Activity Monitor" icon={<Activity size={18} />} />
          <div className="grid grid-cols-2 gap-3">
            <SmallMetric icon={Heart} label="Heart Rate" value={wearable.connected && wearable.heartRate !== null ? `${wearable.heartRate} bpm` : 'Not available'} />
            <SmallMetric icon={Footprints} label="Steps" value={wearable.connected && wearable.steps !== null ? String(wearable.steps) : 'Not available'} />
            <SmallMetric icon={Activity} label="Movement" value={wearable.connected ? wearable.movementState : '—'} />
            <SmallMetric icon={Activity} label="Last Movement" value={wearable.connected ? `${minutesInactive} min ago` : '—'} />
          </div>
          <p className="text-xs text-cmc-ink/40 mt-3">
            Wearable status: {wearable.connected ? `${wearable.deviceName} connected (${wearable.source} source)` : 'Disconnected'}
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Safety Monitor" />
          <div className="space-y-2 text-sm">
            <Row label="Current Status" value={<StatusBadge status={status.status} />} />
            <Row label="Verification State" value={<span className="capitalize">{verificationState.replace('_', ' ')}</span>} />
            <Row label="Alerts Recorded" value={String(alerts.length)} />
          </div>
          <ul className="mt-4 divide-y divide-cmc-sand">
            {alerts.slice(0, 4).map((a) => (
              <li key={a.id} className="py-2 flex items-center justify-between text-sm">
                <span className="text-cmc-ink/60">{new Date(a.timestamp).toLocaleString()}</span>
                <StatusBadge status={a.status} />
              </li>
            ))}
            {alerts.length === 0 && <li className="py-3 text-sm text-cmc-ink/40">No alerts recorded.</li>}
          </ul>
        </Card>

        <Card id="location-section">
          <CardHeader title="Location" icon={<MapPin size={18} />} />
          <p className="text-xs font-semibold text-cmc-ink/50 mb-1">Last Alert Location</p>
          {location ? (
            <div className="text-sm space-y-1 text-cmc-ink/70 mb-4">
              <p>Latitude: <strong>{location.latitude.toFixed(5)}</strong> · Longitude: <strong>{location.longitude.toFixed(5)}</strong></p>
              {location.accuracy !== null && <p>Accuracy: ±{Math.round(location.accuracy)}m</p>}
              <p>Timestamp: {new Date(location.timestamp).toLocaleString()}</p>
              {location.isDemo && <p className="text-xs text-cmc-lavender font-semibold">DEMO LOCATION — no real device connected.</p>}
            </div>
          ) : (
            <p className="text-sm text-cmc-ink/40 mb-4">No alert location yet. This appears after a safety alert.</p>
          )}

          <div className="border-t border-cmc-sand pt-4">
            <p className="text-xs font-semibold text-cmc-ink/50 mb-2">Live Location Tracking</p>
            {liveTracking ? (
              <div className="text-sm space-y-1 text-cmc-ink/70 mb-3">
                <p className="text-cmc-green font-semibold">🟢 LIVE LOCATION TRACKING ACTIVE</p>
                {liveLocation ? (
                  <>
                    <p>Latitude: <strong>{liveLocation.latitude.toFixed(5)}</strong> · Longitude: <strong>{liveLocation.longitude.toFixed(5)}</strong></p>
                    {liveLocation.accuracy !== null && <p>Accuracy: ±{Math.round(liveLocation.accuracy)}m</p>}
                    <p>Last Updated: {new Date(liveLocation.timestamp).toLocaleTimeString()}</p>
                  </>
                ) : (
                  <p className="text-cmc-ink/40">Waiting for the first position update…</p>
                )}
              </div>
            ) : (
              <p className="text-sm text-cmc-ink/40 mb-3">Tracking is off. Start it to follow the patient's live position.</p>
            )}
            <div className="flex gap-2 flex-wrap">
              {!liveTracking ? (
                <Button size="md" icon={<Navigation size={16} />} onClick={startLiveLocationTracking}>Start Live Tracking</Button>
              ) : (
                <Button size="md" variant="danger" icon={<Square size={16} />} onClick={stopLiveLocationTracking}>Stop Live Tracking</Button>
              )}
              <Button size="md" variant="ghost" onClick={refreshLocation}>Refresh Location</Button>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Caregiver Contacts" icon={<Phone size={18} />} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {caregivers.length === 0 && <p className="text-sm text-cmc-ink/40">No caregivers on file. Add one in Patient Profile.</p>}
          {caregivers.map((c) => (
            <div key={c.id} className="bg-cmc-cream rounded-xl p-4">
              <p className="text-[11px] font-bold uppercase tracking-wide text-cmc-blue/60">{c.role} Caregiver</p>
              <p className="font-semibold text-cmc-ink mt-1">{c.name || '—'}</p>
              <p className="text-xs text-cmc-ink/50">{c.phone || 'No phone on file'}</p>
              {c.phone ? (
                <a href={`tel:${c.phone}`} className="block mt-3">
                  <Button size="md" fullWidth icon={<Phone size={14} />}>Call {c.role}</Button>
                </a>
              ) : (
                <p className="text-xs text-cmc-coral mt-3">No phone number available to call.</p>
              )}
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader title="Patient Tasks" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <TaskColumn title="Completed" color="text-cmc-green" tasks={completedTasks} />
          <TaskColumn title="Pending" color="text-cmc-blue" tasks={pendingTasks} />
          <TaskColumn title="Missed" color="text-cmc-coral" tasks={missedTasks} />
        </div>
      </Card>
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <Card className="text-center">
      <div className="font-display text-xl font-bold text-cmc-blue">{value}</div>
      <div className="text-xs text-cmc-ink/50 mt-1">{label}</div>
    </Card>
  )
}

function SmallMetric({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="bg-cmc-cream rounded-xl p-3 flex items-center gap-2.5">
      <Icon size={16} className="text-cmc-blue shrink-0" />
      <div>
        <p className="font-semibold text-sm text-cmc-ink">{value}</p>
        <p className="text-[10px] text-cmc-ink/50">{label}</p>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-cmc-ink/50">{label}</span>
      <span>{value}</span>
    </div>
  )
}

function TaskColumn({ title, color, tasks }: { title: string; color: string; tasks: { id: string; title: string; time: string }[] }) {
  return (
    <div>
      <p className={`font-semibold mb-2 ${color}`}>{title} ({tasks.length})</p>
      <ul className="space-y-1.5">
        {tasks.map((t) => (
          <li key={t.id} className="text-cmc-ink/60">{t.time} · {t.title}</li>
        ))}
        {tasks.length === 0 && <li className="text-cmc-ink/30 italic">None</li>}
      </ul>
    </div>
  )
}
