import { useEffect, useState } from 'react'
import { resolveMediaUrl } from '../../api/client'
import { NavIcon } from '../common/DashboardIcons'

function DoctorModal({
  initialData,
  departments = [],
  hospitals = [],
  onClose,
  onSave,
}) {
  const isEditing = Boolean(initialData)
  const [name, setName] = useState(initialData?.name ?? '')
  const [email, setEmail] = useState(initialData?.email ?? '')
  const [phone, setPhone] = useState(initialData?.phone ?? '')
  const [password, setPassword] = useState('')
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(() =>
    resolveMediaUrl(initialData?.avatarUrl),
  )
  const [removeAvatar, setRemoveAvatar] = useState(false)
  const [department, setDepartment] = useState(
    initialData?.department ?? departments[0]?.name ?? '',
  )
  const [hospitalId, setHospitalId] = useState(
    initialData?.hospitalId ?? hospitals[0]?.id ?? '',
  )
  const [specialization, setSpecialization] = useState(
    initialData?.specialization ?? '',
  )
  const [qualifications, setQualifications] = useState(
    initialData?.qualifications ?? 'MBBS, MD',
  )
  const [fee, setFee] = useState(initialData?.fee ?? 500)
  const [room, setRoom] = useState(initialData?.room ?? '')
  const [schedule, setSchedule] = useState(
    initialData?.schedule ?? 'Mon-Sat, 10-2 PM',
  )
  const [status, setStatus] = useState(initialData?.status ?? 'Active')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!avatarFile) return
    const objectUrl = URL.createObjectURL(avatarFile)
    setAvatarPreview(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [avatarFile])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmedName = name.trim()
    const trimmedSpec = specialization.trim()
    const trimmedDept = department.trim()

    if (!trimmedName || !trimmedSpec || !trimmedDept) {
      setError('Doctor name, department, and specialization are required.')
      return
    }

    setSaving(true)
    setError('')
    try {
      await onSave({
        id: initialData?.id,
        name: trimmedName,
        email: email.trim().toLowerCase(),
        phone: phone.trim() || '+91 98765 00000',
        department: trimmedDept,
        hospitalId: hospitalId || null,
        specialization: trimmedSpec,
        qualifications: qualifications.trim() || 'MBBS',
        fee: Number(fee) || 0,
        room: room.trim() || '101',
        schedule: schedule.trim() || 'Mon-Sat, 10-2 PM',
        status,
        avatarFile,
        removeAvatar,
        ...(isEditing ? {} : { password: password.trim() }),
      })
    } catch (err) {
      setError(err.message || 'Failed to save doctor.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#dfeeea] bg-white p-6 shadow-[0_24px_60px_rgba(12,107,92,0.18)]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#eef5f3]">
          <div>
            <h2 className="text-[18px] font-bold text-[#0b1315]">
              {isEditing ? 'Edit Doctor' : 'Add New Doctor'}
            </h2>
            <p className="text-[12.5px] text-[#5c6d70] mt-0.5">
              {isEditing
                ? 'Update doctor profile, room, and consultation schedule.'
                : 'Register a new doctor into the hospital directory.'}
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

        {/* Form */}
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
                  alt="Doctor preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <NavIcon name="stethoscope" className="h-6 w-6" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[12.5px] font-semibold text-[#0b1315]">
                Doctor Profile Photo
              </p>
              <p className="text-[11px] text-[#5c6d70]">
                Stored in uploads/profiles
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
                Login Email {!isEditing && <span className="text-rose-500">*</span>}
              </label>
              <input
                type="email"
                required={!isEditing}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setError('')
                }}
                placeholder="doctor@bhujlab.com"
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] placeholder:text-[#809593] focus:border-[#00a878] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] placeholder:text-[#809593] focus:border-[#00a878] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {!isEditing && (
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                App Login Password (Optional — auto-generated if blank)
              </label>
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Leave blank to auto-generate password"
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] placeholder:text-[#809593] focus:border-[#00a878] focus:bg-white focus:outline-none"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Doctor Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setError('')
                }}
                placeholder="e.g. Dr. Rahul Sharma"
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] placeholder:text-[#809593] focus:border-[#00a878] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Department <span className="text-rose-500">*</span>
              </label>
              {departments.length > 0 ? (
                <select
                  required
                  value={department}
                  onChange={(e) => {
                    setDepartment(e.target.value)
                    setError('')
                  }}
                  className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
                >
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  required
                  value={department}
                  onChange={(e) => {
                    setDepartment(e.target.value)
                    setError('')
                  }}
                  placeholder="e.g. Cardiology"
                  className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] placeholder:text-[#809593] focus:border-[#00a878] focus:bg-white focus:outline-none"
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Specialization <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={specialization}
                onChange={(e) => {
                  setSpecialization(e.target.value)
                  setError('')
                }}
                placeholder="e.g. Cardiologist"
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] placeholder:text-[#809593] focus:border-[#00a878] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Qualifications
              </label>
              <input
                type="text"
                value={qualifications}
                onChange={(e) => setQualifications(e.target.value)}
                placeholder="e.g. MBBS, MD"
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] placeholder:text-[#809593] focus:border-[#00a878] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Fee (₹)
              </label>
              <input
                type="number"
                min="0"
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Room No.
              </label>
              <input
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="e.g. 102"
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] placeholder:text-[#809593] focus:border-[#00a878] focus:bg-white focus:outline-none"
              />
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

          <div>
            <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
              Schedule
            </label>
            <input
              type="text"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              placeholder="e.g. Mon-Sat, 10-2 PM"
              className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] placeholder:text-[#809593] focus:border-[#00a878] focus:bg-white focus:outline-none"
            />
          </div>

          {hospitals.length > 0 && (
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Hospital / Branch
              </label>
              <select
                value={hospitalId}
                onChange={(e) => setHospitalId(e.target.value)}
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="">All / Global</option>
                {hospitals.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.code})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Actions */}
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
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Doctor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default DoctorModal
