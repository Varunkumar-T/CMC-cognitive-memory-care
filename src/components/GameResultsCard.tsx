import React from 'react'
import { Link } from 'react-router-dom'
import { Trophy, RotateCcw, LineChart } from 'lucide-react'
import { Card } from './ui/Card'
import { Button } from './ui/Button'
import { PerformanceBadge } from './ui/StatusBadge'
import type { GameSession } from '../types'

export function GameResultsCard({ session, onRestart }: { session: GameSession; onRestart: () => void }) {
  return (
    <Card className="max-w-lg mx-auto text-center animate-fade-up">
      <div className="w-16 h-16 rounded-full bg-cmc-green-light/40 mx-auto flex items-center justify-center mb-3 animate-success-bloom">
        <Trophy size={30} className="text-cmc-green" />
      </div>
      <h2 className="font-display text-2xl font-bold text-cmc-ink">Session Complete</h2>
      <div className="mt-2"><PerformanceBadge performance={session.performance} /></div>

      <div className="grid grid-cols-2 gap-3 mt-6 text-left">
        <Stat label="Memory Score" value={String(session.score)} />
        <Stat label="Accuracy" value={`${session.accuracy}%`} />
        <Stat label="Attempts" value={String(session.attempts)} />
        <Stat label="Completion Time" value={`${session.completionTimeSeconds}s`} />
        <Stat label="Pairs / Correct" value={String(session.correctMatches)} />
        <Stat label="Difficulty" value={session.difficulty} />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mt-7">
        <Button fullWidth icon={<RotateCcw size={18} />} onClick={onRestart}>Play Again</Button>
        <Link to="/progress" className="w-full">
          <Button fullWidth variant="ghost" icon={<LineChart size={18} />}>View Progress</Button>
        </Link>
      </div>
    </Card>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-cmc-cream rounded-xl p-3">
      <div className="text-lg font-bold text-cmc-ink">{value}</div>
      <div className="text-xs text-cmc-ink/50">{label}</div>
    </div>
  )
}
