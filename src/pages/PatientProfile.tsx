import React, { useRef, useState } from 'react'
import { Plus, Trash2, Save, RotateCcw, Camera, Sparkles } from 'lucide-react'
import { Card, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { useApp } from '../context/AppContext'
import { resetToDemoPatient } from '../services/patientStorage'
import { generateSuggestedQuestions } from '../data/questionSuggestions'
import { LANGUAGES } from '../data/translations'
import { generateId } from '../utils/storage'
import type { Caregiver, CaregiverRole, FamilyMember, LanguageCode, VerificationQuestion } from '../types'

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function PhotoPicker({ photoDataUrl, onChange, size = 56 }: { photoDataUrl: string | null; onChange: (url: string) => void; size?: number }) {
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="rounded-full bg-cmc-sand flex items-center justify-center overflow-hidden shrink-0 border-2 border-white shadow-card"
        style={{ width: size, height: size }}
        aria-label="Change photo"
      >
        {photoDataUrl ? (
          <img src={photoDataUrl} alt="" className="w-full h-full object-cover" />
        ) : (
          <Camera size={size * 0.4} className="text-cmc-ink/30" />
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0]
          if (file) onChange(await readFileAsDataUrl(file))
        }}
      />
    </>
  )
}

export default function PatientProfile() {
  const { patient, updatePatient } = useApp()
  const [form, setForm] = useState(patient)
  const [saved, setSaved] = useState(false)

  const field = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }))

  const handleSave = () => {
    updatePatient(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 1800)
  }

  const handleReset = () => {
    const demo = resetToDemoPatient()
    setForm(demo)
  }

  // Verification questions
  const addQuestion = () => {
    const q: VerificationQuestion = { id: generateId('vq'), question: '', answer: '' }
    field('verificationQuestions', [...form.verificationQuestions, q])
  }
  const updateQuestion = (id: string, patch: Partial<VerificationQuestion>) => {
    field('verificationQuestions', form.verificationQuestions.map((q) => (q.id === id ? { ...q, ...patch } : q)))
  }
  const removeQuestion = (id: string) => {
    field('verificationQuestions', form.verificationQuestions.filter((q) => q.id !== id))
  }
  const suggestQuestions = () => {
    const suggestions = generateSuggestedQuestions(form).filter((s) => s.answer)
    const existingQuestions = new Set(form.verificationQuestions.map((q) => q.question.toLowerCase()))
    const newOnes = suggestions.filter((s) => !existingQuestions.has(s.question.toLowerCase()))
    field('verificationQuestions', [...form.verificationQuestions, ...newOnes])
  }

  // Family members
  const addFamilyMember = () => {
    const m: FamilyMember = { id: generateId('fam'), name: '', relationship: '', phone: '', photoDataUrl: null }
    field('familyMembers', [...form.familyMembers, m])
  }
  const updateFamilyMember = (id: string, patch: Partial<FamilyMember>) => {
    field('familyMembers', form.familyMembers.map((m) => (m.id === id ? { ...m, ...patch } : m)))
  }
  const removeFamilyMember = (id: string) => {
    field('familyMembers', form.familyMembers.filter((m) => m.id !== id))
  }

  // Caregivers
  const addCaregiver = (role: CaregiverRole) => {
    const c: Caregiver = {
      id: generateId('care'), name: '', role, phone: '', email: '', photoDataUrl: null,
      priority: form.caregivers.length + 1,
    }
    field('caregivers', [...form.caregivers, c])
  }
  const updateCaregiver = (id: string, patch: Partial<Caregiver>) => {
    field('caregivers', form.caregivers.map((c) => (c.id === id ? { ...c, ...patch } : c)))
  }
  const removeCaregiver = (id: string) => {
    field('caregivers', form.caregivers.filter((c) => c.id !== id))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-cmc-ink">Patient Profile</h1>
          {form.isDemo && <p className="text-sm text-cmc-lavender font-semibold mt-1">Demo Patient</p>}
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" icon={<RotateCcw size={16} />} onClick={handleReset}>Reset to Demo</Button>
          <Button icon={<Save size={16} />} onClick={handleSave}>{saved ? 'Saved!' : 'Save Profile'}</Button>
        </div>
      </div>

      <Card>
        <CardHeader title="Biodata" />
        <div className="flex items-center gap-4 mb-5">
          <PhotoPicker photoDataUrl={form.photoDataUrl} onChange={(url) => field('photoDataUrl', url)} size={72} />
          <p className="text-xs text-cmc-ink/50">Tap the circle to add or change the patient's photo.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <LabeledInput label="Full Name" value={form.fullName} onChange={(v) => field('fullName', v)} />
          <LabeledInput label="Age" type="number" value={String(form.age)} onChange={(v) => field('age', Number(v) || 0)} />
          <LabeledInput label="Date of Birth" type="date" value={form.dateOfBirth} onChange={(v) => field('dateOfBirth', v)} />
          <div>
            <label className="text-xs font-medium text-cmc-ink/50 mb-1 block">Gender</label>
            <select className="w-full border-2 border-cmc-sand rounded-xl px-4 py-2.5" value={form.gender} onChange={(e) => field('gender', e.target.value as any)}>
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-cmc-ink/50 mb-1 block">Preferred Language</label>
            <select className="w-full border-2 border-cmc-sand rounded-xl px-4 py-2.5" value={form.preferredLanguage} onChange={(e) => field('preferredLanguage', e.target.value as LanguageCode)}>
              {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.native}</option>)}
            </select>
          </div>
          <LabeledInput label="Address" value={form.address} onChange={(v) => field('address', v)} />
        </div>
        <div className="grid grid-cols-1 gap-4 mt-4">
          <LabeledTextarea label="Daily Routine" value={form.dailyRoutine} onChange={(v) => field('dailyRoutine', v)} />
          <LabeledTextarea label="Important Personal Details" value={form.personalDetails} onChange={(v) => field('personalDetails', v)} />
        </div>
      </Card>

      <Card>
        <CardHeader title="Family Members" subtitle="Used to personalize verification questions." />
        <div className="space-y-3">
          {form.familyMembers.map((m) => (
            <div key={m.id} className="flex items-center gap-3 bg-cmc-cream rounded-xl p-3">
              <PhotoPicker photoDataUrl={m.photoDataUrl} onChange={(url) => updateFamilyMember(m.id, { photoDataUrl: url })} />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                <input className="border-2 border-cmc-sand rounded-lg px-3 py-2" placeholder="Name" value={m.name} onChange={(e) => updateFamilyMember(m.id, { name: e.target.value })} />
                <input className="border-2 border-cmc-sand rounded-lg px-3 py-2" placeholder="Relationship (e.g. Daughter)" value={m.relationship} onChange={(e) => updateFamilyMember(m.id, { relationship: e.target.value })} />
                <input className="border-2 border-cmc-sand rounded-lg px-3 py-2" placeholder="Phone" value={m.phone} onChange={(e) => updateFamilyMember(m.id, { phone: e.target.value })} />
              </div>
              <button className="p-2.5 rounded-lg text-cmc-coral/70 hover:bg-cmc-coral/10 shrink-0" onClick={() => removeFamilyMember(m.id)} aria-label="Remove family member">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
        <Button variant="ghost" className="mt-4" icon={<Plus size={16} />} onClick={addFamilyMember}>Add Family Member</Button>
      </Card>

      <Card>
        <CardHeader title="Caregivers" subtitle="Primary is contacted first during a safety alert." />
        <div className="space-y-3">
          {form.caregivers.map((c) => (
            <div key={c.id} className="flex items-center gap-3 bg-cmc-cream rounded-xl p-3">
              <PhotoPicker photoDataUrl={c.photoDataUrl} onChange={(url) => updateCaregiver(c.id, { photoDataUrl: url })} />
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 flex-1">
                <select className="border-2 border-cmc-sand rounded-lg px-3 py-2" value={c.role} onChange={(e) => updateCaregiver(c.id, { role: e.target.value as CaregiverRole })}>
                  <option value="Primary">Primary</option>
                  <option value="Secondary">Secondary</option>
                  <option value="Emergency">Emergency</option>
                </select>
                <input className="border-2 border-cmc-sand rounded-lg px-3 py-2" placeholder="Name" value={c.name} onChange={(e) => updateCaregiver(c.id, { name: e.target.value })} />
                <input className="border-2 border-cmc-sand rounded-lg px-3 py-2" placeholder="Phone" value={c.phone} onChange={(e) => updateCaregiver(c.id, { phone: e.target.value })} />
                <input className="border-2 border-cmc-sand rounded-lg px-3 py-2" placeholder="Email" value={c.email} onChange={(e) => updateCaregiver(c.id, { email: e.target.value })} />
              </div>
              <button className="p-2.5 rounded-lg text-cmc-coral/70 hover:bg-cmc-coral/10 shrink-0" onClick={() => removeCaregiver(c.id)} aria-label="Remove caregiver">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2 flex-wrap mt-4">
          <Button variant="ghost" icon={<Plus size={16} />} onClick={() => addCaregiver('Primary')}>Add Primary</Button>
          <Button variant="ghost" icon={<Plus size={16} />} onClick={() => addCaregiver('Secondary')}>Add Secondary</Button>
          <Button variant="ghost" icon={<Plus size={16} />} onClick={() => addCaregiver('Emergency')}>Add Emergency</Button>
        </div>
      </Card>

      <Card>
        <CardHeader title="Custom Verification Questions" subtitle="Used during safety verification check-ins. Answers are never shown on the patient screen." />
        <div className="space-y-3">
          {form.verificationQuestions.map((q) => (
            <div key={q.id} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-center bg-cmc-cream rounded-xl p-3">
              <input className="border-2 border-cmc-sand rounded-lg px-3 py-2" placeholder="Question" value={q.question} onChange={(e) => updateQuestion(q.id, { question: e.target.value })} />
              <input className="border-2 border-cmc-sand rounded-lg px-3 py-2" placeholder="Answer" value={q.answer} onChange={(e) => updateQuestion(q.id, { answer: e.target.value })} />
              <button className="p-2.5 rounded-lg text-cmc-coral/70 hover:bg-cmc-coral/10 justify-self-end" onClick={() => removeQuestion(q.id)} aria-label="Delete question">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2 flex-wrap mt-4">
          <Button variant="ghost" icon={<Plus size={16} />} onClick={addQuestion}>Add Question</Button>
          <Button variant="ghost" icon={<Sparkles size={16} />} onClick={suggestQuestions}>Suggest Questions from Profile</Button>
        </div>
      </Card>
    </div>
  )
}

function LabeledInput({ label, value, onChange, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <div>
      <label className="text-xs font-medium text-cmc-ink/50 mb-1 block">{label}</label>
      <input type={type} className="w-full border-2 border-cmc-sand rounded-xl px-4 py-2.5" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

function LabeledTextarea({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="text-xs font-medium text-cmc-ink/50 mb-1 block">{label}</label>
      <textarea className="w-full border-2 border-cmc-sand rounded-xl px-4 py-2.5 min-h-[80px]" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}
