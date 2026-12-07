import { useEffect, useRef, useState } from 'react'
import {
  changeAdminPassword,
  fetchAdminProfile,
  updateAdminProfile,
} from '../../api/authApi'
import { resolveMediaUrl } from '../../api/client'
import { NavIcon } from '../../components/common/DashboardIcons'

function SuperAdminProfilePage({ onNavigate, currentUser, onUserUpdated }) {
  const fileInputRef = useRef(null)
  const [activeTab, setActiveTab] = useState('personal')

  const [profile, setProfile] = useState({
    fullName: currentUser?.fullName ?? 'Admin User',
    email: currentUser?.email ?? 'admin@hospital.com',
    phone: currentUser?.phone ?? '+91 98765 00001',
    designation: currentUser?.designation ?? 'Super Administrator',
    department: currentUser?.department ?? 'Administration',
    location: currentUser?.location ?? 'Bhuj, Gujarat, India',
    avatarUrl: currentUser?.avatarUrl ?? '',
    twoFactorEnabled: currentUser?.twoFactorEnabled ?? true,
  })

  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState('')
  const [removeAvatar, setRemoveAvatar] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)

  const [passwords, setPasswords] = useState({
    current: '',
    next: '',
    confirm: '',
  })
  const [savingPassword, setSavingPassword] = useState(false)

  const [profileNotice, setProfileNotice] = useState({ type: '', text: '' })
  const [passwordNotice, setPasswordNotice] = useState({ type: '', text: '' })

  useEffect(() => {
    let active = true
    fetchAdminProfile()
      .then((res) => {
        if (!active || !res.user) return
        setProfile({
          fullName: res.user.fullName ?? '',
          email: res.user.email ?? '',
          phone: res.user.phone ?? '',
          designation: res.user.designation ?? '',
          department: res.user.department ?? '',
          location: res.user.location ?? '',
          avatarUrl: res.user.avatarUrl ?? '',
          twoFactorEnabled: Boolean(res.user.twoFactorEnabled),
        })
        onUserUpdated?.(res.user)
      })
      .catch(() => {
        // Keep stored profile if offline
      })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setAvatarFile(file)
    setRemoveAvatar(false)
    setProfileNotice({ type: '', text: '' })

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarPreview(reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveAvatar = () => {
    setAvatarFile(null)
    setAvatarPreview('')
    setRemoveAvatar(true)
    setProfile((prev) => ({ ...prev, avatarUrl: '' }))
    setProfileNotice({ type: '', text: '' })
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSavingProfile(true)
    setProfileNotice({ type: '', text: '' })

    try {
      const formData = new FormData()
      formData.append('fullName', profile.fullName)
      formData.append('email', profile.email)
      formData.append('phone', profile.phone)
      formData.append('designation', profile.designation)
      formData.append('department', profile.department)
      formData.append('location', profile.location)
      formData.append('twoFactorEnabled', String(profile.twoFactorEnabled))

      if (avatarFile) {
        formData.append('avatar', avatarFile)
      } else if (removeAvatar) {
        formData.append('removeAvatar', 'true')
      }

      const res = await updateAdminProfile(formData)
      if (res.user) {
        setProfile((prev) => ({
          ...prev,
          avatarUrl: res.user.avatarUrl ?? '',
        }))
        setAvatarFile(null)
        setAvatarPreview('')
        setRemoveAvatar(false)
        onUserUpdated?.(res.user)
      }
      setProfileNotice({
        type: 'success',
        text: res.message || 'Profile updated successfully!',
      })
    } catch (err) {
      setProfileNotice({
        type: 'error',
        text: err.message || 'Failed to update profile.',
      })
    } finally {
      setSavingProfile(false)
    }
  }

  const handleToggle2FA = async (checked) => {
    setProfile((p) => ({ ...p, twoFactorEnabled: checked }))
    try {
      const formData = new FormData()
      formData.append('twoFactorEnabled', String(checked))
      const res = await updateAdminProfile(formData)
      if (res.user) onUserUpdated?.(res.user)
    } catch {
      // Revert if failed
      setProfile((p) => ({ ...p, twoFactorEnabled: !checked }))
    }
  }

  const handleUpdatePassword = async (e) => {
    e.preventDefault()
    if (passwords.next.length < 6) {
      setPasswordNotice({
        type: 'error',
        text: 'New password must be at least 6 characters.',
      })
      return
    }
    if (passwords.next !== passwords.confirm) {
      setPasswordNotice({
        type: 'error',
        text: 'New password and confirm password do not match.',
      })
      return
    }

    setSavingPassword(true)
    setPasswordNotice({ type: '', text: '' })
    try {
      const res = await changeAdminPassword({
        currentPassword: passwords.current,
        newPassword: passwords.next,
      })
      setPasswords({ current: '', next: '', confirm: '' })
      setPasswordNotice({
        type: 'success',
        text: res.message || 'Password updated successfully!',
      })
    } catch (err) {
      setPasswordNotice({
        type: 'error',
        text: err.message || 'Failed to update password.',
      })
    } finally {
      setSavingPassword(false)
    }
  }

  const displayedAvatar = avatarPreview || resolveMediaUrl(profile.avatarUrl)

  const initials = (profile.fullName || 'AU')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="space-y-4">
      {/* Compact Header & Breadcrumb */}
      <div>
        <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[#0b1315]">
          Super Admin Profile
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
          <span className="font-medium text-[#2c3e3d]">My Profile</span>
        </nav>
      </div>

      {/* Balanced 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Profile Identity & Security Card */}
        <div className="lg:col-span-4 rounded-2xl border border-[#e4efec] bg-white p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
          <div className="flex flex-col items-center text-center pb-4 border-b border-[#eef5f3]">
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-[#00b07e] to-[#009b70] shadow-[0_8px_20px_rgba(0,168,120,0.25)] flex items-center justify-center overflow-hidden">
              {displayedAvatar ? (
                <img
                  src={displayedAvatar}
                  alt={profile.fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-2xl font-bold text-white">
                  {initials}
                </span>
              )}
            </div>

            <h2 className="mt-3 text-[17px] font-bold text-[#0b1315]">
              {profile.fullName}
            </h2>
            <p className="text-[12.5px] text-[#5c6d70]">{profile.email}</p>

            <div className="mt-2 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e3f7ef] px-3 py-0.5 text-[11.5px] font-semibold text-[#059669]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10b981]" />
                Super Admin
              </span>
              <span className="rounded-full bg-[#f4f9f7] border border-[#e2eeeb] px-2.5 py-0.5 text-[11px] font-semibold text-[#4b5563]">
                ADM-0001
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />
            <div className="mt-3.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3 py-1.5 text-[12px] font-semibold text-[#0f766e] hover:bg-[#eaf7f3] transition cursor-pointer"
              >
                Change Photo
              </button>
              {displayedAvatar && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  className="rounded-xl border border-[#dfece8] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#4b5563] hover:bg-slate-50 transition cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          {/* 2FA & Active Session */}
          <div className="mt-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e4f7f1] text-[#0f766e]">
                  <NavIcon name="shield" className="h-4 w-4" />
                </span>
                <span className="text-[13px] font-semibold text-[#0b1315]">
                  Two-Factor Auth
                </span>
              </div>

              <label className="inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.twoFactorEnabled}
                  onChange={(e) => handleToggle2FA(e.target.checked)}
                  className="peer sr-only"
                />
                <span className="relative h-5 w-10 rounded-full bg-[#cbd5d4] transition peer-checked:bg-[#00a878] after:absolute after:top-0.5 after:left-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5" />
              </label>
            </div>

            <div className="rounded-xl bg-[#f8fcfa] border border-[#e8f1ee] p-3 flex items-center justify-between gap-2 text-[12px]">
              <div>
                <p className="font-semibold text-[#0b1315]">
                  Chrome · Windows 11
                </p>
                <p className="text-[11px] text-[#6b7c80]">
                  Bhuj, IN · Active Session
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-[#e3f7ef] px-2.5 py-0.5 text-[11px] font-semibold text-[#059669]">
                Current
              </span>
            </div>
          </div>
        </div>

        {/* Right: Tabbed Personal Info & Password */}
        <div className="lg:col-span-8">
          <div className="flex items-end gap-1.5 px-1">
            {[
              { id: 'personal', label: 'Personal Information' },
              { id: 'password', label: 'Security & Password' },
            ].map((tab) => {
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-t-xl px-4 py-2.5 text-[13px] font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#0b1315] border border-b-0 border-[#e4efec] border-t-2 border-t-[#00a878] -mb-px relative z-10'
                      : 'text-[#5c6d70] hover:text-[#0b1315] hover:bg-white/60'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          {activeTab === 'personal' ? (
            <form
              onSubmit={handleSaveProfile}
              className="rounded-2xl rounded-tl-none border border-[#e4efec] bg-white p-6 shadow-[0_4px_18px_rgba(12,107,92,0.04)]"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={profile.fullName}
                    onChange={(e) => {
                      setProfile((p) => ({ ...p, fullName: e.target.value }))
                      setProfileNotice({ type: '', text: '' })
                    }}
                    className="w-full rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={profile.email}
                    onChange={(e) => {
                      setProfile((p) => ({ ...p, email: e.target.value }))
                      setProfileNotice({ type: '', text: '' })
                    }}
                    className="w-full rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => {
                      setProfile((p) => ({ ...p, phone: e.target.value }))
                      setProfileNotice({ type: '', text: '' })
                    }}
                    className="w-full rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                    Designation
                  </label>
                  <input
                    type="text"
                    value={profile.designation}
                    onChange={(e) => {
                      setProfile((p) => ({ ...p, designation: e.target.value }))
                      setProfileNotice({ type: '', text: '' })
                    }}
                    className="w-full rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    value={profile.department}
                    onChange={(e) => {
                      setProfile((p) => ({ ...p, department: e.target.value }))
                      setProfileNotice({ type: '', text: '' })
                    }}
                    className="w-full rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={profile.location}
                    onChange={(e) => {
                      setProfile((p) => ({ ...p, location: e.target.value }))
                      setProfileNotice({ type: '', text: '' })
                    }}
                    className="w-full rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#eef5f3] flex flex-wrap items-center justify-between gap-3">
                <div>
                  {profileNotice.text && (
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-semibold ${
                        profileNotice.type === 'error'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-[#e3f7ef] text-[#059669]'
                      }`}
                    >
                      {profileNotice.text}
                    </span>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-5 py-2.5 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.24)] hover:from-[#009f72] hover:to-[#008c64] disabled:opacity-65 transition cursor-pointer"
                >
                  {savingProfile ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          ) : (
            <form
              onSubmit={handleUpdatePassword}
              className="rounded-2xl rounded-tl-none border border-[#e4efec] bg-white p-6 shadow-[0_4px_18px_rgba(12,107,92,0.04)]"
            >
              {passwordNotice.text && (
                <div
                  className={`mb-4 rounded-xl px-3.5 py-2 text-[12.5px] font-semibold ${
                    passwordNotice.type === 'error'
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : 'bg-[#e3f7ef] text-[#059669]'
                  }`}
                >
                  {passwordNotice.text}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    required
                    value={passwords.current}
                    onChange={(e) => {
                      setPasswords((p) => ({ ...p, current: e.target.value }))
                      setPasswordNotice({ type: '', text: '' })
                    }}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    value={passwords.next}
                    onChange={(e) => {
                      setPasswords((p) => ({ ...p, next: e.target.value }))
                      setPasswordNotice({ type: '', text: '' })
                    }}
                    placeholder="Min. 6 characters"
                    className="w-full rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    required
                    value={passwords.confirm}
                    onChange={(e) => {
                      setPasswords((p) => ({ ...p, confirm: e.target.value }))
                      setPasswordNotice({ type: '', text: '' })
                    }}
                    placeholder="Re-enter new password"
                    className="w-full rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#eef5f3] flex justify-end">
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-5 py-2.5 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.24)] hover:from-[#009f72] hover:to-[#008c64] disabled:opacity-65 transition cursor-pointer"
                >
                  {savingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default SuperAdminProfilePage
