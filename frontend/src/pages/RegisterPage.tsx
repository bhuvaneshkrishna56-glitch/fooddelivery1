import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAppDispatch } from '../hooks/redux'
import { register } from '../store/authSlice'
import { fetchCart } from '../store/cartSlice'
import { parseApiErrors } from '../utils/parseApiErrors'
import Navbar from '../components/Navbar'

export default function RegisterPage() {
  const [form, setForm] = useState({
    username: '', email: '', password: '', confirm_password: '',
    first_name: '', last_name: '', phone: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrors({})
    const result = await dispatch(register(form))
    setLoading(false)
    if (register.fulfilled.match(result)) {
      await dispatch(fetchCart())
      navigate('/')
    } else {
      setErrors(parseApiErrors(result.payload))
    }
  }

  const fields = [
    { name: 'first_name', label: 'First Name', type: 'text' },
    { name: 'last_name', label: 'Last Name', type: 'text' },
    { name: 'username', label: 'Username', type: 'text' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'phone', label: 'Mobile Number', type: 'tel', placeholder: '9876543210' },
    { name: 'password', label: 'Password', type: 'password' },
    { name: 'confirm_password', label: 'Confirm Password', type: 'password' },
  ]

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-24 flex items-center justify-center px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card w-full max-w-lg">
          <h1 className="font-display text-2xl font-bold mb-2">Create Account</h1>
          <p className="text-white/60 mb-6">Join FoodDelivery for premium food experience</p>

          {(errors.detail || errors.non_field_errors) && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-3 mb-4 text-sm">
              {errors.detail || errors.non_field_errors}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fields.map(({ name, label, type, placeholder }) => (
              <div key={name} className={name.includes('password') ? 'md:col-span-1' : ''}>
                <label className="text-sm text-white/60 mb-1 block">{label}</label>
                <input
                  type={type}
                  className={`glass-input ${errors[name] ? 'border-red-400' : ''}`}
                  value={form[name as keyof typeof form]}
                  onChange={(e) => setForm({ ...form, [name]: e.target.value })}
                  placeholder={placeholder}
                  required
                />
                {errors[name] && <p className="text-red-400 text-xs mt-1">{errors[name]}</p>}
              </div>
            ))}

            <div className="md:col-span-2 text-xs text-white/40 -mt-2">
              Password must be 8+ characters with uppercase, lowercase, number, and special character (!@#$%^&*).
              Avoid common passwords like &quot;Password@123&quot;.
            </div>

            <button type="submit" disabled={loading} className="glass-btn-primary w-full py-3 md:col-span-2 mt-2">
              {loading ? 'Creating Account...' : 'Sign Up'}
            </button>
          </form>
          <p className="mt-4 text-center text-sm text-white/60">
            Already have an account? <Link to="/login" className="text-primary-400 hover:underline">Login</Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
