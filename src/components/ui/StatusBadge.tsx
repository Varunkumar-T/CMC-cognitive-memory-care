import React from 'react'
import type { SafetyStatus } from '../../types'

const config: Record<SafetyStatus, { bg: string; text: string; dot: string; label: string }> = {
  NORMAL: { bg: 'bg-cmc-green-light/40', text: 'text-cmc-green', dot: '🟢', label: 'Normal' },
  ATTENTION: { bg: 'bg-cmc-amber/15', text: 'text-cmc-amber', dot: '🟡', label: 'Attention' },
  'HIGH ATTENTION': { bg: 'bg-cmc-coral/15', text: 'text-cmc-coral', dot: '🔴', label: 'High Attention' },
}

export function StatusBadge({ status, size = 'md' }: { status: SafetyStatus; size?: 'sm' | 'md' | 'lg' }) {
  const c = config[status]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${c.bg} ${c.text} ${
        size === 'lg'
          ? 'text-lg px-5 py-2.5'
          : size === 'sm'
          ? 'text-xs px-2.5 py-0.5'
          : 'text-sm px-3.5 py-1.5'
      }`}
    >
      <span aria-hidden className={size === 'sm' ? 'text-[10px]' : ''}>{c.dot}</span>
      {c.label}
    </span>
  )
}

export function PerformanceBadge({ performance }: { performance: string }) {
  const map: Record<string, string> = {
    EXCELLENT: 'bg-cmc-green-light/40 text-cmc-green',
    GOOD: 'bg-cmc-blue-light/30 text-cmc-blue',
    'NEEDS PRACTICE': 'bg-cmc-amber/15 text-cmc-amber',
  }
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold tracking-wide ${map[performance] ?? 'bg-cmc-sand text-cmc-ink'}`}>
      {performance}
    </span>
  )
}
