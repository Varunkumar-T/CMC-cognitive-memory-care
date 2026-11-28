import type { PatientProfile } from '../types'
import { readItem, writeItem } from '../utils/storage'
import { DEMO_PATIENT } from '../data/demoPatient'

const KEY = 'patient_profile'

export function getPatientProfile(): PatientProfile {
  return readItem<PatientProfile>(KEY, DEMO_PATIENT)
}

export function savePatientProfile(profile: PatientProfile): void {
  writeItem(KEY, profile)
}

export function resetToDemoPatient(): PatientProfile {
  writeItem(KEY, DEMO_PATIENT)
  return DEMO_PATIENT
}
