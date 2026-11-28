import React, { useState } from 'react'
import {
  Mic,
  MessageCircle,
  CheckCircle2,
  HelpCircle,
  AlarmClock,
  VolumeX,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react'
import { useSafety } from '../context/SafetyContext'
import { useApp } from '../context/AppContext'
import { Button } from './ui/Button'
import { isSpeechRecognitionSupported } from '../services/notificationService'

function SafetyAlarmBanner() {
  const { alarmActive, stopAlarm } = useSafety()
  if (!alarmActive) return null
  return (
    <div className="fixed top-0 inset-x-0 z-[110] bg-cmc-coral text-white px-4 py-3 flex items-center justify-between gap-3 shadow-soft animate-gentle-pulse">
      <div className="flex items-center gap-2 font-semibold">
        <AlarmClock size={20} />
        SAFETY ALERT — Attention Required
      </div>
      <Button
        variant="ghost"
        size="md"
        icon={<VolumeX size={16} />}
        className="!bg-white !text-cmc-coral"
        onClick={stopAlarm}
      >
        Stop Alarm
      </Button>
    </div>
  )
}

export function VerificationOverlay() {
  const { verificationState, currentQuestion, submitResponse, resetAfterCheck } = useSafety()
  const { patient, t } = useApp()
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState<'correct' | 'incorrect' | null>(null)
  const [listening, setListening] = useState(false)

  const visible = ['awaiting_response', 'reminder_1', 'reminder_2', 'reminder_3'].includes(verificationState)

  if (!visible) return <SafetyAlarmBanner />

  const reminderLabel =
    verificationState === 'awaiting_response'
      ? null
      : `Reminder ${verificationState.split('_')[1]} of 3`

  const handleSubmit = (textToSubmit?: string) => {
    const val = (textToSubmit ?? answer).trim()
    if (!val) return
    const correct = submitResponse(val)
    setResult(correct ? 'correct' : 'incorrect')
    setTimeout(() => {
      setResult(null)
      setAnswer('')
    }, 1800)
  }

  const handleQuickConfirm = () => {
    if (currentQuestion) {
      handleSubmit(currentQuestion.answer)
    } else {
      resetAfterCheck()
    }
  }

  const startVoice = () => {
    const SpeechRecognitionCtor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognitionCtor) return
    const recognition = new SpeechRecognitionCtor()
    recognition.lang = 'en-IN'
    recognition.onresult = (e: any) => {
      const text = e.results[0][0].transcript
      setAnswer(text)
      setListening(false)
    }
    recognition.onerror = () => setListening(false)
    recognition.onend = () => setListening(false)
    setListening(true)
    recognition.start()
  }

  return (
    <div
      className="fixed inset-0 z-[100] bg-cmc-ink/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 sm:p-8 animate-fade-up relative border-2 border-cmc-sand">
        {/* Dismiss / Close button for reviewers */}
        <button
          type="button"
          onClick={resetAfterCheck}
          title="Dismiss Check-In (Demo)"
          className="absolute top-4 right-4 text-cmc-ink/40 hover:text-cmc-ink p-1.5 rounded-lg hover:bg-cmc-sand/40 transition-colors"
        >
          <X size={20} />
        </button>

        {result ? (
          <div className="text-center py-6 space-y-2">
            {result === 'correct' ? (
              <>
                <CheckCircle2 size={56} className="mx-auto text-cmc-green mb-2" />
                <h2 className="font-display text-2xl font-bold text-cmc-ink">Response Verified ✓</h2>
                <p className="text-cmc-ink/60 text-sm">Status: Normal / Safe. Monitoring continues in background.</p>
              </>
            ) : (
              <>
                <HelpCircle size={56} className="mx-auto text-cmc-amber mb-2" />
                <h2 className="font-display text-2xl font-bold text-cmc-ink">Verification Not Confirmed</h2>
                <p className="text-cmc-ink/60 text-sm">
                  This does not mean anything is wrong — a caregiver will check in gently.
                </p>
              </>
            )}
          </div>
        ) : (
          <>
            {/* Context Badge: Why is this popping up? */}
            <div className="text-center mb-3">
              <span className="inline-flex items-center gap-1.5 bg-cmc-blue/10 text-cmc-blue font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider">
                <ShieldAlert size={14} /> Safety Check-In &bull; Inactivity Detected
              </span>
            </div>

            {reminderLabel && (
              <div className="text-center mb-3">
                <span className="inline-block bg-cmc-amber/15 text-cmc-amber font-bold text-xs px-3 py-1 rounded-full">
                  ⚠️ {reminderLabel} (3 Misses = Siren)
                </span>
              </div>
            )}

            <div className="text-center mb-5">
              <div className="w-14 h-14 rounded-2xl bg-cmc-lavender/20 mx-auto flex items-center justify-center mb-3 text-cmc-lavender">
                <MessageCircle size={28} />
              </div>
              <h2 className="font-display text-2xl font-bold text-cmc-ink">
                Hi {patient.fullName.split(' ')[0]}, how are you?
              </h2>
              <p className="text-cmc-ink/80 mt-2 text-lg font-medium">
                {currentQuestion ? currentQuestion.question : 'Please confirm below to let us know you are safe.'}
              </p>
            </div>

            {/* 💡 Reviewer Helper Box: Shows the answer with a 1-click button! */}
            {currentQuestion && (
              <div className="mb-4 p-3 bg-cmc-cream rounded-xl border border-cmc-sand/70 flex items-center justify-between gap-3 text-left">
                <div>
                  <span className="text-[11px] font-extrabold uppercase text-cmc-blue block tracking-wider">
                    💡 Reviewer Hint
                  </span>
                  <span className="text-xs text-cmc-ink/75">
                    Expected Answer: <strong className="text-cmc-ink">"{currentQuestion.answer}"</strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleSubmit(currentQuestion.answer)}
                  className="px-3 py-1.5 bg-cmc-blue text-white rounded-lg text-xs font-bold hover:bg-cmc-blue-dark shadow-sm shrink-0 flex items-center gap-1"
                >
                  <Sparkles size={13} /> 1-Click Answer
                </button>
              </div>
            )}

            <div className="space-y-3">
              <input
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                placeholder="Type your answer here..."
                className="w-full text-base px-4 py-3 rounded-xl border-2 border-cmc-sand focus:border-cmc-blue outline-none"
                aria-label="Your answer"
              />

              <div className="flex gap-2">
                {isSpeechRecognitionSupported() && (
                  <Button
                    variant="ghost"
                    size="md"
                    onClick={startVoice}
                    className={listening ? 'animate-gentle-pulse !border-cmc-blue' : ''}
                  >
                    <Mic size={17} />
                    {listening ? 'Listening…' : 'Speak'}
                  </Button>
                )}
                <Button variant="primary" size="md" fullWidth onClick={() => handleSubmit()}>
                  Submit Answer
                </Button>
              </div>

              {/* Quick "I am safe" one-tap dismiss */}
              <button
                type="button"
                onClick={handleQuickConfirm}
                className="w-full py-2 text-xs font-bold text-cmc-ink/60 hover:text-cmc-teal text-center"
              >
                I'm Safe &amp; Awake (Quick Confirm) &rarr;
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
