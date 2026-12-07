import { useState } from 'react'
import {
  LAB_TEST_CATEGORIES,
  SAMPLE_TYPES,
} from '../../constants/labTestOptions'
import { NavIcon } from '../common/DashboardIcons'

function LabTestModal({ initialData, existingCodes, onClose, onSave }) {
  const isEditing = Boolean(initialData)
  const [name, setName] = useState(initialData?.name ?? '')
  const [code, setCode] = useState(initialData?.code ?? '')
  const [category, setCategory] = useState(
    initialData?.category ?? LAB_TEST_CATEGORIES[0],
  )
  const [price, setPrice] = useState(initialData?.price ?? 500)
  const [turnaround, setTurnaround] = useState(
    initialData?.turnaround ?? '6 Hours',
  )
  const [sampleType, setSampleType] = useState(
    initialData?.sampleType ?? SAMPLE_TYPES[0],
  )
  const [normalRange, setNormalRange] = useState(
    initialData?.normalRange ?? '',
  )
  const [status, setStatus] = useState(initialData?.status ?? 'Active')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmedName = name.trim()
    const trimmedCode = code.trim().toUpperCase()

    if (!trimmedName || !trimmedCode) {
      setError('Test name and code are required.')
      return
    }

    const isDuplicate = existingCodes.some(
      (c) =>
        c.toUpperCase() === trimmedCode &&
        c.toUpperCase() !== (initialData?.code ?? '').toUpperCase(),
    )
    if (isDuplicate) {
      setError(`Test code "${trimmedCode}" already exists.`)
      return
    }

    setSaving(true)
    setError('')
    try {
      await onSave({
        id: initialData?.id,
        name: trimmedName,
        code: trimmedCode,
        category,
        price: Number(price) || 0,
        turnaround: turnaround.trim() || '6 Hours',
        sampleType,
        normalRange: normalRange.trim() || 'As per standard reference',
        status,
      })
    } catch (err) {
      setError(err.message || 'Failed to save lab test.')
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
              {isEditing ? 'Edit Lab Test' : 'Add New Lab Test'}
            </h2>
            <p className="text-[12.5px] text-[#5c6d70] mt-0.5">
              {isEditing
                ? 'Update test pricing, sample type, and turnaround time.'
                : 'Add a new diagnostic test to the hospital catalog.'}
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
                Test Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setError('')
                }}
                placeholder="e.g. Complete Blood Count"
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] placeholder:text-[#809593] focus:border-[#00a878] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Test Code <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase())
                  setError('')
                }}
                placeholder="e.g. CBC001"
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] uppercase text-[#111827] placeholder:text-[#809593] focus:border-[#00a878] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
              >
                {LAB_TEST_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Sample Type
              </label>
              <select
                value={sampleType}
                onChange={(e) => setSampleType(e.target.value)}
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
              >
                {SAMPLE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Price (₹)
              </label>
              <input
                type="number"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Turnaround Time
              </label>
              <input
                type="text"
                value={turnaround}
                onChange={(e) => setTurnaround(e.target.value)}
                placeholder="e.g. 6 Hours"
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
              Normal Reference Range
            </label>
            <input
              type="text"
              value={normalRange}
              onChange={(e) => setNormalRange(e.target.value)}
              placeholder="e.g. Hb: 13.0-17.0 g/dL"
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
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Test'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default LabTestModal
