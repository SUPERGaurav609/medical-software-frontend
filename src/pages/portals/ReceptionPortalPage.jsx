import { useEffect, useState } from 'react'
import {
  approveAppointmentQueue,
  fetchAppointments,
  updateAppointment,
} from '../../api/appointmentApi'
import { fetchDoctors } from '../../api/doctorApi'
import { fetchPatients } from '../../api/patientApi'
import StatCard from '../../components/dashboard/StatCard'
import OpdTokenModal from '../../components/operations/OpdTokenModal'

export function ReceptionDashboardPage({ currentUser, onNavigate }) {
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [slipAppt, setSlipAppt] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    Promise.all([
      fetchAppointments().catch(() => ({ appointments: [] })),
      fetchPatients().catch(() => ({ patients: [] })),
      fetchDoctors().catch(() => ({ doctors: [] })),
    ])
      .then(([a, p, d]) => {
        setAppointments(a.appointments ?? [])
        setPatients(p.patients ?? [])
        setDoctors(d.doctors ?? [])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const today = new Date().toISOString().slice(0, 10)
  const todayAppts = appointments.filter((a) => a.date === today)
  const checkedIn = todayAppts.filter((a) => a.status === 'Checked In')
  const scheduled = todayAppts.filter((a) => a.status === 'Scheduled')

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-gradient-to-r from-[#008f6b] to-[#00b085] p-6 text-white shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-wider text-white/80">
            Hospital · Reception Front Desk
          </p>
          <h1 className="text-[24px] font-bold mt-0.5">
            Welcome, {currentUser?.fullName || 'Reception Desk'}
          </h1>
          <p className="text-[13.5px] text-white/90 mt-1">
            Register walk-in patients, book OPD appointments, check-in queue & print token slips.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('patients')}
            className="rounded-xl bg-white px-4 py-2 text-[13px] font-bold text-[#008f6b] cursor-pointer"
          >
            + Register Patient
          </button>
          <button
            type="button"
            onClick={() => onNavigate('appointments')}
            className="rounded-xl bg-white/15 border border-white/30 px-4 py-2 text-[13px] font-bold text-white cursor-pointer"
          >
            + Book OPD Appointment
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Today OPD"
          value={loading ? '...' : todayAppts.length}
          subtitle={`${scheduled.length} awaiting check-in`}
          icon="calendar"
          accent="emerald"
        />
        <StatCard
          title="Checked In"
          value={loading ? '...' : checkedIn.length}
          subtitle="Currently in OPD"
          icon="check"
          accent="teal"
        />
        <StatCard
          title="Registered Patients"
          value={loading ? '...' : patients.length}
          subtitle="Total directory"
          icon="users"
          accent="sky"
        />
        <StatCard
          title="Active Doctors"
          value={loading ? '...' : doctors.filter((d) => d.status === 'Active').length}
          subtitle="Available in OPD"
          icon="user"
          accent="amber"
        />
      </div>

      <div className="rounded-2xl bg-white border border-[#e4efec] p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[16px] font-bold text-[#0b1315]">
            Today's Front-Desk Queue
          </h2>
          <button
            type="button"
            onClick={load}
            className="text-[12.5px] font-bold text-[#00a878] hover:underline cursor-pointer"
          >
            Refresh
          </button>
        </div>
        {todayAppts.length === 0 ? (
          <p className="text-[13.5px] text-[#5c6d70] py-6 text-center">
            No appointments scheduled for today ({today}).
          </p>
        ) : (
          <div className="space-y-2.5">
            {todayAppts.map((a) => (
              <div
                key={a.id}
                className="rounded-xl border border-[#e4efec] bg-[#f8fcfa] p-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="font-bold text-[#0b1315]">
                    {a.patientName} ({a.code}) → {a.doctorName}
                  </p>
                  <p className="text-[12px] text-[#5c6d70]">
                    {a.department} · {a.time} · {a.phone}
                  </p>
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
                        ? 'Queue Expired'
                        : 'Pending Approval'}
                  </span>
                  <span className="rounded-full bg-[#e3f7ef] px-3 py-1 text-[11.5px] font-bold text-[#047857]">
                    {a.status}
                  </span>
                  {a.status === 'Scheduled' &&
                    a.queueApprovalStatus !== 'Approved' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await approveAppointmentQueue(a.id, {
                            paymentMode: a.paymentMode || 'Cash',
                          })
                          load()
                        }}
                        className="rounded-lg bg-[#0f766e] px-3 py-1.5 text-[12px] font-bold text-white cursor-pointer"
                      >
                        Approve &amp; Pay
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
                        className="rounded-lg bg-[#00a878] px-3 py-1.5 text-[12px] font-bold text-white cursor-pointer"
                      >
                        Check In
                      </button>
                    )}
                  <button
                    type="button"
                    onClick={() => setSlipAppt(a)}
                    className="rounded-lg border border-[#dceae6] bg-white px-3 py-1.5 text-[12px] font-bold text-[#334155] cursor-pointer"
                  >
                    OPD Slip
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {slipAppt && (
        <OpdTokenModal
          appointment={slipAppt}
          onClose={() => setSlipAppt(null)}
        />
      )}
    </div>
  )
}
