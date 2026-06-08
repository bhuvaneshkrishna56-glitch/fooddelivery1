import Navbar from '../components/Navbar'
import ProtectedRoute from '../components/ProtectedRoute'

function DeliveryDashboardContent() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 max-w-7xl mx-auto px-4 py-8">
        <h1 className="section-title mb-8">Delivery Partner</h1>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { title: 'Available Orders', desc: 'Accept or reject delivery requests', icon: '🛵' },
            { title: 'Active Delivery', desc: 'Track your current route', icon: '🗺️' },
            { title: 'Earnings', desc: 'View your delivery earnings', icon: '💰' },
          ].map(item => (
            <div key={item.title} className="glass-card hover:scale-105 transition-transform cursor-pointer">
              <span className="text-4xl">{item.icon}</span>
              <h3 className="font-semibold text-lg mt-4">{item.title}</h3>
              <p className="text-white/60 text-sm mt-2">{item.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}

export default function DeliveryDashboardPage() {
  return <ProtectedRoute roles={['delivery']}><DeliveryDashboardContent /></ProtectedRoute>
}
