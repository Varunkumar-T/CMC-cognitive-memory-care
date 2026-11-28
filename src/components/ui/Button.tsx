import React from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success'
type Size = 'md' | 'lg'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  icon?: React.ReactNode
  fullWidth?: boolean
}

const variantClasses: Record<Variant, string> = {
  primary: 'bg-cmc-blue text-white hover:bg-cmc-blue-dark focus-visible:ring-cmc-blue',
  secondary: 'bg-cmc-teal text-white hover:opacity-90 focus-visible:ring-cmc-teal',
  ghost: 'bg-white text-cmc-blue border border-cmc-blue/30 hover:bg-cmc-cream focus-visible:ring-cmc-blue',
  danger: 'bg-cmc-coral text-white hover:opacity-90 focus-visible:ring-cmc-coral',
  success: 'bg-cmc-green text-white hover:opacity-90 focus-visible:ring-cmc-green',
}

const sizeClasses: Record<Size, string> = {
  md: 'text-base px-5 py-3',
  lg: 'text-lg px-7 py-4',
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  fullWidth,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-2xl font-semibold shadow-soft transition-all duration-150
        active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100
        ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
}
