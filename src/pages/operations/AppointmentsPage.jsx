import { useEffect, useMemo, useState } from 'react'
import {
  approveAppointmentQueue,
  createAppointment,
  deleteAppointment,
  fetchAppointments,
  updateAppointment,
} from '../../api/appointmentApi'
import { USER_STORAGE_KEY } from '../../api/client'
import { fetchDepartments } from '../../api/departmentApi'
import { fetchDoctors } from '../../api/doctorApi'
import { fetchPatients } from '../../api/patientApi'
import ConfirmModal from '../../components/common/ConfirmModal'
import { NavIcon } from '../../components/common/DashboardIcons'
import AppointmentModal from '../../components/operations/AppointmentModal'
import DetailViewModal from '../../components/operations/DetailViewModal'
import OpdTokenModal from '../../components/operations/OpdTokenModal'

const STATUS_BADGE = {
  Scheduled: 'bg-sky-50 text-sky-700',
  'Checked In': 'bg-amber-50 text-amber-700',
  Completed: 'bg-[#e3f7ef] text-[#059669]',
  Cancelled: 'bg-rose-50 text-rose-600',
}

function AppointmentsPage({ onNavigate }) {
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAppointment, setEditingAppointment] = useState(null)
  const [deletingAppointment, setDeletingAppointment] = useState(null)
  const [tokenAppointment, setTokenAppointment] = useState(null)
  const [viewingAppointment, setViewingAppointment] = useState(null)

  const canApproveQueue = useMemo(() => {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY)
      const parsed = raw ? JSON.parse(raw) : null
      const role = String(parsed?.role || '').trim().toLowerCase()
      return role !== 'admin' && role !== 'super admin'
    } catch {
      return false
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([
      fetchAppointments(),
      fetchDoctors(),
      fetchDepartments(),
      fetchPatients().catch(() => ({ patients: [] })),
    ])
      .then(([apptRes, docRes, deptRes, patRes]) => {
        if (!active) return
        setAppointments(apptRes.appointments ?? [])
        setDoctors(docRes.doctors ?? [])
        setDepartments(deptRes.departments ?? [])
        setPatients(patRes.patients ?? [])
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load appointments.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return appointments.filter((item) => {
      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter
      const matchesQuery =
        !q ||
        item.code.toLowerCase().includes(q) ||
        item.patientName.toLowerCase().includes(q) ||
        item.doctorName.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q)
      return matchesStatus && matchesQuery
    })
  }, [appointments, searchQuery, statusFilter])

  const handleSave = async (payload) => {
    if (payload.id) {
      const res = await updateAppointment(payload.id, payload)
      setAppointments((prev) =>
        prev.map((a) => (a.id === payload.id ? res.appointment : a)),
      )
      setIsModalOpen(false)
      setEditingAppointment(null)
    } else {
      const res = await createAppointment(payload)
      setAppointments((prev) => [res.appointment, ...prev])
      setIsModalOpen(false)
      setEditingAppointment(null)
      setTokenAppointment(res.appointment)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingAppointment) return
    const targetId = deletingAppointment.id
    try {
      await deleteAppointment(targetId)
      setAppointments((prev) => prev.filter((a) => a.id !== targetId))
      setDeletingAppointment(null)
    } catch (err) {
      setError(err.message || 'Failed to delete appointment.')
      setDeletingAppointment(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[#0b1315]">
            Appointments
          </h1>
          <nav
            aria-label="Breadcrumb"
            className="mt-1 flex items-center gap-1.5 text-[12.5px] text-[#5c6d70]"
          >
            <button
              type="button"
              onClick={() => onNavigate?.('dashboard')}
              className="font-medium hover:text-[#00a878] transition cursor-pointer"
            >
              Dashboard
            </button>
            <span>/</span>
            <span className="font-medium text-[#2c3e3d]">Appointments</span>
          </nav>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingAppointment(null)
            setIsModalOpen(true)
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.25)] hover:from-[#009f72] hover:to-[#008c64] transition cursor-pointer"
        >
          <NavIcon name="plus" className="h-4 w-4" />
          <span>Book Appointment</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-700 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError('')}
            className="text-xs font-bold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="rounded-2xl border border-[#e4efec] bg-white p-4 sm:p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] px-3.5 py-2 w-full sm:w-72 focus-within:border-[#00a878] focus-within:bg-white transition">
            <NavIcon name="search" className="h-4 w-4 shrink-0 text-[#6b7c80]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Patient, Doctor or ID..."
              className="w-full bg-transparent text-[13px] text-[#111827] placeholder:text-[#7a8b89] focus:outline-none"
            />
          </div>

          <div className="relative w-full sm:w-44">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full appearance-none rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] py-2 pl-3.5 pr-9 text-[13px] font-medium text-[#2c3e3d] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
            >
              <option value="All">All Status</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Checked In">Checked In</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
            <NavIcon
              name="chevron-down"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5c6d70]"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#e8f1ee]">
          <table className="w-full min-w-[920px] text-left border-collapse">
            <thead>
              <tr className="bg-[#f4f9f7] border-b border-[#e8f1ee] text-[12px] font-semibold text-[#2c3e3d] whitespace-nowrap">
                <th className="py-3 pl-4 pr-2.5">ID</th>
                <th className="py-3 px-2.5">Patient</th>
                <th className="py-3 px-2.5">Doctor</th>
                <th className="py-3 px-2.5">Department</th>
                <th className="py-3 px-2.5">Date &amp; Time</th>
                <th className="py-3 px-2.5">Type</th>
                <th className="py-3 px-2.5">Status</th>
                <th className="py-3 pl-2.5 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef5f3] text-[13px]">
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-10 text-center text-[13.5px] text-[#5c6d70]"
                  >
                    Loading appointments...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-10 text-center text-[13.5px] text-[#5c6d70]"
                  >
                    No appointments found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#f9fdfc] transition-colors"
                  >
                    <td className="py-3.5 pl-4 pr-2.5 font-semibold text-[#0f766e] whitespace-nowrap">
                      {item.code}
                    </td>
                    <td className="py-3.5 px-2.5 whitespace-nowrap">
                      <p className="font-medium text-[#0b1315]">
                        {item.patientName}
                      </p>
                      <p className="text-[11.5px] text-[#6b7c80]">
                        {item.phone}
                      </p>
                    </td>
                    <td className="py-3.5 px-2.5 text-[#374151] whitespace-nowrap">
                      {item.doctorName}
                    </td>
                    <td className="py-3.5 px-2.5 text-[#4b5563] whitespace-nowrap">
                      {item.department}
                    </td>
                    <td className="py-3.5 px-2.5 text-[#4b5563] whitespace-nowrap">
                      {item.date} · {item.time}
                    </td>
                    <td className="py-3.5 px-2.5 whitespace-nowrap">
                      <span className="inline-flex rounded-lg bg-[#eff8f5] px-2.5 py-0.5 text-[12px] font-semibold text-[#0f766e] whitespace-nowrap">
                        {item.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-2.5 whitespace-nowrap">
                      <div className="flex flex-col gap-1 items-start">
                        <span
                          className={`inline-flex rounded-full px-3 py-0.5 text-[12px] font-semibold whitespace-nowrap ${
                            STATUS_BADGE[item.status] ??
                            'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {item.status}
                        </span>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold whitespace-nowrap ${
                            item.queueApprovalStatus === 'Approved'
                              ? 'bg-emerald-50 text-emerald-700'
                              : item.queueApprovalStatus === 'Expired'
                                ? 'bg-rose-50 text-rose-700'
                                : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {item.queueApprovalStatus === 'Approved'
                            ? 'Queue Approved'
                            : item.queueApprovalStatus === 'Expired'
                              ? 'Expired'
                              : 'Pending Approval'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 pl-2.5 pr-4 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        {canApproveQueue &&
                          item.status === 'Scheduled' &&
                          item.queueApprovalStatus !== 'Approved' && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  const res = await approveAppointmentQueue(item.id)
                                  if (res?.appointment) {
                                    setAppointments((prev) =>
                                      prev.map((a) =>
                                        a.id === item.id ? res.appointment : a,
                                      ),
                                    )
                                  } else {
                                    const fresh = await fetchAppointments()
                                    setAppointments(fresh.appointments ?? [])
                                  }
                                } catch (err) {
                                  setError(
                                    err.message || 'Failed to approve queue.',
                                  )
                                }
                              }}
                              className="rounded-lg bg-[#0f766e] px-2.5 py-1 text-[11.5px] font-semibold text-white hover:bg-[#0d5f59] transition cursor-pointer"
                            >
                              Approve Queue
                            </button>
                          )}
                        <button
                          type="button"
                          onClick={() => setViewingAppointment(item)}
                          aria-label={`View ${item.code}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#0f766e] hover:bg-[#e4f7f1] transition cursor-pointer"
                        >
                          <NavIcon name="eye" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setTokenAppointment(item)}
                          className="rounded-lg border border-[#dfece8] bg-[#f8fcfa] px-2.5 py-1 text-[11.5px] font-semibold text-[#0f766e] hover:bg-[#eaf7f3] transition cursor-pointer"
                        >
                          Token
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAppointment(item)
                            setIsModalOpen(true)
                          }}
                          aria-label={`Edit ${item.code}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#00a878] hover:bg-[#e4f7f1] transition cursor-pointer"
                        >
                          <NavIcon name="pencil" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingAppointment(item)}
                          aria-label={`Delete ${item.code}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#ef4444] hover:bg-rose-50 transition cursor-pointer"
                        >
                          <NavIcon name="trash" className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <AppointmentModal
          key={editingAppointment?.id ?? 'new'}
          initialData={editingAppointment}
          patients={patients}
          doctors={doctors}
          departments={departments}
          onClose={() => {
            setIsModalOpen(false)
            setEditingAppointment(null)
          }}
          onSave={handleSave}
        />
      )}

      {deletingAppointment && (
        <ConfirmModal
          title="Cancel / Delete Appointment"
          message={`Remove appointment ${deletingAppointment.code} for ${deletingAppointment.patientName}?`}
          confirmLabel="Yes, Delete"
          onCancel={() => setDeletingAppointment(null)}
          onConfirm={handleConfirmDelete}
        />
      )}

      {tokenAppointment && (
        <OpdTokenModal
          appointment={tokenAppointment}
          onClose={() => setTokenAppointment(null)}
        />
      )}

      {viewingAppointment && (
        <DetailViewModal
          title={`Appointment ${viewingAppointment.code}`}
          subtitle={`${viewingAppointment.patientName} · ${viewingAppointment.department}`}
          onClose={() => setViewingAppointment(null)}
        >
          <div className="grid grid-cols-2 gap-3 text-[13px] rounded-xl bg-[#f4f9f7] p-4 border border-[#e4efec]">
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Patient Phone</p>
              <p className="font-semibold text-[#0b1315]">{viewingAppointment.phone}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Consulting Doctor</p>
              <p className="font-semibold text-[#0b1315]">{viewingAppointment.doctorName}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Date &amp; Time</p>
              <p className="font-semibold text-[#0b1315]">{viewingAppointment.date} · {viewingAppointment.time}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Type &amp; Status</p>
              <p className="font-semibold text-[#059669]">{viewingAppointment.type} · {viewingAppointment.status}</p>
            </div>
          </div>
        </DetailViewModal>
      )}
    </div>
  )
}

export default AppointmentsPage
