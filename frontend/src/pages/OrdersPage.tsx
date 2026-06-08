import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { orderAPI } from '../services/api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProtectedRoute from '../components/ProtectedRoute'
import type { Order } from '../types'

const statusColors: Record<string, string> = {
  pending: 'text-yellow-400', confirmed: 'text-blue-400', preparing: 'text-orange-400',
  out_for_delivery: 'text-purple-400', delivered: 'text-green-400', cancelled: 'text-red-400',
}

function OrdersContent() {
  const [orders, setOrders] = useState<Order[]>([])

  useEffect(() => {
    orderAPI.list().then(r => setOrders(r.data.results || r.data)).catch(() => {})
  }, [])

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 max-w-4xl mx-auto px-4 py-8">
        <h1 className="section-title mb-8">My Orders</h1>
        {orders.length === 0 ? (
          <div className="glass-card text-center py-16">
            <p className="text-white/60 mb-4">No orders yet</p>
            <Link to="/" className="glass-btn-primary">Order Now</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => (
              <motion.div key={order.id} whileHover={{ x: 4 }} className="glass-card">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-semibold">{order.order_number}</p>
                    <p className="text-white/50 text-sm">{order.restaurant_name}</p>
                  </div>
                  <span className={`font-medium capitalize ${statusColors[order.status] || ''}`}>{order.status.replace(/_/g, ' ')}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-primary-400 font-bold">₹{order.grand_total}</span>
                  <div className="flex gap-2">
                    <Link to={`/orders/${order.id}`} className="glass-btn text-sm px-4 py-2">Track</Link>
                    {order.status === 'delivered' && (
                      <button onClick={() => orderAPI.reorder(order.id)} className="glass-btn text-sm px-4 py-2">Reorder</button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}

export default function OrdersPage() {
  return <ProtectedRoute roles={['customer']}><OrdersContent /></ProtectedRoute>
}
