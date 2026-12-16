import { useEffect, useMemo, useState } from 'react'
import { resolveMediaUrl } from '../../api/client'
import { resetStaffPassword } from '../../api/credentialsApi'
import { fetchDepartments } from '../../api/departmentApi'
import { fetchHospitals } from '../../api/hospitalApi'
import { fetchRoles } from '../../api/roleApi'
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
import ResetPasswordModal from '../../components/users/ResetPasswordModal'
import UserModal from '../../components/users/UserModal'

const ITEMS_PER_PAGE = 5

function getInitials(name) {
  return name
    .replace(/^Dr\.\s*/i, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
}

function AllUsersPage({ onNavigate }) {
  const [users, setUsers] = useState([])
  const [roles, setRoles] = useState([])
  const [hospitals, setHospitals] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [deletingUser, setDeletingUser] = useState(null)
  const [viewingUser, setViewingUser] = useState(null)
  const [resetTarget, setResetTarget] = useState(null)

  useEffect(() => {
    let active = true
    Promise.all([
      fetchUsers(),
      fetchRoles(),
      fetchHospitals().catch(() => ({ hospitals: [] })),
      fetchDepartments().catch(() => ({ departments: [] })),
    ])
      .then(([userRes, roleRes, hospRes, deptRes]) => {
        if (!active) return
        setUsers(userRes.users ?? [])
        setRoles(roleRes.roles ?? [])
        setHospitals(hospRes.hospitals ?? [])
        setDepartments(deptRes.departments ?? [])
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load users.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const roleOptions = useMemo(() => ['Doctor', 'Reception', 'Lab', 'Patient'], [])

  const appRolesForModal = useMemo(
    () => [
      { id: 'Doctor', name: 'Doctor' },
      { id: 'Reception', name: 'Reception' },
      { id: 'Lab', name: 'Lab' },
      { id: 'Patient', name: 'Patient' },
    ],
    [],
  )

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return users
      .filter((u) => u.role !== 'Admin' && u.role !== 'Sub-Admin')
      .filter((u) => {
        const matchesRole = roleFilter === 'All' || u.role === roleFilter
        const matchesStatus = statusFilter === 'All' || u.status === statusFilter
        const matchesQuery =
          !query ||
          u.name.toLowerCase().includes(query) ||
          u.email.toLowerCase().includes(query) ||
          u.department.toLowerCase().includes(query) ||
          u.role.toLowerCase().includes(query)
        return matchesRole && matchesStatus && matchesQuery
      })
  }, [users, searchQuery, roleFilter, statusFilter])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / ITEMS_PER_PAGE),
  )
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE
  const paginatedUsers = filteredUsers.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  )

  const handleSaveUser = async (payload) => {
    setNotice('')
    if (payload.id) {
      const res = await updateUser(payload.id, payload)
      setUsers((prev) =>
        prev.map((u) => (u.id === payload.id ? res.user : u)),
      )
    } else {
      const res = await createUser(payload)
      setUsers((prev) => [res.user, ...prev])
      setCurrentPage(1)
      if (res.generatedPassword) {
        setNotice(
          `User created! Temporary password for ${res.user.email}: ${res.generatedPassword}`,
        )
      }
    }
    setIsModalOpen(false)
    setEditingUser(null)
  }

  const handleConfirmReset = async (id, payload) => {
    const res = await resetStaffPassword(id, payload)
    setNotice(
      res.message ||
        `Password reset issued for ${resetTarget?.staffName || resetTarget?.name}.`,
    )
    setResetTarget(null)
  }

  const handleConfirmDelete = async () => {
    if (!deletingUser) return
    const targetId = deletingUser.id
    try {
      await deleteUser(targetId)
      setUsers((prev) => prev.filter((u) => u.id !== targetId))
      setDeletingUser(null)
    } catch (err) {
      setError(err.message || 'Failed to delete user.')
      setDeletingUser(null)
    }
  }

  const handleToggleStatus = async (id) => {
    try {
      const res = await toggleUserStatus(id)
      setUsers((prev) => prev.map((u) => (u.id === id ? res.user : u)))
    } catch (err) {
      setError(err.message || 'Failed to update user status.')
    }
  }

  const showingFrom = filteredUsers.length === 0 ? 0 : startIndex + 1
  const showingTo = Math.min(startIndex + ITEMS_PER_PAGE, filteredUsers.length)

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[#0b1315]">
            All Users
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
            <span className="font-medium text-[#2c3e3d]">All Users</span>
          </nav>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingUser(null)
            setIsModalOpen(true)
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.25)] hover:from-[#009f72] hover:to-[#008c64] active:scale-[0.99] transition cursor-pointer"
        >
          <NavIcon name="plus" className="h-4 w-4" />
          <span>Add User</span>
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
              placeholder="Search User..."
              aria-label="Search User"
              className="w-full bg-transparent text-[13px] text-[#111827] placeholder:text-[#7a8b89] focus:outline-none"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative w-full sm:w-44">
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value)
                  setCurrentPage(1)
                }}
                aria-label="Filter by role"
                className="w-full appearance-none rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] py-2 pl-3.5 pr-9 text-[13px] font-medium text-[#2c3e3d] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="All">All Roles</option>
                {roleOptions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <NavIcon
                name="chevron-down"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5c6d70]"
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
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-[#e8f1ee]">
          <table className="w-full min-w-[860px] text-left border-collapse">
            <thead>
              <tr className="bg-[#f4f9f7] border-b border-[#e8f1ee] text-[12px] font-semibold text-[#2c3e3d] whitespace-nowrap">
                <th className="py-3 pl-4 pr-2 w-10">#</th>
                <th className="py-3 px-3">User</th>
                <th className="py-3 px-3">Role</th>
                <th className="py-3 px-3">Hospital</th>
                <th className="py-3 px-3">Department</th>
                <th className="py-3 px-3">Phone</th>
                <th className="py-3 px-3">Last Login</th>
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
                    Loading users...
                  </td>
                </tr>
              ) : paginatedUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-10 text-center text-[13.5px] text-[#5c6d70]"
                  >
                    No users found matching your criteria.
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((user, index) => (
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
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="inline-flex items-center rounded-lg bg-[#eff8f5] px-2.5 py-1 text-[12px] font-semibold text-[#0f766e]">
                        {user.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-[#374151] whitespace-nowrap">
                      {user.hospitalName || 'All Hospitals'}
                    </td>
                    <td className="py-3.5 px-3 text-[#374151] whitespace-nowrap">
                      {user.department}
                    </td>
                    <td className="py-3.5 px-3 text-[#4b5563] whitespace-nowrap">
                      {user.phone}
                    </td>
                    <td className="py-3.5 px-3 text-[#4b5563] whitespace-nowrap">
                      {user.lastLogin}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(user.id)}
                        title="Click to toggle status"
                        className={`inline-flex items-center rounded-full px-3 py-0.5 text-[12px] font-semibold transition cursor-pointer ${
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
                          onClick={() => setViewingUser(user)}
                          aria-label={`View ${user.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#0f766e] hover:bg-[#e4f7f1] transition cursor-pointer"
                        >
                          <NavIcon name="eye" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setResetTarget({
                              id: user.id,
                              staffName: user.name,
                              username: user.email,
                              role: user.role,
                            })
                          }
                          title={`Reset password for ${user.name}`}
                          aria-label={`Reset password for ${user.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-amber-600 hover:bg-amber-50 transition cursor-pointer"
                        >
                          <NavIcon name="key" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingUser(user)
                            setIsModalOpen(true)
                          }}
                          aria-label={`Edit ${user.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#00a878] hover:bg-[#e4f7f1] transition cursor-pointer"
                        >
                          <NavIcon name="pencil" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingUser(user)}
                          aria-label={`Delete ${user.name}`}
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

        {/* Pagination */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12.5px] text-[#5c6d70]">
            Showing {showingFrom}-{showingTo} of {filteredUsers.length} entries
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
          key={editingUser?.id ?? 'new'}
          initialData={editingUser}
          roles={appRolesForModal}
          hospitals={hospitals}
          departments={departments}
          existingEmails={users.map((u) => u.email)}
          onClose={() => {
            setIsModalOpen(false)
            setEditingUser(null)
          }}
          onSave={handleSaveUser}
        />
      )}

      {deletingUser && (
        <ConfirmModal
          title="Delete User"
          message={`Are you sure you want to remove "${deletingUser.name}" (${deletingUser.email})?`}
          confirmLabel="Yes, Delete"
          onCancel={() => setDeletingUser(null)}
          onConfirm={handleConfirmDelete}
        />
      )}

      {resetTarget && (
        <ResetPasswordModal
          staff={resetTarget}
          onClose={() => setResetTarget(null)}
          onConfirm={handleConfirmReset}
        />
      )}

      {viewingUser && (
        <DetailViewModal
          title={viewingUser.name}
          subtitle={`${viewingUser.role} · ${viewingUser.department}`}
          onClose={() => setViewingUser(null)}
        >
          <div className="grid grid-cols-2 gap-3 text-[13px] rounded-xl bg-[#f4f9f7] p-4 border border-[#e4efec]">
            <div className="col-span-2">
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Email Address</p>
              <p className="font-semibold text-[#0b1315]">{viewingUser.email}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Phone</p>
              <p className="font-semibold text-[#0b1315]">{viewingUser.phone}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Status</p>
              <p className="font-semibold text-[#059669]">{viewingUser.status}</p>
            </div>
            <div className="col-span-2">
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Last Login</p>
              <p className="font-semibold text-[#0b1315]">{viewingUser.lastLogin}</p>
            </div>
          </div>
        </DetailViewModal>
      )}
    </div>
  )
}

export default AllUsersPage
