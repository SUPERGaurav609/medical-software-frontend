import { useEffect, useMemo, useState } from 'react'
import {
  createAppointment,
  fetchAppointments,
  updateAppointment,
} from '../../api/appointmentApi'
import { apiRequest, resolveMediaUrl } from '../../api/client'
import { fetchConsultations } from '../../api/consultationApi'
import { fetchDoctors } from '../../api/doctorApi'
import { fetchLabReports } from '../../api/labReportApi'
import { fetchPrescriptions } from '../../api/prescriptionApi'
import { fetchTestOrders } from '../../api/testOrderApi'
import StatCard from '../../components/dashboard/StatCard'
import DetailViewModal from '../../components/operations/DetailViewModal'

export function PatientDashboardPage({ currentUser, onNavigate }) {
  const [appointments, setAppointments] = useState([])
  const [reports, setReports] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [consultations, setConsultations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([
      fetchAppointments().catch(() => ({ appointments: [] })),
      fetchLabReports().catch(() => ({ labReports: [] })),
      fetchPrescriptions().catch(() => ({ prescriptions: [] })),
      fetchConsultations().catch(() => ({ consultations: [] })),
    ]).then(([a, r, p, c]) => {
      if (!active) return
      setAppointments(a.appointments ?? [])
      setReports(r.labReports ?? [])
      setPrescriptions(p.prescriptions ?? [])
      setConsultations(c.consultations ?? [])
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  const upcoming = appointments.filter(
    (a) => a.status !== 'Completed' && a.status !== 'Cancelled',
  )
  const completed = appointments.filter((a) => a.status === 'Completed')

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-gradient-to-r from-[#008f6b] to-[#00b085] p-6 text-white shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[12.5px] font-semibold uppercase tracking-wider text-white/80">
            Patient Portal
          </p>
          <h1 className="text-[24px] font-bold mt-0.5">
            Hello, {currentUser?.fullName || 'Patient'}
          </h1>
          <p className="text-[13.5px] text-white/90 mt-1">
            Book doctor visits, track live OPD queue, and view prescriptions & lab reports.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('patient-doctors')}
          className="rounded-xl bg-white px-4 py-2.5 text-[13.5px] font-bold text-[#008f6b] shadow-sm hover:bg-[#f0fbf8] transition cursor-pointer"
        >
          + Book Appointment
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Upcoming Visits"
          value={loading ? '...' : upcoming.length}
          subtitle="Active OPD queue"
          icon="calendar"
          accent="emerald"
        />
        <StatCard
          title="Completed Visits"
          value={loading ? '...' : completed.length}
          subtitle={`${consultations.length} consultations`}
          icon="check"
          accent="teal"
        />
        <StatCard
          title="Prescriptions"
          value={loading ? '...' : prescriptions.length}
          subtitle="Digital Rx issued"
          icon="file-text"
          accent="sky"
        />
        <StatCard
          title="Lab Reports"
          value={loading ? '...' : reports.length}
          subtitle="Published reports"
          icon="microscope"
          accent="amber"
        />
      </div>

      <div className="rounded-2xl bg-white border border-[#e4efec] p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[16px] font-bold text-[#0b1315]">
            Upcoming Appointments & Live Queue
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('patient-appointments')}
            className="text-[13px] font-bold text-[#00a878] hover:underline cursor-pointer"
          >
            View All →
          </button>
        </div>
        {upcoming.length === 0 ? (
          <p className="text-[13.5px] text-[#5c6d70] py-6 text-center">
            No upcoming appointments. Click "Book Appointment" to schedule a visit.
          </p>
        ) : (
          <div className="space-y-3">
            {upcoming.slice(0, 4).map((appt) => (
              <div
                key={appt.id}
                className="rounded-xl border border-[#e4efec] bg-[#f8fcfa] p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="text-[14.5px] font-bold text-[#0b1315]">
                    {appt.doctorName} ·{' '}
                    <span className="text-[#008f6b]">{appt.department}</span>
                  </p>
                  <p className="text-[12.5px] text-[#5c6d70] mt-0.5">
                    {appt.date} at {appt.time} · Token {appt.code}
                  </p>
                  {appt.queuePosition > 0 && (
                    <p className="text-[12px] font-semibold mt-1 text-[#0f766e]">
                      Queue #{appt.queuePosition} of {appt.queueTotal} ·{' '}
                      {appt.patientsAhead === 0
                        ? 'You are next!'
                        : `${appt.patientsAhead} ahead`}
                      {appt.delayMinutes > 0 &&
                        ` · Running ${appt.delayMinutes} min late${appt.delayReason ? ` (${appt.delayReason})` : ''}`}
                      {appt.delayMinutes < 0 &&
                        ` · Doctor early by ${Math.abs(appt.delayMinutes)} min${appt.delayReason ? ` (${appt.delayReason})` : ''}`}
                    </p>
                  )}
                </div>
                <span className="rounded-full bg-[#e3f7ef] px-3 py-1 text-[12px] font-bold text-[#047857]">
                  {appt.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function PatientDoctorsPage({ currentUser, onNavigate }) {
  const [doctors, setDoctors] = useState([])
  const [search, setSearch] = useState('')
  const [dept, setDept] = useState('All')
  const [loading, setLoading] = useState(true)
  const [bookingDoc, setBookingDoc] = useState(null)
  const [bookDate, setBookDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [bookTime, setBookTime] = useState('10:00 AM')
  const [bookType, setBookType] = useState('OPD')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchDoctors()
      .then((res) => setDoctors((res.doctors ?? []).filter((d) => d.status === 'Active')))
      .finally(() => setLoading(false))
  }, [])

  const depts = useMemo(
    () => ['All', ...new Set(doctors.map((d) => d.department).filter(Boolean))],
    [doctors],
  )

  const filtered = doctors.filter((d) => {
    const q = search.trim().toLowerCase()
    const matchDept = dept === 'All' || d.department === dept
    const matchQ =
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.specialization.toLowerCase().includes(q) ||
      d.department.toLowerCase().includes(q)
    return matchDept && matchQ
  })

  const handleBook = async (e) => {
    e.preventDefault()
    if (!bookingDoc) return
    setSaving(true)
    setMessage('')
    try {
      await createAppointment({
        patientName: currentUser?.fullName || 'Patient',
        phone: currentUser?.phone || '+91 98000 00000',
        doctorName: bookingDoc.name,
        department: bookingDoc.department,
        date: bookDate,
        time: bookTime,
        type: bookType,
        status: 'Scheduled',
      })
      setBookingDoc(null)
      setMessage('Appointment booked successfully!')
      setTimeout(() => onNavigate('patient-appointments'), 700)
    } catch (err) {
      setMessage(err.message || 'Could not book appointment.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-[#0b1315]">Our Doctors</h1>
          <p className="text-[13px] text-[#5c6d70]">
            Choose a specialist and book your OPD appointment.
          </p>
        </div>
      </div>

      {message && (
        <div className="rounded-xl bg-[#dcfce7] border border-[#bbf7d0] px-4 py-2.5 text-[13px] font-semibold text-[#15803d]">
          {message}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search doctor, specialization, department..."
          className="flex-1 min-w-[220px] rounded-xl border border-[#dceae6] bg-white px-3.5 py-2 text-[13.5px] focus:border-[#00a878] focus:outline-none"
        />
        <select
          value={dept}
          onChange={(e) => setDept(e.target.value)}
          className="rounded-xl border border-[#dceae6] bg-white px-3.5 py-2 text-[13.5px] font-medium focus:border-[#00a878] focus:outline-none"
        >
          {depts.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-[13.5px] text-[#5c6d70] py-10 text-center">Loading doctors...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((doc) => (
            <div
              key={doc.id}
              className="rounded-2xl bg-white border border-[#e4efec] p-4 flex flex-col justify-between gap-3 shadow-xs"
            >
              <div className="flex items-start gap-3">
                {doc.avatarUrl ? (
                  <img
                    src={resolveMediaUrl(doc.avatarUrl)}
                    alt={doc.name}
                    className="h-12 w-12 rounded-full object-cover border border-[#c3ece0]"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-full bg-[#e3f7ef] flex items-center justify-center font-bold text-[#047857]">
                    {doc.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="text-[15px] font-bold text-[#0b1315] truncate">
                    {doc.name}
                  </h3>
                  <p className="text-[12.5px] font-semibold text-[#008f6b]">
                    {doc.specialization} · {doc.department}
                  </p>
                  <p className="text-[12px] text-[#5c6d70] mt-0.5">
                    {doc.qualifications} · Room {doc.room}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-[#eef5f3] pt-3 text-[12.5px]">
                <div>
                  <span className="font-bold text-[#0b1315]">₹{doc.fee}</span>
                  <span className="text-[#5c6d70] ml-2">{doc.schedule}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setBookingDoc(doc)}
                  className="rounded-xl bg-[#00a878] px-3.5 py-1.5 text-[12.5px] font-bold text-white hover:bg-[#008f6b] cursor-pointer"
                >
                  Book Visit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {bookingDoc && (
        <DetailViewModal
          title={`Book Appointment · ${bookingDoc.name}`}
          subtitle={`${bookingDoc.department} · Room ${bookingDoc.room} · Fee ₹${bookingDoc.fee}`}
          onClose={() => setBookingDoc(null)}
        >
          <form onSubmit={handleBook} className="space-y-3">
            <div>
              <label className="block text-[12px] font-bold text-[#374151] mb-1">
                Select Date
              </label>
              <input
                type="date"
                required
                min={new Date().toISOString().slice(0, 10)}
                value={bookDate}
                onChange={(e) => setBookDate(e.target.value)}
                className="w-full rounded-xl border border-[#dceae6] px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#374151] mb-1">
                Time Slot
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '04:00 PM', '05:00 PM'].map(
                  (slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setBookTime(slot)}
                      className={`rounded-lg border py-1.5 text-[12px] font-bold cursor-pointer ${
                        bookTime === slot
                          ? 'border-[#00a878] bg-[#00a878] text-white'
                          : 'border-[#dceae6] bg-white text-[#1e293b]'
                      }`}
                    >
                      {slot}
                    </button>
                  ),
                )}
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#374151] mb-1">
                Visit Type
              </label>
              <select
                value={bookType}
                onChange={(e) => setBookType(e.target.value)}
                className="w-full rounded-xl border border-[#dceae6] px-3 py-2 text-[13.5px]"
              >
                <option value="OPD">OPD</option>
                <option value="Follow-up">Follow-up</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-[#00a878] py-2.5 text-[14px] font-bold text-white hover:bg-[#008f6b] cursor-pointer"
            >
              {saving ? 'Booking...' : 'Confirm Appointment'}
            </button>
          </form>
        </DetailViewModal>
      )}
    </div>
  )
}

export function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState([])
  const [tab, setTab] = useState('Upcoming')
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    fetchAppointments()
      .then((res) => setAppointments(res.appointments ?? []))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = appointments.filter((a) => {
    if (tab === 'Upcoming') return a.status !== 'Completed' && a.status !== 'Cancelled'
    return a.status === tab
  })

  const handleCancel = async (appt) => {
    await updateAppointment(appt.id, { status: 'Cancelled' })
    load()
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-[#0b1315]">My Appointments</h1>
          <p className="text-[13px] text-[#5c6d70]">
            Track your live queue position, doctor timing updates, and visit history.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="rounded-xl border border-[#dceae6] bg-white px-3.5 py-2 text-[12.5px] font-bold text-[#008f6b] cursor-pointer"
        >
          Refresh Queue
        </button>
      </div>

      <div className="flex gap-2">
        {['Upcoming', 'Completed', 'Cancelled'].map((t) => (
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
          No {tab.toLowerCase()} appointments found.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => (
            <div
              key={a.id}
              className="rounded-2xl bg-white border border-[#e4efec] p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[15.5px] font-bold text-[#0b1315]">
                    {a.doctorName}{' '}
                    <span className="text-[13px] font-semibold text-[#008f6b]">
                      ({a.department})
                    </span>
                  </p>
                  <p className="text-[12.5px] text-[#5c6d70]">
                    {a.date} · {a.time} · Token {a.code} · {a.type}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#e3f7ef] px-3 py-1 text-[12px] font-bold text-[#047857]">
                    {a.status}
                  </span>
                  {tab === 'Upcoming' && (
                    <button
                      type="button"
                      onClick={() => handleCancel(a)}
                      className="rounded-lg border border-rose-200 px-3 py-1 text-[12px] font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              {tab === 'Upcoming' && a.queuePosition > 0 && (
                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-[12.5px] font-semibold ${
                    a.delayMinutes > 0
                      ? 'bg-amber-50 border-amber-200 text-amber-800'
                      : 'bg-[#f2fbf8] border-[#cdebe2] text-[#0f766e]'
                  }`}
                >
                  <span className="inline-block rounded-md bg-[#00a878] px-2 py-0.5 text-[11px] font-bold text-white mr-2">
                    Queue #{a.queuePosition} of {a.queueTotal}
                  </span>
                  <span>
                    {a.patientsAhead === 0
                      ? 'You are next!'
                      : `${a.patientsAhead} patient(s) ahead`}
                  </span>
                  {a.currentlyServing && (
                    <span className="ml-2">· Now serving: {a.currentlyServing}</span>
                  )}
                  <span className="ml-2">
                    {a.delayMinutes > 0
                      ? `· Running ${a.delayMinutes} min late${a.delayReason ? ` (${a.delayReason})` : ''}`
                      : a.delayMinutes < 0
                        ? `· Reach ${Math.abs(a.delayMinutes)} min early${a.delayReason ? ` (${a.delayReason})` : ''}`
                        : `· On Time (Est. wait ~${a.estimatedWaitMinutes} min)`}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function PatientRecordsPortalPage({ section = 'consultations' }) {
  const [consultations, setConsultations] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [reports, setReports] = useState([])
  const [orders, setOrders] = useState([])
  const [selectedReport, setSelectedReport] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      fetchConsultations().catch(() => ({ consultations: [] })),
      fetchPrescriptions().catch(() => ({ prescriptions: [] })),
      fetchLabReports().catch(() => ({ labReports: [] })),
      fetchTestOrders().catch(() => ({ testOrders: [] })),
    ])
      .then(([c, p, r, o]) => {
        setConsultations(c.consultations ?? [])
        setPrescriptions(p.prescriptions ?? [])
        setReports(r.labReports ?? [])
        setOrders(o.testOrders ?? [])
      })
      .finally(() => setLoading(false))
  }, [section])

  if (loading) {
    return <p className="py-10 text-center text-[13.5px] text-[#5c6d70]">Loading records...</p>
  }

  if (section === 'prescriptions') {
    return (
      <div className="space-y-4">
        <h1 className="text-[20px] font-bold text-[#0b1315]">My Prescriptions</h1>
        {prescriptions.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#e4efec] p-8 text-center text-[13.5px] text-[#5c6d70]">
            No prescriptions issued yet.
          </div>
        ) : (
          <div className="space-y-3">
            {prescriptions.map((rx) => (
              <div key={rx.id} className="rounded-2xl bg-white border border-[#e4efec] p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-[#0b1315]">
                    {rx.code} · {rx.doctorName}
                  </p>
                  <span className="text-[12px] font-semibold text-[#5c6d70]">{rx.date}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(rx.medicines ?? []).map((m, idx) => (
                    <div key={idx} className="rounded-xl bg-[#f6fbfa] border border-[#e4efec] px-3 py-2">
                      <p className="text-[13.5px] font-bold text-[#0b1315]">{m.name}</p>
                      <p className="text-[12px] text-[#5c6d70]">
                        {m.dosage} {m.duration ? `· ${m.duration}` : ''}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  if (section === 'lab-reports') {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-[20px] font-bold text-[#0b1315]">Lab Reports & Test Orders</h1>
          <p className="text-[13px] text-[#5c6d70]">
            View your published lab reports and live test pipeline status.
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#e4efec] p-4 space-y-3">
          <h2 className="text-[15px] font-bold text-[#0b1315]">Published Reports</h2>
          {reports.length === 0 ? (
            <p className="text-[13px] text-[#5c6d70]">No published lab reports yet.</p>
          ) : (
            <div className="space-y-2.5">
              {reports.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-[#e4efec] bg-[#f8fcfa] p-3.5 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-[#0b1315]">
                      {r.testName} · {r.reportCode}
                    </p>
                    <p className="text-[12px] text-[#5c6d70]">
                      {r.publishedDate} · Result: {r.resultSummary} · Tech: {r.technician}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedReport(r)}
                    className="rounded-lg bg-[#00a878] px-3 py-1.5 text-[12px] font-bold text-white cursor-pointer"
                  >
                    View Report
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-white border border-[#e4efec] p-4 space-y-3">
          <h2 className="text-[15px] font-bold text-[#0b1315]">My Lab Test Orders</h2>
          {orders.length === 0 ? (
            <p className="text-[13px] text-[#5c6d70]">No lab test orders found.</p>
          ) : (
            <div className="space-y-2">
              {orders.map((o) => (
                <div
                  key={o.id}
                  className="rounded-xl border border-[#e4efec] px-3.5 py-2.5 flex items-center justify-between"
                >
                  <div>
                    <p className="text-[13.5px] font-bold text-[#0b1315]">
                      {o.testName} ({o.orderCode})
                    </p>
                    <p className="text-[12px] text-[#5c6d70]">
                      {o.orderDate} · Dr. {o.doctorName}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#e3f7ef] px-3 py-1 text-[11.5px] font-bold text-[#047857]">
                    {o.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {selectedReport && (
          <DetailViewModal
            title={`${selectedReport.testName} (${selectedReport.reportCode})`}
            subtitle={`Published ${selectedReport.publishedDate} · ${selectedReport.resultSummary}`}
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

  return (
    <div className="space-y-4">
      <h1 className="text-[20px] font-bold text-[#0b1315]">Consultation Records</h1>
      {consultations.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#e4efec] p-8 text-center text-[13.5px] text-[#5c6d70]">
          No consultation records yet.
        </div>
      ) : (
        <div className="space-y-3">
          {consultations.map((c) => (
            <div key={c.id} className="rounded-2xl bg-white border border-[#e4efec] p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <p className="font-bold text-[#0b1315]">
                  {c.doctorName} · <span className="text-[#008f6b]">{c.department}</span>
                </p>
                <span className="text-[12px] text-[#5c6d70]">{c.date} ({c.code})</span>
              </div>
              <p className="text-[13.5px] font-semibold text-[#1e293b]">
                Diagnosis: {c.diagnosis}
              </p>
              {c.notes && <p className="text-[12.5px] text-[#5c6d70]">{c.notes}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export { apiRequest }
