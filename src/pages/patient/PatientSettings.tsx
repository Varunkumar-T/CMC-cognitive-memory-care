import React from 'react'
import { Type, Contrast, Volume2, Wind, Globe } from 'lucide-react'
import { Card, CardHeader } from '../../components/ui/Card'
import { useApp } from '../../context/AppContext'
import { LANGUAGES } from '../../data/translations'
import type { LanguageCode } from '../../types'

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`w-14 h-8 rounded-full transition-colors relative shrink-0 ${checked ? 'bg-cmc-blue' : 'bg-cmc-sand'}`}
    >
      <span
        className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-6' : ''
        }`}
      />
    </button>
  )
}

export default function PatientSettings() {
  const { settings, updateSettings, t } = useApp()

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="font-display text-3xl font-bold text-cmc-ink">Display &amp; Accessibility</h1>
        <p className="text-cmc-ink/60 mt-1">Adjust text size, contrast and preferred regional language.</p>
      </div>

      <Card>
        <CardHeader title="Accessibility Options" subtitle="Designed for easy reading and comfortable navigation." />

        <div className="divide-y divide-cmc-sand/70">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-cmc-cream flex items-center justify-center text-cmc-blue">
                <Type size={20} />
              </div>
              <div>
                <p className="font-bold text-base text-cmc-ink">Large Text Size</p>
                <p className="text-xs text-cmc-ink/50">Increases font sizes throughout all screens</p>
              </div>
            </div>
            <Toggle
              label="Large text"
              checked={settings.largeText}
              onChange={(v) => updateSettings({ largeText: v })}
            />
          </div>

          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-cmc-cream flex items-center justify-center text-cmc-blue">
                <Contrast size={20} />
              </div>
              <div>
                <p className="font-bold text-base text-cmc-ink">High Contrast Mode</p>
                <p className="text-xs text-cmc-ink/50">Sharpens borders and deepens background contrast</p>
              </div>
            </div>
            <Toggle
              label="High contrast"
              checked={settings.highContrast}
              onChange={(v) => updateSettings({ highContrast: v })}
            />
          </div>

          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-cmc-cream flex items-center justify-center text-cmc-blue">
                <Volume2 size={20} />
              </div>
              <div>
                <p className="font-bold text-base text-cmc-ink">Voice &amp; Audio Prompts</p>
                <p className="text-xs text-cmc-ink/50">Speaks out check-in questions in regional language</p>
              </div>
            </div>
            <Toggle
              label="Audio prompts"
              checked={settings.soundAlerts}
              onChange={(v) => updateSettings({ soundAlerts: v })}
            />
          </div>

          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-cmc-cream flex items-center justify-center text-cmc-blue">
                <Wind size={20} />
              </div>
              <div>
                <p className="font-bold text-base text-cmc-ink">Reduced Motion</p>
                <p className="text-xs text-cmc-ink/50">Slows and minimizes screen animations</p>
              </div>
            </div>
            <Toggle
              label="Reduced motion"
              checked={settings.reducedMotion}
              onChange={(v) => updateSettings({ reducedMotion: v })}
            />
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader title="Regional Language" subtitle="Select your native regional language." icon={<Globe size={20} />} />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => updateSettings({ language: lang.code as LanguageCode })}
              className={`p-4 rounded-xl border-2 text-left transition-all ${
                settings.language === lang.code
                  ? 'border-cmc-blue bg-cmc-blue text-white shadow-sm'
                  : 'border-cmc-sand bg-white text-cmc-ink hover:border-cmc-sand/80'
              }`}
            >
              <div className="text-base font-bold">{lang.native}</div>
              <div className={`text-xs ${settings.language === lang.code ? 'text-white/80' : 'text-cmc-ink/50'}`}>
                {lang.label}
              </div>
            </button>
          ))}
        </div>
      </Card>
    </div>
  )
}
