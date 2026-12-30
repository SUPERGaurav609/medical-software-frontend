import { useEffect, useState } from 'react'
import {
  approveAppointmentQueue,
  fetchAppointments,
  updateAppointment,
} from '../../api/appointmentApi'
import { apiRequest, resolveMediaUrl } from '../../api/client'
import { createConsultation } from '../../api/consultationApi'
import { fetchLabReports } from '../../api/labReportApi'
import { fetchLabTests } from '../../api/labTestApi'
import { createPrescription } from '../../api/prescriptionApi'
import { createTestOrder, fetchTestOrders } from '../../api/testOrderApi'
import StatCard from '../../components/dashboard/StatCard'
import DetailViewModal from '../../components/operations/DetailViewModal'

export function DoctorDashboardPage({ currentUser, onNavigate }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiRequest('/doctors/me/dashboard')
      .then((res) => setData(res))
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [])

  const kpis = data?.kpis || {}

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-gradient-to-r from-[#008f6b] to-[#00b085] p-6 text-white shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-wider text-white/80">
            Hospital · Doctor Panel
          </p>
          <h1 className="text-[24px] font-bold mt-0.5">
            {data?.doctorName || currentUser?.fullName || 'Doctor'}
          </h1>
          <p className="text-[13.5px] text-white/90 mt-1">
            {data?.department || currentUser?.department || 'OPD'} · Room{' '}
            {data?.room || '101'} · Fee ₹{data?.fee ?? 500}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('doctor-appointments')}
          className="rounded-xl bg-white px-4 py-2.5 text-[13.5px] font-bold text-[#008f6b] shadow-sm hover:bg-[#f0fbf8] cursor-pointer"
        >
          Open Appointments & Queue →
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Today Appointments"
          value={loading ? '...' : kpis.todayAppointments ?? 0}
          subtitle="Scheduled today"
          icon="calendar"
          accent="emerald"
        />
        <StatCard
          title="Pending"
          value={loading ? '...' : kpis.pendingAppointments ?? 0}
          subtitle="Waiting in queue"
          icon="clock"
          accent="amber"
        />
        <StatCard
          title="In Progress"
          value={loading ? '...' : kpis.inProgressConsultations ?? 0}
          subtitle="Checked in"
          icon="clipboard"
          accent="sky"
        />
        <StatCard
          title="Completed Today"
          value={loading ? '...' : kpis.completedToday ?? 0}
          subtitle="Consultations done"
          icon="check"
          accent="teal"
        />
      </div>

      {data?.nextPatient && (
        <div className="rounded-2xl bg-white border border-[#e4efec] p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[12px] font-bold uppercase text-[#008f6b]">
              Next Patient in Queue
            </p>
            <h3 className="text-[17px] font-bold text-[#0b1315] mt-0.5">
              {data.nextPatient.patientName} ({data.nextPatient.patientCode})
            </h3>
            <p className="text-[13px] text-[#5c6d70]">
              {data.nextPatient.appointmentTime} · {data.nextPatient.type} ·{' '}
              {data.nextPatient.phone}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('doctor-appointments')}
            className="rounded-xl bg-[#00a878] px-4 py-2 text-[13px] font-bold text-white cursor-pointer"
          >
            Start Consultation
          </button>
        </div>
      )}
    </div>
  )
}

export function DoctorAppointmentsPage({ currentUser }) {
  const [appointments, setAppointments] = useState([])
  const [tab, setTab] = useState('Today')
  const [loading, setLoading] = useState(true)
  const [queueModal, setQueueModal] = useState(false)
  const [delayMode, setDelayMode] = useState('on_time')
  const [delayMins, setDelayMins] = useState(15)
  const [delayReason, setDelayReason] = useState('')
  const [consultingAppt, setConsultingAppt] = useState(null)
  const [diagnosis, setDiagnosis] = useState('')
  const [notes, setNotes] = useState('')
  const [medName, setMedName] = useState('')
  const [medDosage, setMedDosage] = useState('1-0-1 After Food')
  const [medDuration, setMedDuration] = useState('5 Days')
  const [catalog, setCatalog] = useState([])
  const [labs, setLabs] = useState([])
  const [selectedTests, setSelectedTests] = useState([])
  const [selectedLabId, setSelectedLabId] = useState('')
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState('')

  const load = () => {
    setLoading(true)
    fetchAppointments()
      .then((res) => setAppointments(res.appointments ?? []))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    fetchLabTests()
      .then((r) => setCatalog(r.tests ?? []))
      .catch(() => {})
    apiRequest('/test-orders/labs')
      .then((r) => setLabs(r.labs ?? []))
      .catch(() => {})
  }, [])

  const today = new Date().toISOString().slice(0, 10)
  const filtered = appointments.filter((a) => {
    if (tab === 'Today') {
      return a.date === today && a.status !== 'Completed' && a.status !== 'Cancelled'
    }
    if (tab === 'Upcoming') {
      return a.date > today && a.status !== 'Completed' && a.status !== 'Cancelled'
    }
    return a.status === 'Completed' || a.status === 'Cancelled'
  })

  const handleSaveQueue = async (e) => {
    e.preventDefault()
    const mins =
      delayMode === 'on_time'
        ? 0
        : delayMode === 'late'
          ? Number(delayMins) || 15
          : -(Number(delayMins) || 15)
    await apiRequest('/appointments/queue-status', {
      method: 'PUT',
      body: JSON.stringify({
        delayMinutes: mins,
        reason: delayMode === 'on_time' ? '' : delayReason,
        date: today,
      }),
    })
    setQueueModal(false)
    setFeedback('Live queue timing updated for waiting patients!')
    load()
  }

  const handleSaveConsultation = async (e) => {
    e.preventDefault()
    if (!consultingAppt || !diagnosis.trim()) return
    setSaving(true)
    try {
      const doctorName = currentUser?.fullName || consultingAppt.doctorName
      await createConsultation({
        patientName: consultingAppt.patientName,
        doctorName,
        department: consultingAppt.department,
        diagnosis: diagnosis.trim(),
        vitals: 'Recorded in OPD',
        notes: notes.trim(),
        status: 'Completed',
      })
      if (medName.trim()) {
        await createPrescription({
          patientName: consultingAppt.patientName,
          doctorName,
          medicines: [
            {
              name: medName.trim(),
              dosage: medDosage.trim(),
              duration: medDuration.trim(),
            },
          ],
          status: 'Issued',
        })
      }
      const chosenLab = labs.find((l) => l.id === selectedLabId)
      for (const testName of selectedTests) {
        await createTestOrder({
          patientName: consultingAppt.patientName,
          testName,
          doctorName,
          priority: 'Normal',
          status: 'Requested',
          ...(chosenLab ? { labId: chosenLab.id, labName: chosenLab.name } : {}),
        })
      }
      await updateAppointment(consultingAppt.id, { status: 'Completed' })
      setConsultingAppt(null)
      setDiagnosis('')
      setNotes('')
      setMedName('')
      setSelectedTests([])
      setFeedback('Consultation, prescription & lab orders saved!')
      load()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-[#0b1315]">
            Doctor Appointments & Queue
          </h1>
          <p className="text-[13px] text-[#5c6d70]">
            Manage today's OPD queue, broadcast delay/early timing, and complete consultations.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setQueueModal(true)}
          className="rounded-xl bg-[#00a878] px-4 py-2 text-[13px] font-bold text-white hover:bg-[#008f6b] cursor-pointer"
        >
          Update Live Queue Timing
        </button>
      </div>

      {feedback && (
        <div className="rounded-xl bg-[#dcfce7] border border-[#bbf7d0] px-4 py-2.5 text-[13px] font-semibold text-[#15803d]">
          {feedback}
        </div>
      )}

      <div className="flex gap-2">
        {['Today', 'Upcoming', 'History'].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-xl px-4 py-2 text-[13px] font-bold cursor-pointer ${
              tab === t
                ? 'bg-[#00a878] text-white'
                : 'bg-white border border-[#dceae6] text-[#475569]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="py-10 text-center text-[13.5px] text-[#5c6d70]">Loading...</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#e4efec] p-8 text-center text-[13.5px] text-[#5c6d70]">
          No appointments in {tab}.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => (
            <div
              key={a.id}
              className="rounded-2xl bg-white border border-[#e4efec] p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                {a.patientAvatarUrl ? (
                  <img
                    src={resolveMediaUrl(a.patientAvatarUrl)}
                    alt={a.patientName}
                    className="h-11 w-11 rounded-full object-cover border border-[#c3ece0]"
                  />
                ) : (
                  <div className="h-11 w-11 rounded-full bg-[#e3f7ef] flex items-center justify-center font-bold text-[#047857]">
                    {a.patientName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="text-[15px] font-bold text-[#0b1315]">
                    {a.patientName}{' '}
                    {a.patientUhid && (
                      <span className="text-[12px] font-semibold text-[#008f6b]">
                        ({a.patientUhid})
                      </span>
                    )}
                  </p>
                  <p className="text-[12.5px] text-[#5c6d70]">
                    {a.date} · {a.time} · Token {a.code} ·{' '}
                    {a.patientAge > 0 ? `${a.patientAge}y` : ''}{' '}
                    {a.patientGender || ''} · {a.phone}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-[11.5px] font-bold ${
                    a.queueApprovalStatus === 'Approved'
                      ? 'bg-[#e3f7ef] text-[#047857]'
                      : a.queueApprovalStatus === 'Expired'
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {a.queueApprovalStatus === 'Approved'
                    ? 'Queue Approved'
                    : a.queueApprovalStatus === 'Expired'
                      ? 'Expired'
                      : 'Pending Approval'}
                </span>
                <span className="rounded-full bg-[#e3f7ef] px-3 py-1 text-[12px] font-bold text-[#047857]">
                  {a.status}
                </span>
                {a.status === 'Scheduled' &&
                  a.queueApprovalStatus !== 'Approved' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await approveAppointmentQueue(a.id)
                        load()
                      }}
                      className="rounded-lg bg-[#0f766e] px-3 py-1.5 text-[12px] font-bold text-white cursor-pointer"
                    >
                      Approve Queue
                    </button>
                  )}
                {a.status === 'Scheduled' &&
                  a.queueApprovalStatus === 'Approved' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await updateAppointment(a.id, { status: 'Checked In' })
                        load()
                      }}
                      className="rounded-lg border border-[#00a878] px-3 py-1.5 text-[12px] font-bold text-[#008f6b] cursor-pointer"
                    >
                      Check In
                    </button>
                  )}
                {a.status !== 'Completed' && a.status !== 'Cancelled' && (
                  <button
                    type="button"
                    onClick={() => setConsultingAppt(a)}
                    className="rounded-lg bg-[#00a878] px-3.5 py-1.5 text-[12px] font-bold text-white cursor-pointer"
                  >
                    Start Consultation
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {queueModal && (
        <DetailViewModal
          title="Live Queue Timing"
          subtitle="Notify waiting patients if OPD is running late or early."
          onClose={() => setQueueModal(false)}
        >
          <form onSubmit={handleSaveQueue} className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'on_time', label: 'On Time' },
                { id: 'late', label: 'Late (+min)' },
                { id: 'early', label: 'Early (-min)' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setDelayMode(m.id)}
                  className={`rounded-xl border py-2 text-[12.5px] font-bold cursor-pointer ${
                    delayMode === m.id
                      ? 'border-[#00a878] bg-[#00a878] text-white'
                      : 'border-[#dceae6] bg-white text-[#1e293b]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            {delayMode !== 'on_time' && (
              <>
                <input
                  type="number"
                  min="5"
                  max="180"
                  value={delayMins}
                  onChange={(e) => setDelayMins(e.target.value)}
                  placeholder="Minutes (e.g. 15)"
                  className="w-full rounded-xl border border-[#dceae6] px-3 py-2 text-[13.5px]"
                />
                <input
                  type="text"
                  value={delayReason}
                  onChange={(e) => setDelayReason(e.target.value)}
                  placeholder="Reason (e.g. Emergency case in OPD)"
                  className="w-full rounded-xl border border-[#dceae6] px-3 py-2 text-[13.5px]"
                />
              </>
            )}
            <button
              type="submit"
              className="w-full rounded-xl bg-[#00a878] py-2.5 text-[14px] font-bold text-white cursor-pointer"
            >
              Save Queue Status
            </button>
          </form>
        </DetailViewModal>
      )}

      {consultingAppt && (
        <DetailViewModal
          title={`Consultation · ${consultingAppt.patientName}`}
          subtitle={`${consultingAppt.department} · Token ${consultingAppt.code}`}
          onClose={() => setConsultingAppt(null)}
        >
          <form onSubmit={handleSaveConsultation} className="space-y-3">
            <input
              type="text"
              required
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              placeholder="Diagnosis *"
              className="w-full rounded-xl border border-[#dceae6] px-3 py-2 text-[13.5px]"
            />
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Clinical notes & advice"
              className="w-full rounded-xl border border-[#dceae6] px-3 py-2 text-[13.5px]"
            />
            <div className="rounded-xl bg-[#f6fbfa] border border-[#e4efec] p-3 space-y-2">
              <p className="text-[12px] font-bold text-[#008f6b]">
                Prescription (Optional)
              </p>
              <input
                type="text"
                value={medName}
                onChange={(e) => setMedName(e.target.value)}
                placeholder="Medicine Name (e.g. Paracetamol 500mg)"
                className="w-full rounded-lg border border-[#dceae6] bg-white px-3 py-1.5 text-[13px]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={medDosage}
                  onChange={(e) => setMedDosage(e.target.value)}
                  placeholder="Dosage"
                  className="rounded-lg border border-[#dceae6] bg-white px-3 py-1.5 text-[13px]"
                />
                <input
                  type="text"
                  value={medDuration}
                  onChange={(e) => setMedDuration(e.target.value)}
                  placeholder="Duration"
                  className="rounded-lg border border-[#dceae6] bg-white px-3 py-1.5 text-[13px]"
                />
              </div>
            </div>
            {catalog.length > 0 && (
              <div className="rounded-xl bg-[#f6fbfa] border border-[#e4efec] p-3 space-y-2">
                <p className="text-[12px] font-bold text-[#008f6b]">
                  Order Lab Tests (Optional)
                </p>
                {labs.length > 0 && (
                  <select
                    value={selectedLabId}
                    onChange={(e) => setSelectedLabId(e.target.value)}
                    className="w-full rounded-lg border border-[#dceae6] bg-white px-3 py-1.5 text-[12.5px]"
                  >
                    <option value="">Refer to: Any Available Lab</option>
                    {labs.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name} ({l.hospitalName || l.department})
                      </option>
                    ))}
                  </select>
                )}
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                  {catalog.map((t) => {
                    const active = selectedTests.includes(t.name)
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() =>
                          setSelectedTests((prev) =>
                            active
                              ? prev.filter((x) => x !== t.name)
                              : [...prev, t.name],
                          )
                        }
                        className={`rounded-lg border px-2.5 py-1 text-[11.5px] font-bold cursor-pointer ${
                          active
                            ? 'border-[#00a878] bg-[#00a878] text-white'
                            : 'border-[#dceae6] bg-white text-[#334155]'
                        }`}
                      >
                        {t.name}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-[#00a878] py-2.5 text-[14px] font-bold text-white cursor-pointer"
            >
              {saving ? 'Saving...' : 'Complete & Save Consultation'}
            </button>
          </form>
        </DetailViewModal>
      )}
    </div>
  )
}

export function DoctorLabReportsPage() {
  const [reports, setReports] = useState([])
  const [orders, setOrders] = useState([])
  const [tab, setTab] = useState('All')
  const [selectedReport, setSelectedReport] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetchLabReports().catch(() => ({ labReports: [] })),
      fetchTestOrders().catch(() => ({ testOrders: [] })),
    ])
      .then(([r, o]) => {
        setReports(r.labReports ?? [])
        setOrders(o.testOrders ?? [])
      })
      .finally(() => setLoading(false))
  }, [])

  const pendingOrders = orders.filter((o) => o.status !== 'Published')

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-bold text-[#0b1315]">Lab Orders & Reports</h1>
        <p className="text-[13px] text-[#5c6d70]">
          Track pending test pipeline stages and view published patient lab results.
        </p>
      </div>

      <div className="flex gap-2">
        {['All', 'Pending Orders', 'Published Reports'].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-xl px-4 py-2 text-[13px] font-bold cursor-pointer ${
              tab === t
                ? 'bg-[#00a878] text-white'
                : 'bg-white border border-[#dceae6] text-[#475569]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="py-10 text-center text-[13.5px] text-[#5c6d70]">Loading...</p>
      ) : (
        <div className="space-y-4">
          {(tab === 'All' || tab === 'Published Reports') && (
            <div className="rounded-2xl bg-white border border-[#e4efec] p-4 space-y-2.5">
              <h2 className="text-[15px] font-bold text-[#0b1315]">
                Published Lab Reports ({reports.length})
              </h2>
              {reports.length === 0 ? (
                <p className="text-[13px] text-[#5c6d70]">No reports yet.</p>
              ) : (
                reports.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl border border-[#e4efec] bg-[#f8fcfa] p-3.5 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-[#0b1315]">
                        {r.patientName} · {r.testName} ({r.reportCode})
                      </p>
                      <p className="text-[12px] text-[#5c6d70]">
                        {r.publishedDate} · {r.resultSummary} · {r.status}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedReport(r)}
                      className="rounded-lg bg-[#00a878] px-3 py-1.5 text-[12px] font-bold text-white cursor-pointer"
                    >
                      View Details
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {(tab === 'All' || tab === 'Pending Orders') && (
            <div className="rounded-2xl bg-white border border-[#e4efec] p-4 space-y-2.5">
              <h2 className="text-[15px] font-bold text-[#0b1315]">
                Pending Test Orders ({pendingOrders.length})
              </h2>
              {pendingOrders.length === 0 ? (
                <p className="text-[13px] text-[#5c6d70]">No pending test orders.</p>
              ) : (
                pendingOrders.map((o) => (
                  <div
                    key={o.id}
                    className="rounded-xl border border-[#e4efec] px-3.5 py-2.5 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-[#0b1315]">
                        {o.patientName} · {o.testName} ({o.orderCode})
                      </p>
                      <p className="text-[12px] text-[#5c6d70]">
                        {o.orderDate} · Priority: {o.priority}
                        {o.labName ? ` · Lab: ${o.labName}` : ''}
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11.5px] font-bold text-amber-700">
                      {o.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {selectedReport && (
        <DetailViewModal
          title={`${selectedReport.testName} · ${selectedReport.patientName}`}
          subtitle={`${selectedReport.reportCode} · ${selectedReport.publishedDate}`}
          onClose={() => setSelectedReport(null)}
        >
          <div className="space-y-3 text-[13px]">
            {(selectedReport.parameters ?? []).length > 0 && (
              <div className="rounded-xl border border-[#e4efec] overflow-hidden">
                <div className="grid grid-cols-3 bg-[#eaf7f3] px-3 py-2 font-bold text-[#0f766e]">
                  <span>Parameter</span>
                  <span>Result</span>
                  <span>Normal Range</span>
                </div>
                {selectedReport.parameters.map((p, idx) => (
                  <div key={idx} className="grid grid-cols-3 px-3 py-2 border-t border-[#eef5f3]">
                    <span className="font-semibold">{p.parameter}</span>
                    <span className="font-bold text-[#008f6b]">{p.result}</span>
                    <span className="text-[#5c6d70]">{p.normalRange}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="rounded-xl bg-[#f6fbfa] border border-[#e4efec] p-3">
              <p className="text-[11px] font-bold uppercase text-[#008f6b]">Findings</p>
              <p className="mt-1">{selectedReport.findings || 'No remarks.'}</p>
            </div>
          </div>
        </DetailViewModal>
      )}
    </div>
  )
}
