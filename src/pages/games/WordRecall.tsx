import React, { useEffect, useState } from 'react'
import { BookOpenText, RefreshCw } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { GameResultsCard } from '../../components/GameResultsCard'
import { addSession } from '../../services/gameSessionStorage'
import { classifyPerformance } from '../../services/cognitiveAnalytics'
import type { GameSession } from '../../types'

const WORD_BANK = [
  'River', 'Mountain', 'Basket', 'Garden', 'Lantern', 'Village', 'Bicycle', 'Blanket',
  'Sunrise', 'Kettle', 'Orchard', 'Whistle', 'Harbor', 'Pillow', 'Meadow', 'Compass',
  'Umbrella', 'Feather', 'Candle', 'Bridge', 'Notebook', 'Sparrow', 'Anchor', 'Chimney',
]

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const STUDY_COUNT = 8
const STUDY_SECONDS = 12

export default function WordRecall() {
  const [phase, setPhase] = useState<'idle' | 'study' | 'recall' | 'done'>('idle')
  const [studyWords, setStudyWords] = useState<string[]>([])
  const [optionWords, setOptionWords] = useState<string[]>([])
  const [selected, setSelected] = useState<string[]>([])
  const [countdown, setCountdown] = useState(STUDY_SECONDS)
  const [startTime, setStartTime] = useState<number | null>(null)
  const [session, setSession] = useState<GameSession | null>(null)

  const start = () => {
    const words = shuffle(WORD_BANK)
    const study = words.slice(0, STUDY_COUNT)
    const distractors = words.slice(STUDY_COUNT, STUDY_COUNT * 2)
    setStudyWords(study)
    setOptionWords(shuffle([...study, ...distractors]))
    setSelected([])
    setCountdown(STUDY_SECONDS)
    setPhase('study')
    setStartTime(Date.now())
    setSession(null)
  }

  useEffect(() => {
    if (phase !== 'study') return
    if (countdown <= 0) {
      setPhase('recall')
      return
    }
    const id = window.setTimeout(() => setCountdown((c) => c - 1), 1000)
    return () => window.clearTimeout(id)
  }, [phase, countdown])

  const toggleWord = (word: string) => {
    setSelected((prev) => (prev.includes(word) ? prev.filter((w) => w !== word) : [...prev, word]))
  }

  const finish = () => {
    const correctPicks = selected.filter((w) => studyWords.includes(w)).length
    const falsePositives = selected.filter((w) => !studyWords.includes(w)).length
    const attempts = selected.length || 1
    const accuracy = Math.round((correctPicks / STUDY_COUNT) * 100 - falsePositives * 5)
    const clampedAccuracy = Math.max(0, Math.min(100, accuracy))
    const completionTimeSeconds = startTime ? Math.round((Date.now() - startTime) / 1000) : 0
    const score = clampedAccuracy
    const performance = classifyPerformance(clampedAccuracy)
    const newSession: Omit<GameSession, 'id'> = {
      gameId: 'word-recall',
      date: new Date().toISOString(),
      score,
      accuracy: clampedAccuracy,
      attempts,
      correctMatches: correctPicks,
      incorrectMatches: falsePositives,
      completionTimeSeconds,
      difficulty: 'MEDIUM',
      performance,
    }
    addSession(newSession)
    setSession({ ...newSession, id: 'temp' })
    setPhase('done')
  }

  if (session) {
    return <div className="py-6"><GameResultsCard session={session} onRestart={start} /></div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-cmc-ink flex items-center gap-2">
          <BookOpenText className="text-cmc-green" size={26} /> Word Recall
        </h1>
        <p className="text-cmc-ink/55 mt-1">Study the words, then pick the ones you remember.</p>
      </div>

      {phase === 'idle' && (
        <Card className="text-center py-10">
          <p className="text-cmc-ink/60 mb-5">You'll see {STUDY_COUNT} words for {STUDY_SECONDS} seconds.</p>
          <Button size="lg" onClick={start}>Start Game</Button>
        </Card>
      )}

      {phase === 'study' && (
        <Card className="text-center py-8">
          <p className="text-sm text-cmc-ink/50 mb-4">Memorize these words — {countdown}s remaining</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-lg mx-auto">
            {studyWords.map((w) => (
              <div key={w} className="bg-cmc-cream rounded-xl py-4 font-semibold text-cmc-ink">{w}</div>
            ))}
          </div>
        </Card>
      )}

      {phase === 'recall' && (
        <>
          <p className="text-center text-sm text-cmc-ink/50">Tap every word you remember from the list, then submit.</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-lg mx-auto">
            {optionWords.map((w) => (
              <button
                key={w}
                onClick={() => toggleWord(w)}
                className={`rounded-xl py-4 font-semibold border-2 transition-colors ${
                  selected.includes(w) ? 'bg-cmc-blue text-white border-cmc-blue' : 'bg-white text-cmc-ink border-cmc-sand'
                }`}
              >
                {w}
              </button>
            ))}
          </div>
          <div className="text-center">
            <Button size="lg" onClick={finish}>Submit My Answers</Button>
          </div>
        </>
      )}

      {phase !== 'idle' && (
        <div className="text-center">
          <Button variant="ghost" icon={<RefreshCw size={16} />} onClick={start}>Restart</Button>
        </div>
      )}
    </div>
  )
}
