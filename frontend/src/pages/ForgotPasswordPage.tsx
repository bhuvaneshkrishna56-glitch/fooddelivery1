import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { authAPI } from '../services/api'
import Navbar from '../components/Navbar'

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1)
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [passwords, setPasswords] = useState({ new_password: '', confirm_password: '' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      await authAPI.forgotPassword(phone)
      setMessage('OTP sent to your mobile number')
      setStep(2)
    } catch {
      setError('Failed to send OTP. Check your phone number.')
    }
  }

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      await authAPI.resetPassword({ phone, otp_code: otp, ...passwords })
      setMessage('Password reset successful!')
      setTimeout(() => navigate('/login'), 2000)
    } catch (err: unknown) {
      const e = err as { response?: { data?: Record<string, string> } }
      setError(Object.values(e.response?.data || {})[0] || 'Reset failed')
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-24 flex items-center justify-center px-4 min-h-[80vh]">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card w-full max-w-md">
          <h1 className="font-display text-2xl font-bold mb-6">Reset Password</h1>
          {message && <div className="bg-green-500/20 border border-green-500/50 rounded-xl p-3 mb-4 text-sm">{message}</div>}
          {error && <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-3 mb-4 text-sm">{error}</div>}

          {step === 1 && (
            <form onSubmit={handleSendOTP} className="space-y-4">
              <div>
                <label className="text-sm text-white/60 mb-1 block">Mobile Number</label>
                <input className="glass-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91XXXXXXXXXX" required />
              </div>
              <button type="submit" className="glass-btn-primary w-full py-3">Send OTP</button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label className="text-sm text-white/60 mb-1 block">OTP Code</label>
                <input className="glass-input" value={otp} onChange={(e) => setOtp(e.target.value)} maxLength={6} required />
              </div>
              <div>
                <label className="text-sm text-white/60 mb-1 block">New Password</label>
                <input type="password" className="glass-input" value={passwords.new_password} onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })} required />
              </div>
              <div>
                <label className="text-sm text-white/60 mb-1 block">Confirm Password</label>
                <input type="password" className="glass-input" value={passwords.confirm_password} onChange={(e) => setPasswords({ ...passwords, confirm_password: e.target.value })} required />
              </div>
              <button type="submit" className="glass-btn-primary w-full py-3">Reset Password</button>
            </form>
          )}

          <p className="mt-4 text-center text-sm"><Link to="/login" className="text-primary-400">Back to Login</Link></p>
        </motion.div>
      </div>
    </div>
  )
}
