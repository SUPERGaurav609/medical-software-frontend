import { useState } from 'react'
import { NavIcon } from '../common/DashboardIcons'

function generateTempPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#!'
  return Array.from({ length: 10 }, () =>
    chars[Math.floor(Math.random() * chars.length)],
  ).join('')
}

function ResetPasswordModal({ staff, onClose, onConfirm }) {
  const [tempPassword, setTempPassword] = useState(generateTempPassword)
  const [requireReset, setRequireReset] = useState(true)
  const [copied, setCopied] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleCopy = () => {
    navigator.clipboard?.writeText(tempPassword)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (tempPassword.trim().length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await onConfirm(staff.id, {
        tempPassword: tempPassword.trim(),
        requireReset,
      })
    } catch (err) {
      setError(err.message || 'Failed to reset password.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#dfeeea] bg-white p-6 shadow-[0_24px_60px_rgba(12,107,92,0.18)]">
        <div className="flex items-center justify-between pb-4 border-b border-[#eef5f3]">
          <div>
            <h2 className="text-[18px] font-bold text-[#0b1315]">
              Reset Staff Password
            </h2>
            <p className="text-[12.5px] text-[#5c6d70] mt-0.5">
              Issue a temporary password for{' '}
              <span className="font-semibold text-[#0b1315]">
                {staff.staffName}
              </span>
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

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-[12.5px] font-medium text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1.5">
              Temporary Password
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                required
                value={tempPassword}
                onChange={(e) => {
                  setTempPassword(e.target.value)
                  setError('')
                }}
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] font-mono text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="shrink-0 rounded-xl border border-[#dfece8] bg-white px-3 py-2 text-[12px] font-semibold text-[#00a878] hover:bg-[#eaf7f3] transition cursor-pointer"
              >
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setTempPassword(generateTempPassword())}
              className="mt-1.5 text-[11.5px] font-semibold text-[#00a878] hover:underline cursor-pointer"
            >
              Generate New Password
            </button>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={requireReset}
              onChange={(e) => setRequireReset(e.target.checked)}
              className="h-4 w-4 accent-[#00a878] rounded cursor-pointer"
            />
            <span className="text-[13px] text-[#374151]">
              Require password change on next login
            </span>
          </label>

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
              {saving ? 'Resetting...' : 'Confirm Reset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ResetPasswordModal
