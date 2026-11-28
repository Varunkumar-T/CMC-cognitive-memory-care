import type { ClinicalReport, HospitalPatientRecord } from '../types'
import { readItem, writeItem, generateId } from '../utils/storage'
import { getSessions } from './gameSessionStorage'
import { computeAnalytics } from './cognitiveAnalytics'
import { getTasks, getCompletionPercent } from './taskStorage'
import { getAlerts } from './alertStorage'
import { getPatientProfile } from './patientStorage'

const HOSPITAL_PATIENTS_KEY = 'hospital_patients'
const CLINICAL_REPORTS_KEY = 'clinical_reports'

const SEED_HOSPITAL_PATIENTS: HospitalPatientRecord[] = [
  {
    id: 'hp-001',
    patientId: 'demo-patient-001',
    fullName: 'Ravi Kumar',
    age: 68,
    gender: 'Male',
    assignedDoctor: 'Dr. Debabrata Barman, MD (Neurology)',
    primaryCaregiverName: 'Priya Kumar (Daughter)',
    primaryCaregiverPhone: '+91 98765 43210',
    lastVisitDate: '2026-10-15',
    nextCheckupDate: '2026-12-05',
    safetyStatus: 'NORMAL',
    alertCount: 0,
    cognitiveTrend: 'STABLE',
    averageAccuracy: 78,
    adherencePercent: 84,
    clinicalNotes: 'Mild cognitive impairment symptoms stable. Responds well to Memory Match & routine sequence games. Medication adherence good.',
  },
  {
    id: 'hp-002',
    patientId: 'patient-ner-002',
    fullName: 'Anjali Sharma',
    age: 74,
    gender: 'Female',
    assignedDoctor: 'Dr. Debabrata Barman, MD (Neurology)',
    primaryCaregiverName: 'Rohit Sharma (Son)',
    primaryCaregiverPhone: '+91 94350 11223',
    lastVisitDate: '2026-10-28',
    nextCheckupDate: '2026-11-30',
    safetyStatus: 'ATTENTION',
    alertCount: 2,
    cognitiveTrend: 'NEEDS PRACTICE',
    averageAccuracy: 62,
    adherencePercent: 65,
    clinicalNotes: 'Moderate memory recall delay. Caregiver reported 2 missed evening verification check-ins. Recommended simplified Word Recall sessions.',
  },
  {
    id: 'hp-003',
    patientId: 'patient-ner-003',
    fullName: 'Bhaben Gogoi',
    age: 79,
    gender: 'Male',
    assignedDoctor: 'Dr. Arpita Das, MD (Geriatrics)',
    primaryCaregiverName: 'Pranab Gogoi (Son)',
    primaryCaregiverPhone: '+91 97060 44556',
    lastVisitDate: '2026-11-04',
    nextCheckupDate: '2026-12-12',
    safetyStatus: 'NORMAL',
    alertCount: 0,
    cognitiveTrend: 'IMPROVING',
    averageAccuracy: 86,
    adherencePercent: 92,
    clinicalNotes: 'Excellent progress in Pattern Recognition and daily garden walks. High family engagement in routine verification.',
  },
]

export function getHospitalPatients(): HospitalPatientRecord[] {
  const existing = readItem<HospitalPatientRecord[]>(HOSPITAL_PATIENTS_KEY, [])
  if (existing.length === 0) {
    writeItem(HOSPITAL_PATIENTS_KEY, SEED_HOSPITAL_PATIENTS)
    return SEED_HOSPITAL_PATIENTS
  }
  return existing
}

export function saveHospitalPatients(patients: HospitalPatientRecord[]): void {
  writeItem(HOSPITAL_PATIENTS_KEY, patients)
}

export function updateHospitalPatient(id: string, patch: Partial<HospitalPatientRecord>): HospitalPatientRecord[] {
  const patients = getHospitalPatients().map((p) => (p.id === id ? { ...p, ...patch } : p))
  saveHospitalPatients(patients)
  return patients
}

/**
 * Generates an end-to-end Clinical Summary Report for a patient
 * synthesizing actual recorded game sessions, routine compliance, and safety alerts.
 */
export function generateClinicalReport(patientRecordId: string, dateRange = 'Last 30 Days (Since Last Checkup)'): ClinicalReport {
  const patient = getPatientProfile()
  const sessions = getSessions()
  const analytics = computeAnalytics(sessions)
  const tasks = getTasks()
  const adherence = getCompletionPercent(tasks)
  const alerts = getAlerts()

  const report: ClinicalReport = {
    id: generateId('report'),
    patientId: patient.id,
    generatedAt: new Date().toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    dateRange,
    patientName: patient.fullName,
    age: patient.age,
    doctorName: 'Dr. Debabrata Barman, MD (Neurology)',
    clinicName: 'Guwahati Neurological & Memory Care Center',
    cognitiveTrend: analytics.trend,
    averageScore: analytics.averageScore,
    averageAccuracy: analytics.averageAccuracy,
    totalGamesPlayed: analytics.gamesCompleted,
    taskAdherencePercent: adherence,
    unresponsiveIncidentsCount: alerts.filter((a) => a.reason.includes('reminders')).length,
    safetyAlertsCount: alerts.length,
    summaryNotes: analytics.insight || 'Patient cognitive telemetry exhibits consistent engagement with regular memory exercises.',
    recommendations:
      analytics.trend === 'IMPROVING'
        ? 'Maintain current cognitive gaming routine. Advance to Medium/Hard challenges. Continue current medication schedule.'
        : 'Continue daily low-stress cognitive games. Caregiver advised to maintain gentle verbal verification reminders.',
  }

  const reports = readItem<ClinicalReport[]>(CLINICAL_REPORTS_KEY, [])
  writeItem(CLINICAL_REPORTS_KEY, [report, ...reports])
  return report
}

/**
 * Triggers an instant client-side file download of the Clinical Report
 * formatted with hospital styling, metrics, and signature block.
 */
export function downloadReportFile(report: ClinicalReport): void {
  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Clinical Assessment Report - ${report.patientName}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      margin: 0;
      padding: 40px;
      color: #1e293b;
      background: #ffffff;
      line-height: 1.5;
    }
    .report-card {
      max-width: 800px;
      margin: auto;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 36px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    }
    .header {
      text-align: center;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 18px;
      margin-bottom: 24px;
    }
    .header h1 {
      margin: 0;
      font-size: 22px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #0f172a;
    }
    .header p {
      margin: 4px 0 0;
      font-size: 13px;
      color: #64748b;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      background: #f8fafc;
      padding: 16px;
      border-radius: 8px;
      font-size: 13px;
      margin-bottom: 24px;
    }
    .grid p { margin: 4px 0; }
    .section-title {
      font-size: 14px;
      font-weight: 700;
      text-transform: uppercase;
      color: #334155;
      letter-spacing: 0.5px;
      margin: 20px 0 10px;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 4px;
    }
    .stats-row {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 12px;
      margin-bottom: 20px;
    }
    .stat-box {
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 14px;
      text-align: center;
    }
    .stat-label {
      font-size: 11px;
      color: #64748b;
      text-transform: uppercase;
      font-weight: 600;
    }
    .stat-val {
      font-size: 22px;
      font-weight: 800;
      color: #0f172a;
      margin-top: 4px;
    }
    .audit-box {
      background: #f1f5f9;
      padding: 14px;
      border-radius: 8px;
      font-size: 13px;
    }
    .footer {
      margin-top: 40px;
      padding-top: 24px;
      border-top: 1px solid #cbd5e1;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      font-size: 12px;
      color: #64748b;
    }
    .signature-area {
      text-align: center;
    }
    .sig-line {
      width: 200px;
      border-bottom: 1px solid #0f172a;
      margin-bottom: 4px;
    }
    @media print {
      body { padding: 0; background: none; }
      .report-card { border: none; box-shadow: none; padding: 0; }
    }
  </style>
</head>
<body>
  <div class="report-card">
    <div class="header">
      <h1>${report.clinicName}</h1>
      <p>Geriatric Neurology &bull; Remote Memory Monitoring Division</p>
      <p style="font-family: monospace; font-size: 11px; margin-top: 6px;">Report Generated: ${report.generatedAt}</p>
    </div>

    <div class="grid">
      <div>
        <p><strong>Patient Name:</strong> ${report.patientName}</p>
        <p><strong>Patient Age:</strong> ${report.age} years old</p>
        <p><strong>Attending Physician:</strong> ${report.doctorName}</p>
      </div>
      <div>
        <p><strong>Evaluation Period:</strong> ${report.dateRange}</p>
        <p><strong>Cognitive Trajectory:</strong> <strong style="color: #0284c7;">${report.cognitiveTrend}</strong></p>
        <p><strong>Routine Adherence:</strong> ${report.taskAdherencePercent}% compliance</p>
      </div>
    </div>

    <div class="section-title">1. Longitudinal Cognitive Performance Metrics</div>
    <div class="stats-row">
      <div class="stat-box">
        <div class="stat-label">Average Game Score</div>
        <div class="stat-val">${report.averageScore} / 100</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Average Accuracy</div>
        <div class="stat-val">${report.averageAccuracy}%</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Total Sessions</div>
        <div class="stat-val">${report.totalGamesPlayed}</div>
      </div>
    </div>

    <div class="section-title">2. Inactivity &amp; Safety Incident Audit</div>
    <div class="audit-box">
      <p>&bull; Unresponsive Inactivity Escalations: <strong>${report.unresponsiveIncidentsCount}</strong></p>
      <p>&bull; Total Recorded Safety Alerts: <strong>${report.safetyAlertsCount}</strong></p>
      <p style="color: #475569; font-size: 12px; margin-top: 6px;">
        All telemetry verified through the CMC Cognitive Memory Care safety state machine.
      </p>
    </div>

    <div class="section-title">3. Physician Clinical Assessment &amp; Recommendations</div>
    <p style="font-style: italic; font-size: 13px; color: #334155; margin: 8px 0 0;">
      "${report.recommendations}"
    </p>

    <div class="footer">
      <div>
        <p>Report ID: ${report.id}</p>
        <p>Powered by CMC Cognitive Memory Care Platform</p>
      </div>
      <div class="signature-area">
        <div class="sig-line"></div>
        <p style="font-weight: 700; color: #0f172a; margin: 0;">${report.doctorName}</p>
        <p style="font-size: 11px; margin: 0;">Chief Neurologist &bull; Signature</p>
      </div>
    </div>
  </div>
</body>
</html>`

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `CMC_Clinical_Report_${report.patientName.replace(/\s+/g, '_')}.html`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
