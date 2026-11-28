import type { PatientProfile, VerificationQuestion } from '../types'
import { generateId } from '../utils/storage'

/**
 * Builds a bank of candidate verification questions using ONLY information
 * the caregiver has already entered in the Patient Profile (family members,
 * caregivers, address, routine). Nothing here is invented — a name/place
 * only becomes a question if it was actually entered.
 */
export function generateSuggestedQuestions(patient: PatientProfile): VerificationQuestion[] {
  const suggestions: VerificationQuestion[] = []

  const firstName = patient.fullName.split(' ')[0]
  if (firstName) {
    suggestions.push({ id: generateId('vq'), question: 'What is your name?', answer: firstName })
  }

  for (const member of patient.familyMembers) {
    if (!member.name) continue
    const firstMemberName = member.name.split(' ')[0]
    const relationship = member.relationship || 'family member'
    suggestions.push({
      id: generateId('vq'),
      question: `What is your ${relationship.toLowerCase()}'s name?`,
      answer: firstMemberName,
    })
  }

  const primaryCaregiver = patient.caregivers.find((c) => c.role === 'Primary')
  if (primaryCaregiver?.name) {
    suggestions.push({
      id: generateId('vq'),
      question: "Who is your caregiver?",
      answer: primaryCaregiver.name.split(' ')[0],
    })
  }

  if (patient.address) {
    suggestions.push({ id: generateId('vq'), question: 'Where do you live?', answer: patient.address.split(',')[0].trim() })
  }

  suggestions.push({ id: generateId('vq'), question: 'What did you do this morning?', answer: '' })

  return suggestions
}
