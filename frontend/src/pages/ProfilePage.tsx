import { useAppSelector } from '../hooks/redux'
import Navbar from '../components/Navbar'
import ProtectedRoute from '../components/ProtectedRoute'

function ProfileContent() {
  const { user } = useAppSelector((s) => s.auth)

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 max-w-2xl mx-auto px-4 py-8">
        <h1 className="section-title mb-8">My Profile</h1>
        <div className="glass-card space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary-500/30 flex items-center justify-center text-2xl">👤</div>
            <div>
              <h2 className="font-semibold text-xl">{user?.first_name} {user?.last_name}</h2>
              <p className="text-white/60">@{user?.username}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
            <div><p className="text-white/50 text-sm">Email</p><p>{user?.email} {user?.email_verified && '✓'}</p></div>
            <div><p className="text-white/50 text-sm">Phone</p><p>{user?.phone} {user?.phone_verified && '✓'}</p></div>
            <div><p className="text-white/50 text-sm">Role</p><p className="capitalize">{user?.role}</p></div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default function ProfilePage() {
  return <ProtectedRoute><ProfileContent /></ProtectedRoute>
}
