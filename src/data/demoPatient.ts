import type { PatientProfile } from '../types'

// Default demo patient — clearly labelled, never real patient data.
export const DEMO_PATIENT: PatientProfile = {
  id: 'demo-patient-001',
  fullName: 'Ravi Kumar',
  age: 68,
  dateOfBirth: '1958-03-14',
  gender: 'Male',
  photoDataUrl: null,
  preferredLanguage: 'en',
  address: 'Guwahati, Assam, India',
  dailyRoutine: 'Wakes at 6:30 AM, morning walk, breakfast at 8, afternoon rest, evening tasks.',
  personalDetails: 'Enjoys gardening. Loves listening to old Assamese songs.',
  isDemo: true,
  familyMembers: [
    { id: 'fam1', name: 'Priya Kumar', relationship: 'Daughter', phone: '+91 98765 43210', photoDataUrl: null },
    { id: 'fam2', name: 'Meena Kumar', relationship: 'Spouse', phone: '+91 90000 22334', photoDataUrl: null },
  ],
  caregivers: [
    { id: 'care1', name: 'Priya Kumar', role: 'Primary', phone: '+91 98765 43210', email: 'priya.kumar@example.com', photoDataUrl: null, priority: 1 },
    { id: 'care2', name: 'Meena Kumar', role: 'Secondary', phone: '+91 90000 22334', email: 'meena.kumar@example.com', photoDataUrl: null, priority: 2 },
    { id: 'care3', name: 'City Care Helpline', role: 'Emergency', phone: '+91 90000 11223', email: '', photoDataUrl: null, priority: 3 },
  ],
  verificationQuestions: [
    { id: 'vq1', question: 'What is your name?', answer: 'Ravi' },
    { id: 'vq2', question: "What is your daughter's name?", answer: 'Priya' },
    { id: 'vq3', question: 'What is your favorite place?', answer: 'Chennai' },
    { id: 'vq4', question: 'Who is your caregiver?', answer: 'Priya' },
    { id: 'vq5', question: 'What did you do this morning?', answer: 'Morning walk' },
    { id: 'vq6', question: "What is your spouse's name?", answer: 'Meena' },
  ],
}
