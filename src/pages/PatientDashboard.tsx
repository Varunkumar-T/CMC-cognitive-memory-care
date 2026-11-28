import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Brain, Gamepad2, Flame, Watch, ListChecks, Play, Clock } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { StatusBadge } from '../components/ui/StatusBadge'
import { useApp } from '../context/AppContext'
import { useSafety } from '../context/SafetyContext'
import { getSessions } from '../services/gameSessionStorage'
import { getTasks, getCompletionPercent } from '../services/taskStorage'
import { computeAnalytics } from '../services/cognitiveAnalytics'

function StatTile({ label, value, icon: Icon }: { label: string; value: string; icon: any }) {
  return (
    <div className="bg-cmc-cream rounded-xl p-4 flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-cmc-blue shrink-0">
        <Icon size={19} />
      </div>
      <div>
        <div className="text-xl font-bold text-cmc-ink leading-tight">{value}</div>
        <div className="text-xs text-cmc-ink/55">{label}</div>
      </div>
    </div>
  )
}

export default function PatientDashboard() {
  const { patient, t } = useApp()
  const { status, minutesInactive, wearable } = useSafety()
  const sessions = useMemo(() => getSessions(), [])
  const tasks = useMemo(() => getTasks(), [])
  const analytics = useMemo(() => computeAnalytics(sessions), [sessions])
  const completion = getCompletionPercent(tasks)

  const hour = new Date().getHours()
  const greeting = hour < 12 ? t('goodMorning') : hour < 17 ? t('goodAfternoon') : t('goodEvening')

  const upcomingTasks = tasks.filter((t) => t.status === 'pending').slice(0, 4)
  const recentSessions = sessions.slice(0, 3)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-cmc-ink">
            {greeting}, {patient.fullName.split(' ')[0]} 👋
          </h1>
          <p className="text-cmc-ink/55 mt-1">Here's how things look today.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-cmc-ink/50">{t('todaysStatus')}</span>
          <StatusBadge status={status.status} size="lg" />
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile label="Memory Score" value={`${analytics.averageScore || 0}/100`} icon={Brain} />
        <StatTile label="Games Completed" value={String(analytics.gamesCompleted)} icon={Gamepad2} />
        <StatTile label="Average Accuracy" value={`${analytics.averageAccuracy}%`} icon={Brain} />
        <StatTile label="Current Streak" value={`${analytics.currentStreak} Days`} icon={Flame} />
        <StatTile label="Last Movement" value={wearable.connected ? `${minutesInactive} min ago` : 'Wearable offline'} icon={Watch} />
        <StatTile label="Daily Task Completion" value={`${completion}%`} icon={ListChecks} />
      </div>

      <Card className="bg-gradient-to-br from-cmc-blue to-cmc-blue-dark text-white">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="text-cmc-blue-light text-sm font-medium mb-1">Today's Cognitive Activity</p>
            <h2 className="font-display text-2xl font-bold">Memory Match</h2>
            <p className="text-white/70 text-sm mt-1">A calm 4×4 card-matching exercise in the Memory Garden.</p>
          </div>
          <Link to="/games/memory-match">
            <Button variant="success" size="lg" icon={<Play size={20} />}>
              Start Activity
            </Button>
          </Link>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-lg text-cmc-ink">Today's Tasks</h3>
            <Link to="/tasks" className="text-sm text-cmc-blue font-medium hover:underline">View all</Link>
          </div>
          {upcomingTasks.length === 0 ? (
            <p className="text-sm text-cmc-ink/50">All tasks are complete for today. Nicely done.</p>
          ) : (
            <ul className="space-y-3">
              {upcomingTasks.map((task) => (
                <li key={task.id} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-cmc-cream flex items-center justify-center text-cmc-blue shrink-0">
                    <Clock size={16} />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-cmc-ink text-sm">{task.title}</p>
                    <p className="text-xs text-cmc-ink/50">{task.time}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-lg text-cmc-ink">Recent Activity</h3>
            <Link to="/progress" className="text-sm text-cmc-blue font-medium hover:underline">View progress</Link>
          </div>
          {recentSessions.length === 0 ? (
            <p className="text-sm text-cmc-ink/50">No sessions recorded yet. Start a game to see history here.</p>
          ) : (
            <ul className="space-y-3">
              {recentSessions.map((s) => (
                <li key={s.id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-cmc-ink">{s.gameId.replace('-', ' ')}</p>
                    <p className="text-xs text-cmc-ink/50">{new Date(s.date).toLocaleString()}</p>
                  </div>
                  <span className="font-semibold text-cmc-blue">{s.score} pts</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display font-semibold text-lg text-cmc-ink mb-1">Wearable Status</h3>
            <p className="text-sm text-cmc-ink/50">
              {wearable.connected ? `${wearable.deviceName} connected.` : 'No wearable connected.'}
            </p>
          </div>
          <Link to="/wearable">
            <Button variant="ghost" icon={<Watch size={18} />}>Manage Band</Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}
