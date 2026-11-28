import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Sprout, Timer, Target, RefreshCw } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { GameResultsCard } from '../../components/GameResultsCard'
import { addSession } from '../../services/gameSessionStorage'
import { classifyPerformance } from '../../services/cognitiveAnalytics'
import type { Difficulty, GameSession } from '../../types'

const SYMBOLS = ['🌳', '🌸', '⭐', '☀️', '🍎', '🐦', '🌈', '🌙']

interface CardState {
  id: number
  symbol: string
  flipped: boolean
  matched: boolean
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function buildBoard(): CardState[] {
  const pairs = shuffle([...SYMBOLS, ...SYMBOLS])
  return pairs.map((symbol, id) => ({ id, symbol, flipped: false, matched: false }))
}

const DIFFICULTY_POINTS: Record<Difficulty, number> = { EASY: 10, MEDIUM: 14, HARD: 18 }

export default function MemoryMatch() {
  const [difficulty, setDifficulty] = useState<Difficulty>('MEDIUM')
  const [cards, setCards] = useState<CardState[]>(() => buildBoard())
  const [selected, setSelected] = useState<number[]>([])
  const [attempts, setAttempts] = useState(0)
  const [correctMatches, setCorrectMatches] = useState(0)
  const [incorrectMatches, setIncorrectMatches] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [started, setStarted] = useState(false)
  const [locked, setLocked] = useState(false)
  const [session, setSession] = useState<GameSession | null>(null)
  const timerRef = useRef<number | null>(null)

  const matchedCount = cards.filter((c) => c.matched).length
  const isComplete = matchedCount === cards.length

  useEffect(() => {
    if (started && !isComplete) {
      timerRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    }
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
    }
  }, [started, isComplete])

  useEffect(() => {
    if (isComplete && started && !session) {
      if (timerRef.current) window.clearInterval(timerRef.current)
      const accuracy = attempts > 0 ? Math.round((correctMatches / attempts) * 100) : 100
      const basePoints = DIFFICULTY_POINTS[difficulty] * (cards.length / 2)
      const penalty = incorrectMatches * 2 + Math.floor(seconds * 0.15)
      const score = Math.max(0, Math.min(100, Math.round(basePoints - penalty)))
      const performance = classifyPerformance(accuracy)
      const newSession: Omit<GameSession, 'id'> = {
        gameId: 'memory-match',
        date: new Date().toISOString(),
        score,
        accuracy,
        attempts,
        correctMatches,
        incorrectMatches,
        completionTimeSeconds: seconds,
        difficulty,
        performance,
      }
      addSession(newSession)
      setSession({ ...newSession, id: 'temp' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isComplete])

  const handleFlip = (id: number) => {
    if (locked) return
    const card = cards.find((c) => c.id === id)
    if (!card || card.flipped || card.matched) return
    if (!started) setStarted(true)

    const nextSelected = [...selected, id]
    setCards((prev) => prev.map((c) => (c.id === id ? { ...c, flipped: true } : c)))
    setSelected(nextSelected)

    if (nextSelected.length === 2) {
      setLocked(true)
      setAttempts((a) => a + 1)
      const [firstId, secondId] = nextSelected
      const first = cards.find((c) => c.id === firstId)!
      const second = { ...card }
      const isMatch = first.symbol === second.symbol

      window.setTimeout(() => {
        setCards((prev) =>
          prev.map((c) => {
            if (c.id === firstId || c.id === secondId) {
              return isMatch ? { ...c, matched: true, flipped: true } : { ...c, flipped: false }
            }
            return c
          })
        )
        if (isMatch) setCorrectMatches((m) => m + 1)
        else setIncorrectMatches((m) => m + 1)
        setSelected([])
        setLocked(false)
      }, 700)
    }
  }

  const restart = () => {
    setCards(buildBoard())
    setSelected([])
    setAttempts(0)
    setCorrectMatches(0)
    setIncorrectMatches(0)
    setSeconds(0)
    setStarted(false)
    setLocked(false)
    setSession(null)
  }

  const currentAccuracy = attempts > 0 ? Math.round((correctMatches / attempts) * 100) : 0

  if (session) {
    return (
      <div className="py-6">
        <GameResultsCard session={session} onRestart={restart} />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-cmc-ink flex items-center gap-2">
            <Sprout className="text-cmc-green" size={26} /> Memory Garden — Memory Match
          </h1>
          <p className="text-cmc-ink/55 mt-1">Find every matching pair. Take all the time you need.</p>
        </div>
        <div className="flex items-center gap-2">
          {(['EASY', 'MEDIUM', 'HARD'] as Difficulty[]).map((d) => (
            <button
              key={d}
              onClick={() => { setDifficulty(d); restart() }}
              className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${
                difficulty === d ? 'bg-cmc-blue text-white border-cmc-blue' : 'border-cmc-sand text-cmc-ink/50'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-3 gap-3">
        <StatChip icon={Timer} label="Time" value={`${seconds}s`} />
        <StatChip icon={Target} label="Accuracy" value={`${currentAccuracy}%`} />
        <StatChip icon={RefreshCw} label="Attempts" value={String(attempts)} />
      </div>

      <div
        className="rounded-xl2 p-5 sm:p-8"
        style={{ background: 'radial-gradient(circle at 50% 0%, #E9F3EF 0%, #F3EEE3 70%)' }}
      >
        <div className="grid grid-cols-4 gap-3 sm:gap-4 max-w-xl mx-auto">
          {cards.map((card) => (
            <button
              key={card.id}
              onClick={() => handleFlip(card.id)}
              aria-label={card.matched || card.flipped ? `Card showing ${card.symbol}` : 'Hidden card'}
              className="flip-card-scene aspect-square"
            >
              <div className={`flip-card ${card.flipped || card.matched ? 'is-flipped' : ''}`}>
                <div className="flip-card-face flip-card-front bg-gradient-to-br from-cmc-teal to-cmc-blue shadow-soft">
                  <Sprout className="text-white/70" size={22} />
                </div>
                <div
                  className={`flip-card-face flip-card-back text-3xl sm:text-4xl shadow-soft ${
                    card.matched ? 'bg-cmc-green-light/50 shadow-glow' : 'bg-white'
                  }`}
                >
                  {card.symbol}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="text-center">
        <Button variant="ghost" icon={<RefreshCw size={16} />} onClick={restart}>Restart</Button>
      </div>
    </div>
  )
}

function StatChip({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <Card padded={false} className="p-4 flex items-center gap-3">
      <div className="w-9 h-9 rounded-full bg-cmc-cream flex items-center justify-center text-cmc-blue"><Icon size={16} /></div>
      <div>
        <div className="font-bold text-cmc-ink">{value}</div>
        <div className="text-[11px] text-cmc-ink/50">{label}</div>
      </div>
    </Card>
  )
}
