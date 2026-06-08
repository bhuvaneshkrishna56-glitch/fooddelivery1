import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAppDispatch, useAppSelector } from '../hooks/redux'
import { fetchCart, updateCartItem, removeFromCart } from '../store/cartSlice'
import { formatCurrency } from '../utils/cartUtils'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProtectedRoute from '../components/ProtectedRoute'

function CartContent() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { cart, loading, error } = useAppSelector((s) => s.cart)

  useEffect(() => {
    dispatch(fetchCart())
  }, [dispatch])

  const activeItems = cart?.items?.filter((i) => !i.saved_for_later) ?? []
  const subtotal = Number(cart?.subtotal) || 0
  const tax = subtotal * 0.05
  const platformFee = 5
  const deliveryFee = 40
  const grandTotal = subtotal + tax + platformFee + deliveryFee

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 max-w-4xl mx-auto px-4 py-8">
        <h1 className="section-title mb-8">Your Cart</h1>

        {loading && !cart && <p className="text-white/50">Loading cart...</p>}

        {error && (
          <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-3 mb-4 text-sm">{error}</div>
        )}

        {!loading && activeItems.length === 0 && (
          <div className="glass-card text-center py-16">
            <span className="text-6xl block mb-4">🛒</span>
            <p className="text-white/60 mb-4">Your cart is empty</p>
            <Link to="/" className="glass-btn-primary">Browse Food</Link>
          </div>
        )}

        {activeItems.length > 0 && cart && (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {activeItems.map((item) => (
                <motion.div key={item.id} layout className="glass-card flex items-center gap-4">
                  <div className="w-20 h-20 bg-white/10 rounded-xl flex items-center justify-center text-3xl shrink-0">
                    {item.product?.image ? (
                      <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover rounded-xl" />
                    ) : (
                      '🍽️'
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{item.product?.name || 'Product'}</h3>
                    <p className="text-white/50 text-sm truncate">{item.product?.restaurant_name || ''}</p>
                    <p className="text-primary-400 font-bold mt-1">₹{formatCurrency(item.line_total)}</p>
                  </div>
                  <div className="flex items-center glass rounded-xl shrink-0">
                    <button
                      onClick={() => dispatch(updateCartItem({ item_id: item.id, quantity: item.quantity - 1 }))}
                      className="px-3 py-1"
                      aria-label="Decrease quantity"
                    >
                      -
                    </button>
                    <span className="px-3">{item.quantity}</span>
                    <button
                      onClick={() => dispatch(updateCartItem({ item_id: item.id, quantity: item.quantity + 1 }))}
                      className="px-3 py-1"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => dispatch(removeFromCart(item.id))}
                    className="text-red-400 hover:text-red-300 shrink-0"
                    aria-label="Remove item"
                  >
                    ✕
                  </button>
                </motion.div>
              ))}
            </div>

            <div className="glass-card h-fit sticky top-24">
              <h3 className="font-semibold mb-4">Order Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-white/60">Subtotal ({cart.item_count} items)</span>
                  <span>₹{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Tax (5%)</span>
                  <span>₹{formatCurrency(tax)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Delivery Fee</span>
                  <span>₹{formatCurrency(deliveryFee)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Platform Fee</span>
                  <span>₹{formatCurrency(platformFee)}</span>
                </div>
                <div className="border-t border-white/10 pt-2 flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-primary-400">₹{formatCurrency(grandTotal)}</span>
                </div>
              </div>
              <button onClick={() => navigate('/checkout')} className="glass-btn-primary w-full mt-6 py-3">
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}

export default function CartPage() {
  return (
    <ProtectedRoute>
      <CartContent />
    </ProtectedRoute>
  )
}
