import { useCallback, useEffect, useState } from 'react'

const Icon = ({ path, className = 'h-4 w-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    {path}
  </svg>
)

const Camera = ({ className }) => (
  <Icon className={className} path={<><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" /><circle cx="12" cy="13" r="3" /></>} />
)
const CheckCircle2 = ({ className }) => (
  <Icon className={className} path={<><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></>} />
)
const KeyRound = ({ className }) => (
  <Icon className={className} path={<><path d="M2 18v3c0 .6.4 1 1 1h4v-3h3v-3h2l1.4-1.4a6.5 6.5 0 1 0-4-4Z" /><circle cx="16.5" cy="7.5" r=".5" fill="currentColor" /></>} />
)
const Save = ({ className }) => (
  <Icon className={className} path={<><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></>} />
)
const UserCheck = ({ className }) => (
  <Icon className={className} path={<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><polyline points="16 11 18 13 22 9" /></>} />
)
import {
  changeMyPassword,
  fetchMyAccount,
  updateMyAccount,
} from '../../api/authApi'
import { apiRequest, resolveMediaUrl } from '../../api/client'
import { normalizePortalRole } from '../../data/sidebarMenu'

export default function PortalProfilePage({ currentUser, onUserUpdated }) {
  const role = normalizePortalRole(currentUser?.role)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [pwSaving, setPwSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [form, setForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    address: '',
    gender: 'Male',
    age: '',
    bloodGroup: '',
    specialization: '',
    department: '',
    qualification: '',
    experience: '',
    roomNumber: '',
    consultationFee: '',
  })
  const [photoPreview, setPhotoPreview] = useState('')
  const [photoFile, setPhotoFile] = useState(null)

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const loadProfile = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      if (role === 'Patient') {
        const res = await apiRequest('/patients/me')
        const p = res.patient || res.data || {}
        const u = res.user || {}
        setForm((prev) => ({
          ...prev,
          name: p.name || u.fullName || currentUser?.name || '',
          email: p.email || u.email || currentUser?.email || '',
          phone: p.phone || u.phone || '',
          address: p.address || '',
          gender: p.gender || 'Male',
          age: p.age ? String(p.age) : '',
          bloodGroup: p.bloodGroup || '',
        }))
        setPhotoPreview(
          resolveMediaUrl(p.avatarUrl || u.avatarUrl || currentUser?.avatarUrl || currentUser?.profileImage)
        )
      } else if (role === 'Doctor') {
        const [accRes, docRes] = await Promise.all([
          fetchMyAccount(),
          apiRequest('/doctors').catch(() => ({ doctors: [] })),
        ])
        const acc = accRes.user || accRes.data || accRes
        const docs = Array.isArray(docRes.doctors)
          ? docRes.doctors
          : Array.isArray(docRes.data)
            ? docRes.data
            : []
        const myDoc =
          docs.find(
            (d) =>
              (d.email && acc.email && d.email.toLowerCase() === acc.email.toLowerCase()) ||
              (d.name && (acc.fullName || acc.name) && d.name.toLowerCase() === (acc.fullName || acc.name).toLowerCase())
          ) || {}
        setForm((prev) => ({
          ...prev,
          name: myDoc.name || acc.fullName || acc.name || '',
          email: myDoc.email || acc.email || '',
          phone: myDoc.phone || acc.phone || '',
          specialization: myDoc.specialization || '',
          department: myDoc.department || acc.department || '',
          qualification: myDoc.qualifications || myDoc.qualification || '',
          experience: myDoc.experience ? String(myDoc.experience) : '',
          roomNumber: myDoc.room || myDoc.roomNumber || '',
          consultationFee: myDoc.fee ? String(myDoc.fee) : myDoc.consultationFee ? String(myDoc.consultationFee) : '',
        }))
        setPhotoPreview(
          resolveMediaUrl(myDoc.avatarUrl || acc.avatarUrl || acc.profileImage || currentUser?.avatarUrl)
        )
      } else {
        const res = await fetchMyAccount()
        const acc = res.user || res.data || res
        setForm((prev) => ({
          ...prev,
          name: acc.fullName || acc.name || currentUser?.name || '',
          email: acc.email || currentUser?.email || '',
          phone: acc.phone || '',
        }))
        setPhotoPreview(
          resolveMediaUrl(acc.avatarUrl || acc.profileImage || currentUser?.avatarUrl || currentUser?.profileImage)
        )
      }
    } catch (err) {
      setError(err.message || 'Failed to load profile')
    } finally {
      setLoading(false)
    }
  }, [role, currentUser])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const fd = new FormData()
      fd.append('name', form.name.trim())
      fd.append('phone', form.phone.trim())
      if (photoFile) {
        fd.append('avatar', photoFile)
      }

      let updatedUser = {
        ...currentUser,
        name: form.name.trim(),
        fullName: form.name.trim(),
        phone: form.phone.trim(),
      }

      if (role === 'Patient') {
        fd.append('address', form.address.trim())
        fd.append('gender', form.gender)
        if (form.age) fd.append('age', form.age)
        if (form.bloodGroup) fd.append('bloodGroup', form.bloodGroup)
        const res = await apiRequest('/patients/me', {
          method: 'PUT',
          body: fd,
        })
        const u = res.user || res.patient || {}
        if (u.avatarUrl) updatedUser.avatarUrl = u.avatarUrl
      } else if (role === 'Doctor') {
        fd.append('specialization', form.specialization.trim())
        fd.append('qualifications', form.qualification.trim())
        if (form.roomNumber) fd.append('room', form.roomNumber)
        if (form.consultationFee) fd.append('fee', form.consultationFee)
        const res = await apiRequest('/doctors/me/profile', {
          method: 'PUT',
          body: fd,
        })
        const u = res.user || res.doctor || {}
        if (u.avatarUrl) updatedUser.avatarUrl = u.avatarUrl
      } else {
        const res = await updateMyAccount(fd)
        const u = res.user || res.data || res
        if (u.avatarUrl) updatedUser.avatarUrl = u.avatarUrl
      }

      onUserUpdated?.(updatedUser)
      setPhotoFile(null)
      setSuccess('Profile updated successfully.')
    } catch (err) {
      setError(err.message || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (!pwForm.currentPassword || !pwForm.newPassword) {
      setError('Please enter current and new password.')
      return
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setError('New password and confirm password do not match.')
      return
    }
    setPwSaving(true)
    setError('')
    setSuccess('')
    try {
      await changeMyPassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      })
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setSuccess('Password changed successfully.')
    } catch (err) {
      setError(err.message || 'Failed to change password')
    } finally {
      setPwSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">My {role} Profile</h1>
        <p className="text-xs text-slate-500">
          Update your personal details, profile photo, and account password.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          {success}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading profile...
        </div>
      ) : (
        <form
          onSubmit={handleSaveProfile}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex flex-wrap items-center gap-5 border-b border-slate-100 pb-5">
            <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-teal-100 bg-teal-50">
              {photoPreview ? (
                <img src={photoPreview} alt={form.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xl font-bold text-[#0F766E]">
                  {(form.name || role).slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800">{form.name || currentUser?.name}</h2>
              <p className="text-xs text-slate-500">
                {role} • {form.email}
              </p>
              <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-semibold text-[#0F766E] hover:bg-teal-100">
                <Camera className="h-3.5 w-3.5" />
                Change Photo
                <input type="file" accept="image/*" onChange={handlePhotoSelect} className="hidden" />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Email</label>
              <input
                type="email"
                disabled
                value={form.email}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Phone Number</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
              />
            </div>

            {role === 'Patient' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Age</label>
                  <input
                    type="number"
                    value={form.age}
                    onChange={(e) => setForm((p) => ({ ...p, age: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Gender</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Blood Group</label>
                  <select
                    value={form.bloodGroup}
                    onChange={(e) => setForm((p) => ({ ...p, bloodGroup: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
                  >
                    <option value="">Select Blood Group</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Address</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
                  />
                </div>
              </>
            )}

            {role === 'Doctor' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Specialization</label>
                  <input
                    type="text"
                    value={form.specialization}
                    onChange={(e) => setForm((p) => ({ ...p, specialization: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Qualification</label>
                  <input
                    type="text"
                    value={form.qualification}
                    onChange={(e) => setForm((p) => ({ ...p, qualification: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Room Number</label>
                  <input
                    type="text"
                    value={form.roomNumber}
                    onChange={(e) => setForm((p) => ({ ...p, roomNumber: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Consultation Fee (₹)</label>
                  <input
                    type="number"
                    value={form.consultationFee}
                    onChange={(e) => setForm((p) => ({ ...p, consultationFee: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
                  />
                </div>
              </>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0d655e] disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      )}

      <form
        onSubmit={handleChangePassword}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-[#0F766E]" />
          <h2 className="text-base font-bold text-slate-800">Change Password</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <input
            type="password"
            required
            placeholder="Current Password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
          />
          <input
            type="password"
            required
            placeholder="New Password"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
          />
          <input
            type="password"
            required
            placeholder="Confirm New Password"
            value={pwForm.confirmPassword}
            onChange={(e) => setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={pwSaving}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            <UserCheck className="h-4 w-4" />
            {pwSaving ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  )
}
