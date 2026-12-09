import { useEffect, useMemo, useState } from 'react'
import {
  createHospital,
  deleteHospital,
  fetchHospitals,
  updateHospital,
} from '../../api/hospitalApi'
import { fetchRoles } from '../../api/roleApi'
import { createUser } from '../../api/userApi'
import ConfirmModal from '../../components/common/ConfirmModal'
import { NavIcon } from '../../components/common/DashboardIcons'
import { HospitalModal } from '../../components/hospitals/HospitalModal'
import UserModal from '../../components/users/UserModal'

function HospitalsPage({ onNavigate, currentUser }) {
  const [hospitals, setHospitals] = useState([])
  const [roles, setRoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [modalMode, setModalMode] = useState(null)
  const [editingHospital, setEditingHospital] = useState(null)
  const [deletingHospital, setDeletingHospital] = useState(null)
  const [subAdminTargetHospital, setSubAdminTargetHospital] = useState(null)

  const isGlobalAdmin =
    currentUser?.role === 'Admin' && !currentUser?.hospitalId

  useEffect(() => {
    let active = true
    Promise.all([fetchHospitals(), fetchRoles()])
      .then(([hRes, rRes]) => {
        if (!active) return
        setHospitals(hRes.hospitals || [])
        setRoles(rRes.roles || [])
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load hospitals.')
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
    return hospitals.filter((h) => {
      if (!q) return true
      return (
        h.name?.toLowerCase().includes(q) ||
        h.code?.toLowerCase().includes(q) ||
        h.city?.toLowerCase().includes(q)
      )
    })
  }, [hospitals, searchQuery])

  const handleSaveHospital = async (payload) => {
    if (modalMode === 'edit' && editingHospital) {
      const res = await updateHospital(editingHospital.id, payload)
      setHospitals((prev) =>
        prev.map((h) => (h.id === editingHospital.id ? res.hospital : h))
      )
      setNotice(`Updated hospital ${res.hospital.name}`)
    } else {
      const res = await createHospital(payload)
      setHospitals((prev) => [res.hospital, ...prev])
      setNotice(`Created hospital ${res.hospital.name}`)
    }
    setModalMode(null)
    setEditingHospital(null)
  }

  const handleDeleteHospital = async () => {
    if (!deletingHospital) return
    try {
      await deleteHospital(deletingHospital.id)
      setHospitals((prev) =>
        prev.filter((h) => h.id !== deletingHospital.id)
      )
      setDeletingHospital(null)
    } catch (err) {
      setError(err.message || 'Failed to delete hospital.')
      setDeletingHospital(null)
    }
  }

  const handleCreateSubAdmin = async (userPayload) => {
    const res = await createUser({
      ...userPayload,
      hospitalId: subAdminTargetHospital?.id || userPayload.hospitalId,
    })
    setHospitals((prev) =>
      prev.map((h) =>
        h.id === subAdminTargetHospital?.id
          ? {
              ...h,
              usersCount: (h.usersCount || 0) + 1,
              subAdminsCount:
                userPayload.role === 'Sub Admin'
                  ? (h.subAdminsCount || 0) + 1
                  : h.subAdminsCount || 0,
            }
          : h
      )
    )
    const pwdNote = res.generatedPassword
      ? ` (Password: ${res.generatedPassword})`
      : ''
    setNotice(
      `Created ${res.user.role} "${res.user.name}" for ${subAdminTargetHospital?.name}${pwdNote}`
    )
    setSubAdminTargetHospital(null)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[#0b1315]">
            Hospitals &amp; Branches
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
              Hospitals &amp; Branches
            </span>
          </nav>
        </div>

        {isGlobalAdmin && (
          <button
            type="button"
            onClick={() => {
              setEditingHospital(null)
              setModalMode('add')
            }}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.25)] hover:from-[#009f72] hover:to-[#008c64] transition cursor-pointer"
          >
            <NavIcon name="plus" className="h-4 w-4" />
            <span>Add Hospital</span>
          </button>
        )}
      </div>

      {notice && (
        <div className="rounded-xl border border-[#cce8df] bg-[#e3f7ef] px-4 py-3 text-[13px] font-medium text-[#059669]">
          ✓ {notice}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[13px] text-[#b91c1c]">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-[#e4efec] bg-white p-4 sm:p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] px-3.5 py-2 w-full sm:w-80 focus-within:border-[#00a878] focus-within:bg-white transition">
            <NavIcon name="search" className="h-4 w-4 shrink-0 text-[#6b7c80]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Hospital Name, Code or City..."
              className="w-full bg-transparent text-[13px] text-[#111827] placeholder:text-[#7a8b89] focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#e8f1ee]">
          <table className="w-full min-w-[860px] text-left border-collapse">
            <thead>
              <tr className="bg-[#f4f9f7] border-b border-[#e8f1ee] text-[12px] font-semibold text-[#2c3e3d]">
                <th className="whitespace-nowrap py-3 pl-4 pr-3">Code</th>
                <th className="whitespace-nowrap py-3 px-3">Hospital Name</th>
                <th className="whitespace-nowrap py-3 px-3">City</th>
                <th className="whitespace-nowrap py-3 px-3">Contact</th>
                <th className="whitespace-nowrap py-3 px-3">Doctors</th>
                <th className="whitespace-nowrap py-3 px-3">
                  Sub-Admins / Staff
                </th>
                <th className="whitespace-nowrap py-3 px-3">Status</th>
                <th className="whitespace-nowrap py-3 pl-3 pr-4 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef5f3] text-[13.5px]">
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-[#5c6d70]"
                  >
                    Loading hospitals...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-[#5c6d70]"
                  >
                    No hospitals found. Click &quot;Add Hospital&quot; to create
                    one.
                  </td>
                </tr>
              ) : (
                filtered.map((h) => (
                  <tr
                    key={h.id}
                    className="hover:bg-[#f9fdfc] transition-colors"
                  >
                    <td className="whitespace-nowrap py-3.5 pl-4 pr-3 font-semibold text-[#0f766e]">
                      {h.code}
                    </td>
                    <td className="whitespace-nowrap py-3.5 px-3 font-semibold text-[#0b1315]">
                      {h.name}
                    </td>
                    <td className="whitespace-nowrap py-3.5 px-3 text-[#4b5563]">
                      {h.city || '—'}
                    </td>
                    <td className="whitespace-nowrap py-3.5 px-3 text-[#4b5563]">
                      {h.phone || h.email || '—'}
                    </td>
                    <td className="whitespace-nowrap py-3.5 px-3">
                      <span className="inline-flex rounded-lg bg-[#eff8f5] px-2.5 py-0.5 text-[12px] font-semibold text-[#0f766e]">
                        {h.doctorsCount ?? 0} Doctors
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-3.5 px-3 text-[#374151]">
                      {h.subAdminsCount ?? 0} Sub-Admins · {h.usersCount ?? 0}{' '}
                      Total
                    </td>
                    <td className="whitespace-nowrap py-3.5 px-3">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-3 py-0.5 text-[12px] font-semibold ${
                          h.status === 'Active'
                            ? 'bg-[#e3f7ef] text-[#059669]'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {h.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-3.5 pl-3 pr-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSubAdminTargetHospital(h)}
                          className="whitespace-nowrap rounded-lg border border-[#dfece8] bg-[#f8fcfa] px-2.5 py-1 text-[12px] font-semibold text-[#00a878] hover:bg-[#eaf7f3] transition cursor-pointer"
                        >
                          + Sub-Admin
                        </button>
                        {isGlobalAdmin && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingHospital(h)
                                setModalMode('edit')
                              }}
                              title="Edit Hospital"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#dfece8] bg-white text-[#4b5563] hover:border-[#00a878] hover:text-[#00a878] transition cursor-pointer"
                            >
                              <NavIcon name="pencil" className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingHospital(h)}
                              title="Delete Hospital"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#dfece8] bg-white text-[#4b5563] hover:border-[#ef4444] hover:text-[#ef4444] transition cursor-pointer"
                            >
                              <NavIcon name="trash" className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalMode && (
        <HospitalModal
          hospital={modalMode === 'edit' ? editingHospital : null}
          onClose={() => {
            setModalMode(null)
            setEditingHospital(null)
          }}
          onSave={handleSaveHospital}
        />
      )}

      {subAdminTargetHospital && (
        <UserModal
          initialData={{
            role:
              roles.find((r) => r.name === 'Sub Admin')?.name ||
              roles[0]?.name ||
              'Sub Admin',
            hospitalId: subAdminTargetHospital.id,
            department: 'Administration',
            status: 'Active',
          }}
          roles={roles}
          hospitals={hospitals}
          existingEmails={[]}
          isCreatePreset
          onClose={() => setSubAdminTargetHospital(null)}
          onSave={handleCreateSubAdmin}
        />
      )}

      {deletingHospital && (
        <ConfirmModal
          title="Delete Hospital"
          message={`Are you sure you want to delete ${deletingHospital.name} (${deletingHospital.code})?`}
          confirmLabel="Delete"
          onCancel={() => setDeletingHospital(null)}
          onConfirm={handleDeleteHospital}
        />
      )}
    </div>
  )
}

export default HospitalsPage
