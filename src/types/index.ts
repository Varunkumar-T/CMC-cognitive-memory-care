// ==========================================================
// CMC — Cognitive Memory Care
// Core type definitions shared across the app
// ==========================================================

export type LanguageCode = 'en' | 'ta' | 'hi' | 'as' | 'bn'

export type UserRole = 'patient' | 'caregiver' | 'hospital'

export interface AuthSession {
  role: UserRole
  userName: string
  userId: string
  organization?: string
  linkedPatientId?: string
}

export interface VerificationQuestion {
  id: string
  question: string
  answer: string
}

export interface FamilyMember {
  id: string
  name: string
  relationship: string
  phone: string
  photoDataUrl: string | null
}

export type CaregiverRole = 'Primary' | 'Secondary' | 'Emergency'

export interface Caregiver {
  id: string
  name: string
  role: CaregiverRole
  phone: string
  email: string
  photoDataUrl: string | null
  priority: number // lower = contacted first
}

export interface PatientProfile {
  id: string
  fullName: string
  age: number
  dateOfBirth: string
  gender: 'Male' | 'Female' | 'Other'
  photoDataUrl: string | null
  preferredLanguage: LanguageCode
  address: string
  dailyRoutine: string
  personalDetails: string
  isDemo: boolean
  familyMembers: FamilyMember[]
  caregivers: Caregiver[]
  verificationQuestions: VerificationQuestion[]
}

export type TaskCategory = 'routine' | 'cognitive' | 'meal' | 'physical' | 'recall' | 'medication' | 'other'
export type TaskPriority = 'low' | 'medium' | 'high'
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'skipped'

export interface DailyTask {
  id: string
  title: string
  description: string
  time: string // HH:MM
  category: TaskCategory
  priority: TaskPriority
  status: TaskStatus
  date: string // YYYY-MM-DD
  isMedication?: boolean
  dosage?: string
  completedAt?: string
}

export type GameId = 'memory-match' | 'sequence-memory' | 'pattern-recognition' | 'word-recall'
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD'
export type Performance = 'EXCELLENT' | 'GOOD' | 'NEEDS PRACTICE'

export interface GameSession {
  id: string
  gameId: GameId
  date: string // ISO timestamp
  score: number
  accuracy: number // 0-100
  attempts: number
  correctMatches: number
  incorrectMatches: number
  completionTimeSeconds: number
  difficulty: Difficulty
  performance: Performance
}

export type TrendDirection = 'IMPROVING' | 'STABLE' | 'NEEDS PRACTICE'

export interface CognitiveAnalytics {
  averageScore: number
  averageAccuracy: number
  bestScore: number
  bestTimeSeconds: number | null
  gamesCompleted: number
  currentStreak: number
  trend: TrendDirection
  improvementPercent: number
  recommendedDifficulty: Difficulty
  insight: string
}

// ----------------------------------------------------------
// Wearable & Sensor Abstraction
// ----------------------------------------------------------

export type WearableSource = 'demo' | 'bluetooth' | 'accelerometer'
export type MovementState = 'Active' | 'Idle' | 'Unknown'

export interface WearableData {
  deviceName: string
  connected: boolean
  source: WearableSource
  heartRate: number | null // null = not available from this device
  steps: number | null
  movementState: MovementState
  battery: number | null
  lastMovement: number // epoch ms — used for inactivity detection
  timestamp: number // epoch ms — last time this record was updated
  availableServices?: string[] // Bluetooth: human-readable list of discovered services
  availableCharacteristics?: string[]
  unavailableNote?: string // e.g. "Heart rate not available from this device"
}

export type SafetyStatus = 'NORMAL' | 'ATTENTION' | 'HIGH ATTENTION'

export type VerificationState =
  | 'idle'
  | 'awaiting_response'
  | 'verified'
  | 'unconfirmed'
  | 'reminder_1'
  | 'reminder_2'
  | 'reminder_3'
  | 'alert_triggered'

export interface SafetyAlert {
  id: string
  timestamp: number
  reason: string
  status: SafetyStatus
  lastMovementMinutesAgo: number
  locationAvailable: boolean
  acknowledged: boolean
  isSos?: boolean
}

export interface ActivityLogEntry {
  id: string
  timestamp: number
  message: string
}

export type PermissionState = 'not_requested' | 'granted' | 'denied' | 'unsupported'

export interface AppSettings {
  language: LanguageCode
  largeText: boolean
  highContrast: boolean
  soundAlerts: boolean
  reducedMotion: boolean
  notificationsPermission: PermissionState
  locationPermission: PermissionState
  microphonePermission: PermissionState
  inactivityThresholdMinutes: number // production default 60
  reminderIntervalSeconds: number // production default 300 (5 min)
  demoModeTimeScale: boolean // if true, compress time for demo
}

// ----------------------------------------------------------
// Hospital & Clinical Management Types
// ----------------------------------------------------------

export interface HospitalPatientRecord {
  id: string
  patientId: string
  fullName: string
  age: number
  gender: 'Male' | 'Female' | 'Other'
  assignedDoctor: string
  primaryCaregiverName: string
  primaryCaregiverPhone: string
  lastVisitDate: string
  nextCheckupDate: string
  safetyStatus: SafetyStatus
  alertCount: number
  cognitiveTrend: TrendDirection
  averageAccuracy: number
  adherencePercent: number
  clinicalNotes: string
}

export interface ClinicalReport {
  id: string
  patientId: string
  generatedAt: string
  dateRange: string
  patientName: string
  age: number
  doctorName: string
  clinicName: string
  cognitiveTrend: TrendDirection
  averageScore: number
  averageAccuracy: number
  totalGamesPlayed: number
  taskAdherencePercent: number
  unresponsiveIncidentsCount: number
  safetyAlertsCount: number
  summaryNotes: string
  recommendations: string
}
