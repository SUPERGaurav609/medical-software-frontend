import { useEffect, useMemo, useState } from 'react'
import {
  fetchStaffCredentials,
  resetStaffPassword,
  toggleStaff2FA,
  toggleStaffLock,
} from '../../api/credentialsApi'
import { fetchRoles } from '../../api/roleApi'
import { NavIcon } from '../../components/common/DashboardIcons'
import ResetPasswordModal from '../../components/users/ResetPasswordModal'

const STATUS_BADGE = {
  Active: 'bg-[#e3f7ef] text-[#059669]',
  'Pending Reset': 'bg-amber-50 text-amber-700',
  Locked: 'bg-rose-50 text-rose-600',
}

function StaffCredentialsPage({ onNavigate }) {
  const [credentials, setCredentials] = useState([])
  const [roles, setRoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [resetTarget, setResetTarget] = useState(null)

  useEffect(() => {
    let active = true
    Promise.all([fetchStaffCredentials(), fetchRoles()])
      .then(([credRes, roleRes]) => {
        if (!active) return
        setCredentials(credRes.credentials ?? [])
        setRoles(roleRes.roles ?? [])
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load staff credentials.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const staffRoleOptions = useMemo(() => {
    const names = new Set([
      'Doctor',
      'Reception',
      'Lab',
      'Patient',
      ...roles.map((r) => r.name),
      ...credentials.map((c) => c.role),
    ])
    return Array.from(names).filter(Boolean)
  }, [roles, credentials])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return credentials.filter((item) => {
      const matchesRole = roleFilter === 'All' || item.role === roleFilter
      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter
      const matchesQuery =
        !q ||
        item.staffName.toLowerCase().includes(q) ||
        item.username.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q)
      return matchesRole && matchesStatus && matchesQuery
    })
  }, [credentials, searchQuery, roleFilter, statusFilter])

  const handleToggle2FA = async (id) => {
    try {
      const res = await toggleStaff2FA(id)
      setCredentials((prev) =>
        prev.map((item) => (item.id === id ? res.credential : item)),
      )
    } catch (err) {
      setError(err.message || 'Failed to toggle 2FA.')
    }
  }

  const handleToggleLock = async (id) => {
    try {
      const res = await toggleStaffLock(id)
      setCredentials((prev) =>
        prev.map((item) => (item.id === id ? res.credential : item)),
      )
    } catch (err) {
      setError(err.message || 'Failed to update account lock.')
    }
  }

  const handleConfirmReset = async (id, payload) => {
    const res = await resetStaffPassword(id, payload)
    setCredentials((prev) =>
      prev.map((item) => (item.id === id ? res.credential : item)),
    )
    setNotice(res.message || `Password reset issued for ${resetTarget?.staffName}.`)
    setResetTarget(null)
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[#0b1315]">
            Staff Credentials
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
              Staff Credentials
            </span>
          </nav>
        </div>

        {notice && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e3f7ef] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#059669]">
            ✓ {notice}
          </span>
        )}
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

      {/* Main Card */}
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
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Staff or Username..."
              aria-label="Search Staff or Username"
              className="w-full bg-transparent text-[13px] text-[#111827] placeholder:text-[#7a8b89] focus:outline-none"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative w-full sm:w-44">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                aria-label="Filter by role"
                className="w-full appearance-none rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] py-2 pl-3.5 pr-9 text-[13px] font-medium text-[#2c3e3d] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="All">All Staff Roles</option>
                {staffRoleOptions.map((r) => (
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

            <div className="relative w-full sm:w-44">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
                className="w-full appearance-none rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] py-2 pl-3.5 pr-9 text-[13px] font-medium text-[#2c3e3d] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Pending Reset">Pending Reset</option>
                <option value="Locked">Locked</option>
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
                <th className="py-3 px-3">Staff Member</th>
                <th className="py-3 px-3">Username</th>
                <th className="py-3 px-3">Role</th>
                <th className="py-3 px-3">2FA Security</th>
                <th className="py-3 px-3">Password Updated</th>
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
                    Loading staff credentials...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-10 text-center text-[13.5px] text-[#5c6d70]"
                  >
                    No staff credentials found.
                  </td>
                </tr>
              ) : (
                filtered.map((item, idx) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#f9fdfc] transition-colors"
                  >
                    <td className="py-3.5 pl-4 pr-2 font-semibold text-[#374151] whitespace-nowrap">
                      {idx + 1}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <p className="font-medium text-[#0b1315]">
                        {item.staffName}
                      </p>
                      <p className="text-[12px] text-[#6b7c80]">
                        {item.department}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-[13px] text-[#374151] whitespace-nowrap">
                      {item.username}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="inline-flex items-center rounded-lg bg-[#eff8f5] px-2.5 py-1 text-[12px] font-semibold text-[#0f766e]">
                        {item.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleToggle2FA(item.id)}
                        className={`inline-flex items-center rounded-full px-3 py-0.5 text-[12px] font-semibold transition cursor-pointer ${
                          item.twoFactorEnabled
                            ? 'bg-[#e3f7ef] text-[#059669]'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.twoFactorEnabled ? 'Enabled' : 'Disabled'}
                      </button>
                    </td>
                    <td className="py-3.5 px-3 text-[#4b5563] whitespace-nowrap">
                      {item.passwordUpdated}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-0.5 text-[12px] font-semibold ${
                          STATUS_BADGE[item.status] ?? 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 pr-4 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setResetTarget(item)}
                          className="rounded-lg border border-[#dfece8] bg-[#f8fcfa] px-2.5 py-1 text-[12px] font-semibold text-[#00a878] hover:bg-[#eaf7f3] transition cursor-pointer"
                        >
                          Reset Password
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleLock(item.id)}
                          className={`rounded-lg px-2.5 py-1 text-[12px] font-semibold transition cursor-pointer ${
                            item.status === 'Locked'
                              ? 'bg-[#e3f7ef] text-[#059669] hover:bg-[#d1f2e5]'
                              : 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                          }`}
                        >
                          {item.status === 'Locked' ? 'Unlock' : 'Lock'}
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

      {resetTarget && (
        <ResetPasswordModal
          staff={resetTarget}
          onClose={() => setResetTarget(null)}
          onConfirm={handleConfirmReset}
        />
      )}
    </div>
  )
}

export default StaffCredentialsPage
