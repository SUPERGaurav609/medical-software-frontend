import { useEffect, useMemo, useState } from 'react'
import { resolveMediaUrl } from '../../api/client'
import { fetchDepartments } from '../../api/departmentApi'
import {
  createDoctor,
  deleteDoctor,
  fetchDoctors,
  toggleDoctorStatus,
  updateDoctor,
} from '../../api/doctorApi'
import { fetchHospitals } from '../../api/hospitalApi'
import ConfirmModal from '../../components/common/ConfirmModal'
import { NavIcon } from '../../components/common/DashboardIcons'
import DoctorModal from '../../components/doctors/DoctorModal'
import DetailViewModal from '../../components/operations/DetailViewModal'

const ITEMS_PER_PAGE = 5

function getInitials(name) {
  const parts = name.replace(/^Dr\.\s*/i, '').trim().split(/\s+/)
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
}

function DoctorsPage({ onNavigate }) {
  const [doctors, setDoctors] = useState([])
  const [departments, setDepartments] = useState([])
  const [hospitals, setHospitals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [hospitalFilter, setHospitalFilter] = useState('All')
  const [departmentFilter, setDepartmentFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingDoctor, setEditingDoctor] = useState(null)
  const [deletingDoctor, setDeletingDoctor] = useState(null)
  const [viewingDoctor, setViewingDoctor] = useState(null)

  useEffect(() => {
    let active = true
    Promise.all([
      fetchDoctors(),
      fetchDepartments(),
      fetchHospitals().catch(() => ({ hospitals: [] })),
    ])
      .then(([docRes, deptRes, hospRes]) => {
        if (!active) return
        setDoctors(docRes.doctors ?? [])
        setDepartments(deptRes.departments ?? [])
        setHospitals(hospRes.hospitals ?? [])
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load doctors.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const departmentOptions = useMemo(() => {
    const names = new Set([
      ...departments.map((d) => d.name),
      ...doctors.map((d) => d.department),
    ])
    return Array.from(names).filter(Boolean)
  }, [departments, doctors])

  const filteredDoctors = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return doctors.filter((doc) => {
      const matchesHosp =
        hospitalFilter === 'All' || doc.hospitalId === hospitalFilter
      const matchesDept =
        departmentFilter === 'All' || doc.department === departmentFilter
      const matchesStatus =
        statusFilter === 'All' || doc.status === statusFilter
      const matchesQuery =
        !query ||
        doc.name.toLowerCase().includes(query) ||
        doc.specialization.toLowerCase().includes(query) ||
        doc.qualifications.toLowerCase().includes(query) ||
        doc.room.toLowerCase().includes(query)
      return matchesHosp && matchesDept && matchesStatus && matchesQuery
    })
  }, [doctors, searchQuery, hospitalFilter, departmentFilter, statusFilter])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredDoctors.length / ITEMS_PER_PAGE),
  )
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE
  const paginatedDoctors = filteredDoctors.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  )

  const handleOpenAdd = () => {
    setEditingDoctor(null)
    setIsModalOpen(true)
  }

  const handleOpenEdit = (doc) => {
    setEditingDoctor(doc)
    setIsModalOpen(true)
  }

  const handleSaveDoctor = async (payload) => {
    if (payload.id) {
      const res = await updateDoctor(payload.id, payload)
      setDoctors((prev) =>
        prev.map((d) => (d.id === payload.id ? res.doctor : d)),
      )
    } else {
      const res = await createDoctor(payload)
      setDoctors((prev) => [res.doctor, ...prev])
      setCurrentPage(1)
    }
    setIsModalOpen(false)
    setEditingDoctor(null)
  }

  const handleConfirmDelete = async () => {
    if (!deletingDoctor) return
    const targetId = deletingDoctor.id
    try {
      await deleteDoctor(targetId)
      setDoctors((prev) => prev.filter((d) => d.id !== targetId))
      setDeletingDoctor(null)
    } catch (err) {
      setError(err.message || 'Failed to delete doctor.')
      setDeletingDoctor(null)
    }
  }

  const handleToggleStatus = async (id) => {
    try {
      const res = await toggleDoctorStatus(id)
      setDoctors((prev) =>
        prev.map((d) => (d.id === id ? res.doctor : d)),
      )
    } catch (err) {
      setError(err.message || 'Failed to update doctor status.')
    }
  }

  const showingFrom = filteredDoctors.length === 0 ? 0 : startIndex + 1
  const showingTo = Math.min(
    startIndex + ITEMS_PER_PAGE,
    filteredDoctors.length,
  )

  return (
    <div className="space-y-5">
      {/* Page Header & Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[#0b1315]">
            Doctors Management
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
              Doctors Management
            </span>
          </nav>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.25)] hover:from-[#009f72] hover:to-[#008c64] active:scale-[0.99] transition cursor-pointer"
        >
          <NavIcon name="plus" className="h-4 w-4" />
          <span>Add Doctor</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-700 flex items-center justify-between">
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

      {/* Main Table Card */}
      <div className="rounded-2xl border border-[#e4efec] bg-white p-4 sm:p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
        {/* Search & Filter Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] px-3.5 py-2 w-full lg:w-72 focus-within:border-[#00a878] focus-within:bg-white transition">
            <NavIcon
              name="search"
              className="h-4 w-4 shrink-0 text-[#6b7c80]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Search Doctor..."
              aria-label="Search Doctor"
              className="w-full bg-transparent text-[13px] text-[#111827] placeholder:text-[#7a8b89] focus:outline-none"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative w-full sm:w-48">
              <select
                value={departmentFilter}
                onChange={(e) => {
                  setDepartmentFilter(e.target.value)
                  setCurrentPage(1)
                }}
                aria-label="Filter by department"
                className="w-full appearance-none rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] py-2 pl-3.5 pr-9 text-[13px] font-medium text-[#2c3e3d] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="All">All Departments</option>
                {departmentOptions.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              <NavIcon
                name="chevron-down"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5c6d70]"
              />
            </div>

            {hospitals.length > 0 && (
              <div className="relative w-full sm:w-44">
                <select
                  value={hospitalFilter}
                  onChange={(e) => {
                    setHospitalFilter(e.target.value)
                    setCurrentPage(1)
                  }}
                  aria-label="Filter by hospital"
                  className="w-full appearance-none rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] py-2 pl-3.5 pr-9 text-[13px] font-medium text-[#2c3e3d] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
                >
                  <option value="All">All Hospitals</option>
                  {hospitals.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name}
                    </option>
                  ))}
                </select>
                <NavIcon
                  name="chevron-down"
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5c6d70]"
                />
              </div>
            )}

            <div className="relative w-full sm:w-44">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setCurrentPage(1)
                }}
                aria-label="Filter by status"
                className="w-full appearance-none rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] py-2 pl-3.5 pr-9 text-[13px] font-medium text-[#2c3e3d] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
              <NavIcon
                name="chevron-down"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5c6d70]"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-[#e8f1ee]">
          <table className="w-full min-w-[880px] text-left border-collapse">
            <thead>
              <tr className="bg-[#f4f9f7] border-b border-[#e8f1ee] text-[12px] font-semibold text-[#2c3e3d] whitespace-nowrap">
                <th className="py-3 pl-4 pr-2 w-10">#</th>
                <th className="py-3 px-3">Doctor Name</th>
                <th className="py-3 px-3">Hospital</th>
                <th className="py-3 px-3">Specialization</th>
                <th className="py-3 px-3">Qualifications</th>
                <th className="py-3 px-3">Fee</th>
                <th className="py-3 px-3">Room</th>
                <th className="py-3 px-3">Schedule</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 pl-3 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef5f3] text-[13px]">
              {loading ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-10 text-center text-[13.5px] text-[#5c6d70]"
                  >
                    Loading doctors...
                  </td>
                </tr>
              ) : paginatedDoctors.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-10 text-center text-[13.5px] text-[#5c6d70]"
                  >
                    No doctors found matching your criteria.
                  </td>
                </tr>
              ) : (
                paginatedDoctors.map((doc, index) => (
                  <tr
                    key={doc.id}
                    className="hover:bg-[#f9fdfc] transition-colors"
                  >
                    <td className="py-3.5 pl-4 pr-2 font-semibold text-[#374151] whitespace-nowrap">
                      {startIndex + index + 1}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        {doc.avatarUrl ? (
                          <img
                            src={resolveMediaUrl(doc.avatarUrl)}
                            alt={doc.name}
                            className="h-9 w-9 shrink-0 rounded-full object-cover border border-[#c3ece0]"
                          />
                        ) : (
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#d7f3ea] to-[#b5ead9] text-[12px] font-bold text-[#0f766e] border border-[#c3ece0]">
                            {getInitials(doc.name)}
                          </span>
                        )}
                        <span className="font-medium text-[#0b1315]">
                          {doc.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-[#374151] whitespace-nowrap">
                      {doc.hospitalName || 'Global'}
                    </td>
                    <td className="py-3.5 px-3 text-[#374151] whitespace-nowrap">
                      {doc.specialization}
                    </td>
                    <td className="py-3.5 px-3 font-medium text-[#4b5563] whitespace-nowrap">
                      {doc.qualifications}
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-[#0b1315] whitespace-nowrap">
                      ₹{doc.fee}
                    </td>
                    <td className="py-3.5 px-3 text-[#4b5563] whitespace-nowrap">
                      {doc.room}
                    </td>
                    <td className="py-3.5 px-3 text-[#4b5563] whitespace-nowrap">
                      {doc.schedule}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(doc.id)}
                        title="Click to toggle status"
                        className={`inline-flex items-center rounded-full px-3 py-0.5 text-[12px] font-semibold transition cursor-pointer ${
                          doc.status === 'Active'
                            ? 'bg-[#e3f7ef] text-[#059669] hover:bg-[#d1f2e5]'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {doc.status}
                      </button>
                    </td>
                    <td className="py-3.5 pl-3 pr-4 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setViewingDoctor(doc)}
                          aria-label={`View ${doc.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#0f766e] hover:bg-[#e4f7f1] transition cursor-pointer"
                        >
                          <NavIcon name="eye" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(doc)}
                          aria-label={`Edit ${doc.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#00a878] hover:bg-[#e4f7f1] transition cursor-pointer"
                        >
                          <NavIcon name="pencil" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingDoctor(doc)}
                          aria-label={`Delete ${doc.name}`}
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

        {/* Footer Pagination */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12.5px] text-[#5c6d70]">
            Showing {showingFrom}-{showingTo} of {filteredDoctors.length}{' '}
            entries
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e2eeeb] bg-white text-[#4b5563] hover:bg-[#f4f9f7] disabled:opacity-45 disabled:pointer-events-none transition cursor-pointer"
            >
              <NavIcon name="chevron-left" className="h-4 w-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
              (page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={`flex h-8 min-w-[32px] items-center justify-center rounded-lg px-2 text-[12.5px] font-semibold transition cursor-pointer ${
                    page === safePage
                      ? 'bg-[#00a878] text-white shadow-[0_4px_10px_rgba(0,168,120,0.25)]'
                      : 'border border-[#e2eeeb] bg-white text-[#374151] hover:bg-[#f4f9f7]'
                  }`}
                >
                  {page}
                </button>
              ),
            )}

            <button
              type="button"
              disabled={safePage === totalPages}
              onClick={() =>
                setCurrentPage((p) => Math.min(totalPages, p + 1))
              }
              aria-label="Next page"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e2eeeb] bg-white text-[#4b5563] hover:bg-[#f4f9f7] disabled:opacity-45 disabled:pointer-events-none transition cursor-pointer"
            >
              <NavIcon name="chevron-right" className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Doctor Modal */}
      {isModalOpen && (
        <DoctorModal
          key={editingDoctor?.id ?? 'new'}
          initialData={editingDoctor}
          departments={departments}
          hospitals={hospitals}
          onClose={() => {
            setIsModalOpen(false)
            setEditingDoctor(null)
          }}
          onSave={handleSaveDoctor}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingDoctor && (
        <ConfirmModal
          title="Remove Doctor"
          message={`Are you sure you want to remove "${deletingDoctor.name}" (${deletingDoctor.specialization}) from the directory?`}
          confirmLabel="Yes, Delete"
          onCancel={() => setDeletingDoctor(null)}
          onConfirm={handleConfirmDelete}
        />
      )}

      {viewingDoctor && (
        <DetailViewModal
          title={viewingDoctor.name}
          subtitle={`${viewingDoctor.specialization} · ${viewingDoctor.department}`}
          onClose={() => setViewingDoctor(null)}
        >
          {viewingDoctor.avatarUrl && (
            <div className="mb-3 flex justify-center">
              <img
                src={resolveMediaUrl(viewingDoctor.avatarUrl)}
                alt={viewingDoctor.name}
                className="h-20 w-20 rounded-full object-cover border-2 border-[#00a878]/30 shadow-sm"
              />
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 text-[13px] rounded-xl bg-[#f4f9f7] p-4 border border-[#e4efec]">
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Qualifications</p>
              <p className="font-semibold text-[#0b1315]">{viewingDoctor.qualifications}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Consultation Fee</p>
              <p className="font-semibold text-[#0b1315]">₹{viewingDoctor.fee}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Room Number</p>
              <p className="font-semibold text-[#0b1315]">{viewingDoctor.room}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Status</p>
              <p className="font-semibold text-[#059669]">{viewingDoctor.status}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Phone</p>
              <p className="font-semibold text-[#0b1315]">{viewingDoctor.phone || '—'}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Email</p>
              <p className="font-semibold text-[#0b1315] truncate">{viewingDoctor.email || '—'}</p>
            </div>
            <div className="col-span-2">
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Working Schedule</p>
              <p className="font-semibold text-[#0b1315]">{viewingDoctor.schedule}</p>
            </div>
          </div>
        </DetailViewModal>
      )}
    </div>
  )
}

export default DoctorsPage
