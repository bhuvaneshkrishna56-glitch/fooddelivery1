import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAppSelector, useAppDispatch } from '../hooks/redux'
import { logout } from '../store/authSlice'

export default function Navbar() {
  const { isAuthenticated, user } = useAppSelector((s) => s.auth)
  const { cart } = useAppSelector((s) => s.cart)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const handleLogout = () => {
    dispatch(logout())
    navigate('/')
  }

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl">🍽️</span>
            <span className="font-display font-bold text-xl bg-gradient-to-r from-primary-400 to-orange-300 bg-clip-text text-transparent">
              FoodDelivery
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link to="/search" className="text-white/70 hover:text-white transition-colors">Search</Link>
            <Link to="/restaurants" className="text-white/70 hover:text-white transition-colors">Restaurants</Link>
            {isAuthenticated && (
              <>
                <Link to="/orders" className="text-white/70 hover:text-white transition-colors">Orders</Link>
                {user?.role === 'admin' && (
                  <Link to="/admin/dashboard" className="text-white/70 hover:text-white transition-colors">Admin</Link>
                )}
                {user?.role === 'restaurant' && (
                  <Link to="/restaurant/dashboard" className="text-white/70 hover:text-white transition-colors">Dashboard</Link>
                )}
                {user?.role === 'delivery' && (
                  <Link to="/delivery/dashboard" className="text-white/70 hover:text-white transition-colors">Deliveries</Link>
                )}
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link to="/cart" className="relative glass-btn px-4 py-2 text-sm">
                  🛒
                  {cart && cart.item_count > 0 && (
                    <span className="absolute -top-2 -right-2 bg-primary-500 text-xs w-5 h-5 rounded-full flex items-center justify-center">
                      {cart.item_count}
                    </span>
                  )}
                </Link>
                <Link to="/profile" className="glass-btn px-4 py-2 text-sm">
                  {user?.first_name || user?.username}
                </Link>
                <button onClick={handleLogout} className="text-white/60 hover:text-white text-sm">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="glass-btn px-4 py-2 text-sm">Login</Link>
                <Link to="/register" className="glass-btn-primary px-4 py-2 text-sm">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.nav>
  )
}
