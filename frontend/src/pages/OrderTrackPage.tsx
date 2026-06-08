import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { orderAPI } from '../services/api'
import Navbar from '../components/Navbar'
import ProtectedRoute from '../components/ProtectedRoute'
import type { Order } from '../types'

function OrderTrackContent() {
  const { id } = useParams<{ id: string }>()
  const [order, setOrder] = useState<Order | null>(null)

  useEffect(() => {
    if (id) orderAPI.detail(id).then(r => setOrder(r.data)).catch(() => {})
  }, [id])

  if (!order) return <div className="min-h-screen flex items-center justify-center pt-16"><Navbar /><span className="text-white/50">Loading...</span></div>

  const statuses = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered']
  const currentIdx = statuses.indexOf(order.status)

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 max-w-3xl mx-auto px-4 py-8">
        <h1 className="section-title mb-2">Track Order</h1>
        <p className="text-white/60 mb-8">{order.order_number}</p>

        <div className="glass-card mb-8">
          <div className="flex justify-between items-center mb-6">
            {statuses.map((s, i) => (
              <div key={s} className="flex flex-col items-center flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${i <= currentIdx ? 'bg-primary-500' : 'bg-white/10'}`}>
                  {i <= currentIdx ? '✓' : i + 1}
                </div>
                <span className="text-xs mt-2 text-center capitalize hidden sm:block">{s.replace(/_/g, ' ')}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card">
          <h3 className="font-semibold mb-4">Tracking Timeline</h3>
          <div className="space-y-4">
            {order.tracking_logs?.map((log, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                className="flex gap-3 border-l-2 border-primary-500/50 pl-4">
                <div>
                  <p className="font-medium capitalize">{log.status.replace(/_/g, ' ')}</p>
                  <p className="text-white/50 text-sm">{log.message}</p>
                  <p className="text-white/30 text-xs">{new Date(log.created_at).toLocaleString()}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}

export default function OrderTrackPage() {
  return <ProtectedRoute roles={['customer']}><OrderTrackContent /></ProtectedRoute>
}
