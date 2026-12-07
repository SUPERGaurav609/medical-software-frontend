import { useState } from 'react'
import { NavIcon } from '../common/DashboardIcons'

function DoctorModal({ initialData, departments = [], onClose, onSave }) {
  const isEditing = Boolean(initialData)
  const [name, setName] = useState(initialData?.name ?? '')
  const [department, setDepartment] = useState(
    initialData?.department ?? departments[0]?.name ?? '',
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
        department: trimmedDept,
        specialization: trimmedSpec,
        qualifications: qualifications.trim() || 'MBBS',
        fee: Number(fee) || 0,
        room: room.trim() || '101',
        schedule: schedule.trim() || 'Mon-Sat, 10-2 PM',
        status,
      })
    } catch (err) {
      setError(err.message || 'Failed to save doctor.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-lg rounded-2xl border border-[#dfeeea] bg-white p-6 shadow-[0_24px_60px_rgba(12,107,92,0.18)]">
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
