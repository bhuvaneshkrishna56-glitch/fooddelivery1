import { FormEvent, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAppSelector } from '../hooks/redux'
import { addressAPI, orderAPI, paymentAPI } from '../services/api'
import Navbar from '../components/Navbar'
import ProtectedRoute from '../components/ProtectedRoute'
import { formatCurrency } from '../utils/cartUtils'
import type { Address } from '../types'

declare global {
  interface Window { Razorpay: new (options: object) => { open: () => void } }
}

function CheckoutContent() {
  const { cart } = useAppSelector((s) => s.cart)
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddress, setSelectedAddress] = useState('')
  const [deliverySlot, setDeliverySlot] = useState('asap')
  const [paymentMethod, setPaymentMethod] = useState('upi')
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [addressFormError, setAddressFormError] = useState('')
  const [newAddress, setNewAddress] = useState({
    label: 'home',
    full_name: '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    pincode: '',
    is_default: false,
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    addressAPI.list().then(r => {
      const fetchedAddresses = r.data.results || r.data
      setAddresses(fetchedAddresses)
      const defaultAddr = fetchedAddresses.find((a: Address) => a.is_default)
      if (defaultAddr) {
        setSelectedAddress(defaultAddr.id)
      } else if (fetchedAddresses.length) {
        setSelectedAddress(fetchedAddresses[0].id)
      }
    }).catch(() => {})
  }, [])

  const slots = ['asap', '12:00 - 13:00', '13:00 - 14:00', '19:00 - 20:00', '20:00 - 21:00']
  const methods = [
    { id: 'upi', label: 'UPI', icon: '📱' },
    { id: 'card', label: 'Card', icon: '💳' },
    { id: 'netbanking', label: 'Net Banking', icon: '🏦' },
    { id: 'wallet', label: 'Wallet', icon: '👛' },
    { id: 'cod', label: 'Cash on Delivery', icon: '💵' },
  ]

  const handlePlaceOrder = async () => {
    if (!selectedAddress) return
    setLoading(true)
    try {
      const { data: order } = await orderAPI.place({
        address_id: selectedAddress,
        delivery_slot: deliverySlot,
        payment_method: paymentMethod,
      })
      if (paymentMethod === 'cod') {
        navigate(`/orders/${order.id}`)
        return
      }
      const { data: paymentData } = await paymentAPI.create(order.id, paymentMethod)
      const options = {
        key: paymentData.key_id,
        amount: paymentData.amount,
        currency: paymentData.currency,
        order_id: paymentData.razorpay_order_id,
        name: 'FoodDelivery',
        description: `Order ${order.order_number}`,
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          await paymentAPI.verify(response)
          navigate(`/orders/${order.id}`)
        },
        theme: { color: '#f97316' },
      }
      const rzp = new window.Razorpay(options)
      rzp.open()
    } catch {
      alert('Order failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const steps = ['Address', 'Delivery Slot', 'Payment', 'Confirm']

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 max-w-3xl mx-auto px-4 py-8">
        <h1 className="section-title mb-8">Checkout</h1>
        <div className="flex gap-2 mb-8">
          {steps.map((s, i) => (
            <div key={s} className={`flex-1 text-center py-2 rounded-xl text-sm ${step > i ? 'bg-primary-500/30 text-primary-300' : step === i + 1 ? 'glass border-primary-400' : 'glass text-white/40'}`}>
              {i + 1}. {s}
            </div>
          ))}
        </div>

        {step === 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">Select Delivery Address</h2>
              <button type="button" onClick={() => setShowAddressForm(true)} className="glass-btn px-3 py-2">
                + Add Address
              </button>
            </div>

            {(showAddressForm || addresses.length === 0) ? (
              <form onSubmit={async (e: FormEvent<HTMLFormElement>) => {
                e.preventDefault()
                setAddressFormError('')
                setLoading(true)
                try {
                  const { data: address } = await addressAPI.create(newAddress)
                  setAddresses(prev => [...prev, address])
                  setSelectedAddress(address.id)
                  setNewAddress({
                    label: 'home',
                    full_name: '',
                    phone: '',
                    address_line1: '',
                    address_line2: '',
                    city: '',
                    state: '',
                    pincode: '',
                    is_default: false,
                  })
                  setShowAddressForm(false)
                } catch (error: any) {
                  const message = error?.response?.data?.detail ||
                    Object.values(error?.response?.data || {}).flat().join(' ') ||
                    'Failed to save address. Please check the fields and try again.'
                  setAddressFormError(message)
                } finally {
                  setLoading(false)
                }
              }} className="glass-card space-y-4 p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm">
                    <span>Label</span>
                    <select
                      value={newAddress.label}
                      onChange={(e) => setNewAddress(prev => ({ ...prev, label: e.target.value }))}
                      className="glass-input"
                      required
                    >
                      <option value="home">Home</option>
                      <option value="work">Work</option>
                      <option value="other">Other</option>
                    </select>
                  </label>
                  <label className="space-y-2 text-sm">
                    <span>Full Name</span>
                    <input
                      value={newAddress.full_name}
                      onChange={(e) => setNewAddress(prev => ({ ...prev, full_name: e.target.value }))}
                      className="glass-input"
                      required
                    />
                  </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm">
                    <span>Phone</span>
                    <input
                      value={newAddress.phone}
                      onChange={(e) => setNewAddress(prev => ({ ...prev, phone: e.target.value }))}
                      className="glass-input"
                      required
                    />
                  </label>
                  <label className="space-y-2 text-sm">
                    <span>Pincode</span>
                    <input
                      value={newAddress.pincode}
                      onChange={(e) => setNewAddress(prev => ({ ...prev, pincode: e.target.value }))}
                      className="glass-input"
                      required
                    />
                  </label>
                </div>
                <label className="space-y-2 text-sm">
                  <span>Address Line 1</span>
                  <input
                    value={newAddress.address_line1}
                    onChange={(e) => setNewAddress(prev => ({ ...prev, address_line1: e.target.value }))}
                    className="glass-input"
                    required
                  />
                </label>
                <label className="space-y-2 text-sm">
                  <span>Address Line 2</span>
                  <input
                    value={newAddress.address_line2}
                    onChange={(e) => setNewAddress(prev => ({ ...prev, address_line2: e.target.value }))}
                    className="glass-input"
                  />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm">
                    <span>City</span>
                    <input
                      value={newAddress.city}
                      onChange={(e) => setNewAddress(prev => ({ ...prev, city: e.target.value }))}
                      className="glass-input"
                      required
                    />
                  </label>
                  <label className="space-y-2 text-sm">
                    <span>State</span>
                    <input
                      value={newAddress.state}
                      onChange={(e) => setNewAddress(prev => ({ ...prev, state: e.target.value }))}
                      className="glass-input"
                      required
                    />
                  </label>
                </div>
                <label className="inline-flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={newAddress.is_default}
                    onChange={(e) => setNewAddress(prev => ({ ...prev, is_default: e.target.checked }))}
                    className="h-4 w-4 rounded border border-white/20 bg-slate-950 text-primary-500 focus:ring-primary-400"
                  />
                  Set as default address
                </label>
                {addressFormError && <p className="text-sm text-red-400">{addressFormError}</p>}
                <div className="flex gap-3 justify-end">
                  <button type="button" onClick={() => {
                    setShowAddressForm(false)
                    setAddressFormError('')
                  }} className="glass-btn px-4 py-2">Cancel</button>
                  <button type="submit" disabled={loading} className="glass-btn-primary px-4 py-2">
                    {loading ? 'Saving...' : 'Save Address'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                {addresses.map(addr => (
                  <label key={addr.id} className={`glass-card flex items-start gap-3 cursor-pointer ${selectedAddress === addr.id ? 'border-primary-400' : ''}`}>
                    <input type="radio" name="address" value={addr.id} checked={selectedAddress === addr.id} onChange={() => setSelectedAddress(addr.id)} />
                    <div>
                      <p className="font-semibold">{addr.label} - {addr.full_name}</p>
                      <p className="text-white/60 text-sm">
                        {addr.address_line1}{addr.address_line2 ? `, ${addr.address_line2}` : ''}, {addr.city} - {addr.pincode}
                      </p>
                    </div>
                  </label>
                ))}
                <button onClick={() => setStep(2)} disabled={!selectedAddress} className="glass-btn-primary w-full py-3 mt-4">Continue</button>
              </div>
            )}
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-2 gap-3">
            {slots.map(slot => (
              <button key={slot} onClick={() => { setDeliverySlot(slot); setStep(3) }}
                className={`glass-card text-center py-4 ${deliverySlot === slot ? 'border-primary-400' : ''}`}>
                {slot === 'asap' ? '⚡ ASAP' : slot}
              </button>
            ))}
          </motion.div>
        )}

        {step === 3 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-2 gap-3">
            {methods.map(m => (
              <button key={m.id} onClick={() => { setPaymentMethod(m.id); setStep(4) }}
                className={`glass-card text-center py-4 ${paymentMethod === m.id ? 'border-primary-400' : ''}`}>
                <span className="text-2xl block mb-1">{m.icon}</span>{m.label}
              </button>
            ))}
          </motion.div>
        )}

        {step === 4 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card">
            <h3 className="font-semibold mb-4">Order Confirmation</h3>
            <p className="text-white/60 mb-2">Items: {cart?.item_count || 0}</p>
            <p className="text-white/60 mb-2">Total: ₹{cart ? formatCurrency(Number(cart.subtotal) * 1.05 + 45) : '0.00'}</p>
            <p className="text-white/60 mb-4">Payment: {paymentMethod.toUpperCase()}</p>
            <button onClick={handlePlaceOrder} disabled={loading} className="glass-btn-primary w-full py-3">
              {loading ? 'Processing...' : 'Place Order'}
            </button>
          </motion.div>
        )}
      </main>
      <script src="https://checkout.razorpay.com/v1/checkout.js" async />
    </div>
  )
}

export default function CheckoutPage() {
  return <ProtectedRoute><CheckoutContent /></ProtectedRoute>
}
