import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { SafetyProvider } from './context/SafetyContext'
import { Layout } from './components/layout/Layout'
import { VerificationOverlay } from './components/VerificationOverlay'

// Gateway & Core Portals
import AuthGateway from './pages/AuthGateway'
import PatientDashboard from './pages/patient/PatientDashboard'
import PatientSettings from './pages/patient/PatientSettings'
import CaregiverHub from './pages/caregiver/CaregiverHub'
import HospitalDashboard from './pages/hospital/HospitalDashboard'

// Cognitive Games
import GamesHub from './pages/games/GamesHub'
import MemoryMatch from './pages/games/MemoryMatch'
import SequenceMemory from './pages/games/SequenceMemory'
import PatternRecognition from './pages/games/PatternRecognition'
import WordRecall from './pages/games/WordRecall'

import NotFound from './pages/NotFound'

export default function App() {
  return (
    <AppProvider>
      <SafetyProvider>
        <BrowserRouter>
          <VerificationOverlay />
          <Routes>
            {/* Landing Gateway (No persistent role layout) */}
            <Route path="/" element={<AuthGateway />} />

            {/* Authenticated Portal Routes with Navigation Layout */}
            <Route element={<Layout />}>
              {/* 🟢 Patient Portal */}
              <Route path="/patient/dashboard" element={<PatientDashboard />} />
              <Route path="/patient/settings" element={<PatientSettings />} />
              <Route path="/dashboard" element={<Navigate to="/patient/dashboard" replace />} />

              {/* 🟡 Caregiver Portal */}
              <Route path="/caregiver" element={<CaregiverHub />} />

              {/* 🔵 Hospital Clinical Portal */}
              <Route path="/hospital" element={<HospitalDashboard />} />

              {/* Cognitive Care Games Suite */}
              <Route path="/games" element={<GamesHub />} />
              <Route path="/games/memory-match" element={<MemoryMatch />} />
              <Route path="/games/sequence-memory" element={<SequenceMemory />} />
              <Route path="/games/pattern-recognition" element={<PatternRecognition />} />
              <Route path="/games/word-recall" element={<WordRecall />} />

              {/* Fallback */}
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </SafetyProvider>
    </AppProvider>
  )
}
