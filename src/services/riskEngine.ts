import type { SafetyStatus, VerificationState } from '../types'

export interface RiskInputs {
  minutesSinceMovement: number
  inactivityThresholdMinutes: number
  verificationState: VerificationState
  wearableConnected: boolean
  locationAvailable: boolean
}

export interface RiskResult {
  status: SafetyStatus
  reasons: string[]
}

/**
 * SAFETY MONITORING STATUS ENGINE — transparent, rule-based prototype logic.
 *
 * This is a SAFETY SUPPORT signal only. It is NOT a medical risk predictor,
 * it does not diagnose dementia, Alzheimer's disease, or any other
 * condition, and it never infers a clinical conclusion. It only evaluates
 * observable, caregiver-visible signals: movement, verification response,
 * device connectivity. A missed response is reported as exactly that — a
 * missed response — never as evidence of cognitive decline.
 */
export function evaluateRisk(input: RiskInputs): RiskResult {
  const reasons: string[] = []

  if (!input.wearableConnected) {
    reasons.push('No wearable is connected — monitoring is limited to manual check-ins.')
  }

  const inactive = input.minutesSinceMovement >= input.inactivityThresholdMinutes

  if (
    input.verificationState === 'reminder_3' ||
    input.verificationState === 'alert_triggered'
  ) {
    reasons.push('Three reminders were sent without a confirmed response.')
    return { status: 'HIGH ATTENTION', reasons }
  }

  if (inactive && (input.verificationState === 'unconfirmed' || input.verificationState === 'awaiting_response' || input.verificationState === 'reminder_1' || input.verificationState === 'reminder_2')) {
    reasons.push(`No movement for ${input.minutesSinceMovement} minutes and verification is not yet confirmed.`)
    return { status: 'ATTENTION', reasons }
  }

  if (inactive) {
    reasons.push(`No movement detected for ${input.minutesSinceMovement} minutes.`)
    return { status: 'ATTENTION', reasons }
  }

  reasons.push('Movement detected recently and no verification is pending.')
  return { status: 'NORMAL', reasons }
}
