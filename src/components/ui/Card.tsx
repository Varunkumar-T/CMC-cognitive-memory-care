import React from 'react'

interface CardProps {
  children: React.ReactNode
  className?: string
  padded?: boolean
  id?: string
}

export function Card({ children, className = '', padded = true, id }: CardProps) {
  return (
    <div id={id} className={`bg-white rounded-xl2 shadow-card border border-cmc-sand ${padded ? 'p-5 sm:p-6' : ''} ${className}`}>
      {children}
    </div>
  )
}

export function CardHeader({ title, subtitle, icon }: { title: string; subtitle?: string; icon?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 mb-4">
      {icon && <div className="shrink-0 w-11 h-11 rounded-full bg-cmc-cream flex items-center justify-center text-cmc-blue">{icon}</div>}
      <div>
        <h3 className="font-display text-lg sm:text-xl font-semibold text-cmc-ink">{title}</h3>
        {subtitle && <p className="text-sm text-cmc-ink/60 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  )
}
