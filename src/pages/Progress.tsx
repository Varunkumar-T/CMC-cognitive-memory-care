import React, { useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar } from 'recharts'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { Card, CardHeader } from '../components/ui/Card'
import { PerformanceBadge } from '../components/ui/StatusBadge'
import { getSessions } from '../services/gameSessionStorage'
import { computeAnalytics } from '../services/cognitiveAnalytics'
import { getTasks, getCompletionPercent } from '../services/taskStorage'

const TREND_ICON = { IMPROVING: TrendingUp, STABLE: Minus, 'NEEDS PRACTICE': TrendingDown }
const TREND_COLOR = { IMPROVING: 'text-cmc-green', STABLE: 'text-cmc-blue', 'NEEDS PRACTICE': 'text-cmc-amber' }

export default function ProgressPage() {
  const sessions = useMemo(() => getSessions(), [])
  const analytics = useMemo(() => computeAnalytics(sessions), [sessions])
  const tasks = useMemo(() => getTasks(), [])
  const completion = getCompletionPercent(tasks)

  const chartData = [...sessions]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map((s, i) => ({ name: `#${i + 1}`, score: s.score, accuracy: s.accuracy }))

  const TrendIcon = TREND_ICON[analytics.trend]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-cmc-ink">Progress</h1>
        <p className="text-cmc-ink/55 mt-1">A transparent view of recorded session history.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MiniStat label="Current Score" value={analytics.averageScore} />
        <MiniStat label="Average Accuracy" value={`${analytics.averageAccuracy}%`} />
        <MiniStat label="Best Score" value={analytics.bestScore} />
        <MiniStat label="Best Time" value={analytics.bestTimeSeconds !== null ? `${analytics.bestTimeSeconds}s` : '—'} />
        <MiniStat label="Games Completed" value={analytics.gamesCompleted} />
        <MiniStat label="Current Streak" value={`${analytics.currentStreak} days`} />
      </div>

      <Card>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <span className="inline-block text-[11px] font-bold tracking-wide uppercase text-cmc-blue/60 mb-1">Prototype Cognitive Analytics</span>
            <div className={`flex items-center gap-2 font-semibold ${TREND_COLOR[analytics.trend]}`}>
              <TrendIcon size={18} /> {analytics.trend}
            </div>
            <p className="text-sm text-cmc-ink/60 mt-2 max-w-xl">{analytics.insight}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-cmc-ink/50">Recommended Difficulty</p>
            <p className="font-display text-xl font-bold text-cmc-blue">{analytics.recommendedDifficulty}</p>
          </div>
        </div>
        <p className="text-[11px] text-cmc-ink/40 mt-4 border-t border-cmc-sand pt-3">
          This is transparent, rule-based prototype logic derived only from this patient's own recorded sessions.
          It is not clinically validated and makes no medical claims.
        </p>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Memory Score Over Time" />
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3EEE3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#8A8F99" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="#8A8F99" />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#3E6E9E" strokeWidth={3} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title="Accuracy Over Time" />
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3EEE3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#8A8F99" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="#8A8F99" />
                <Tooltip />
                <Line type="monotone" dataKey="accuracy" stroke="#4FA79A" strokeWidth={3} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Daily Task Completion" subtitle={`${completion}% complete today`} />
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[{ name: 'Today', completion }]} layout="vertical">
              <XAxis type="number" domain={[0, 100]} hide />
              <YAxis type="category" dataKey="name" hide />
              <Tooltip />
              <Bar dataKey="completion" fill="#5FA777" radius={[8, 8, 8, 8]} barSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card padded={false}>
        <div className="p-5 sm:p-6 pb-0">
          <CardHeader title="Session History" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-cmc-ink/50 border-b border-cmc-sand">
                <th className="px-6 py-2 font-medium">Date</th>
                <th className="px-4 py-2 font-medium">Game</th>
                <th className="px-4 py-2 font-medium">Score</th>
                <th className="px-4 py-2 font-medium">Accuracy</th>
                <th className="px-4 py-2 font-medium">Time</th>
                <th className="px-4 py-2 font-medium">Performance</th>
              </tr>
            </thead>
            <tbody>
              {sessions.length === 0 && (
                <tr><td colSpan={6} className="text-center py-8 text-cmc-ink/40">No sessions recorded yet.</td></tr>
              )}
              {sessions.map((s) => (
                <tr key={s.id} className="border-b border-cmc-sand/60 last:border-0">
                  <td className="px-6 py-3">{new Date(s.date).toLocaleDateString()}</td>
                  <td className="px-4 py-3 capitalize">{s.gameId.replace('-', ' ')}</td>
                  <td className="px-4 py-3 font-semibold">{s.score}</td>
                  <td className="px-4 py-3">{s.accuracy}%</td>
                  <td className="px-4 py-3">{s.completionTimeSeconds}s</td>
                  <td className="px-4 py-3"><PerformanceBadge performance={s.performance} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: string | number }) {
  return (
    <Card className="text-center">
      <div className="font-display text-2xl font-bold text-cmc-blue">{value}</div>
      <div className="text-xs text-cmc-ink/50 mt-1">{label}</div>
    </Card>
  )
}
