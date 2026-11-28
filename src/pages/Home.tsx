import React from 'react'
import { Link } from 'react-router-dom'
import { Brain, Target, ListChecks, ShieldAlert, Watch, Users, Play, LayoutDashboard } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { useApp } from '../context/AppContext'

const FEATURES = [
  { icon: Brain, title: 'Cognitive Care', desc: 'Personalized memory and attention activities designed to be gentle, encouraging and easy to follow.' },
  { icon: Target, title: 'Personalized Training', desc: 'Difficulty adapts from recent performance to keep activities appropriately challenging — never a medical assessment.' },
  { icon: ListChecks, title: 'Daily Routine Support', desc: 'Simple daily tasks, reminders and routine assistance that a caregiver can set up in minutes.' },
  { icon: ShieldAlert, title: 'Safety Monitoring', desc: 'Inactivity detection and a personalized verification check-in, with a clear reminder and alert workflow.' },
  { icon: Watch, title: 'Wearable / Device Connectivity', desc: 'Connect a compatible Bluetooth device, or use the CMC Demo Wearable to try everything without hardware.' },
  { icon: Users, title: 'Caregiver Assistance', desc: 'Alerts, location support and patient activity monitoring in one caregiver dashboard.' },
]

export default function Home() {
  const { t } = useApp()
  return (
    <div className="space-y-14">
      <section className="text-center pt-6 sm:pt-10 pb-4">
        <h1 className="font-display text-4xl sm:text-6xl font-bold text-cmc-blue-dark tracking-tight">
          {t('appName')}
        </h1>
        <p className="font-display text-xl sm:text-2xl text-cmc-teal mt-1 font-medium">{t('appFullName')}</p>
        <p className="text-lg sm:text-xl text-cmc-ink/70 mt-5 max-w-2xl mx-auto italic">
          "{t('tagline')}"
        </p>
        <p className="text-base sm:text-lg text-cmc-ink/60 mt-4 max-w-2xl mx-auto">
          An integrated cognitive care, safety monitoring and caregiver-support platform for elderly people
          and people living with cognitive difficulties.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 mt-9">
          <Link to="/games/memory-match">
            <Button size="lg" variant="primary" icon={<Play size={20} />}>
              {t('startMemorySession')}
            </Button>
          </Link>
          <Link to="/dashboard">
            <Button size="lg" variant="secondary" icon={<LayoutDashboard size={20} />}>
              {t('patientDashboard')}
            </Button>
          </Link>
          <Link to="/caregiver">
            <Button size="lg" variant="ghost" icon={<Users size={20} />}>
              {t('caregiverDashboard')}
            </Button>
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {FEATURES.map((f) => (
          <Card key={f.title} className="animate-fade-up">
            <div className="w-12 h-12 rounded-full bg-cmc-cream flex items-center justify-center text-cmc-blue mb-4">
              <f.icon size={24} />
            </div>
            <h3 className="font-display font-semibold text-lg text-cmc-ink mb-1.5">{f.title}</h3>
            <p className="text-sm text-cmc-ink/60 leading-relaxed">{f.desc}</p>
          </Card>
        ))}
      </section>

      <section className="bg-cmc-blue-dark/5 border border-cmc-blue/15 rounded-xl2 p-6 text-center">
        <p className="text-sm sm:text-base text-cmc-ink/70">
          <strong className="text-cmc-blue-dark">{t('disclaimer')}</strong>
        </p>
        <p className="text-xs text-cmc-ink/40 mt-3">Developed in response to SIH26003 — AI-Based Cognitive Gaming and Memory Assistance Platform.</p>
      </section>
    </div>
  )
}
