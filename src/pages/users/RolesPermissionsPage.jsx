import { useEffect, useState } from 'react'
import {
  createRole,
  deleteRole,
  fetchRoles,
  updateRole,
  updateRolePermissions,
} from '../../api/roleApi'
import ConfirmModal from '../../components/common/ConfirmModal'
import { NavIcon } from '../../components/common/DashboardIcons'
import RoleModal from '../../components/users/RoleModal'
import { PERMISSION_MODULES } from '../../constants/permissionModules'

const ACTIONS = ['view', 'create', 'edit', 'delete']

function buildDefaultPermissions() {
  return Object.fromEntries(
    PERMISSION_MODULES.map((m) => [
      m.id,
      { view: false, create: false, edit: false, delete: false },
    ]),
  )
}

function RolesPermissionsPage({ onNavigate }) {
  const [roles, setRoles] = useState([])
  const [selectedRoleId, setSelectedRoleId] = useState('')
  const [loading, setLoading] = useState(true)
  const [savingPerms, setSavingPerms] = useState(false)
  const [error, setError] = useState('')
  const [savedNotice, setSavedNotice] = useState('')

  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false)
  const [editingRole, setEditingRole] = useState(null)
  const [deletingRole, setDeletingRole] = useState(null)

  useEffect(() => {
    let active = true
    fetchRoles()
      .then((res) => {
        if (!active) return
        const list = res.roles ?? []
        setRoles(list)
        if (list.length > 0) {
          setSelectedRoleId(list[0].id)
        }
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load roles.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const activeRole =
    roles.find((r) => r.id === selectedRoleId) ?? roles[0] ?? null

  const handleTogglePermission = (moduleId, action) => {
    if (!activeRole) return
    setSavedNotice('')
    setRoles((prev) =>
      prev.map((role) => {
        if (role.id !== activeRole.id) return role
        const currentMod = role.permissions?.[moduleId] ?? {}
        return {
          ...role,
          permissions: {
            ...role.permissions,
            [moduleId]: {
              ...currentMod,
              [action]: !currentMod[action],
            },
          },
        }
      }),
    )
  }

  const handleToggleModuleAll = (moduleId) => {
    if (!activeRole) return
    setSavedNotice('')
    const currentMod = activeRole.permissions?.[moduleId] ?? {}
    const allChecked = ACTIONS.every((act) => Boolean(currentMod[act]))
    setRoles((prev) =>
      prev.map((role) => {
        if (role.id !== activeRole.id) return role
        return {
          ...role,
          permissions: {
            ...role.permissions,
            [moduleId]: {
              view: !allChecked,
              create: !allChecked,
              edit: !allChecked,
              delete: !allChecked,
            },
          },
        }
      }),
    )
  }

  const handleSavePermissions = async () => {
    if (!activeRole) return
    setSavingPerms(true)
    setError('')
    setSavedNotice('')
    try {
      const res = await updateRolePermissions(
        activeRole.id,
        activeRole.permissions ?? {},
      )
      setRoles((prev) =>
        prev.map((r) => (r.id === activeRole.id ? res.role : r)),
      )
      setSavedNotice(
        res.message || `Permissions updated for ${activeRole.name}.`,
      )
    } catch (err) {
      setError(err.message || 'Failed to save permissions.')
    } finally {
      setSavingPerms(false)
    }
  }

  const handleSaveRole = async (roleData) => {
    if (roleData.id) {
      const res = await updateRole(roleData.id, roleData)
      setRoles((prev) =>
        prev.map((r) => (r.id === roleData.id ? res.role : r)),
      )
      setSelectedRoleId(res.role.id)
    } else {
      const res = await createRole({
        ...roleData,
        permissions: buildDefaultPermissions(),
      })
      setRoles((prev) => [...prev, res.role])
      setSelectedRoleId(res.role.id)
    }
    setIsRoleModalOpen(false)
    setEditingRole(null)
  }

  const handleConfirmDeleteRole = async () => {
    if (!deletingRole) return
    const targetId = deletingRole.id
    try {
      await deleteRole(targetId)
      const remaining = roles.filter((r) => r.id !== targetId)
      setRoles(remaining)
      if (selectedRoleId === targetId) {
        setSelectedRoleId(remaining[0]?.id ?? '')
      }
      setDeletingRole(null)
    } catch (err) {
      setError(err.message || 'Failed to delete role.')
      setDeletingRole(null)
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[#0b1315]">
            Roles &amp; Permissions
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
              Roles &amp; Permissions
            </span>
          </nav>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingRole(null)
            setIsRoleModalOpen(true)
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.25)] hover:from-[#009f72] hover:to-[#008c64] active:scale-[0.99] transition cursor-pointer"
        >
          <NavIcon name="plus" className="h-4 w-4" />
          <span>Create Role</span>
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

      {loading ? (
        <div className="rounded-2xl border border-[#e4efec] bg-white p-10 text-center text-[13.5px] text-[#5c6d70]">
          Loading roles &amp; permissions...
        </div>
      ) : roles.length === 0 ? (
        <div className="rounded-2xl border border-[#e4efec] bg-white p-10 text-center shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
          <p className="text-[15px] font-bold text-[#0b1315]">
            No roles created yet
          </p>
          <p className="mt-1 text-[13px] text-[#5c6d70]">
            Create roles like Admin, Doctor, Lab Staff, or Patient to configure
            module permissions.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingRole(null)
              setIsRoleModalOpen(true)
            }}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-4 py-2 text-[13px] font-semibold text-white cursor-pointer"
          >
            <NavIcon name="plus" className="h-4 w-4" />
            <span>Create First Role</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Roles List */}
          <div className="lg:col-span-4 space-y-2.5">
            {roles.map((role) => {
              const isSelected = role.id === activeRole?.id
              return (
                <div
                  key={role.id}
                  onClick={() => {
                    setSelectedRoleId(role.id)
                    setSavedNotice('')
                  }}
                  className={`rounded-2xl border p-4 transition cursor-pointer ${
                    isSelected
                      ? 'border-[#00a878] bg-[#f2fbf8] shadow-[0_6px_18px_rgba(0,168,120,0.10)]'
                      : 'border-[#e4efec] bg-white hover:border-[#b9e2d6]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-[14.5px] font-bold text-[#0b1315]">
                        {role.name}
                      </h2>
                      <p className="mt-1 text-[12px] leading-relaxed text-[#5c6d70]">
                        {role.description}
                      </p>
                    </div>

                    <span className="shrink-0 rounded-full bg-[#e3f7ef] px-2.5 py-0.5 text-[11px] font-semibold text-[#059669]">
                      {role.usersCount} users
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setEditingRole(role)
                        setIsRoleModalOpen(true)
                      }}
                      aria-label={`Edit ${role.name}`}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-[#00a878] hover:bg-[#e4f7f1] transition cursor-pointer"
                    >
                      <NavIcon name="pencil" className="h-3.5 w-3.5" />
                    </button>
                    {!role.isSystem && role.slug !== 'admin' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setDeletingRole(role)
                        }}
                        aria-label={`Delete ${role.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-[#ef4444] hover:bg-rose-50 transition cursor-pointer"
                      >
                        <NavIcon name="trash" className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Right: Permissions Matrix */}
          {activeRole && (
            <div className="lg:col-span-8 rounded-2xl border border-[#e4efec] bg-white p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#eef5f3]">
                <div>
                  <h2 className="text-[16px] font-bold text-[#0b1315]">
                    {activeRole.name} Permissions
                  </h2>
                  <p className="text-[12.5px] text-[#5c6d70]">
                    Configure module-level access for this role.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={savingPerms}
                  onClick={handleSavePermissions}
                  className="rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(0,168,120,0.22)] hover:from-[#009f72] hover:to-[#008c64] disabled:opacity-65 transition cursor-pointer"
                >
                  {savingPerms ? 'Saving...' : 'Save Permissions'}
                </button>
              </div>

              {savedNotice && (
                <div className="mt-3 rounded-xl bg-[#e3f7ef] px-3.5 py-2 text-[12.5px] font-semibold text-[#059669]">
                  ✓ {savedNotice}
                </div>
              )}

              <div className="mt-4 overflow-x-auto rounded-xl border border-[#e8f1ee]">
                <table className="w-full min-w-[520px] text-left border-collapse">
                  <thead>
                    <tr className="bg-[#f4f9f7] border-b border-[#e8f1ee] text-[12px] font-semibold text-[#2c3e3d] uppercase">
                      <th className="py-3 pl-4 pr-3">Module</th>
                      <th className="py-3 px-3 text-center">View</th>
                      <th className="py-3 px-3 text-center">Create</th>
                      <th className="py-3 px-3 text-center">Edit</th>
                      <th className="py-3 px-3 text-center">Delete</th>
                      <th className="py-3 pl-3 pr-4 text-right">All</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef5f3] text-[13px]">
                    {PERMISSION_MODULES.map((mod) => {
                      const perms = activeRole.permissions?.[mod.id] ?? {}
                      const allChecked = ACTIONS.every((act) =>
                        Boolean(perms[act]),
                      )
                      return (
                        <tr
                          key={mod.id}
                          className="hover:bg-[#f9fdfc] transition-colors"
                        >
                          <td className="py-3 pl-4 pr-3 font-medium text-[#0b1315]">
                            {mod.label}
                          </td>
                          {ACTIONS.map((action) => (
                            <td key={action} className="py-3 px-3 text-center">
                              <input
                                type="checkbox"
                                checked={Boolean(perms[action])}
                                onChange={() =>
                                  handleTogglePermission(mod.id, action)
                                }
                                aria-label={`${mod.label} ${action}`}
                                className="h-4 w-4 accent-[#00a878] rounded cursor-pointer"
                              />
                            </td>
                          ))}
                          <td className="py-3 pl-3 pr-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleToggleModuleAll(mod.id)}
                              className="text-[11.5px] font-semibold text-[#00a878] hover:underline cursor-pointer"
                            >
                              {allChecked ? 'Clear' : 'Select All'}
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {isRoleModalOpen && (
        <RoleModal
          key={editingRole?.id ?? 'new'}
          initialData={editingRole}
          onClose={() => {
            setIsRoleModalOpen(false)
            setEditingRole(null)
          }}
          onSave={handleSaveRole}
        />
      )}

      {deletingRole && (
        <ConfirmModal
          title="Delete Role"
          message={`Are you sure you want to delete the "${deletingRole.name}" role?`}
          confirmLabel="Yes, Delete"
          onCancel={() => setDeletingRole(null)}
          onConfirm={handleConfirmDeleteRole}
        />
      )}
    </div>
  )
}

export default RolesPermissionsPage
