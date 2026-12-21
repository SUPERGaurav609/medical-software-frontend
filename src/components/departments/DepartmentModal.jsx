import { useState } from 'react'
import { NavIcon } from '../common/DashboardIcons'

function DepartmentModal({
  initialData,
  existingCodes,
  hospitals = [],
  currentUser,
  defaultHospitalId = '',
  onClose,
  onSave,
}) {
  const isEditing = Boolean(initialData)
  const isHospitalScoped = Boolean(currentUser?.hospitalId)

  const [hospitalId, setHospitalId] = useState(
    initialData?.hospitalId ||
      currentUser?.hospitalId ||
      (defaultHospitalId && defaultHospitalId !== 'All'
        ? defaultHospitalId
        : ''),
  )
  const [name, setName] = useState(initialData?.name ?? '')
  const [code, setCode] = useState(initialData?.code ?? '')
  const [description, setDescription] = useState(initialData?.description ?? '')
  const [status, setStatus] = useState(initialData?.status ?? 'Active')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmedName = name.trim()
    const trimmedCode = code.trim().toUpperCase()
    const trimmedDesc = description.trim()

    if (!isHospitalScoped && hospitals.length > 0 && !hospitalId) {
      setError('Please select a Hospital / Branch first.')
      return
    }

    if (!trimmedName || !trimmedCode) {
      setError('Department name and code are required.')
      return
    }

    const isDuplicate = existingCodes.some(
      (c) =>
        c.toUpperCase() === trimmedCode &&
        c.toUpperCase() !== (initialData?.code ?? '').toUpperCase(),
    )
    if (isDuplicate) {
      setError(`Department code "${trimmedCode}" already exists.`)
      return
    }

    setSaving(true)
    setError('')
    try {
      await onSave({
        id: initialData?.id,
        hospitalId: hospitalId || null,
        name: trimmedName,
        code: trimmedCode,
        description: trimmedDesc || `${trimmedName} Department`,
        status,
      })
    } catch (err) {
      setError(err.message || 'Failed to save department.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#dfeeea] bg-white p-6 shadow-[0_24px_60px_rgba(12,107,92,0.18)]">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#eef5f3]">
          <div>
            <h2 className="text-[18px] font-bold text-[#0b1315]">
              {isEditing ? 'Edit Department' : 'Add New Department'}
            </h2>
            <p className="text-[12.5px] text-[#5c6d70] mt-0.5">
              {isEditing
                ? 'Update branch and clinical department details below.'
                : 'First select the hospital branch, then enter department details.'}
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
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-[12.5px] font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* Step 1: Select Hospital / Branch */}
          <div>
            <label className="block text-[12.5px] font-semibold text-[#2c3e3d] mb-1.5">
              Select Branch / Hospital <span className="text-rose-500">*</span>
            </label>
            {isHospitalScoped ? (
              <input
                type="text"
                readOnly
                value={currentUser?.hospitalName || 'Assigned Branch'}
                className="w-full rounded-xl border border-[#dfece8] bg-[#eef5f3] px-3.5 py-2.5 text-[13.5px] font-semibold text-[#0f766e] focus:outline-none"
              />
            ) : (
              <select
                required={hospitals.length > 0}
                value={hospitalId}
                onChange={(e) => {
                  setHospitalId(e.target.value)
                  setError('')
                }}
                aria-label="Select Branch"
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2.5 text-[13.5px] font-medium text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a878]/15 cursor-pointer"
              >
                <option value="">-- Choose Hospital Branch --</option>
                {hospitals.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.code}){h.city ? ` · ${h.city}` : ''}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block text-[12.5px] font-semibold text-[#2c3e3d] mb-1.5">
              Department Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setError('')
              }}
              placeholder="e.g. Cardiology"
              className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2.5 text-[13.5px] text-[#111827] placeholder:text-[#809593] focus:border-[#00a878] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a878]/15"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#2c3e3d] mb-1.5">
                Department Code <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase())
                  setError('')
                }}
                placeholder="e.g. CARD001"
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2.5 text-[13.5px] uppercase text-[#111827] placeholder:text-[#809593] focus:border-[#00a878] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a878]/15"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#2c3e3d] mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2.5 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a878]/15 cursor-pointer"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[12.5px] font-semibold text-[#2c3e3d] mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview of the department..."
              className="w-full resize-none rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2.5 text-[13.5px] text-[#111827] placeholder:text-[#809593] focus:border-[#00a878] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a878]/15"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#dfece8] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#374151] hover:bg-[#f4f9f7] transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-5 py-2.5 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.24)] hover:from-[#009f72] hover:to-[#008c64] disabled:opacity-65 transition cursor-pointer"
            >
              {saving
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Create Department'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default DepartmentModal
