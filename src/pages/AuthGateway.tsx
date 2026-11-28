import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Brain,
  ShieldAlert,
  HeartPulse,
  UserCheck,
  Stethoscope,
  ArrowRight,
  Phone,
  Sparkles,
  Lock,
  Building2,
  CheckCircle2,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import type { UserRole } from '../types'

export default function AuthGateway() {
  const { quickDemoLogin, t } = useApp()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<'demo' | 'login'>('demo')
  const [phoneInput, setPhoneInput] = useState('')
  const [pinInput, setPinInput] = useState('')
  const [selectedRole, setSelectedRole] = useState<UserRole>('patient')

  const handleQuickEnter = (role: UserRole) => {
    quickDemoLogin(role)
    if (role === 'patient') navigate('/patient/dashboard')
    else if (role === 'caregiver') navigate('/caregiver')
    else navigate('/hospital')
  }

  const handleCustomLogin = (e: React.FormEvent) => {
    e.preventDefault()
    handleQuickEnter(selectedRole)
  }

  return (
    <div className="min-h-screen bg-cmc-cream/40 flex flex-col justify-between py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto w-full space-y-10">
        {/* Header Branding */}
        <header className="text-center space-y-3 pt-4">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-cmc-blue-light/25 text-cmc-blue font-semibold text-xs tracking-wide uppercase">
            <Sparkles size={15} /> Cognitive Care &bull; Safety Telemetry &bull; Clinical Remote Monitoring
          </div>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold text-cmc-blue-dark tracking-tight">
            CMC <span className="text-cmc-teal font-light">—</span> Cognitive Memory Care
          </h1>
          <p className="text-lg sm:text-xl text-cmc-ink/70 max-w-2xl mx-auto italic font-medium">
            "{t('tagline')}"
          </p>
          <p className="text-sm sm:text-base text-cmc-ink/60 max-w-2xl mx-auto">
            An interconnected, offline-first assistive platform supporting elderly people living with memory
            challenges, their family caregivers, and attending clinicians.
          </p>
        </header>

        {/* Mode Toggle: Instant Demo vs Credentials */}
        <div className="flex justify-center">
          <div className="inline-flex rounded-xl bg-cmc-sand/40 p-1 border border-cmc-sand">
            <button
              onClick={() => setActiveTab('demo')}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'demo'
                  ? 'bg-white text-cmc-blue shadow-sm'
                  : 'text-cmc-ink/60 hover:text-cmc-ink'
              }`}
            >
              🚀 Instant Reviewer Portals (1-Click)
            </button>
            <button
              onClick={() => setActiveTab('login')}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'login'
                  ? 'bg-white text-cmc-blue shadow-sm'
                  : 'text-cmc-ink/60 hover:text-cmc-ink'
              }`}
            >
              🔑 Account Sign In
            </button>
          </div>
        </div>

        {activeTab === 'demo' ? (
          /* 3-Role Interactive Gateway Cards */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 🟢 1. Patient Portal Card */}
            <Card className="border-2 border-cmc-teal/30 hover:border-cmc-teal transition-all duration-300 hover:shadow-lg flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-28 h-28 bg-cmc-teal/10 rounded-bl-full pointer-events-none transition-transform group-hover:scale-110" />
              <div>
                <div className="w-14 h-14 rounded-2xl bg-cmc-teal/15 flex items-center justify-center text-cmc-teal mb-4">
                  <Brain size={28} />
                </div>
                <div className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-cmc-teal-light/30 text-cmc-teal mb-2">
                  Role: Patient View
                </div>
                <h3 className="font-display text-2xl font-bold text-cmc-ink">Patient Portal</h3>
                <p className="text-xs font-semibold text-cmc-ink/50 mt-0.5">Pre-loaded as Ravi Kumar (68 y/o)</p>
                <p className="text-sm text-cmc-ink/65 mt-3 leading-relaxed">
                  High-accessibility, calming interface designed for older adults with memory impairment.
                </p>
                <ul className="mt-4 space-y-2 text-xs text-cmc-ink/75">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-cmc-teal shrink-0" />
                    Daily routine &amp; medication checklist
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-cmc-teal shrink-0" />
                    4 gentle cognitive brain games
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-cmc-teal shrink-0" />
                    One-touch Emergency SOS button
                  </li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-cmc-sand/60">
                <Button
                  fullWidth
                  variant="secondary"
                  size="lg"
                  icon={<ArrowRight size={18} />}
                  onClick={() => handleQuickEnter('patient')}
                >
                  Enter as Patient
                </Button>
              </div>
            </Card>

            {/* 🟡 2. Caregiver Portal Card */}
            <Card className="border-2 border-cmc-blue/30 hover:border-cmc-blue transition-all duration-300 hover:shadow-lg flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-28 h-28 bg-cmc-blue/10 rounded-bl-full pointer-events-none transition-transform group-hover:scale-110" />
              <div>
                <div className="w-14 h-14 rounded-2xl bg-cmc-blue/15 flex items-center justify-center text-cmc-blue mb-4">
                  <ShieldAlert size={28} />
                </div>
                <div className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-cmc-blue-light/30 text-cmc-blue mb-2">
                  Role: Caregiver View
                </div>
                <h3 className="font-display text-2xl font-bold text-cmc-ink">Caregiver Portal</h3>
                <p className="text-xs font-semibold text-cmc-ink/50 mt-0.5">Pre-loaded as Priya Kumar (Daughter)</p>
                <p className="text-sm text-cmc-ink/65 mt-3 leading-relaxed">
                  Mission control for remote family members and professional caregivers.
                </p>
                <ul className="mt-4 space-y-2 text-xs text-cmc-ink/75">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-cmc-blue shrink-0" />
                    Real-time safety status &amp; GPS location
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-cmc-blue shrink-0" />
                    Bluetooth &amp; phone motion sensors
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-cmc-blue shrink-0" />
                    Direct-dial emergency phone escalation
                  </li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-cmc-sand/60">
                <Button
                  fullWidth
                  variant="primary"
                  size="lg"
                  icon={<ArrowRight size={18} />}
                  onClick={() => handleQuickEnter('caregiver')}
                >
                  Enter as Caregiver
                </Button>
              </div>
            </Card>

            {/* 🔵 3. Hospital Clinical Portal Card */}
            <Card className="border-2 border-cmc-lavender/40 hover:border-cmc-lavender transition-all duration-300 hover:shadow-lg flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-28 h-28 bg-cmc-lavender/10 rounded-bl-full pointer-events-none transition-transform group-hover:scale-110" />
              <div>
                <div className="w-14 h-14 rounded-2xl bg-cmc-lavender/20 flex items-center justify-center text-cmc-lavender mb-4">
                  <Stethoscope size={28} />
                </div>
                <div className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-cmc-lavender/20 text-cmc-lavender mb-2">
                  Role: Doctor / Clinic
                </div>
                <h3 className="font-display text-2xl font-bold text-cmc-ink">Hospital Desk</h3>
                <p className="text-xs font-semibold text-cmc-ink/50 mt-0.5">Guwahati Neurological Clinic</p>
                <p className="text-sm text-cmc-ink/65 mt-3 leading-relaxed">
                  Clinical remote monitoring system for geriatricians, neurologists, and clinics.
                </p>
                <ul className="mt-4 space-y-2 text-xs text-cmc-ink/75">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-cmc-lavender shrink-0" />
                    Multi-patient clinical directory
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-cmc-lavender shrink-0" />
                    Longitudinal cognitive trajectory charts
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-cmc-lavender shrink-0" />
                    1-Click Download Clinical PDF Report
                  </li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-cmc-sand/60">
                <Button
                  fullWidth
                  variant="ghost"
                  size="lg"
                  className="!border-cmc-lavender !text-cmc-lavender hover:!bg-cmc-lavender/10"
                  icon={<ArrowRight size={18} />}
                  onClick={() => handleQuickEnter('hospital')}
                >
                  Enter as Clinician
                </Button>
              </div>
            </Card>
          </div>
        ) : (
          /* Custom Credentials Form */
          <Card className="max-w-md mx-auto">
            <h3 className="font-display text-xl font-bold text-cmc-ink mb-4 text-center">
              Sign In to Your Account
            </h3>
            <form onSubmit={handleCustomLogin} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-cmc-ink/60 block mb-1.5">Select Role</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['patient', 'caregiver', 'hospital'] as UserRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setSelectedRole(r)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold capitalize border-2 transition-all ${
                        selectedRole === r
                          ? 'border-cmc-blue bg-cmc-blue text-white'
                          : 'border-cmc-sand text-cmc-ink/70 hover:border-cmc-sand/80'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-cmc-ink/60 block mb-1.5">
                  {selectedRole === 'patient' ? 'Registered Phone Number' : selectedRole === 'caregiver' ? 'Caregiver Mobile / Email' : 'Hospital Staff ID'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={selectedRole === 'patient' ? '+91 98765 43210' : selectedRole === 'caregiver' ? 'priya@example.com' : 'GNC-DOC-104'}
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="w-full border-2 border-cmc-sand rounded-xl px-3.5 py-2.5 text-sm focus:border-cmc-blue focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-cmc-ink/60 block mb-1.5">
                  {selectedRole === 'patient' ? '4-Digit Verification PIN / OTP' : 'Password / Security PIN'}
                </label>
                <input
                  type="password"
                  placeholder="••••"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  className="w-full border-2 border-cmc-sand rounded-xl px-3.5 py-2.5 text-sm focus:border-cmc-blue focus:outline-none tracking-widest"
                />
              </div>

              <Button type="submit" fullWidth variant="primary" size="lg" className="mt-2">
                Continue to {selectedRole.toUpperCase()} Dashboard
              </Button>
            </form>
          </Card>
        )}

        {/* SIH Hackathon Origin Footnote & Architecture Note */}
        <footer className="pt-6 border-t border-cmc-sand/70 text-center space-y-2">
          <p className="text-xs sm:text-sm text-cmc-ink/60">
            <strong>About CMC:</strong> Conceived in response to Problem Statement{' '}
            <span className="font-mono text-cmc-blue font-semibold">SIH26003</span> — AI-Based Cognitive Gaming and
            Memory Assistance Platform for Elderly Dementia Patients in North Eastern Region.
          </p>
          <p className="text-xs text-cmc-ink/40">
            Compliant with non-clinical, transparent safety monitoring standards. Runs 100% locally and offline.
          </p>
        </footer>
      </div>
    </div>
  )
}
