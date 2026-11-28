import React, { useState } from 'react'
import { Plus, Trash2, Pencil, Check, X as XIcon, SkipForward, Play } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { addTask, deleteTask, getCompletionPercent, getTasks, updateTask } from '../services/taskStorage'
import type { DailyTask, TaskCategory, TaskPriority } from '../types'

const CATEGORY_LABELS: Record<TaskCategory, string> = {
  routine: 'Routine',
  medication: 'Medication',
  cognitive: 'Cognitive',
  meal: 'Meal',
  physical: 'Physical',
  recall: 'Recall',
  other: 'Other',
}

const PRIORITY_COLORS: Record<TaskPriority, string> = {
  low: 'bg-cmc-sand text-cmc-ink/60',
  medium: 'bg-cmc-blue-light/25 text-cmc-blue',
  high: 'bg-cmc-coral/15 text-cmc-coral',
}

const STATUS_STYLE: Record<string, string> = {
  pending: 'border-cmc-sand',
  in_progress: 'border-cmc-blue',
  completed: 'border-cmc-green bg-cmc-green-light/10',
  skipped: 'border-cmc-ink/10 opacity-60',
}

const emptyForm = { title: '', description: '', time: '09:00', category: 'other' as TaskCategory, priority: 'medium' as TaskPriority }

export default function DailyTasks() {
  const [tasks, setTasks] = useState<DailyTask[]>(() => getTasks())
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)

  const completion = getCompletionPercent(tasks)
  const sorted = [...tasks].sort((a, b) => a.time.localeCompare(b.time))

  const refresh = (updated: DailyTask[]) => setTasks(updated)

  const openNew = () => {
    setForm(emptyForm)
    setEditingId(null)
    setShowForm(true)
  }

  const openEdit = (task: DailyTask) => {
    setForm({ title: task.title, description: task.description, time: task.time, category: task.category, priority: task.priority })
    setEditingId(task.id)
    setShowForm(true)
  }

  const handleSave = () => {
    if (!form.title.trim()) return
    if (editingId) {
      refresh(updateTask(editingId, form))
    } else {
      refresh(addTask({ ...form, status: 'pending', date: new Date().toISOString().slice(0, 10) }))
    }
    setShowForm(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-cmc-ink">Daily Tasks</h1>
          <p className="text-cmc-ink/55 mt-1">{completion}% complete today</p>
        </div>
        <Button icon={<Plus size={18} />} onClick={openNew}>Add Task</Button>
      </div>

      <div className="w-full bg-cmc-sand rounded-full h-3 overflow-hidden">
        <div className="h-full bg-cmc-green rounded-full transition-all duration-500" style={{ width: `${completion}%` }} />
      </div>

      {showForm && (
        <Card className="border-2 border-cmc-blue/30">
          <h3 className="font-display font-semibold text-lg mb-4">{editingId ? 'Edit Task' : 'New Task'}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input className="border-2 border-cmc-sand rounded-xl px-4 py-2.5" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <input type="time" className="border-2 border-cmc-sand rounded-xl px-4 py-2.5" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
            <select className="border-2 border-cmc-sand rounded-xl px-4 py-2.5" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as TaskCategory })}>
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select className="border-2 border-cmc-sand rounded-xl px-4 py-2.5" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}>
              <option value="low">Low priority</option>
              <option value="medium">Medium priority</option>
              <option value="high">High priority</option>
            </select>
            <textarea className="border-2 border-cmc-sand rounded-xl px-4 py-2.5 sm:col-span-2" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex gap-3 mt-4">
            <Button onClick={handleSave}>Save Task</Button>
            <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {sorted.map((task) => (
          <Card key={task.id} className={`border-2 ${STATUS_STYLE[task.status]}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-4">
                <div className="text-center shrink-0 w-16">
                  <div className="font-bold text-cmc-blue text-lg">{task.time}</div>
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-cmc-ink">{task.title}</h3>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${PRIORITY_COLORS[task.priority]}`}>{task.priority.toUpperCase()}</span>
                    <span className="text-[11px] text-cmc-ink/50">{CATEGORY_LABELS[task.category]}</span>
                  </div>
                  {task.description && <p className="text-sm text-cmc-ink/55 mt-1">{task.description}</p>}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {task.status === 'pending' && (
                  <Button size="md" variant="ghost" icon={<Play size={16} />} onClick={() => refresh(updateTask(task.id, { status: 'in_progress' }))}>Start</Button>
                )}
                {task.status !== 'completed' && task.status !== 'skipped' && (
                  <Button size="md" variant="success" icon={<Check size={16} />} onClick={() => refresh(updateTask(task.id, { status: 'completed' }))}>Complete</Button>
                )}
                {task.status !== 'completed' && task.status !== 'skipped' && (
                  <Button size="md" variant="ghost" icon={<SkipForward size={16} />} onClick={() => refresh(updateTask(task.id, { status: 'skipped' }))}>Skip</Button>
                )}
                <button className="p-2.5 rounded-xl text-cmc-ink/40 hover:bg-cmc-cream" onClick={() => openEdit(task)} aria-label="Edit task"><Pencil size={16} /></button>
                <button className="p-2.5 rounded-xl text-cmc-coral/70 hover:bg-cmc-coral/10" onClick={() => refresh(deleteTask(task.id))} aria-label="Delete task"><Trash2 size={16} /></button>
              </div>
            </div>
          </Card>
        ))}
        {sorted.length === 0 && (
          <Card className="text-center text-cmc-ink/50 py-10">No tasks yet. Add one to get started.</Card>
        )}
      </div>
    </div>
  )
}
