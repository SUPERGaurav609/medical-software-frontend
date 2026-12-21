import { useEffect, useMemo, useState } from 'react'
import { resolveMediaUrl } from '../../api/client'
import {
  createPatient,
  deletePatient,
  fetchPatients,
  updatePatient,
} from '../../api/patientApi'
import ConfirmModal from '../../components/common/ConfirmModal'
import { NavIcon } from '../../components/common/DashboardIcons'
import DetailViewModal from '../../components/operations/DetailViewModal'
import PatientBillModal from '../../components/operations/PatientBillModal'
import PatientModal from '../../components/operations/PatientModal'

function PatientDirectoryPage({ onNavigate }) {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [genderFilter, setGenderFilter] = useState('All')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingPatient, setEditingPatient] = useState(null)
  const [deletingPatient, setDeletingPatient] = useState(null)
  const [viewingPatient, setViewingPatient] = useState(null)
  const [billingPatient, setBillingPatient] = useState(null)

  useEffect(() => {
    let active = true
    fetchPatients()
      .then((res) => {
        if (!active) return
        setPatients(res.patients ?? [])
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load patients.')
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
    return patients.filter((p) => {
      const matchesGender = genderFilter === 'All' || p.gender === genderFilter
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.uhid.toLowerCase().includes(q) ||
        (p.email || '').toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q)
      return matchesGender && matchesQuery
    })
  }, [patients, searchQuery, genderFilter])

  const handleSave = async (payload) => {
    if (payload.id) {
      const res = await updatePatient(payload.id, payload)
      setPatients((prev) =>
        prev.map((p) => (p.id === payload.id ? res.patient : p)),
      )
    } else {
      const res = await createPatient(payload)
      setPatients((prev) => [res.patient, ...prev])
    }
    setIsModalOpen(false)
    setEditingPatient(null)
  }

  const handleConfirmDelete = async () => {
    if (!deletingPatient) return
    const targetId = deletingPatient.id
    try {
      await deletePatient(targetId)
      setPatients((prev) => prev.filter((p) => p.id !== targetId))
      setDeletingPatient(null)
    } catch (err) {
      setError(err.message || 'Failed to delete patient.')
      setDeletingPatient(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[#0b1315]">
            Patient Directory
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
            <span className="font-medium text-[#2c3e3d]">
              Patient Directory
            </span>
          </nav>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingPatient(null)
            setIsModalOpen(true)
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.25)] hover:from-[#009f72] hover:to-[#008c64] transition cursor-pointer"
        >
          <NavIcon name="plus" className="h-4 w-4" />
          <span>Register Patient</span>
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
              placeholder="Search Patient or UHID..."
              className="w-full bg-transparent text-[13px] text-[#111827] placeholder:text-[#7a8b89] focus:outline-none"
            />
          </div>

          <div className="relative w-full sm:w-40">
            <select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
              className="w-full appearance-none rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] py-2 pl-3.5 pr-9 text-[13px] font-medium text-[#2c3e3d] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
            >
              <option value="All">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            <NavIcon
              name="chevron-down"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5c6d70]"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#e8f1ee]">
          <table className="w-full min-w-[840px] text-left border-collapse">
            <thead>
              <tr className="bg-[#f4f9f7] border-b border-[#e8f1ee] text-[12px] font-semibold text-[#2c3e3d] whitespace-nowrap">
                <th className="py-3 pl-4 pr-3">UHID</th>
                <th className="py-3 px-3">Patient Name</th>
                <th className="py-3 px-3">Age / Gender</th>
                <th className="py-3 px-3">Blood Group</th>
                <th className="py-3 px-3">Phone</th>
                <th className="py-3 px-3">Last Visit</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 pl-3 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef5f3] text-[13px]">
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-10 text-center text-[13.5px] text-[#5c6d70]"
                  >
                    Loading patients...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-10 text-center text-[13.5px] text-[#5c6d70]"
                  >
                    No patients found.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-[#f9fdfc] transition-colors">
                    <td className="py-3.5 pl-4 pr-3 font-semibold text-[#0f766e] whitespace-nowrap">
                      {p.uhid}
                    </td>
                    <td className="py-3.5 px-3 font-medium text-[#0b1315] whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#e3f7ef] text-[11px] font-bold text-[#0f766e] border border-[#c3ece0]">
                          {p.avatarUrl ? (
                            <img
                              src={resolveMediaUrl(p.avatarUrl)}
                              alt={p.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            p.name.slice(0, 2).toUpperCase()
                          )}
                        </span>
                        <div>
                          <p className="font-semibold text-[#0b1315]">{p.name}</p>
                          {p.email && (
                            <p className="text-[11.5px] text-[#6b7c80]">{p.email}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-[#4b5563] whitespace-nowrap">
                      {p.age} yrs · {p.gender}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="rounded-lg bg-rose-50 px-2.5 py-0.5 text-[12px] font-bold text-rose-600">
                        {p.bloodGroup}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-[#4b5563] whitespace-nowrap">
                      {p.phone}
                    </td>
                    <td className="py-3.5 px-3 text-[#4b5563] whitespace-nowrap">
                      {p.lastVisit} ({p.totalVisits} visits)
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full px-3 py-0.5 text-[12px] font-semibold ${
                          p.status === 'Active'
                            ? 'bg-[#e3f7ef] text-[#059669]'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 pr-4 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setBillingPatient(p)}
                          title={`Generate Bill for ${p.name}`}
                          className="rounded-lg border border-[#d6ede7] bg-[#f4fbf8] px-2.5 py-1 text-[11.5px] font-semibold text-[#0f766e] hover:bg-[#e3f7ef] transition cursor-pointer"
                        >
                          Bill ₹
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewingPatient(p)}
                          aria-label={`View ${p.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#0f766e] hover:bg-[#e4f7f1] transition cursor-pointer"
                        >
                          <NavIcon name="eye" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPatient(p)
                            setIsModalOpen(true)
                          }}
                          aria-label={`Edit ${p.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#00a878] hover:bg-[#e4f7f1] transition cursor-pointer"
                        >
                          <NavIcon name="pencil" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingPatient(p)}
                          aria-label={`Delete ${p.name}`}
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
        <PatientModal
          key={editingPatient?.id ?? 'new'}
          initialData={editingPatient}
          onClose={() => {
            setIsModalOpen(false)
            setEditingPatient(null)
          }}
          onSave={handleSave}
        />
      )}

      {deletingPatient && (
        <ConfirmModal
          title="Remove Patient"
          message={`Remove patient record "${deletingPatient.name}" (${deletingPatient.uhid})?`}
          confirmLabel="Yes, Delete"
          onCancel={() => setDeletingPatient(null)}
          onConfirm={handleConfirmDelete}
        />
      )}

      {viewingPatient && (
        <DetailViewModal
          title={viewingPatient.name}
          subtitle={`UHID: ${viewingPatient.uhid} · ${viewingPatient.age} yrs (${viewingPatient.gender})`}
          onClose={() => setViewingPatient(null)}
        >
          <div className="grid grid-cols-2 gap-3 text-[13px] rounded-xl bg-[#f4f9f7] p-4 border border-[#e4efec]">
            {viewingPatient.email && (
              <div className="col-span-2">
                <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Email Address</p>
                <p className="font-semibold text-[#0b1315]">{viewingPatient.email}</p>
              </div>
            )}
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Blood Group</p>
              <p className="font-bold text-rose-600">{viewingPatient.bloodGroup}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Phone</p>
              <p className="font-semibold text-[#0b1315]">{viewingPatient.phone}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Last Visit</p>
              <p className="font-semibold text-[#0b1315]">{viewingPatient.lastVisit}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Total Visits &amp; Status</p>
              <p className="font-semibold text-[#059669]">{viewingPatient.totalVisits} visits · {viewingPatient.status}</p>
            </div>
          </div>
        </DetailViewModal>
      )}

      {billingPatient && (
        <PatientBillModal
          initialPatient={billingPatient}
          onClose={() => setBillingPatient(null)}
        />
      )}
    </div>
  )
}

export default PatientDirectoryPage
