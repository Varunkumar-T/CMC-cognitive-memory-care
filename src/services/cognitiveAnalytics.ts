import type { CognitiveAnalytics, Difficulty, GameSession, Performance, TrendDirection } from '../types'

export function classifyPerformance(accuracy: number): Performance {
  if (accuracy >= 80) return 'EXCELLENT'
  if (accuracy >= 55) return 'GOOD'
  return 'NEEDS PRACTICE'
}

function isSameDay(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString()
}

export function computeStreak(sessions: GameSession[]): number {
  if (sessions.length === 0) return 0
  const days = Array.from(new Set(sessions.map((s) => new Date(s.date).toDateString())))
    .map((d) => new Date(d))
    .sort((a, b) => b.getTime() - a.getTime())

  let streak = 0
  let cursor = new Date()
  for (const day of days) {
    if (isSameDay(day, cursor)) {
      streak += 1
      cursor.setDate(cursor.getDate() - 1)
    } else {
      break
    }
  }
  return streak
}

/**
 * "Prototype Cognitive Analytics" — a transparent, rule-based summary of the
 * patient's own recorded session data. It is NOT a clinical or diagnostic
 * model and makes no claims about cognitive decline or dementia.
 */
export function computeAnalytics(sessions: GameSession[]): CognitiveAnalytics {
  if (sessions.length === 0) {
    return {
      averageScore: 0,
      averageAccuracy: 0,
      bestScore: 0,
      bestTimeSeconds: null,
      gamesCompleted: 0,
      currentStreak: 0,
      trend: 'STABLE',
      improvementPercent: 0,
      recommendedDifficulty: 'EASY',
      insight: 'Play your first Memory Match session to start building your progress history.',
    }
  }

  const sorted = [...sessions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  const scores = sorted.map((s) => s.score)
  const accuracies = sorted.map((s) => s.accuracy)

  const averageScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
  const averageAccuracy = Math.round(accuracies.reduce((a, b) => a + b, 0) / accuracies.length)
  const bestScore = Math.max(...scores)
  const bestTimeSeconds = Math.min(...sorted.map((s) => s.completionTimeSeconds))

  // Compare the average of the most recent third vs. the earliest third.
  const chunk = Math.max(1, Math.floor(sorted.length / 3))
  const earliest = sorted.slice(0, chunk)
  const recent = sorted.slice(-chunk)
  const earliestAvg = earliest.reduce((a, s) => a + s.accuracy, 0) / earliest.length
  const recentAvg = recent.reduce((a, s) => a + s.accuracy, 0) / recent.length
  const improvementPercent = earliestAvg === 0 ? 0 : Math.round(((recentAvg - earliestAvg) / earliestAvg) * 100)

  let trend: TrendDirection = 'STABLE'
  if (sorted.length >= 3) {
    if (recentAvg - earliestAvg >= 5) trend = 'IMPROVING'
    else if (earliestAvg - recentAvg >= 5) trend = 'NEEDS PRACTICE'
  }

  let recommendedDifficulty: Difficulty = 'EASY'
  if (averageAccuracy >= 80) recommendedDifficulty = 'HARD'
  else if (averageAccuracy >= 55) recommendedDifficulty = 'MEDIUM'

  let insight = ''
  if (trend === 'IMPROVING') {
    insight = `Accuracy has improved by about ${Math.abs(improvementPercent)}% across recent sessions. Recommended next difficulty: ${recommendedDifficulty}.`
  } else if (trend === 'NEEDS PRACTICE') {
    insight = `Recent accuracy is a little lower than earlier sessions. A short, relaxed practice session at ${recommendedDifficulty} difficulty may help.`
  } else {
    insight = `Performance has been steady. Recommended difficulty: ${recommendedDifficulty}.`
  }

  return {
    averageScore,
    averageAccuracy,
    bestScore,
    bestTimeSeconds,
    gamesCompleted: sorted.length,
    currentStreak: computeStreak(sorted),
    trend,
    improvementPercent,
    recommendedDifficulty,
    insight,
  }
}
