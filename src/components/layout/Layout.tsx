import React, { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Brain,
  LayoutDashboard,
  Gamepad2,
  Settings as SettingsIcon,
  Users,
  Building2,
  LogOut,
  Wifi,
  WifiOff,
  Menu,
  X,
  VolumeX,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useSafety } from '../../context/SafetyContext'

export function Layout() {
  const { currentRole, session, logout, online, t } = useApp()
  const { alarmActive, stopAlarm } = useSafety()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleSwitchPortal = () => {
    logout()
    navigate('/')
  }

  // Navigation items specific to the active role
  const getNavLinks = () => {
    if (currentRole === 'patient') {
      return [
        { to: '/patient/dashboard', label: t('myDailyRoutine'), icon: LayoutDashboard },
        { to: '/games', label: t('brainGames'), icon: Gamepad2 },
        { to: '/patient/settings', label: t('textAndLanguage'), icon: SettingsIcon },
      ]
    }
    if (currentRole === 'caregiver') {
      return [
        { to: '/caregiver', label: 'Caregiver Hub', icon: Users },
      ]
    }
    if (currentRole === 'hospital') {
      return [
        { to: '/hospital', label: 'Clinical RPM Registry', icon: Building2 },
      ]
    }
    // Default Gateway
    return []
  }

  const navLinks = getNavLinks()

  return (
    <div className="min-h-screen bg-cmc-cream flex flex-col">
      {/* 🔴 Loud Emergency Alarm Banner */}
      {alarmActive && (
        <div className="sticky top-0 z-50 bg-cmc-coral text-white px-4 py-2.5 flex items-center justify-between gap-3 shadow-md animate-gentle-pulse">
          <div className="flex items-center gap-2 text-sm font-bold">
            <AlertTriangle size={18} className="animate-bounce" />
            <span>CRITICAL ALERT: Emergency Siren Active &bull; Attention Required</span>
          </div>
          <button
            type="button"
            onClick={stopAlarm}
            className="px-3 py-1 bg-white text-cmc-coral rounded-lg font-bold text-xs hover:bg-white/90 flex items-center gap-1.5 shadow-sm"
          >
            <VolumeX size={14} /> Silence Siren
          </button>
        </div>
      )}

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-cmc-sand shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo & Portal Branding */}
          <NavLink to={currentRole === 'patient' ? '/patient/dashboard' : currentRole === 'caregiver' ? '/caregiver' : currentRole === 'hospital' ? '/hospital' : '/'} className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-full bg-cmc-blue flex items-center justify-center text-white shadow-sm">
              <Brain size={20} />
            </div>
            <div>
              <div className="font-display font-black text-cmc-blue-dark text-lg leading-tight tracking-tight">
                CMC
              </div>
              <div className="text-[10px] text-cmc-ink/50 font-bold uppercase tracking-wider -mt-0.5">
                {currentRole ? `${currentRole.toUpperCase()} PORTAL` : 'Cognitive Memory Care'}
              </div>
            </div>
          </NavLink>

          {/* Role-Specific Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-bold transition-all ${
                    isActive ? 'bg-cmc-blue text-white shadow-sm' : 'text-cmc-ink/70 hover:bg-cmc-cream'
                  }`
                }
              >
                <item.icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Right Header Badges & Role Switcher */}
          <div className="flex items-center gap-3">
            {/* Online / Offline status */}
            <div
              className={`hidden sm:flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
                online ? 'bg-cmc-green/15 text-cmc-green' : 'bg-cmc-amber/15 text-cmc-amber'
              }`}
            >
              {online ? <Wifi size={13} /> : <WifiOff size={13} />}
              <span>{online ? 'Online' : 'Offline Mode'}</span>
            </div>

            {/* Current Active User / Portal Switcher */}
            {currentRole ? (
              <div className="flex items-center gap-2">
                <div className="hidden lg:block text-right">
                  <div className="text-xs font-bold text-cmc-ink leading-tight">{session?.userName}</div>
                  <div className="text-[10px] text-cmc-ink/40 capitalize">{currentRole} Mode</div>
                </div>
                <button
                  type="button"
                  onClick={handleSwitchPortal}
                  title="Switch Role / Sign Out"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-cmc-sand hover:border-cmc-sand/80 bg-cmc-cream/50 text-cmc-ink/70 hover:text-cmc-ink text-xs font-bold transition-all"
                >
                  <RotateCcw size={13} />
                  <span className="hidden sm:inline">{t('switchPortal')}</span>
                </button>
              </div>
            ) : (
              <NavLink
                to="/"
                className="px-3.5 py-1.5 rounded-xl bg-cmc-blue text-white text-xs font-bold shadow-sm hover:bg-cmc-blue-dark"
              >
                Access Portals
              </NavLink>
            )}

            {/* Mobile menu toggle */}
            {navLinks.length > 0 && (
              <button
                type="button"
                className="md:hidden p-2 rounded-lg text-cmc-ink/70 hover:bg-cmc-cream"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Toggle navigation"
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {menuOpen && navLinks.length > 0 && (
          <nav className="md:hidden border-t border-cmc-sand bg-white px-4 py-3 space-y-1">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-bold ${
                    isActive ? 'bg-cmc-blue text-white' : 'text-cmc-ink/70 hover:bg-cmc-cream'
                  }`
                }
              >
                <item.icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      {/* Main Outlet Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  )
}
