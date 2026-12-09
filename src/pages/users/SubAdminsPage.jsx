import { useEffect, useMemo, useState } from 'react'
import { resolveMediaUrl } from '../../api/client'
import { fetchDepartments } from '../../api/departmentApi'
import { fetchHospitals } from '../../api/hospitalApi'
import {
  createUser,
  deleteUser,
  fetchUsers,
  toggleUserStatus,
  updateUser,
} from '../../api/userApi'
import ConfirmModal from '../../components/common/ConfirmModal'
import { NavIcon } from '../../components/common/DashboardIcons'
import DetailViewModal from '../../components/operations/DetailViewModal'
import UserModal from '../../components/users/UserModal'

const ITEMS_PER_PAGE = 5

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
}

function countEnabledModules(permissions) {
  if (!permissions || typeof permissions !== 'object') return 0
  return Object.values(permissions).filter((p) => Boolean(p?.view)).length
}

function SubAdminsPage({ onNavigate }) {
  const [users, setUsers] = useState([])
  const [hospitals, setHospitals] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingSubAdmin, setEditingSubAdmin] = useState(null)
  const [deletingSubAdmin, setDeletingSubAdmin] = useState(null)
  const [viewingSubAdmin, setViewingSubAdmin] = useState(null)

  useEffect(() => {
    let active = true
    Promise.all([
      fetchUsers(),
      fetchHospitals().catch(() => ({ hospitals: [] })),
      fetchDepartments().catch(() => ({ departments: [] })),
    ])
      .then(([userRes, hospRes, deptRes]) => {
        if (!active) return
        setUsers(userRes.users ?? [])
        setHospitals(hospRes.hospitals ?? [])
        setDepartments(deptRes.departments ?? [])
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load sub-admins.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filteredSubAdmins = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return users
      .filter((u) => u.role === 'Sub-Admin')
      .filter((u) => {
        const matchesStatus =
          statusFilter === 'All' || u.status === statusFilter
        const matchesQuery =
          !q ||
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.hospitalName || '').toLowerCase().includes(q)
        return matchesStatus && matchesQuery
      })
  }, [users, searchQuery, statusFilter])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredSubAdmins.length / ITEMS_PER_PAGE),
  )
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE
  const paginatedSubAdmins = filteredSubAdmins.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  )

  const showingFrom = filteredSubAdmins.length === 0 ? 0 : startIndex + 1
  const showingTo = Math.min(
    startIndex + ITEMS_PER_PAGE,
    filteredSubAdmins.length,
  )

  const handleSaveSubAdmin = async (payload) => {
    const subAdminPayload = { ...payload, role: 'Sub-Admin' }
    if (payload.id) {
      const res = await updateUser(payload.id, subAdminPayload)
      setUsers((prev) =>
        prev.map((u) => (u.id === payload.id ? res.user : u)),
      )
      setNotice(`Sub-Admin "${res.user.name}" updated successfully.`)
    } else {
      const res = await createUser(subAdminPayload)
      setUsers((prev) => [res.user, ...prev])
      setNotice(
        res.generatedPassword
          ? `Sub-Admin "${res.user.name}" created. Temporary password: ${res.generatedPassword}`
          : `Sub-Admin "${res.user.name}" created successfully.`,
      )
    }
    setIsModalOpen(false)
    setEditingSubAdmin(null)
  }

  const handleToggleStatus = async (user) => {
    try {
      const res = await toggleUserStatus(user.id)
      setUsers((prev) => prev.map((u) => (u.id === user.id ? res.user : u)))
    } catch (err) {
      setError(err.message || 'Failed to update status.')
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingSubAdmin) return
    try {
      await deleteUser(deletingSubAdmin.id)
      setUsers((prev) => prev.filter((u) => u.id !== deletingSubAdmin.id))
      setDeletingSubAdmin(null)
    } catch (err) {
      setError(err.message || 'Failed to delete sub-admin.')
      setDeletingSubAdmin(null)
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[#0b1315]">
            Sub-Admins &amp; Permissions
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
            <span className="font-semibold text-[#00a878]">Sub-Admins</span>
          </nav>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingSubAdmin(null)
            setIsModalOpen(true)
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_8px_18px_rgba(0,168,120,0.24)] hover:from-[#009f72] hover:to-[#008c64] transition cursor-pointer"
        >
          <NavIcon name="plus" className="h-4 w-4" />
          <span>Add Sub-Admin</span>
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-[#b6ead6] bg-[#e3f7ef] px-4 py-3 text-[13px] font-semibold text-[#059669] flex items-center justify-between gap-3">
          <span>✓ {notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="text-xs font-bold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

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

      {/* Card */}
      <div className="rounded-2xl border border-[#e4efec] bg-white p-4 sm:p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
        {/* Filters */}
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
              placeholder="Search Sub-Admin..."
              aria-label="Search Sub-Admin"
              className="w-full bg-transparent text-[13px] text-[#111827] placeholder:text-[#7a8b89] focus:outline-none"
            />
          </div>

          <div className="relative w-full sm:w-40">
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

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-[#e8f1ee]">
          <table className="w-full min-w-[820px] text-left border-collapse">
            <thead>
              <tr className="bg-[#f4f9f7] border-b border-[#e8f1ee] text-[12px] font-semibold text-[#2c3e3d] whitespace-nowrap">
                <th className="py-3 pl-4 pr-2 w-10">#</th>
                <th className="py-3 px-3">Sub-Admin</th>
                <th className="py-3 px-3">Phone</th>
                <th className="py-3 px-3">Assigned Branch</th>
                <th className="py-3 px-3">Permissions</th>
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
                    Loading sub-admins...
                  </td>
                </tr>
              ) : paginatedSubAdmins.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-[13.5px] text-[#5c6d70]"
                  >
                    No Sub-Admins found matching your criteria.
                  </td>
                </tr>
              ) : (
                paginatedSubAdmins.map((user, index) => {
                  const enabledCount = countEnabledModules(user.permissions)
                  return (
                    <tr
                      key={user.id}
                      className="hover:bg-[#f9fdfc] transition-colors"
                    >
                      <td className="py-3.5 pl-4 pr-2 font-semibold text-[#374151] whitespace-nowrap">
                        {startIndex + index + 1}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#d7f3ea] to-[#b5ead9] text-[12px] font-bold text-[#0f766e] border border-[#c3ece0]">
                            {user.avatarUrl ? (
                              <img
                                src={resolveMediaUrl(user.avatarUrl)}
                                alt={user.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              getInitials(user.name)
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="font-medium text-[#0b1315]">
                              {user.name}
                            </p>
                            <p className="text-[12px] text-[#6b7c80]">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-[#374151] whitespace-nowrap">
                        {user.phone}
                      </td>
                      <td className="py-3.5 px-3 text-[#374151] whitespace-nowrap">
                        {user.hospitalName || 'All Branches'}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center rounded-full bg-[#e3f7ef] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#008f6b]">
                          {enabledCount} Modules Enabled
                        </span>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(user)}
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold transition cursor-pointer ${
                            user.status === 'Active'
                              ? 'bg-[#e3f7ef] text-[#059669] hover:bg-[#d1f2e5]'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {user.status}
                        </button>
                      </td>
                      <td className="py-3.5 pl-3 pr-4 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setViewingSubAdmin(user)}
                            aria-label={`View ${user.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#0f766e] hover:bg-[#e4f7f1] transition cursor-pointer"
                          >
                            <NavIcon name="eye" className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSubAdmin(user)
                              setIsModalOpen(true)
                            }}
                            aria-label={`Edit ${user.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#00a878] hover:bg-[#e4f7f1] transition cursor-pointer"
                          >
                            <NavIcon name="pencil" className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingSubAdmin(user)}
                            aria-label={`Delete ${user.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#ef4444] hover:bg-rose-50 transition cursor-pointer"
                          >
                            <NavIcon name="trash" className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12.5px] text-[#5c6d70]">
            Showing {showingFrom}-{showingTo} of {filteredSubAdmins.length}{' '}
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

      {isModalOpen && (
        <UserModal
          key={editingSubAdmin?.id ?? 'new-subadmin'}
          initialData={editingSubAdmin}
          fixedRole="Sub-Admin"
          hospitals={hospitals}
          departments={departments}
          existingEmails={users.map((u) => u.email)}
          onClose={() => {
            setIsModalOpen(false)
            setEditingSubAdmin(null)
          }}
          onSave={handleSaveSubAdmin}
        />
      )}

      {deletingSubAdmin && (
        <ConfirmModal
          title="Delete Sub-Admin"
          message={`Are you sure you want to remove Sub-Admin "${deletingSubAdmin.name}" (${deletingSubAdmin.email})?`}
          confirmLabel="Yes, Delete"
          onCancel={() => setDeletingSubAdmin(null)}
          onConfirm={handleConfirmDelete}
        />
      )}

      {viewingSubAdmin && (
        <DetailViewModal
          title={viewingSubAdmin.name}
          subtitle={`Sub-Admin · ${viewingSubAdmin.hospitalName || 'All Branches'}`}
          onClose={() => setViewingSubAdmin(null)}
        >
          <div className="grid grid-cols-2 gap-3 text-[13px] rounded-xl bg-[#f4f9f7] p-4 border border-[#e4efec]">
            <div className="col-span-2">
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">
                Email Address
              </p>
              <p className="font-semibold text-[#0b1315]">
                {viewingSubAdmin.email}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">
                Phone
              </p>
              <p className="font-semibold text-[#0b1315]">
                {viewingSubAdmin.phone}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">
                Status
              </p>
              <p className="font-semibold text-[#059669]">
                {viewingSubAdmin.status}
              </p>
            </div>
            <div className="col-span-2">
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">
                Enabled Modules
              </p>
              <p className="font-semibold text-[#008f6b]">
                {countEnabledModules(viewingSubAdmin.permissions)} Modules
              </p>
            </div>
          </div>
        </DetailViewModal>
      )}
    </div>
  )
}

export default SubAdminsPage
