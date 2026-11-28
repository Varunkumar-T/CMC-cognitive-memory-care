import React from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'

export default function NotFound() {
  return (
    <div className="text-center py-20">
      <h1 className="font-display text-3xl font-bold text-cmc-blue-dark mb-3">Page not found</h1>
      <p className="text-cmc-ink/60 mb-6">The page you're looking for doesn't exist.</p>
      <Link to="/">
        <Button>Back to Home</Button>
      </Link>
    </div>
  )
}
