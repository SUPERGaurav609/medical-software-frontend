import { useEffect, useState } from 'react'
import { resolveMediaUrl } from '../../api/client'
import { PERMISSION_MODULES } from '../../constants/permissionModules'
import { NavIcon } from '../common/DashboardIcons'

function buildDefaultPermissions(existing, enableAll = false) {
  const base = {}
  for (const mod of PERMISSION_MODULES) {
    const prev = existing?.[mod.id]
    base[mod.id] = {
      view: prev ? Boolean(prev.view) : enableAll ? true : mod.id === 'dashboard',
      create: prev ? Boolean(prev.create) : enableAll,
      edit: prev ? Boolean(prev.edit) : enableAll,
      delete: prev ? Boolean(prev.delete) : enableAll,
    }
  }
  return base
}

function UserModal({
  initialData,
  roles = [],
  hospitals = [],
  departments = [],
  existingEmails = [],
  isCreatePreset = false,
  fixedRole = '',
  onClose,
  onSave,
}) {
  const isEditing = Boolean(initialData) && !isCreatePreset
  const [name, setName] = useState(initialData?.name ?? '')
  const [email, setEmail] = useState(initialData?.email ?? '')
  const [phone, setPhone] = useState(initialData?.phone ?? '')
  const [role, setRole] = useState(
    fixedRole || initialData?.role || roles[0]?.name || 'Doctor',
  )
  const [hospitalId, setHospitalId] = useState(initialData?.hospitalId ?? '')
  const [department, setDepartment] = useState(
    initialData?.department ?? departments[0]?.name ?? 'General',
  )
  const [specialization, setSpecialization] = useState(
    initialData?.specialization ?? '',
  )
  const [qualifications, setQualifications] = useState(
    initialData?.qualifications ?? 'MBBS, MD',
  )
  const [fee, setFee] = useState(initialData?.fee ?? 500)
  const [room, setRoom] = useState(initialData?.room ?? '101')
  const [schedule, setSchedule] = useState(
    initialData?.schedule ?? 'Mon-Sat, 10-2 PM',
  )
  const [status, setStatus] = useState(initialData?.status ?? 'Active')
  const [password, setPassword] = useState('')
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(() =>
    resolveMediaUrl(initialData?.avatarUrl),
  )
  const [removeAvatar, setRemoveAvatar] = useState(false)
  const [permissions, setPermissions] = useState(() =>
    buildDefaultPermissions(
      initialData?.permissions,
      (fixedRole || initialData?.role) === 'Hospital Admin' &&
        !initialData?.permissions,
    ),
  )

  useEffect(() => {
    return () => {
      if (avatarPreview && avatarPreview.startsWith('blob:')) {
        URL.revokeObjectURL(avatarPreview)
      }
    }
  }, [avatarPreview])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const showPermissionsEditor =
    role === 'Sub-Admin' || role === 'Hospital Admin'

  const toggleModuleView = (moduleId) => {
    setPermissions((prev) => {
      const current = prev[moduleId] || {
        view: false,
        create: false,
        edit: false,
        delete: false,
      }
      const nextView = !current.view
      return {
        ...prev,
        [moduleId]: {
          view: nextView,
          create: nextView ? current.create : false,
          edit: nextView ? current.edit : false,
          delete: nextView ? current.delete : false,
        },
      }
    })
  }

  const toggleModuleManage = (moduleId) => {
    setPermissions((prev) => {
      const current = prev[moduleId] || {
        view: false,
        create: false,
        edit: false,
        delete: false,
      }
      const nextManage = !(current.create || current.edit)
      return {
        ...prev,
        [moduleId]: {
          view: nextManage ? true : current.view,
          create: nextManage,
          edit: nextManage,
          delete: nextManage,
        },
      }
    })
  }

  const setAllPermissions = (enabled) => {
    setPermissions(() => {
      const next = {}
      for (const mod of PERMISSION_MODULES) {
        next[mod.id] = {
          view: enabled,
          create: enabled,
          edit: enabled,
          delete: enabled,
        }
      }
      return next
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmedName = name.trim()
    const trimmedEmail = email.trim().toLowerCase()

    if (!trimmedName || !trimmedEmail) {
      setError('Full name and email are required.')
      return
    }

    const isDuplicate = existingEmails.some(
      (em) =>
        em.toLowerCase() === trimmedEmail &&
        em.toLowerCase() !== (initialData?.email ?? '').toLowerCase(),
    )
    if (isDuplicate) {
      setError(`A user with email "${trimmedEmail}" already exists.`)
      return
    }

    setSaving(true)
    setError('')
    try {
      await onSave({
        id: initialData?.id,
        name: trimmedName,
        email: trimmedEmail,
        phone: phone.trim() || '+91 98765 00000',
        role,
        hospitalId: hospitalId || null,
        department: department.trim() || 'General',
        status,
        permissions: showPermissionsEditor ? permissions : null,
        avatarFile,
        removeAvatar,
        ...(role === 'Doctor'
          ? {
              specialization: specialization.trim() || 'General Physician',
              qualifications: qualifications.trim() || 'MBBS',
              fee: Number(fee) || 0,
              room: room.trim() || '101',
              schedule: schedule.trim() || 'Mon-Sat, 10-2 PM',
            }
          : {}),
        ...(isEditing ? {} : { password: password.trim() }),
      })
    } catch (err) {
      setError(err.message || 'Failed to save user.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#dfeeea] bg-white p-6 shadow-[0_24px_60px_rgba(12,107,92,0.18)]">
        <div className="flex items-center justify-between pb-4 border-b border-[#eef5f3]">
          <div>
            <h2 className="text-[18px] font-bold text-[#0b1315]">
              {isEditing ? 'Edit User' : 'Add New User'}
            </h2>
            <p className="text-[12.5px] text-[#5c6d70] mt-0.5">
              {isEditing
                ? 'Update user profile, assigned role, and status.'
                : 'Create a new staff or patient account.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5c6d70] hover:bg-[#f0f7f5] hover:text-[#0b1315] transition cursor-pointer"
          >
            <NavIcon name="close" className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-[12.5px] font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* Profile Photo Upload */}
          <div className="flex items-center gap-4 rounded-xl border border-[#e3efec] bg-[#f8fcfa] p-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#cce7df] bg-[#e3f7ef] text-[#0f766e]">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="User preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <NavIcon name="user" className="h-6 w-6" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[12.5px] font-semibold text-[#0b1315]">
                User Profile Photo
              </p>
              <p className="text-[11px] text-[#5c6d70]">
                PNG, JPG up to 5MB (stored in uploads/profiles)
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center rounded-lg border border-[#00a878] bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#008f6b] hover:bg-[#eafaf5] transition cursor-pointer">
                  <span>{avatarPreview ? 'Change Photo' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        setAvatarFile(file)
                        setAvatarPreview(URL.createObjectURL(file))
                        setRemoveAvatar(false)
                      }
                    }}
                  />
                </label>
                {avatarPreview && (
                  <button
                    type="button"
                    onClick={() => {
                      setAvatarFile(null)
                      setAvatarPreview('')
                      setRemoveAvatar(true)
                    }}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11.5px] font-semibold text-rose-600 hover:bg-rose-100 transition cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setError('')
                }}
                placeholder="e.g. Karan Mehta"
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setError('')
                }}
                placeholder="name@bhujenterprises.com"
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
              >
                {departments.length === 0 ? (
                  <>
                    <option value="General">General</option>
                    <option value="Administration">Administration</option>
                    <option value="Pathology">Pathology</option>
                  </>
                ) : (
                  <>
                    <option value="General">General</option>
                    {departments.map((d) => (
                      <option key={d.id || d.name} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </>
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Role <span className="text-rose-500">*</span>
              </label>
              {fixedRole ? (
                <input
                  type="text"
                  readOnly
                  value={fixedRole}
                  className="w-full rounded-xl border border-[#dfece8] bg-[#eef5f3] px-3.5 py-2 text-[13.5px] font-semibold text-[#0f766e] focus:outline-none"
                />
              ) : (
                <select
                  required
                  value={role}
                  onChange={(e) => {
                    const nextRole = e.target.value
                    setRole(nextRole)
                    if (nextRole === 'Hospital Admin' && !isEditing) {
                      setPermissions(buildDefaultPermissions(null, true))
                    }
                  }}
                  className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
                >
                  {(() => {
                    const baseRoles =
                      roles.length > 0
                        ? roles
                        : [
                            { name: 'Hospital Admin' },
                            { name: 'Doctor' },
                            { name: 'Reception' },
                            { name: 'Lab' },
                            { name: 'Patient' },
                          ]
                    let mergedRoles = [...baseRoles]
                    if (
                      !mergedRoles.some(
                        (r) => (r.name || '').toLowerCase() === 'hospital admin'
                      )
                    ) {
                      mergedRoles = [{ name: 'Hospital Admin' }, ...mergedRoles]
                    }
                    if (
                      !mergedRoles.some(
                        (r) => (r.name || '').toLowerCase() === 'reception'
                      )
                    ) {
                      mergedRoles = [...mergedRoles, { name: 'Reception' }]
                    }
                    return mergedRoles.map((r) => (
                      <option key={r.id || r.name} value={r.name}>
                        {r.name}
                      </option>
                    ))
                  })()}
                </select>
              )}
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          {hospitals.length > 0 && (
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Assigned Hospital / Branch
              </label>
              <select
                value={hospitalId}
                onChange={(e) => setHospitalId(e.target.value)}
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="">All Hospitals (Global Admin)</option>
                {hospitals.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.code})
                  </option>
                ))}
              </select>
            </div>
          )}

          {role === 'Doctor' && (
            <div className="rounded-xl border border-[#d6ede7] bg-[#f7fcfa] p-3.5 space-y-3">
              <p className="text-[12.5px] font-bold text-[#0b1315]">
                Doctor Consultation Details
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#2c3e3d] mb-1">
                    Specialization
                  </label>
                  <input
                    type="text"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    placeholder="e.g. Cardiologist"
                    className="w-full rounded-xl border border-[#dfece8] bg-white px-3 py-1.5 text-[13px] text-[#111827] focus:border-[#00a878] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#2c3e3d] mb-1">
                    Qualifications
                  </label>
                  <input
                    type="text"
                    value={qualifications}
                    onChange={(e) => setQualifications(e.target.value)}
                    placeholder="MBBS, MD"
                    className="w-full rounded-xl border border-[#dfece8] bg-white px-3 py-1.5 text-[13px] text-[#111827] focus:border-[#00a878] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#2c3e3d] mb-1">
                    Consultation Fee (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={fee}
                    onChange={(e) => setFee(e.target.value)}
                    className="w-full rounded-xl border border-[#dfece8] bg-white px-3 py-1.5 text-[13px] text-[#111827] focus:border-[#00a878] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#2c3e3d] mb-1">
                    Room & Schedule
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={room}
                      onChange={(e) => setRoom(e.target.value)}
                      placeholder="101"
                      className="w-20 rounded-xl border border-[#dfece8] bg-white px-2.5 py-1.5 text-[13px] text-[#111827] focus:border-[#00a878] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={schedule}
                      onChange={(e) => setSchedule(e.target.value)}
                      placeholder="Mon-Sat, 10-2 PM"
                      className="flex-1 rounded-xl border border-[#dfece8] bg-white px-2.5 py-1.5 text-[13px] text-[#111827] focus:border-[#00a878] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {!isEditing && (
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Password (Optional — auto-generated if left blank)
              </label>
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Leave blank to auto-generate temporary password"
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
              />
            </div>
          )}

          {showPermissionsEditor && (
            <div className="rounded-xl border border-[#d6ede7] bg-[#f7fcfa] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#e2f0ec]">
                <div>
                  <p className="text-[13px] font-bold text-[#0b1315]">
                    Sub-Admin Module Permissions
                  </p>
                  <p className="text-[11.5px] text-[#5c6d70]">
                    Select which modules this Sub-Admin can view and manage.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAllPermissions(true)}
                    className="rounded-lg bg-[#e3f7ef] px-2.5 py-1 text-[11.5px] font-semibold text-[#008f6b] hover:bg-[#d1f3e5] transition cursor-pointer"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={() => setAllPermissions(false)}
                    className="rounded-lg border border-[#dce8e5] bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#5c6d70] hover:bg-[#f2f7f6] transition cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                {PERMISSION_MODULES.map((mod) => {
                  const modPerm = permissions[mod.id] || {}
                  const canView = Boolean(modPerm.view)
                  const canManage = Boolean(modPerm.create || modPerm.edit)
                  return (
                    <div
                      key={mod.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[#e3efec] bg-white px-2.5 py-2"
                    >
                      <span className="text-[12.5px] font-semibold text-[#111827] truncate">
                        {mod.label}
                      </span>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <label className="flex items-center gap-1 text-[11.5px] font-medium text-[#374151] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={canView}
                            onChange={() => toggleModuleView(mod.id)}
                            className="h-3.5 w-3.5 accent-[#00a878] cursor-pointer"
                          />
                          View
                        </label>
                        <label className="flex items-center gap-1 text-[11.5px] font-medium text-[#374151] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={canManage}
                            onChange={() => toggleModuleManage(mod.id)}
                            className="h-3.5 w-3.5 accent-[#00a878] cursor-pointer"
                          />
                          Manage
                        </label>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#dfece8] bg-white px-4 py-2 text-[13px] font-semibold text-[#374151] hover:bg-[#f4f9f7] transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-5 py-2 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.24)] hover:from-[#009f72] hover:to-[#008c64] disabled:opacity-65 transition cursor-pointer"
            >
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default UserModal
