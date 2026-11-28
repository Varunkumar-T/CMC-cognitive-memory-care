import React, { useEffect, useState } from 'react'
import { Puzzle, RefreshCw } from 'lucide-react'
import { Circle, Square, Triangle, Star, Heart } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { GameResultsCard } from '../../components/GameResultsCard'
import { addSession } from '../../services/gameSessionStorage'
import { classifyPerformance } from '../../services/cognitiveAnalytics'
import type { GameSession } from '../../types'

const SHAPES = [Circle, Square, Triangle, Star, Heart]
const COLORS = ['#3E6E9E', '#4FA79A', '#8E86C9', '#5FA777', '#D99A3D']
const GRID_SIZE = 9
const TOTAL_ROUNDS = 6

interface RoundData {
  shapeIndex: number
  colorIndex: number
  oddCell: number
  oddIsShape: boolean
}

function buildRound(): RoundData {
  const shapeIndex = Math.floor(Math.random() * SHAPES.length)
  const colorIndex = Math.floor(Math.random() * COLORS.length)
  const oddCell = Math.floor(Math.random() * GRID_SIZE)
  const oddIsShape = Math.random() > 0.5
  return { shapeIndex, colorIndex, oddCell, oddIsShape }
}

export default function PatternRecognition() {
  const [round, setRound] = useState(0)
  const [data, setData] = useState<RoundData>(() => buildRound())
  const [correct, setCorrect] = useState(0)
  const [attempts, setAttempts] = useState(0)
  const [startTime, setStartTime] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null)
  const [session, setSession] = useState<GameSession | null>(null)
  const [started, setStarted] = useState(false)

  const start = () => {
    setStarted(true)
    setStartTime(Date.now())
    setRound(1)
    setCorrect(0)
    setAttempts(0)
    setData(buildRound())
    setSession(null)
  }

  const handleCellTap = (cellIndex: number) => {
    if (feedback) return
    setAttempts((a) => a + 1)
    const isCorrect = cellIndex === data.oddCell
    setFeedback(isCorrect ? 'correct' : 'incorrect')
    if (isCorrect) setCorrect((c) => c + 1)

    window.setTimeout(() => {
      setFeedback(null)
      const nextRound = round + 1
      if (nextRound > TOTAL_ROUNDS) {
        finish(isCorrect ? correct + 1 : correct, attempts + 1)
      } else {
        setRound(nextRound)
        setData(buildRound())
      }
    }, 600)
  }

  const finish = (finalCorrect: number, finalAttempts: number) => {
    const accuracy = finalAttempts > 0 ? Math.round((finalCorrect / finalAttempts) * 100) : 0
    const completionTimeSeconds = startTime ? Math.round((Date.now() - startTime) / 1000) : 0
    const score = Math.max(0, Math.min(100, Math.round((finalCorrect / TOTAL_ROUNDS) * 100)))
    const performance = classifyPerformance(accuracy)
    const newSession: Omit<GameSession, 'id'> = {
      gameId: 'pattern-recognition',
      date: new Date().toISOString(),
      score,
      accuracy,
      attempts: finalAttempts,
      correctMatches: finalCorrect,
      incorrectMatches: finalAttempts - finalCorrect,
      completionTimeSeconds,
      difficulty: 'MEDIUM',
      performance,
    }
    addSession(newSession)
    setSession({ ...newSession, id: 'temp' })
  }

  if (session) {
    return <div className="py-6"><GameResultsCard session={session} onRestart={start} /></div>
  }

  const ShapeIcon = SHAPES[data.shapeIndex]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-cmc-ink flex items-center gap-2">
          <Puzzle className="text-cmc-lavender" size={26} /> Pattern Recognition
        </h1>
        <p className="text-cmc-ink/55 mt-1">Find the one shape that's different from the rest.</p>
      </div>

      {!started ? (
        <Card className="text-center py-10">
          <p className="text-cmc-ink/60 mb-5">{TOTAL_ROUNDS} rounds — tap the odd one out.</p>
          <Button size="lg" onClick={start}>Start Game</Button>
        </Card>
      ) : (
        <>
          <div className="text-center text-sm text-cmc-ink/50">Round {Math.min(round, TOTAL_ROUNDS)} of {TOTAL_ROUNDS}</div>
          <div className={`grid grid-cols-3 gap-4 max-w-sm mx-auto p-5 rounded-xl2 ${feedback === 'correct' ? 'bg-cmc-green-light/20' : feedback === 'incorrect' ? 'bg-cmc-coral/10' : 'bg-cmc-cream'}`}>
            {Array.from({ length: GRID_SIZE }).map((_, i) => {
              const isOdd = i === data.oddCell
              const shapeIdx = isOdd && data.oddIsShape ? (data.shapeIndex + 1) % SHAPES.length : data.shapeIndex
              const colorIdx = isOdd && !data.oddIsShape ? (data.colorIndex + 1) % COLORS.length : data.colorIndex
              const Icon = SHAPES[shapeIdx]
              return (
                <button
                  key={i}
                  onClick={() => handleCellTap(i)}
                  className="aspect-square bg-white rounded-xl shadow-card flex items-center justify-center hover:scale-105 transition-transform"
                  aria-label={`Shape ${i + 1}`}
                >
                  <Icon size={32} color={COLORS[colorIdx]} fill={COLORS[colorIdx]} />
                </button>
              )
            })}
          </div>
          <div className="text-center">
            <Button variant="ghost" icon={<RefreshCw size={16} />} onClick={start}>Restart</Button>
          </div>
        </>
      )}
    </div>
  )
}
