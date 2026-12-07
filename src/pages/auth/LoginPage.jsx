import { useState } from 'react'
import { loginAdmin } from '../../api/authApi'
import AuthBackground from '../../components/auth/AuthBackground'
import LoginForm from '../../components/auth/LoginForm'
import BrandLogo from '../../components/common/BrandLogo'

function LoginPage({ onLoginSuccess }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async ({ email, password }) => {
    setError('')
    setLoading(true)
    try {
      const data = await loginAdmin({ email, password })
      if (onLoginSuccess) {
        onLoginSuccess(data)
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#eef7f4] flex items-center justify-center p-3 sm:p-4 font-sans antialiased">
      <div className="relative w-full max-w-[400px] overflow-hidden rounded-[26px] bg-gradient-to-b from-white via-[#f9fdfc] to-[#eef8f5] border border-[#dfeeea] shadow-[0_24px_60px_rgba(12,107,92,0.10)] px-6 pt-6 pb-8 sm:px-8">
        <AuthBackground />

        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-4">
            <BrandLogo />
          </div>

          <h1 className="text-[24px] font-bold tracking-tight text-[#0b1315] text-center mb-1.5">
            Login to Your Account
          </h1>
          <p className="text-[13px] leading-relaxed text-[#5c6d70] text-center max-w-[290px] mb-5">
            Access your dashboard and manage your hospital system, records and more.
          </p>

          <LoginForm
            onSubmit={handleLogin}
            loading={loading}
            error={error}
          />

          <p className="mt-4 text-[11.5px] leading-relaxed text-[#6b7c80] text-center max-w-[250px]">
            Your data is safe with us. We follow strict privacy and security standards.
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
