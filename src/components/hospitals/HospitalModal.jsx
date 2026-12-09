import { useState } from 'react'
import { NavIcon } from '../common/DashboardIcons'

const inputCls =
  'w-full rounded-[10px] border border-[#cde0db] bg-[#f8fbfa] px-3.5 py-2.5 text-[14px] text-[#0f172a] outline-none focus:border-[#00a878] focus:bg-white'

export function HospitalModal({ hospital = null, onClose, onSave }) {
  const isEdit = Boolean(hospital)
  const [form, setForm] = useState({
    name: hospital?.name || '',
    code: hospital?.code || '',
    city: hospital?.city || '',
    address: hospital?.address || '',
    phone: hospital?.phone || '',
    email: hospital?.email || '',
    status: hospital?.status || 'Active',
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) {
      setError('Hospital name is required.')
      return
    }
    setError('')
    setSaving(true)
    try {
      await onSave({
        name: form.name.trim(),
        code: form.code.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        status: form.status,
      })
    } catch (err) {
      setError(err.message || 'Failed to save hospital.')
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/40 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-[520px] rounded-[16px] border border-[#e4efec] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#e4efec] px-6 py-4">
          <h3 className="text-[17px] font-bold text-[#0f172a]">
            {isEdit ? `Edit Hospital (${hospital.code})` : 'Add New Hospital'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
          >
            <NavIcon name="close" className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="rounded-[10px] border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-[13px] text-[#b91c1c]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
                Hospital Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="e.g. Bhuj City Hospital"
                className={inputCls}
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
                Hospital Code (Optional)
              </label>
              <input
                type="text"
                value={form.code}
                onChange={(e) =>
                  setForm((p) => ({ ...p, code: e.target.value }))
                }
                placeholder="Auto-generated if empty"
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
                City
              </label>
              <input
                type="text"
                value={form.city}
                onChange={(e) =>
                  setForm((p) => ({ ...p, city: e.target.value }))
                }
                placeholder="e.g. Bhuj, Gujarat"
                className={inputCls}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
                Phone
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, phone: e.target.value }))
                }
                placeholder="+91 98765 43210"
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
                placeholder="contact@hospital.com"
                className={inputCls}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({ ...p, status: e.target.value }))
                }
                className={inputCls}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
              Address
            </label>
            <textarea
              rows={2}
              value={form.address}
              onChange={(e) =>
                setForm((p) => ({ ...p, address: e.target.value }))
              }
              placeholder="Full hospital branch address..."
              className={inputCls}
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#e4efec] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-[10px] border border-[#e4efec] px-4 py-2 text-[14px] font-medium text-[#475569] hover:bg-[#f8fafc]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-[10px] bg-[#00a878] px-5 py-2 text-[14px] font-semibold text-white hover:bg-[#00946a] disabled:opacity-60"
            >
              {saving
                ? 'Saving...'
                : isEdit
                  ? 'Save Changes'
                  : 'Create Hospital'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
