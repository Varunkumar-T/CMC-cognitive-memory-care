import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Brain,
  Flame,
  CheckCircle2,
  Clock,
  PhoneCall,
  Pill,
  Gamepad2,
  Heart,
  Volume2,
  AlertTriangle,
  Sparkles,
} from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { useApp } from '../../context/AppContext'
import { useSafety } from '../../context/SafetyContext'
import { getTasks, toggleTaskComplete } from '../../services/taskStorage'
import { getSessions } from '../../services/gameSessionStorage'
import { computeAnalytics } from '../../services/cognitiveAnalytics'
import type { DailyTask } from '../../types'

export default function PatientDashboard() {
  const { patient, t } = useApp()
  const { status, triggerSosAlert, alarmActive } = useSafety()
  const [tasks, setTasks] = useState<DailyTask[]>(() => getTasks())
  const [sosTriggered, setSosTriggered] = useState(false)

  const sessions = useMemo(() => getSessions(), [])
  const analytics = useMemo(() => computeAnalytics(sessions), [sessions])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? t('goodMorning') : hour < 17 ? t('goodAfternoon') : t('goodEvening')
  const primaryCaregiver = patient.caregivers[0]

  const handleToggleTask = (id: string) => {
    const updated = toggleTaskComplete(id)
    setTasks(updated)
  }

  const handleSosClick = () => {
    setSosTriggered(true)
    triggerSosAlert()
    if (primaryCaregiver?.phone) {
      window.location.href = `tel:${primaryCaregiver.phone}`
    }
  }

  const completedTasks = tasks.filter((t) => t.status === 'completed')

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Patient Greeting & Status */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-card border border-cmc-sand/70 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-cmc-teal bg-cmc-teal/10 px-3 py-1 rounded-full">
            {t('patientCompanion')}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-cmc-ink mt-2">
            {greeting}, {patient.fullName.split(' ')[0]} 👋
          </h1>
          <p className="text-base text-cmc-ink/60 mt-1">
            {t('safeAndMonitored')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cmc-cream text-cmc-ink/75 font-semibold text-sm">
            <Flame className="text-cmc-coral" size={18} />
            <span>{analytics.currentStreak} {t('dayStreak')}</span>
          </div>
          <StatusBadge status={status.status} size="lg" />
        </div>
      </div>

      {/* 🆘 Big Red Emergency SOS Card */}
      <div
        className={`rounded-2xl p-6 border-2 transition-all ${
          sosTriggered || alarmActive
            ? 'bg-cmc-coral text-white border-cmc-coral shadow-lg animate-gentle-pulse'
            : 'bg-cmc-coral/10 border-cmc-coral/30 hover:border-cmc-coral text-cmc-ink'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 ${
                sosTriggered || alarmActive ? 'bg-white text-cmc-coral' : 'bg-cmc-coral text-white'
              }`}
            >
              <PhoneCall size={26} />
            </div>
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-bold">
                {sosTriggered || alarmActive ? 'Calling Your Caregiver...' : t('needHelpCall')}
              </h3>
              <p
                className={`text-sm mt-0.5 ${
                  sosTriggered || alarmActive ? 'text-white/90' : 'text-cmc-ink/70'
                }`}
              >
                {t('directContactTo')}{' '}
                <strong>{primaryCaregiver?.name || 'Primary Caregiver'}</strong> ({primaryCaregiver?.phone || 'Emergency'})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSosClick}
            className={`px-6 py-3.5 rounded-xl font-bold text-base sm:text-lg transition-transform active:scale-95 shadow-md flex items-center gap-2 ${
              sosTriggered || alarmActive
                ? 'bg-white text-cmc-coral hover:bg-white/90'
                : 'bg-cmc-coral text-white hover:bg-cmc-coral-dark'
            }`}
          >
            <AlertTriangle size={20} />
            {sosTriggered || alarmActive ? 'SOS Active' : t('emergencySos')}
          </button>
        </div>
      </div>

      {/* Brain Game Action Banner */}
      <div className="bg-gradient-to-r from-cmc-blue to-cmc-teal rounded-2xl p-6 text-white flex flex-wrap items-center justify-between gap-4 shadow-card">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/80">
            <Sparkles size={16} /> {t('recommendedActivity')}
          </div>
          <h2 className="font-display text-2xl font-bold">{t('todaysMemorySession')}</h2>
          <p className="text-white/80 text-sm max-w-lg">
            {t('memoryGameDesc')}
          </p>
        </div>
        <Link to="/games/memory-match">
          <Button variant="ghost" size="lg" className="!bg-white !text-cmc-blue hover:!bg-white/90 font-bold">
            {t('playGameNow')}
          </Button>
        </Link>
      </div>

      {/* Routine & Medication Checklist */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-cmc-ink flex items-center gap-2">
            <Clock size={22} className="text-cmc-blue" />
            {t('todaysRoutinesAndMeds')}
          </h2>
          <span className="text-sm font-semibold text-cmc-ink/50">
            {completedTasks.length} / {tasks.length} {t('completedOf')}
          </span>
        </div>

        <div className="space-y-3">
          {tasks.map((task) => {
            const isDone = task.status === 'completed'
            return (
              <div
                key={task.id}
                onClick={() => handleToggleTask(task.id)}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex items-center justify-between gap-4 ${
                  isDone
                    ? 'bg-cmc-green-light/15 border-cmc-green/40 opacity-70'
                    : task.isMedication
                    ? 'bg-cmc-blue-light/10 border-cmc-blue/40 shadow-sm hover:border-cmc-blue'
                    : 'bg-white border-cmc-sand hover:border-cmc-sand/80 shadow-sm'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center border-2 transition-all ${
                      isDone
                        ? 'bg-cmc-green border-cmc-green text-white'
                        : 'border-cmc-sand bg-white text-transparent'
                    }`}
                  >
                    <CheckCircle2 size={18} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-base font-bold ${isDone ? 'line-through text-cmc-ink/50' : 'text-cmc-ink'}`}>
                        {task.title}
                      </span>
                      {task.isMedication && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-cmc-blue/15 text-cmc-blue">
                          <Pill size={12} /> {task.dosage || 'Medicine'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-cmc-ink/55 mt-0.5">{task.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-bold text-cmc-ink/40 font-mono">{task.time}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleToggleTask(task.id)
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      isDone
                        ? 'bg-cmc-green/20 text-cmc-green'
                        : task.isMedication
                        ? 'bg-cmc-blue text-white hover:bg-cmc-blue-dark'
                        : 'bg-cmc-sand/60 text-cmc-ink/70 hover:bg-cmc-sand'
                    }`}
                  >
                    {isDone ? t('doneCheck') : task.isMedication ? t('markTaken') : t('markDone')}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
