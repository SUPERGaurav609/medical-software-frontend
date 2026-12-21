import { useEffect, useMemo, useState } from 'react'
import {
  createDepartment,
  deleteDepartment,
  fetchDepartments,
  toggleDepartmentStatus,
  updateDepartment,
} from '../../api/departmentApi'
import { fetchHospitals } from '../../api/hospitalApi'
import ConfirmModal from '../../components/common/ConfirmModal'
import { NavIcon } from '../../components/common/DashboardIcons'
import DepartmentModal from '../../components/departments/DepartmentModal'

const ITEMS_PER_PAGE = 7

function DepartmentsPage({ onNavigate, currentUser }) {
  const [departments, setDepartments] = useState([])
  const [hospitals, setHospitals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [hospitalFilter, setHospitalFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingDepartment, setEditingDepartment] = useState(null)
  const [deletingDepartment, setDeletingDepartment] = useState(null)

  useEffect(() => {
    let active = true
    Promise.all([
      fetchDepartments(),
      fetchHospitals().catch(() => ({ hospitals: [] })),
    ])
      .then(([deptRes, hospRes]) => {
        if (!active) return
        setDepartments(deptRes.departments ?? [])
        setHospitals(hospRes.hospitals ?? [])
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load departments.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filteredDepartments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return departments.filter((dept) => {
      const matchesHospital =
        hospitalFilter === 'All' || dept.hospitalId === hospitalFilter
      const matchesStatus =
        statusFilter === 'All' || dept.status === statusFilter
      const matchesQuery =
        !query ||
        dept.name.toLowerCase().includes(query) ||
        dept.code.toLowerCase().includes(query) ||
        dept.description.toLowerCase().includes(query) ||
        (dept.hospitalName || '').toLowerCase().includes(query)
      return matchesHospital && matchesStatus && matchesQuery
    })
  }, [departments, searchQuery, hospitalFilter, statusFilter])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredDepartments.length / ITEMS_PER_PAGE),
  )
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE
  const paginatedDepartments = filteredDepartments.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  )

  const handleOpenAdd = () => {
    setEditingDepartment(null)
    setIsModalOpen(true)
  }

  const handleOpenEdit = (dept) => {
    setEditingDepartment(dept)
    setIsModalOpen(true)
  }

  const handleSaveDepartment = async (payload) => {
    if (payload.id) {
      const res = await updateDepartment(payload.id, payload)
      setDepartments((prev) =>
        prev.map((d) => (d.id === payload.id ? res.department : d)),
      )
    } else {
      const res = await createDepartment(payload)
      setDepartments((prev) => [res.department, ...prev])
      setCurrentPage(1)
    }
    setIsModalOpen(false)
    setEditingDepartment(null)
  }

  const handleConfirmDelete = async () => {
    if (!deletingDepartment) return
    const targetId = deletingDepartment.id
    try {
      await deleteDepartment(targetId)
      setDepartments((prev) => prev.filter((d) => d.id !== targetId))
      setDeletingDepartment(null)
    } catch (err) {
      setError(err.message || 'Failed to delete department.')
      setDeletingDepartment(null)
    }
  }

  const handleToggleStatus = async (id) => {
    try {
      const res = await toggleDepartmentStatus(id)
      setDepartments((prev) =>
        prev.map((d) => (d.id === id ? res.department : d)),
      )
    } catch (err) {
      setError(err.message || 'Failed to update department status.')
    }
  }

  const showingFrom = filteredDepartments.length === 0 ? 0 : startIndex + 1
  const showingTo = Math.min(
    startIndex + ITEMS_PER_PAGE,
    filteredDepartments.length,
  )

  return (
    <div className="space-y-5">
      {/* Page Header & Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[#0b1315]">
            Clinical Departments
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
            <span className="font-medium text-[#2c3e3d]">Departments</span>
          </nav>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.25)] hover:from-[#009f72] hover:to-[#008c64] active:scale-[0.99] transition cursor-pointer"
        >
          <NavIcon name="plus" className="h-4 w-4" />
          <span>Add Department</span>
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] px-3.5 py-2 w-full sm:w-72 focus-within:border-[#00a878] focus-within:bg-white transition">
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
              placeholder="Search Department..."
              aria-label="Search Department"
              className="w-full bg-transparent text-[13px] text-[#111827] placeholder:text-[#7a8b89] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            {!currentUser?.hospitalId && hospitals.length > 0 && (
              <div className="relative w-full sm:w-52">
                <select
                  value={hospitalFilter}
                  onChange={(e) => {
                    setHospitalFilter(e.target.value)
                    setCurrentPage(1)
                  }}
                  aria-label="Filter by branch"
                  className="w-full appearance-none rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] py-2 pl-3.5 pr-9 text-[13px] font-medium text-[#2c3e3d] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
                >
                  <option value="All">All Branches</option>
                  {hospitals.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({h.code})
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
          <table className="w-full min-w-[760px] text-left border-collapse">
            <thead>
              <tr className="bg-[#f4f9f7] border-b border-[#e8f1ee] text-[12px] font-semibold text-[#2c3e3d] whitespace-nowrap">
                <th className="py-3 pl-4 pr-3 w-12">#</th>
                <th className="py-3 px-3">Department Name</th>
                <th className="py-3 px-3">Code</th>
                <th className="py-3 px-3">Branch / Hospital</th>
                <th className="py-3 px-3">Description</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 pl-3 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef5f3] text-[13px]">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-[13.5px] text-[#5c6d70]"
                  >
                    Loading departments...
                  </td>
                </tr>
              ) : paginatedDepartments.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-[13.5px] text-[#5c6d70]"
                  >
                    No departments found matching your criteria.
                  </td>
                </tr>
              ) : (
                paginatedDepartments.map((dept, index) => (
                  <tr
                    key={dept.id}
                    className="hover:bg-[#f9fdfc] transition-colors"
                  >
                    <td className="py-3.5 pl-4 pr-3 font-semibold text-[#374151] whitespace-nowrap">
                      {startIndex + index + 1}
                    </td>
                    <td className="py-3.5 px-3 font-medium text-[#0b1315] whitespace-nowrap">
                      {dept.name}
                    </td>
                    <td className="py-3.5 px-3 font-medium text-[#4b5563] whitespace-nowrap">
                      {dept.code}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="inline-flex rounded-lg bg-[#eff8f5] px-2.5 py-0.5 text-[12px] font-semibold text-[#0f766e]">
                        {dept.hospitalName || 'All Branches'}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-[#4b5563]">
                      {dept.description}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(dept.id)}
                        title="Click to toggle status"
                        className={`inline-flex items-center rounded-full px-3 py-0.5 text-[12px] font-semibold transition cursor-pointer ${
                          dept.status === 'Active'
                            ? 'bg-[#e3f7ef] text-[#059669] hover:bg-[#d1f2e5]'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {dept.status}
                      </button>
                    </td>
                    <td className="py-3.5 pl-3 pr-4 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(dept)}
                          aria-label={`Edit ${dept.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#00a878] hover:bg-[#e4f7f1] transition cursor-pointer"
                        >
                          <NavIcon name="pencil" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingDepartment(dept)}
                          aria-label={`Delete ${dept.name}`}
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
            Showing {showingFrom}-{showingTo} of {filteredDepartments.length}{' '}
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

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <DepartmentModal
          key={editingDepartment?.id ?? 'new'}
          initialData={editingDepartment}
          existingCodes={departments.map((d) => d.code)}
          hospitals={hospitals}
          currentUser={currentUser}
          defaultHospitalId={hospitalFilter}
          onClose={() => {
            setIsModalOpen(false)
            setEditingDepartment(null)
          }}
          onSave={handleSaveDepartment}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingDepartment && (
        <ConfirmModal
          title="Delete Department"
          message={`Are you sure you want to delete "${deletingDepartment.name}" (${deletingDepartment.code})? This action cannot be undone.`}
          confirmLabel="Yes, Delete"
          onCancel={() => setDeletingDepartment(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  )
}

export default DepartmentsPage
