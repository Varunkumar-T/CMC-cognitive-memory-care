import type { GameSession } from '../types'
import { generateId, readItem, writeItem } from '../utils/storage'

const KEY = 'game_sessions'

export function getSessions(): GameSession[] {
  return readItem<GameSession[]>(KEY, [])
}

export function addSession(session: Omit<GameSession, 'id'>): GameSession[] {
  const sessions = getSessions()
  const newSession: GameSession = { ...session, id: generateId('session') }
  const updated = [newSession, ...sessions]
  writeItem(KEY, updated)
  return updated
}

export function clearSessions(): void {
  writeItem(KEY, [])
}
