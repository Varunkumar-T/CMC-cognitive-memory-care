import React, { useMemo, useState } from 'react'
import {
  Stethoscope,
  Building2,
  Users,
  FileText,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Printer,
  Calendar,
  Search,
  Filter,
  Activity,
  Download,
  X,
} from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import { Card, CardHeader } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { getHospitalPatients, generateClinicalReport, updateHospitalPatient, downloadReportFile } from '../../services/hospitalStorage'
import { getSessions } from '../../services/gameSessionStorage'
import { computeAnalytics } from '../../services/cognitiveAnalytics'
import { getTasks, getCompletionPercent } from '../../services/taskStorage'
import { getAlerts } from '../../services/alertStorage'
import type { ClinicalReport, HospitalPatientRecord } from '../../types'

export default function HospitalDashboard() {
  const [patients, setPatients] = useState<HospitalPatientRecord[]>(() => getHospitalPatients())
  const [selectedPatientId, setSelectedPatientId] = useState<string>('hp-001')
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'NORMAL' | 'ATTENTION'>('ALL')
  const [activeReport, setActiveReport] = useState<ClinicalReport | null>(null)

  const sessions = useMemo(() => getSessions(), [])
  const analytics = useMemo(() => computeAnalytics(sessions), [sessions])
  const tasks = useMemo(() => getTasks(), [])
  const adherence = getCompletionPercent(tasks)
  const alerts = useMemo(() => getAlerts(), [])

  const selectedPatient = patients.find((p) => p.id === selectedPatientId) || patients[0]

  const chartData = useMemo(() => {
    return [...sessions]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-10)
      .map((s, i) => ({ name: `Day ${i + 1}`, score: s.score, accuracy: s.accuracy }))
  }, [sessions])

  const filteredPatients = patients.filter((p) => {
    const matchesSearch = p.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.assignedDoctor.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = filterStatus === 'ALL' || p.safetyStatus === filterStatus
    return matchesSearch && matchesFilter
  })

  const handleGenerateReport = () => {
    const report = generateClinicalReport(selectedPatient.id)
    setActiveReport(report)
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Clinic Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-cmc-sand/70 shadow-card flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-cmc-lavender/20 text-cmc-lavender flex items-center justify-center shrink-0">
            <Building2 size={30} />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-cmc-lavender bg-cmc-lavender/15 px-3 py-1 rounded-full">
              Clinical Telehealth &bull; RPM Desk
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-cmc-ink mt-2">
              Guwahati Neurological &amp; Memory Care Center
            </h1>
            <p className="text-sm text-cmc-ink/60 mt-0.5">
              Attending Physician: <strong>Dr. Debabrata Barman, MD (Neurology)</strong> &bull; Remote Geriatric Monitoring
            </p>
          </div>
        </div>
        <Button
          variant="primary"
          size="lg"
          icon={<FileText size={18} />}
          onClick={handleGenerateReport}
        >
          📄 Generate Clinical Report (PDF)
        </Button>
      </div>

      {/* Multi-Patient Registry Section */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-cmc-ink flex items-center gap-2">
              <Users size={20} className="text-cmc-blue" />
              Registered Patients Directory
            </h2>
            <p className="text-xs text-cmc-ink/50">Continuous remote telemetry from patient &amp; caregiver portals</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-2.5 text-cmc-ink/40" />
              <input
                type="text"
                placeholder="Search patient..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 border-2 border-cmc-sand rounded-xl text-xs focus:outline-none focus:border-cmc-blue"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-3 py-1.5 border-2 border-cmc-sand rounded-xl text-xs bg-white text-cmc-ink font-semibold"
            >
              <option value="ALL">All Statuses</option>
              <option value="NORMAL">Normal</option>
              <option value="ATTENTION">Attention</option>
            </select>
          </div>
        </div>

        {/* Directory Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-cmc-sand/70 text-xs font-bold uppercase text-cmc-ink/50">
                <th className="py-2.5 px-3">Patient Name</th>
                <th className="py-2.5 px-3">Age / Gender</th>
                <th className="py-2.5 px-3">Primary Caregiver</th>
                <th className="py-2.5 px-3">Safety Status</th>
                <th className="py-2.5 px-3">Cognitive Trend</th>
                <th className="py-2.5 px-3">Avg Accuracy</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cmc-sand/40">
              {filteredPatients.map((p) => {
                const isSelected = p.id === selectedPatientId
                return (
                  <tr
                    key={p.id}
                    onClick={() => setSelectedPatientId(p.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-cmc-blue-light/15 font-semibold' : 'hover:bg-cmc-cream/40'
                    }`}
                  >
                    <td className="py-3 px-3">
                      <div className="font-bold text-cmc-ink">{p.fullName}</div>
                      <div className="text-xs text-cmc-ink/40 font-mono">ID: {p.patientId}</div>
                    </td>
                    <td className="py-3 px-3 text-cmc-ink/70">{p.age} y/o &bull; {p.gender}</td>
                    <td className="py-3 px-3">
                      <div className="text-cmc-ink">{p.primaryCaregiverName}</div>
                      <div className="text-xs text-cmc-ink/50">{p.primaryCaregiverPhone}</div>
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={p.safetyStatus} size="sm" />
                    </td>
                    <td className="py-3 px-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${
                        p.cognitiveTrend === 'IMPROVING' ? 'bg-cmc-green/15 text-cmc-green' : 'bg-cmc-sand/60 text-cmc-ink/60'
                      }`}>
                        {p.cognitiveTrend}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-cmc-ink">{p.averageAccuracy}%</td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedPatientId(p.id)
                          handleGenerateReport()
                        }}
                        className="text-xs font-bold text-cmc-blue hover:underline"
                      >
                        Report &rarr;
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Patient Clinical Deep-Dive */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 space-y-4">
          <CardHeader
            title={`Clinical Telemetry: ${selectedPatient.fullName}`}
            subtitle="Real longitudinal game session trends &amp; routine adherence"
          />

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3EEE3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#3E6E9E" strokeWidth={2.5} name="Session Score" />
                <Line type="monotone" dataKey="accuracy" stroke="#4FA79A" strokeWidth={2.5} name="Accuracy %" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="p-3 bg-cmc-cream rounded-xl text-center">
              <div className="text-xs text-cmc-ink/50">Games Completed</div>
              <div className="text-xl font-bold text-cmc-ink mt-0.5">{analytics.gamesCompleted}</div>
            </div>
            <div className="p-3 bg-cmc-cream rounded-xl text-center">
              <div className="text-xs text-cmc-ink/50">Routine Adherence</div>
              <div className="text-xl font-bold text-cmc-green mt-0.5">{adherence}%</div>
            </div>
            <div className="p-3 bg-cmc-cream rounded-xl text-center">
              <div className="text-xs text-cmc-ink/50">Safety Alerts</div>
              <div className="text-xl font-bold text-cmc-coral mt-0.5">{alerts.length} Incidents</div>
            </div>
          </div>
        </Card>

        {/* Doctor Clinical Notes */}
        <Card className="space-y-4 flex flex-col justify-between">
          <div>
            <CardHeader title="Clinical Consultation Notes" subtitle="Physician notes recorded during visits" icon={<Stethoscope size={18} />} />
            <div className="p-3.5 bg-cmc-cream rounded-xl text-xs text-cmc-ink/75 leading-relaxed mt-2">
              <p className="font-semibold text-cmc-ink mb-1">Last Visit: {selectedPatient.lastVisitDate}</p>
              {selectedPatient.clinicalNotes}
            </div>
            <div className="mt-4 space-y-1.5 text-xs text-cmc-ink/60">
              <p>Next Scheduled Checkup: <strong>{selectedPatient.nextCheckupDate}</strong></p>
              <p>Prescribed Games: <strong>Memory Match &bull; Sequence Memory</strong></p>
            </div>
          </div>
          <Button
            variant="secondary"
            fullWidth
            icon={<Printer size={16} />}
            onClick={handleGenerateReport}
          >
            Prepare Printable Assessment
          </Button>
        </Card>
      </div>

      {/* Printable Clinical Report Modal / Sheet */}
      {activeReport && (
        <div className="fixed inset-0 z-[150] bg-cmc-ink/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-8 shadow-2xl space-y-6 my-8 print:m-0 print:p-0 print:shadow-none print:w-full">
            {/* Header / Actions */}
            <div className="flex items-center justify-between pb-4 border-b border-cmc-sand print:hidden">
              <span className="text-xs font-bold text-cmc-blue uppercase tracking-wider">
                📄 Clinical Assessment Report Ready
              </span>
              <div className="flex items-center gap-2">
                <Button size="md" variant="primary" icon={<Download size={16} />} onClick={() => downloadReportFile(activeReport)}>
                  Download Report File
                </Button>
                <Button size="md" variant="secondary" icon={<Printer size={16} />} onClick={handlePrint}>
                  Print / Save PDF
                </Button>
                <button
                  type="button"
                  onClick={() => setActiveReport(null)}
                  className="p-2 text-cmc-ink/40 hover:text-cmc-ink rounded-lg ml-2"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Printable Document Body */}
            <div className="space-y-6 text-cmc-ink">
              <div className="text-center space-y-1 border-b-2 border-cmc-ink pb-4">
                <h2 className="font-display text-2xl font-black uppercase tracking-wide">
                  {activeReport.clinicName}
                </h2>
                <p className="text-xs text-cmc-ink/60">Geriatric Neurology &bull; Remote Memory Monitoring Division</p>
                <p className="text-xs font-mono text-cmc-ink/50 mt-1">Generated: {activeReport.generatedAt}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs bg-cmc-cream/50 p-4 rounded-xl">
                <div>
                  <p><strong>Patient Name:</strong> {activeReport.patientName}</p>
                  <p><strong>Age:</strong> {activeReport.age} years old</p>
                  <p><strong>Attending Physician:</strong> {activeReport.doctorName}</p>
                </div>
                <div>
                  <p><strong>Evaluation Period:</strong> {activeReport.dateRange}</p>
                  <p><strong>Cognitive Trajectory:</strong> <span className="font-bold">{activeReport.cognitiveTrend}</span></p>
                  <p><strong>Routine Adherence:</strong> {activeReport.taskAdherencePercent}% compliance</p>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-sm uppercase tracking-wider text-cmc-ink/70">1. Cognitive Performance Metrics</h4>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 border border-cmc-sand rounded-xl">
                    <div className="text-xs text-cmc-ink/50">Average Game Score</div>
                    <div className="text-lg font-bold">{activeReport.averageScore} / 100</div>
                  </div>
                  <div className="p-3 border border-cmc-sand rounded-xl">
                    <div className="text-xs text-cmc-ink/50">Average Accuracy</div>
                    <div className="text-lg font-bold">{activeReport.averageAccuracy}%</div>
                  </div>
                  <div className="p-3 border border-cmc-sand rounded-xl">
                    <div className="text-xs text-cmc-ink/50">Total Sessions</div>
                    <div className="text-lg font-bold">{activeReport.totalGamesPlayed} Sessions</div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-sm uppercase tracking-wider text-cmc-ink/70">2. Safety Incident &amp; Inactivity Audit</h4>
                <div className="p-3.5 bg-cmc-cream rounded-xl text-xs space-y-1">
                  <p>&bull; Unresponsive Inactivity Escalations: <strong>{activeReport.unresponsiveIncidentsCount}</strong></p>
                  <p>&bull; Total Recorded Safety Alerts: <strong>{activeReport.safetyAlertsCount}</strong></p>
                  <p className="text-cmc-ink/60 mt-1">All safety alerts were acknowledged by primary caregiver Priya Kumar.</p>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-sm uppercase tracking-wider text-cmc-ink/70">3. Physician Summary &amp; Recommendations</h4>
                <p className="text-xs leading-relaxed text-cmc-ink/80 italic">"{activeReport.recommendations}"</p>
              </div>

              <div className="pt-8 flex justify-between items-end border-t border-cmc-sand">
                <div className="text-xs text-cmc-ink/40">
                  <p>Report ID: {activeReport.id}</p>
                  <p>Powered by CMC Cognitive Memory Care Platform</p>
                </div>
                <div className="text-center">
                  <div className="w-48 border-b border-cmc-ink mb-1" />
                  <p className="text-xs font-bold">{activeReport.doctorName}</p>
                  <p className="text-[10px] text-cmc-ink/50">Chief Neurologist &bull; Signature</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
