import type { DailyTask } from '../types'
import { generateId, readItem, writeItem } from '../utils/storage'

const KEY = 'daily_tasks'

function todayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

function seedTasks(): DailyTask[] {
  const date = todayStr()
  const seed: Omit<DailyTask, 'id'>[] = [
    {
      title: 'Morning Routine & Fresh Up',
      description: 'Wake up gently, freshen up, and prepare for the morning.',
      time: '08:00',
      category: 'routine',
      priority: 'medium',
      status: 'completed',
      date,
    },
    {
      title: 'Blood Pressure & Memory Medication',
      description: 'Take prescribed morning medicine with water after breakfast.',
      time: '08:30',
      category: 'medication',
      isMedication: true,
      dosage: '1 Tab (5mg Donepezil / Amlodipine)',
      priority: 'high',
      status: 'pending',
      date,
    },
    {
      title: 'Memory Match Cognitive Session',
      description: 'Play a round of the Memory Garden cognitive game.',
      time: '10:00',
      category: 'cognitive',
      priority: 'high',
      status: 'pending',
      date,
    },
    {
      title: 'Nutritious Lunch & Rest',
      description: 'Enjoy lunch with family followed by a quiet afternoon rest.',
      time: '12:30',
      category: 'meal',
      priority: 'medium',
      status: 'pending',
      date,
    },
    {
      title: 'Evening Walk in Garden',
      description: 'A gentle, supervised walk in the compound or garden.',
      time: '17:00',
      category: 'physical',
      priority: 'medium',
      status: 'pending',
      date,
    },
    {
      title: 'Evening Medicine',
      description: 'Take evening calcium & vitamins after dinner.',
      time: '20:30',
      category: 'medication',
      isMedication: true,
      dosage: '1 Tab Vitamin D3 / Calcium',
      priority: 'high',
      status: 'pending',
      date,
    },
  ]
  return seed.map((s) => ({ ...s, id: generateId('task') }))
}

export function getTasks(): DailyTask[] {
  const existing = readItem<DailyTask[]>(KEY, [])
  const today = todayStr()
  const hasToday = existing.some((t) => t.date === today)
  if (!hasToday) {
    const fresh = [...existing.filter((t) => t.date === today), ...seedTasks()]
    writeItem(KEY, fresh)
    return fresh
  }
  return existing
}

export function saveTasks(tasks: DailyTask[]): void {
  writeItem(KEY, tasks)
}

export function addTask(task: Omit<DailyTask, 'id'>): DailyTask[] {
  const tasks = getTasks()
  const newTask: DailyTask = { ...task, id: generateId('task') }
  const updated = [...tasks, newTask]
  saveTasks(updated)
  return updated
}

export function updateTask(id: string, patch: Partial<DailyTask>): DailyTask[] {
  const tasks = getTasks().map((t) => (t.id === id ? { ...t, ...patch } : t))
  saveTasks(tasks)
  return tasks
}

export function deleteTask(id: string): DailyTask[] {
  const tasks = getTasks().filter((t) => t.id !== id)
  saveTasks(tasks)
  return tasks
}

export function toggleTaskComplete(id: string): DailyTask[] {
  const tasks = getTasks().map((t) => {
    if (t.id === id) {
      const nextStatus = t.status === 'completed' ? 'pending' : 'completed'
      return {
        ...t,
        status: nextStatus as DailyTask['status'],
        completedAt: nextStatus === 'completed' ? new Date().toISOString() : undefined,
      }
    }
    return t
  })
  saveTasks(tasks)
  return tasks
}

export function getCompletionPercent(tasks: DailyTask[]): number {
  if (tasks.length === 0) return 0
  const done = tasks.filter((t) => t.status === 'completed').length
  return Math.round((done / tasks.length) * 100)
}
