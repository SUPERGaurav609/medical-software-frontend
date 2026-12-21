import { useState } from 'react'
import {
  ArrowRightIcon,
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
} from '../common/Icons'

function LoginForm({ onSubmit, loading = false, error = '' }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (onSubmit && !loading) {
      onSubmit({ email, password, rememberMe })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-3">
      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-[12.5px] font-medium text-rose-700 text-center">
          {error}
        </div>
      )}
      {/* Email or Mobile Field */}
      <div className="flex items-center gap-3 rounded-xl bg-white border border-[#e3ecea] px-3.5 py-2.5 shadow-[0_2px_10px_rgba(15,118,110,0.04)] transition focus-within:border-[#00a878] focus-within:ring-2 focus-within:ring-[#00a878]/15">
        <MailIcon className="h-5 w-5 shrink-0 text-[#0f766e]" />
        <input
          type="text"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email or Mobile Number"
          aria-label="Email or Mobile Number"
          className="w-full bg-transparent text-[14.5px] text-[#111827] placeholder:text-[#6b7280] focus:outline-none"
        />
      </div>

      {/* Password Field */}
      <div className="flex items-center gap-3 rounded-xl bg-white border border-[#e3ecea] px-3.5 py-2.5 shadow-[0_2px_10px_rgba(15,118,110,0.04)] transition focus-within:border-[#00a878] focus-within:ring-2 focus-within:ring-[#00a878]/15">
        <LockIcon className="h-5 w-5 shrink-0 text-[#0f766e]" />
        <input
          type={showPassword ? 'text' : 'password'}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••••"
          aria-label="Password"
          className="w-full bg-transparent text-[14.5px] text-[#111827] placeholder:text-[#6b7280] placeholder:tracking-widest focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          className="shrink-0 text-[#4b5563] hover:text-[#0f766e] transition cursor-pointer focus:outline-none"
        >
          {showPassword ? <EyeIcon /> : <EyeOffIcon />}
        </button>
      </div>

      {/* Remember Me */}
      <div className="flex items-center justify-between pt-0.5 pb-1">
        <label className="inline-flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="peer sr-only"
          />
          <span className="flex h-4 w-4 items-center justify-center rounded-[4px] border border-[#cbd5d4] bg-white text-white transition peer-checked:border-[#00a878] peer-checked:bg-[#00a878]">
            <CheckIcon />
          </span>
          <span className="text-[13px] font-medium text-[#374151]">
            Remember Me
          </span>
        </label>
      </div>

      {/* Login Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] py-3 text-[15px] font-semibold text-white shadow-[0_8px_22px_rgba(0,168,120,0.30)] transition hover:from-[#009f72] hover:to-[#008c64] active:scale-[0.99] disabled:opacity-65 cursor-pointer"
      >
        <span>{loading ? 'Logging in...' : 'Login'}</span>
        {!loading && <ArrowRightIcon />}
      </button>
    </form>
  )
}

export default LoginForm
