import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAppDispatch, useAppSelector } from '../hooks/redux'
import { login, clearError } from '../store/authSlice'
import { fetchCart } from '../store/cartSlice'
import { parseApiErrors } from '../utils/parseApiErrors'
import Navbar from '../components/Navbar'

export default function LoginPage() {
  const [form, setForm] = useState({ username: '', password: '', remember_me: false })
  const dispatch = useAppDispatch()
  const { loading } = useAppSelector((s) => s.auth)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    dispatch(clearError())
    setErrors({})
    const result = await dispatch(login(form))
    if (login.fulfilled.match(result)) {
      await dispatch(fetchCart())
      navigate(from)
    } else {
      setErrors(parseApiErrors(result.payload))
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-24 flex items-center justify-center px-4 min-h-[80vh]">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card w-full max-w-md">
          <h1 className="font-display text-2xl font-bold mb-2">Welcome Back</h1>
          <p className="text-white/60 mb-6">Login to continue ordering delicious food</p>

          <div className="bg-white/5 border border-white/10 rounded-xl p-3 mb-4 text-xs text-white/50">
            <p className="font-medium text-white/70 mb-1">Demo accounts:</p>
            <p>Customer: <span className="text-primary-300">customer</span> / <span className="text-primary-300">Customer@123</span></p>
            <p>Restaurant: <span className="text-primary-300">restaurant</span> / <span className="text-primary-300">Restaurant@123</span></p>
          </div>

          {(errors.detail || errors.non_field_errors) && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-3 mb-4 text-sm">
              {errors.detail || errors.non_field_errors}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm text-white/60 mb-1 block">Username or Email</label>
              <input className="glass-input" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required autoComplete="username" />
            </div>
            <div>
              <label className="text-sm text-white/60 mb-1 block">Password</label>
              <input type="password" className="glass-input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required autoComplete="current-password" />
            </div>
            <label className="flex items-center gap-2 text-sm text-white/60">
              <input type="checkbox" checked={form.remember_me} onChange={(e) => setForm({ ...form, remember_me: e.target.checked })} />
              Remember me
            </label>
            <button type="submit" disabled={loading} className="glass-btn-primary w-full py-3">
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
          <div className="mt-6 text-center text-sm text-white/60">
            <Link to="/forgot-password" className="text-primary-400 hover:underline">Forgot Password?</Link>
            <p className="mt-2">Don't have an account? <Link to="/register" className="text-primary-400 hover:underline">Sign Up</Link></p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
