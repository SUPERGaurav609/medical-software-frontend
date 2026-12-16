import { useState } from 'react'
import { loginAdmin, registerPatientWeb } from '../../api/authApi'
import AuthBackground from '../../components/auth/AuthBackground'
import LoginForm from '../../components/auth/LoginForm'
import BrandLogo from '../../components/common/BrandLogo'

const PORTAL_OPTIONS = [
  { id: 'Admin', label: 'Admin' },
  { id: 'Patient', label: 'Patient' },
  { id: 'Hospital', label: 'Hospital' },
  { id: 'Lab', label: 'Laboratory' },
]

function LoginPage({ onLoginSuccess }) {
  const [portal, setPortal] = useState('Admin')
  const [hospitalSubRole, setHospitalSubRole] = useState('Doctor')
  const [patientMode, setPatientMode] = useState('login') // 'login' | 'register'
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Patient self-registration fields
  const [regName, setRegName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPhone, setRegPhone] = useState('')
  const [regAge, setRegAge] = useState('25')
  const [regGender, setRegGender] = useState('Male')
  const [regBloodGroup, setRegBloodGroup] = useState('O+')
  const [regPassword, setRegPassword] = useState('')

  const activeRole = portal === 'Hospital' ? hospitalSubRole : portal

  const handleLogin = async ({ email, password }) => {
    setError('')
    setLoading(true)
    try {
      const data = await loginAdmin({ email, password, role: activeRole })
      if (onLoginSuccess) {
        onLoginSuccess(data)
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  const handlePatientRegister = async (e) => {
    e.preventDefault()
    setError('')
    if (!regName.trim() || !regEmail.trim() || !regPhone.trim() || regPassword.length < 6) {
      setError('Please fill all required fields (password min 6 chars).')
      return
    }
    setLoading(true)
    try {
      const data = await registerPatientWeb({
        fullName: regName.trim(),
        email: regEmail.trim(),
        phone: regPhone.trim(),
        age: Number(regAge) || 25,
        gender: regGender,
        bloodGroup: regBloodGroup,
        password: regPassword,
      })
      if (onLoginSuccess) {
        onLoginSuccess(data)
      }
    } catch (err) {
      setError(err.message || 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  const portalSubtitle = {
    Admin: 'Manage hospitals, staff, permissions, reports and full operations.',
    Patient: 'Book appointments, track live OPD queue, view prescriptions & lab reports.',
    Doctor: 'Manage OPD consultations, queue timing, prescriptions and lab orders.',
    Reception: 'Register patients, book OPD slots, check-in queue and print token slips.',
    Lab: 'Track specimen pipeline, enter test results and publish lab reports.',
  }[activeRole]

  return (
    <div className="min-h-screen w-full bg-[#eef7f4] flex items-center justify-center p-3 sm:p-4 font-sans antialiased">
      <div className="relative w-full max-w-[440px] overflow-hidden rounded-[26px] bg-gradient-to-b from-white via-[#f9fdfc] to-[#eef8f5] border border-[#dfeeea] shadow-[0_24px_60px_rgba(12,107,92,0.10)] px-6 pt-6 pb-8 sm:px-8">
        <AuthBackground />

        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-3">
            <BrandLogo />
          </div>

          <h1 className="text-[22px] font-bold tracking-tight text-[#0b1315] text-center mb-1">
            {activeRole === 'Lab' ? 'Laboratory' : activeRole} Panel
          </h1>
          <p className="text-[12.5px] leading-relaxed text-[#5c6d70] text-center max-w-[320px] mb-4">
            {portalSubtitle}
          </p>

          {/* Portal Selector */}
          <div className="w-full grid grid-cols-4 gap-1.5 rounded-xl bg-[#e9f5f1] p-1 mb-3">
            {PORTAL_OPTIONS.map((opt) => {
              const active = portal === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setPortal(opt.id)
                    setError('')
                    if (opt.id !== 'Patient') setPatientMode('login')
                  }}
                  className={`rounded-lg py-2 text-[12px] font-bold transition cursor-pointer ${
                    active
                      ? 'bg-[#00a878] text-white shadow-sm'
                      : 'text-[#355551] hover:bg-white/60'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>

          {/* Hospital Sub-roles: 2.1 Doctor | 2.2 Reception */}
          {portal === 'Hospital' && (
            <div className="w-full grid grid-cols-2 gap-2 mb-3">
              {['Doctor', 'Reception'].map((sub) => {
                const active = hospitalSubRole === sub
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => {
                      setHospitalSubRole(sub)
                      setError('')
                    }}
                    className={`rounded-xl border py-2 text-[12.5px] font-bold transition cursor-pointer ${
                      active
                        ? 'border-[#00a878] bg-[#e3f7ef] text-[#047857]'
                        : 'border-[#dceae6] bg-white text-[#475569] hover:border-[#00a878]/50'
                    }`}
                  >
                    {sub}
                  </button>
                )
              })}
            </div>
          )}

          {/* Patient Login / Register Toggle */}
          {portal === 'Patient' && (
            <div className="w-full grid grid-cols-2 gap-2 mb-3">
              <button
                type="button"
                onClick={() => {
                  setPatientMode('login')
                  setError('')
                }}
                className={`rounded-xl border py-2 text-[12.5px] font-bold transition cursor-pointer ${
                  patientMode === 'login'
                    ? 'border-[#00a878] bg-[#e3f7ef] text-[#047857]'
                    : 'border-[#dceae6] bg-white text-[#475569]'
                }`}
              >
                Patient Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setPatientMode('register')
                  setError('')
                }}
                className={`rounded-xl border py-2 text-[12.5px] font-bold transition cursor-pointer ${
                  patientMode === 'register'
                    ? 'border-[#00a878] bg-[#e3f7ef] text-[#047857]'
                    : 'border-[#dceae6] bg-white text-[#475569]'
                }`}
              >
                New Patient Register
              </button>
            </div>
          )}

          {portal === 'Patient' && patientMode === 'register' ? (
            <form onSubmit={handlePatientRegister} className="w-full space-y-2.5">
              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-[12.5px] font-medium text-rose-700 text-center">
                  {error}
                </div>
              )}
              <input
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Full Name *"
                className="w-full rounded-xl bg-white border border-[#e3ecea] px-3.5 py-2.5 text-[14px] text-[#111827] focus:border-[#00a878] focus:outline-none"
              />
              <input
                type="email"
                required
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="Email Address *"
                className="w-full rounded-xl bg-white border border-[#e3ecea] px-3.5 py-2.5 text-[14px] text-[#111827] focus:border-[#00a878] focus:outline-none"
              />
              <input
                type="tel"
                required
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                placeholder="Mobile Number *"
                className="w-full rounded-xl bg-white border border-[#e3ecea] px-3.5 py-2.5 text-[14px] text-[#111827] focus:border-[#00a878] focus:outline-none"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={regAge}
                  onChange={(e) => setRegAge(e.target.value)}
                  placeholder="Age"
                  className="w-full rounded-xl bg-white border border-[#e3ecea] px-3 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:outline-none"
                />
                <select
                  value={regGender}
                  onChange={(e) => setRegGender(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#e3ecea] px-2.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:outline-none"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                <select
                  value={regBloodGroup}
                  onChange={(e) => setRegBloodGroup(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#e3ecea] px-2.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:outline-none"
                >
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>
              <input
                type="password"
                required
                minLength={6}
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Password (min 6 chars) *"
                className="w-full rounded-xl bg-white border border-[#e3ecea] px-3.5 py-2.5 text-[14px] text-[#111827] focus:border-[#00a878] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] py-3 text-[15px] font-semibold text-white shadow-[0_8px_22px_rgba(0,168,120,0.30)] transition hover:from-[#009f72] hover:to-[#008c64] disabled:opacity-65 cursor-pointer"
              >
                {loading ? 'Creating Account...' : 'Register & Enter Patient Panel'}
              </button>
            </form>
          ) : (
            <LoginForm
              onSubmit={handleLogin}
              loading={loading}
              error={error}
            />
          )}

          <p className="mt-4 text-[11.5px] leading-relaxed text-[#6b7c80] text-center max-w-[260px]">
            Role-based access powered by Bhuj Enterprises Healthcare Platform.
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
