import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { adminAPI } from '../services/api'
import Navbar from '../components/Navbar'
import ProtectedRoute from '../components/ProtectedRoute'

function AdminDashboardContent() {
  const [data, setData] = useState<Record<string, unknown> | null>(null)

  useEffect(() => {
    adminAPI.dashboard().then(r => setData(r.data)).catch(() => {})
  }, [])

  const stats: { label: string; value: string | number; icon: string; color: string }[] = [
    { label: 'Total Users', value: (data?.users as Record<string, number>)?.total || 0, icon: '👥', color: 'from-blue-500/30' },
    { label: 'Total Orders', value: (data?.orders as Record<string, number>)?.total || 0, icon: '📦', color: 'from-green-500/30' },
    { label: 'Revenue', value: `₹${(data?.revenue as Record<string, number>)?.total || 0}`, icon: '💰', color: 'from-yellow-500/30' },
    { label: 'Restaurants', value: (data?.restaurants as number) || 0, icon: '🏪', color: 'from-purple-500/30' },
  ]

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 max-w-7xl mx-auto px-4 py-8">
        <h1 className="section-title mb-8">Admin Dashboard</h1>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {stats.map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className={`glass-card bg-gradient-to-br ${stat.color} to-transparent`}>
              <span className="text-3xl">{stat.icon}</span>
              <p className="text-white/60 text-sm mt-2">{stat.label}</p>
              <p className="text-2xl font-bold mt-1">{stat.value}</p>
            </motion.div>
          ))}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="glass-card">
            <h3 className="font-semibold mb-4">Order Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between"><span className="text-white/60">Today</span><span>{(data?.orders as Record<string, number>)?.today || 0}</span></div>
              <div className="flex justify-between"><span className="text-white/60">Pending</span><span>{(data?.orders as Record<string, number>)?.pending || 0}</span></div>
              <div className="flex justify-between"><span className="text-white/60">Delivered</span><span>{(data?.orders as Record<string, number>)?.delivered || 0}</span></div>
            </div>
          </div>
          <div className="glass-card">
            <h3 className="font-semibold mb-4">Revenue</h3>
            <div className="space-y-3">
              <div className="flex justify-between"><span className="text-white/60">Today</span><span>₹{(data?.revenue as Record<string, number>)?.today || 0}</span></div>
              <div className="flex justify-between"><span className="text-white/60">This Month</span><span>₹{(data?.revenue as Record<string, number>)?.month || 0}</span></div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default function AdminDashboardPage() {
  return <ProtectedRoute roles={['admin']}><AdminDashboardContent /></ProtectedRoute>
}
