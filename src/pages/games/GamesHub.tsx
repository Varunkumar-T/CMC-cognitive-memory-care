import React from 'react'
import { Link } from 'react-router-dom'
import { LayoutGrid, ListOrdered, Puzzle, BookOpenText } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { useApp } from '../../context/AppContext'

export default function GamesHub() {
  const { t } = useApp()

  const GAMES = [
    {
      to: '/games/memory-match',
      icon: LayoutGrid,
      title: t('memoryMatch'),
      desc: 'Find matching pairs in the calm 3D Memory Garden. 4×4 board, 8 pairs.',
      color: 'text-cmc-blue',
    },
    {
      to: '/games/sequence-memory',
      icon: ListOrdered,
      title: 'Sequence Memory',
      desc: 'Watch a sequence of tiles light up, then repeat it back in order.',
      color: 'text-cmc-teal',
    },
    {
      to: '/games/pattern-recognition',
      icon: Puzzle,
      title: 'Pattern Recognition',
      desc: 'Spot the odd one out among a set of gentle shapes and colors.',
      color: 'text-cmc-lavender',
    },
    {
      to: '/games/word-recall',
      icon: BookOpenText,
      title: 'Word Recall',
      desc: 'Remember a short list of words, then recall as many as you can.',
      color: 'text-cmc-green',
    },
  ]

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-cmc-ink">{t('cognitiveGames')}</h1>
        <p className="text-cmc-ink/55 mt-1">Gentle daily exercises. Take your time — there's no rush.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {GAMES.map((g) => (
          <Card key={g.to}>
            <div className={`w-14 h-14 rounded-full bg-cmc-cream flex items-center justify-center mb-4 ${g.color}`}>
              <g.icon size={26} />
            </div>
            <h3 className="font-display font-semibold text-xl text-cmc-ink mb-1.5">{g.title}</h3>
            <p className="text-sm text-cmc-ink/60 mb-5">{g.desc}</p>
            <Link to={g.to}>
              <Button fullWidth>{t('start')} {g.title}</Button>
            </Link>
          </Card>
        ))}
      </div>
    </div>
  )
}
