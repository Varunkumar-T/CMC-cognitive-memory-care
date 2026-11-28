import React, { useEffect, useRef, useState } from 'react'
import { ListOrdered, RefreshCw } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { GameResultsCard } from '../../components/GameResultsCard'
import { addSession } from '../../services/gameSessionStorage'
import { classifyPerformance } from '../../services/cognitiveAnalytics'
import type { GameSession } from '../../types'

const TILES = [
  { id: 0, color: 'bg-cmc-blue', active: 'bg-cmc-blue-light' },
  { id: 1, color: 'bg-cmc-teal', active: 'bg-cmc-teal-light' },
  { id: 2, color: 'bg-cmc-lavender', active: 'bg-cmc-lavender-light' },
  { id: 3, color: 'bg-cmc-green', active: 'bg-cmc-green-light' },
]

const TOTAL_ROUNDS = 5
const START_LENGTH = 3

export default function SequenceMemory() {
  const [sequence, setSequence] = useState<number[]>([])
  const [round, setRound] = useState(0)
  const [phase, setPhase] = useState<'idle' | 'showing' | 'input' | 'done'>('idle')
  const [playerIndex, setPlayerIndex] = useState(0)
  const [activeTile, setActiveTile] = useState<number | null>(null)
  const [correctRounds, setCorrectRounds] = useState(0)
  const [totalTaps, setTotalTaps] = useState(0)
  const [correctTaps, setCorrectTaps] = useState(0)
  const [startTime, setStartTime] = useState<number | null>(null)
  const [session, setSession] = useState<GameSession | null>(null)
  const timeouts = useRef<number[]>([])

  const clearTimeouts = () => {
    timeouts.current.forEach((id) => window.clearTimeout(id))
    timeouts.current = []
  }

  const playSequence = (seq: number[]) => {
    setPhase('showing')
    setPlayerIndex(0)
    seq.forEach((tileId, i) => {
      const showId = window.setTimeout(() => setActiveTile(tileId), i * 900)
      const hideId = window.setTimeout(() => setActiveTile(null), i * 900 + 550)
      timeouts.current.push(showId, hideId)
    })
    const endId = window.setTimeout(() => setPhase('input'), seq.length * 900)
    timeouts.current.push(endId)
  }

  const startGame = () => {
    clearTimeouts()
    setStartTime(Date.now())
    setRound(1)
    setCorrectRounds(0)
    setTotalTaps(0)
    setCorrectTaps(0)
    setSession(null)
    const seq = Array.from({ length: START_LENGTH }, () => Math.floor(Math.random() * TILES.length))
    setSequence(seq)
    playSequence(seq)
  }

  const finishGame = (finalCorrectRounds: number, finalTotalTaps: number, finalCorrectTaps: number) => {
    setPhase('done')
    const accuracy = finalTotalTaps > 0 ? Math.round((finalCorrectTaps / finalTotalTaps) * 100) : 0
    const completionTimeSeconds = startTime ? Math.round((Date.now() - startTime) / 1000) : 0
    const score = Math.max(0, Math.min(100, Math.round((finalCorrectRounds / TOTAL_ROUNDS) * 100)))
    const performance = classifyPerformance(accuracy)
    const newSession: Omit<GameSession, 'id'> = {
      gameId: 'sequence-memory',
      date: new Date().toISOString(),
      score,
      accuracy,
      attempts: finalTotalTaps,
      correctMatches: finalCorrectTaps,
      incorrectMatches: finalTotalTaps - finalCorrectTaps,
      completionTimeSeconds,
      difficulty: 'MEDIUM',
      performance,
    }
    addSession(newSession)
    setSession({ ...newSession, id: 'temp' })
  }

  const handleTileTap = (tileId: number) => {
    if (phase !== 'input') return
    const expected = sequence[playerIndex]
    const isCorrect = tileId === expected
    setTotalTaps((t) => t + 1)
    if (isCorrect) setCorrectTaps((c) => c + 1)

    setActiveTile(tileId)
    window.setTimeout(() => setActiveTile(null), 250)

    if (!isCorrect) {
      // Round ends here; move on to next round rather than punishing further.
      const nextRound = round + 1
      const finalTotalTaps = totalTaps + 1
      const finalCorrectTaps = correctTaps
      if (nextRound > TOTAL_ROUNDS) {
        finishGame(correctRounds, finalTotalTaps, finalCorrectTaps)
      } else {
        setRound(nextRound)
        const seq = Array.from({ length: START_LENGTH + nextRound - 1 }, () => Math.floor(Math.random() * TILES.length))
        setSequence(seq)
        window.setTimeout(() => playSequence(seq), 900)
      }
      return
    }

    if (playerIndex + 1 === sequence.length) {
      const newCorrectRounds = correctRounds + 1
      setCorrectRounds(newCorrectRounds)
      const nextRound = round + 1
      if (nextRound > TOTAL_ROUNDS) {
        finishGame(newCorrectRounds, totalTaps + 1, correctTaps + 1)
      } else {
        setRound(nextRound)
        const seq = Array.from({ length: START_LENGTH + nextRound - 1 }, () => Math.floor(Math.random() * TILES.length))
        setSequence(seq)
        window.setTimeout(() => playSequence(seq), 900)
      }
    } else {
      setPlayerIndex((i) => i + 1)
    }
  }

  useEffect(() => () => clearTimeouts(), [])

  if (session) {
    return <div className="py-6"><GameResultsCard session={session} onRestart={startGame} /></div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-cmc-ink flex items-center gap-2">
          <ListOrdered className="text-cmc-teal" size={26} /> Sequence Memory
        </h1>
        <p className="text-cmc-ink/55 mt-1">Watch the tiles light up, then tap them back in the same order.</p>
      </div>

      {phase === 'idle' ? (
        <Card className="text-center py-10">
          <p className="text-cmc-ink/60 mb-5">Ready when you are — {TOTAL_ROUNDS} short rounds.</p>
          <Button size="lg" onClick={startGame}>Start Game</Button>
        </Card>
      ) : (
        <>
          <div className="text-center text-sm text-cmc-ink/50">
            Round {Math.min(round, TOTAL_ROUNDS)} of {TOTAL_ROUNDS} · {phase === 'showing' ? 'Watch closely…' : 'Your turn — repeat the sequence'}
          </div>
          <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
            {TILES.map((tile) => (
              <button
                key={tile.id}
                onClick={() => handleTileTap(tile.id)}
                disabled={phase !== 'input'}
                className={`aspect-square rounded-2xl shadow-soft transition-colors duration-150 ${
                  activeTile === tile.id ? tile.active : tile.color
                } disabled:cursor-not-allowed`}
                aria-label={`Tile ${tile.id + 1}`}
              />
            ))}
          </div>
          <div className="text-center">
            <Button variant="ghost" icon={<RefreshCw size={16} />} onClick={startGame}>Restart</Button>
          </div>
        </>
      )}
    </div>
  )
}
