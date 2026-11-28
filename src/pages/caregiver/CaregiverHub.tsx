import React, { useMemo, useState } from 'react'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import {
  Heart,
  Footprints,
  Activity,
  MapPin,
  Phone,
  CheckCircle2,
  Eye,
  Navigation,
  ShieldAlert,
  Watch,
  Smartphone,
  Bluetooth,
  ListTodo,
  User,
  Plus,
  Trash2,
  Pill,
  Volume2,
  VolumeX,
  Play,
  RotateCcw,
  Sparkles,
  AlertTriangle,
  Download,
} from 'lucide-react'
import { Card, CardHeader } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { useApp } from '../../context/AppContext'
import { useSafety } from '../../context/SafetyContext'
import { getSessions } from '../../services/gameSessionStorage'
import { computeAnalytics } from '../../services/cognitiveAnalytics'
import { getTasks, addTask, deleteTask, updateTask, getCompletionPercent } from '../../services/taskStorage'
import { generateSuggestedQuestions } from '../../data/questionSuggestions'
import { generateId } from '../../utils/storage'
import { generateClinicalReport, downloadReportFile } from '../../services/hospitalStorage'
import type { DailyTask, TaskCategory, TaskPriority, VerificationQuestion } from '../../types'

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white rounded-xl border border-cmc-sand/70 p-4 shadow-sm">
      <div className="text-xs text-cmc-ink/50 font-medium">{label}</div>
      <div className="text-2xl font-display font-bold text-cmc-ink mt-1">{value}</div>
    </div>
  )
}

function SmallMetric({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="bg-cmc-cream rounded-xl p-3 flex items-center gap-3">
      <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-cmc-blue shrink-0">
        <Icon size={17} />
      </div>
      <div>
        <div className="text-xs text-cmc-ink/50">{label}</div>
        <div className="text-sm font-bold text-cmc-ink">{value}</div>
      </div>
    </div>
  )
}

export default function CaregiverHub() {
  const { patient, updatePatient, settings, updateSettings } = useApp()
  const {
    status, wearable, minutesInactive, alerts, location, acknowledge, resetAfterCheck, verificationState,
    liveTracking, liveLocation, startLiveLocationTracking, stopLiveLocationTracking, refreshLocation,
    alarmActive, stopAlarm,
    connectBand, connectBluetoothBand, connectPhoneSensor, disconnectBandNow,
    simulateMovement, simulateNoMovement, simulateInactivity, simulateHeartRate, simulateBattery,
    triggerVerification, simulateNoResponse, advanceReminder, triggerFinalAlert, resetSafetyDemo,
  } = useSafety()

  const [activeTab, setActiveTab] = useState<'overview' | 'device' | 'tasks' | 'profile'>('overview')
  const [tasks, setTasks] = useState<DailyTask[]>(() => getTasks())
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    time: '09:00',
    category: 'routine' as TaskCategory,
    priority: 'medium' as TaskPriority,
    isMedication: false,
    dosage: '',
  })
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [newQuestion, setNewQuestion] = useState({ question: '', answer: '' })

  const sessions = useMemo(() => getSessions(), [])
  const analytics = useMemo(() => computeAnalytics(sessions), [sessions])
  const completion = getCompletionPercent(tasks)

  const chartData = useMemo(() => {
    return [...sessions]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-10)
      .map((s, i) => ({ name: `#${i + 1}`, score: s.score, accuracy: s.accuracy }))
  }, [sessions])

  const activeAlert = alerts.find((a) => !a.acknowledged)
  const caregivers = [...patient.caregivers].sort((a, b) => a.priority - b.priority)

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!taskForm.title.trim()) return
    const updated = addTask({
      ...taskForm,
      status: 'pending',
      date: new Date().toISOString().slice(0, 10),
    })
    setTasks(updated)
    setTaskForm({
      title: '',
      description: '',
      time: '09:00',
      category: 'routine',
      priority: 'medium',
      isMedication: false,
      dosage: '',
    })
    setShowTaskForm(false)
  }

  const handleDeleteTask = (id: string) => {
    setTasks(deleteTask(id))
  }

  const handleAddQuestion = () => {
    if (!newQuestion.question.trim() || !newQuestion.answer.trim()) return
    const vq: VerificationQuestion = {
      id: generateId('vq'),
      question: newQuestion.question.trim(),
      answer: newQuestion.answer.trim(),
    }
    updatePatient({
      ...patient,
      verificationQuestions: [...patient.verificationQuestions, vq],
    })
    setNewQuestion({ question: '', answer: '' })
  }

  const handleDeleteQuestion = (id: string) => {
    updatePatient({
      ...patient,
      verificationQuestions: patient.verificationQuestions.filter((q) => q.id !== id),
    })
  }

  const handleSuggestQuestions = () => {
    const suggestions = generateSuggestedQuestions(patient)
    const existingQs = new Set(patient.verificationQuestions.map((q) => q.question.toLowerCase()))
    const unique = suggestions.filter((s) => !existingQs.has(s.question.toLowerCase()))
    if (unique.length > 0) {
      updatePatient({
        ...patient,
        verificationQuestions: [...patient.verificationQuestions, ...unique],
      })
    }
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Banner Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-cmc-sand/70 shadow-card">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-cmc-blue bg-cmc-blue/10 px-3 py-1 rounded-full">
            Caregiver Mission Control
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-cmc-ink mt-2">
            Caregiver Monitoring Hub
          </h1>
          <p className="text-sm text-cmc-ink/60 mt-0.5">
            Monitoring: <strong className="text-cmc-ink">{patient.fullName}</strong> (Age {patient.age}) &bull; Attending: <strong>Dr. Debabrata Barman</strong>
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            variant="secondary"
            size="md"
            icon={<Download size={16} />}
            onClick={() => {
              const rep = generateClinicalReport('demo-patient-001')
              downloadReportFile(rep)
            }}
          >
            Download Patient Report
          </Button>
          <StatusBadge status={status.status} size="lg" />
          {alarmActive && (
            <Button variant="danger" size="md" icon={<VolumeX size={16} />} onClick={stopAlarm}>
              Silence Alarm
            </Button>
          )}
        </div>
      </div>

      {/* 🚨 Active Safety Alert Banner */}
      {activeAlert && (
        <Card className="border-2 border-cmc-coral bg-cmc-coral/5 shadow-soft animate-gentle-pulse">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-extrabold text-cmc-coral uppercase tracking-wide">
                <AlertTriangle size={18} /> Patient Safety Alert Triggered
              </div>
              <h3 className="font-display text-xl font-bold text-cmc-ink">{patient.fullName}</h3>
              <p className="text-sm text-cmc-ink/75 font-medium">Reason: {activeAlert.reason}</p>
              <p className="text-xs text-cmc-ink/50">
                Last movement: <strong>{activeAlert.lastMovementMinutesAgo} minutes ago</strong> &bull; GPS Location:{' '}
                {activeAlert.locationAvailable ? 'Available' : 'Unavailable'}
              </p>
              {location && (
                <p className="text-xs font-mono text-cmc-blue">
                  📍 Coordinates: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                </p>
              )}
            </div>
            <div className="flex flex-wrap sm:flex-col gap-2 min-w-[190px]">
              {caregivers[0]?.phone && (
                <a href={`tel:${caregivers[0].phone}`}>
                  <Button variant="ghost" size="md" fullWidth icon={<Phone size={16} />}>
                    Call Caregiver ({caregivers[0].role})
                  </Button>
                </a>
              )}
              <Button
                variant="success"
                size="md"
                icon={<CheckCircle2 size={16} />}
                onClick={() => {
                  acknowledge(activeAlert.id)
                  resetAfterCheck()
                }}
              >
                Mark as Checked
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Navigation Tabs */}
      <div className="flex border-b border-cmc-sand">
        {[
          { key: 'overview', label: 'Overview & Analytics', icon: Activity },
          { key: 'device', label: 'Safety & Sensors', icon: Watch },
          { key: 'tasks', label: 'Routines & Medicines', icon: ListTodo },
          { key: 'profile', label: 'Profile & Memory Bank', icon: User },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key as any)}
            className={`flex items-center gap-2 px-5 py-3 font-bold text-sm border-b-2 transition-all ${
              activeTab === tab.key
                ? 'border-cmc-blue text-cmc-blue bg-white'
                : 'border-transparent text-cmc-ink/60 hover:text-cmc-ink hover:bg-cmc-cream/30'
            }`}
          >
            <tab.icon size={17} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Overview & Analytics */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Metric label="Cognitive Score" value={`${analytics.averageScore}/100`} />
            <Metric label="Average Accuracy" value={`${analytics.averageAccuracy}%`} />
            <Metric label="Daily Task Adherence" value={`${completion}%`} />
            <Metric label="Device Telemetry" value={wearable.connected ? `${wearable.battery ?? 80}% Battery` : 'Offline'} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="Cognitive Performance Trajectory" subtitle="Score and accuracy trends from recent sessions" />
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F3EEE3" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="score" stroke="#3E6E9E" strokeWidth={2.5} name="Score" />
                    <Line type="monotone" dataKey="accuracy" stroke="#4FA79A" strokeWidth={2.5} name="Accuracy %" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <CardHeader title="Live Telemetry" icon={<Activity size={18} />} />
              <div className="grid grid-cols-2 gap-3">
                <SmallMetric
                  icon={Heart}
                  label="Heart Rate"
                  value={wearable.connected && wearable.heartRate !== null ? `${wearable.heartRate} bpm` : 'Not available'}
                />
                <SmallMetric
                  icon={Footprints}
                  label="Steps Today"
                  value={wearable.connected && wearable.steps !== null ? String(wearable.steps) : 'Not available'}
                />
                <SmallMetric icon={Activity} label="Movement" value={wearable.connected ? wearable.movementState : '—'} />
                <SmallMetric
                  icon={Activity}
                  label="Last Movement"
                  value={wearable.connected ? `${minutesInactive} min ago` : '—'}
                />
              </div>
              <div className="mt-4 pt-3 border-t border-cmc-sand/60 flex items-center justify-between text-xs text-cmc-ink/60">
                <span>Source: <strong>{wearable.deviceName}</strong> ({wearable.source})</span>
                <span className={wearable.connected ? 'text-cmc-green font-bold' : 'text-cmc-ink/40'}>
                  {wearable.connected ? '● Live Sensor Feed' : '○ Standby'}
                </span>
              </div>
            </Card>
          </div>

          {/* Live Location Module */}
          <Card id="location-section">
            <CardHeader title="Patient Location Tracking" subtitle="Explicit on-demand GPS coordinates for safety monitoring" icon={<MapPin size={18} />} />
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-cmc-cream">
              <div>
                <p className="text-sm font-bold text-cmc-ink">
                  {liveLocation || location
                    ? `Lat: ${(liveLocation || location)?.latitude.toFixed(4)}, Lon: ${(liveLocation || location)?.longitude.toFixed(4)}`
                    : 'Location not yet acquired'}
                </p>
                <p className="text-xs text-cmc-ink/50 mt-0.5">Guwahati, Assam Region &bull; Accuracy: ~15m</p>
              </div>
              <div className="flex gap-2">
                {!liveTracking ? (
                  <Button size="md" variant="secondary" icon={<Navigation size={15} />} onClick={startLiveLocationTracking}>
                    Start Live Tracking
                  </Button>
                ) : (
                  <Button size="md" variant="ghost" onClick={stopLiveLocationTracking}>
                    Stop Live Tracking
                  </Button>
                )}
                <Button size="md" variant="ghost" onClick={refreshLocation}>
                  Refresh GPS
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Tab 2: Devices & Safety Simulator */}
      {activeTab === 'device' && (
        <div className="space-y-6">
          <Card>
            <CardHeader title="Connect Movement &amp; Health Sensors" subtitle="Select a hardware source to detect patient movement and inactivity." />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl border-2 border-cmc-sand bg-white space-y-3">
                <div className="w-10 h-10 rounded-full bg-cmc-teal/15 text-cmc-teal flex items-center justify-center">
                  <Smartphone size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-base text-cmc-ink">Phone Motion Sensor</h4>
                  <p className="text-xs text-cmc-ink/55 mt-1">
                    Uses phone accelerometer. Free, zero-hardware fallback for elderly patients.
                  </p>
                </div>
                <Button size="md" variant="secondary" fullWidth onClick={connectPhoneSensor}>
                  Use Phone Sensor
                </Button>
              </div>

              <div className="p-4 rounded-xl border-2 border-cmc-sand bg-white space-y-3">
                <div className="w-10 h-10 rounded-full bg-cmc-blue/15 text-cmc-blue flex items-center justify-center">
                  <Watch size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-base text-cmc-ink">CMC Demo Wearable</h4>
                  <p className="text-xs text-cmc-ink/55 mt-1">
                    Simulated smartband feed with realistic steps, heart rate, and movement.
                  </p>
                </div>
                <Button size="md" variant="primary" fullWidth onClick={connectBand}>
                  Use Demo Wearable
                </Button>
              </div>

              <div className="p-4 rounded-xl border-2 border-cmc-sand bg-white space-y-3">
                <div className="w-10 h-10 rounded-full bg-cmc-lavender/20 text-cmc-lavender flex items-center justify-center">
                  <Bluetooth size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-base text-cmc-ink">Bluetooth BLE Device</h4>
                  <p className="text-xs text-cmc-ink/55 mt-1">
                    Direct Web Bluetooth connection to standard Heart Rate &amp; Battery GATT devices.
                  </p>
                </div>
                <Button size="md" variant="ghost" fullWidth onClick={connectBluetoothBand}>
                  Scan Bluetooth
                </Button>
              </div>
            </div>

            {wearable.connected && (
              <div className="mt-4 pt-4 border-t border-cmc-sand flex items-center justify-between">
                <span className="text-sm text-cmc-ink/70">
                  Currently connected to: <strong>{wearable.deviceName}</strong> ({wearable.source})
                </span>
                <Button size="md" variant="ghost" onClick={disconnectBandNow}>
                  Disconnect Device
                </Button>
              </div>
            )}
          </Card>

          {/* ⏱️ Safety Threshold & Reminder Timing Adjustment */}
          <Card className="border-2 border-cmc-sand bg-white space-y-5">
            <CardHeader
              title="Reminder Timing & Inactivity Pacing Adjustment"
              subtitle="Configure how long before check-ins trigger and the pacing between verification reminders."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
              {/* 1. Inactivity Threshold */}
              <div className="space-y-3 p-4 rounded-xl bg-cmc-cream/60 border border-cmc-sand/70">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-cmc-ink">Inactivity Alert Threshold</label>
                  <span className="text-xs font-mono font-bold text-cmc-blue bg-white px-2.5 py-1 rounded-lg border border-cmc-sand">
                    {settings.inactivityThresholdMinutes} Minutes
                  </span>
                </div>
                <p className="text-xs text-cmc-ink/55">
                  How many minutes of no physical movement before CMC prompts the patient with a memory check-in.
                </p>

                {/* Preset Buttons */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {[15, 30, 45, 60, 90].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => updateSettings({ inactivityThresholdMinutes: mins })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        settings.inactivityThresholdMinutes === mins
                          ? 'bg-cmc-blue text-white shadow-sm'
                          : 'bg-white text-cmc-ink/70 border border-cmc-sand hover:border-cmc-blue/50'
                      }`}
                    >
                      {mins} min
                    </button>
                  ))}
                </div>

                <div className="pt-2">
                  <input
                    type="range"
                    min={5}
                    max={120}
                    step={5}
                    value={settings.inactivityThresholdMinutes}
                    onChange={(e) => updateSettings({ inactivityThresholdMinutes: Number(e.target.value) })}
                    className="w-full accent-cmc-blue"
                  />
                  <div className="flex justify-between text-[11px] text-cmc-ink/40 font-mono">
                    <span>5 min</span>
                    <span>60 min (Default)</span>
                    <span>120 min</span>
                  </div>
                </div>
              </div>

              {/* 2. Reminder Interval Pacing */}
              <div className="space-y-3 p-4 rounded-xl bg-cmc-cream/60 border border-cmc-sand/70">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-cmc-ink">Reminder Interval Duration</label>
                  <span className="text-xs font-mono font-bold text-cmc-teal bg-white px-2.5 py-1 rounded-lg border border-cmc-sand">
                    {Math.round(settings.reminderIntervalSeconds / 60)} Min ({settings.reminderIntervalSeconds}s)
                  </span>
                </div>
                <p className="text-xs text-cmc-ink/55">
                  Delay between Reminder 1 &rarr; Reminder 2 &rarr; Reminder 3 before escalating to the loud emergency siren.
                </p>

                {/* Preset Buttons */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    { label: '1 min', sec: 60 },
                    { label: '3 min', sec: 180 },
                    { label: '5 min (Default)', sec: 300 },
                    { label: '10 min', sec: 600 },
                  ].map((preset) => (
                    <button
                      key={preset.sec}
                      type="button"
                      onClick={() => updateSettings({ reminderIntervalSeconds: preset.sec })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        settings.reminderIntervalSeconds === preset.sec
                          ? 'bg-cmc-teal text-white shadow-sm'
                          : 'bg-white text-cmc-ink/70 border border-cmc-sand hover:border-cmc-teal/50'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="pt-2">
                  <input
                    type="range"
                    min={30}
                    max={600}
                    step={30}
                    value={settings.reminderIntervalSeconds}
                    onChange={(e) => updateSettings({ reminderIntervalSeconds: Number(e.target.value) })}
                    className="w-full accent-cmc-teal"
                  />
                  <div className="flex justify-between text-[11px] text-cmc-ink/40 font-mono">
                    <span>30 sec</span>
                    <span>5 min (Default)</span>
                    <span>10 min</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Demo Pacing Switch */}
            <div className="p-3.5 rounded-xl bg-cmc-sand/30 border border-cmc-sand flex items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-cmc-ink block">Fast 5-Second Demo Testing Mode</span>
                <span className="text-[11px] text-cmc-ink/50">
                  Overrides production interval with 5-second reminders to quickly demo the full escalation chain.
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={settings.demoModeTimeScale}
                  onChange={(e) => updateSettings({ demoModeTimeScale: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-cmc-sand peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cmc-blue"></div>
              </label>
            </div>
          </Card>

          {/* Interactive Fast Demo Controls */}
          <Card className="border-2 border-cmc-blue/30 bg-cmc-blue-light/5">
            <CardHeader
              title="2-Minute Interactive Safety Demo Simulator"
              subtitle="Test the entire inactivity detection, reminder escalation, and alarm siren chain right in your browser."
              icon={<Sparkles size={18} className="text-cmc-blue" />}
            />
            <div className="flex flex-wrap gap-2.5 pt-2">
              <Button size="md" variant="secondary" onClick={() => simulateInactivity(60)}>
                Simulate 60m Inactivity
              </Button>
              <Button size="md" variant="ghost" onClick={triggerVerification}>
                Trigger Question Pop-up
              </Button>
              <Button size="md" variant="ghost" onClick={advanceReminder}>
                Advance Next Reminder
              </Button>
              <Button size="md" variant="danger" onClick={triggerFinalAlert}>
                Trigger Emergency Siren
              </Button>
              <Button size="md" variant="ghost" onClick={simulateMovement}>
                Simulate Motion
              </Button>
              <Button size="md" variant="ghost" icon={<RotateCcw size={15} />} onClick={resetSafetyDemo}>
                Reset Demo
              </Button>
            </div>
            <div className="mt-4 pt-3 border-t border-cmc-sand/50 flex items-center justify-between text-xs text-cmc-ink/60">
              <span>Verification State: <strong className="capitalize">{verificationState.replace('_', ' ')}</strong></span>
              <label className="flex items-center gap-2 cursor-pointer font-bold text-cmc-blue">
                <input
                  type="checkbox"
                  checked={settings.demoModeTimeScale}
                  onChange={(e) => updateSettings({ demoModeTimeScale: e.target.checked })}
                  className="rounded text-cmc-blue"
                />
                Fast 5-Second Demo Reminders
              </label>
            </div>
          </Card>
        </div>
      )}

      {/* Tab 3: Tasks & Medication Manager */}
      {activeTab === 'tasks' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-cmc-ink">Patient Daily Care Plan</h2>
              <p className="text-xs text-cmc-ink/50">Manage scheduled daily routines and medication timings.</p>
            </div>
            <Button size="md" variant="primary" icon={<Plus size={16} />} onClick={() => setShowTaskForm(true)}>
              Add New Routine / Medicine
            </Button>
          </div>

          {showTaskForm && (
            <Card className="border-2 border-cmc-blue bg-white">
              <h3 className="font-display text-lg font-bold text-cmc-ink mb-3">Add Care Activity / Medication</h3>
              <form onSubmit={handleSaveTask} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-cmc-ink/60 block mb-1">Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Morning Blood Pressure Medicine"
                      value={taskForm.title}
                      onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                      className="w-full border-2 border-cmc-sand rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-cmc-ink/60 block mb-1">Time</label>
                    <input
                      type="time"
                      value={taskForm.time}
                      onChange={(e) => setTaskForm({ ...taskForm, time: e.target.value })}
                      className="w-full border-2 border-cmc-sand rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-cmc-ink/60 block mb-1">Category</label>
                    <select
                      value={taskForm.category}
                      onChange={(e) => setTaskForm({ ...taskForm, category: e.target.value as any })}
                      className="w-full border-2 border-cmc-sand rounded-xl px-3 py-2 text-sm"
                    >
                      <option value="routine">Routine</option>
                      <option value="medication">Medication</option>
                      <option value="cognitive">Cognitive Exercise</option>
                      <option value="meal">Meal</option>
                      <option value="physical">Physical Walk</option>
                      <option value="recall">Memory Recall</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-cmc-ink/60 block mb-1">Medication Dosage (if applicable)</label>
                    <input
                      type="text"
                      placeholder="e.g. 1 Tablet (Donepezil 5mg)"
                      value={taskForm.dosage}
                      onChange={(e) => setTaskForm({ ...taskForm, dosage: e.target.value, isMedication: true })}
                      className="w-full border-2 border-cmc-sand rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-cmc-ink/60 block mb-1">Description / Notes</label>
                  <input
                    type="text"
                    placeholder="e.g. Take with warm water after light meal"
                    value={taskForm.description}
                    onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                    className="w-full border-2 border-cmc-sand rounded-xl px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button size="md" variant="ghost" onClick={() => setShowTaskForm(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="md" variant="primary">
                    Save to Patient Checklist
                  </Button>
                </div>
              </form>
            </Card>
          )}

          <div className="space-y-2.5">
            {tasks.map((t) => (
              <div key={t.id} className="p-4 bg-white rounded-xl border border-cmc-sand/70 shadow-sm flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${t.isMedication ? 'bg-cmc-blue/15 text-cmc-blue' : 'bg-cmc-cream text-cmc-ink/60'}`}>
                    {t.isMedication ? <Pill size={17} /> : <CheckCircle2 size={17} />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-cmc-ink">{t.title}</span>
                      {t.isMedication && <span className="text-xs px-2 py-0.5 rounded-full bg-cmc-blue/10 text-cmc-blue font-semibold">{t.dosage || 'Medicine'}</span>}
                      <span className={`text-xs px-2 py-0.5 rounded-full ${t.status === 'completed' ? 'bg-cmc-green/15 text-cmc-green font-bold' : 'bg-cmc-sand/60 text-cmc-ink/50'}`}>
                        {t.status === 'completed' ? 'Completed' : 'Pending'}
                      </span>
                    </div>
                    <p className="text-xs text-cmc-ink/50 mt-0.5">{t.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-cmc-ink/40">{t.time}</span>
                  <button type="button" onClick={() => handleDeleteTask(t.id)} className="text-cmc-ink/30 hover:text-cmc-coral">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Profile & Verification Question Bank */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Personal Verification Question Bank"
              subtitle="Questions used during inactivity checks. Built solely from information you provide."
              icon={<Sparkles size={18} className="text-cmc-teal" />}
            />
            <div className="flex justify-end pt-1">
              <Button size="md" variant="ghost" icon={<Sparkles size={15} />} onClick={handleSuggestQuestions}>
                Auto-Suggest from Profile
              </Button>
            </div>

            <div className="space-y-3 pt-3">
              {patient.verificationQuestions.map((q) => (
                <div key={q.id} className="p-3.5 bg-cmc-cream rounded-xl flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-cmc-ink">Q: {q.question}</p>
                    <p className="text-xs text-cmc-teal font-semibold mt-0.5">Expected Answer: {q.answer}</p>
                  </div>
                  <button type="button" onClick={() => handleDeleteQuestion(q.id)} className="text-cmc-ink/30 hover:text-cmc-coral">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-cmc-sand grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Question (e.g. What is your daughter's name?)"
                value={newQuestion.question}
                onChange={(e) => setNewQuestion({ ...newQuestion, question: e.target.value })}
                className="border-2 border-cmc-sand rounded-xl px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Answer (e.g. Priya)"
                  value={newQuestion.answer}
                  onChange={(e) => setNewQuestion({ ...newQuestion, answer: e.target.value })}
                  className="w-full border-2 border-cmc-sand rounded-xl px-3 py-2 text-sm"
                />
                <Button size="md" variant="primary" onClick={handleAddQuestion}>
                  Add
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
