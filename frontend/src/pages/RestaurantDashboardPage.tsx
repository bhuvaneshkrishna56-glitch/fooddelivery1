import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { productAPI, restaurantAPI } from '../services/api'
import { useToast } from '../components/Toast'
import { parseApiErrors } from '../utils/parseApiErrors'
import Navbar from '../components/Navbar'
import ProtectedRoute from '../components/ProtectedRoute'
import type { Product, Restaurant } from '../types'

function RestaurantDashboardContent() {
  const { showToast } = useToast()
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    price: '',
    food_type: 'veg',
    preparation_time: '15',
  })

  const loadData = () => {
    restaurantAPI.list({ mine: 'true' }).then((r) => {
      const list = r.data.results || r.data
      if (list.length) setRestaurant(list[0])
    }).catch(() => {})
    productAPI.list({ mine: 'true' }).then((r) => {
      setProducts(r.data.results || r.data)
    }).catch(() => {})
  }

  useEffect(() => { loadData() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!restaurant) {
      showToast('No restaurant linked to your account', 'error')
      return
    }
    setLoading(true)
    try {
      const slug = form.slug || form.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
      await productAPI.create({
        restaurant: restaurant.id,
        name: form.name,
        slug,
        description: form.description,
        price: parseFloat(form.price),
        food_type: form.food_type,
        preparation_time: parseInt(form.preparation_time, 10),
        is_available: true,
        stock_quantity: 100,
      })
      showToast('Product added successfully!', 'success')
      setForm({ name: '', slug: '', description: '', price: '', food_type: 'veg', preparation_time: '15' })
      loadData()
    } catch (err: unknown) {
      const error = err as { response?: { data?: object } }
      const errors = parseApiErrors(error.response?.data)
      showToast(errors.detail || errors.name || 'Failed to add product', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 max-w-7xl mx-auto px-4 py-8">
        <h1 className="section-title mb-2">Restaurant Dashboard</h1>
        {restaurant && (
          <p className="text-white/60 mb-8">Managing: <span className="text-primary-400">{restaurant.name}</span></p>
        )}

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="glass-card">
            <h2 className="font-semibold text-lg mb-4">Add New Product</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm text-white/60 block mb-1">Product Name</label>
                <input className="glass-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label className="text-sm text-white/60 block mb-1">Slug (optional)</label>
                <input className="glass-input" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto-generated from name" />
              </div>
              <div>
                <label className="text-sm text-white/60 block mb-1">Description</label>
                <textarea className="glass-input min-h-[80px]" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-white/60 block mb-1">Price (₹)</label>
                  <input type="number" min="1" className="glass-input" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
                </div>
                <div>
                  <label className="text-sm text-white/60 block mb-1">Food Type</label>
                  <select className="glass-input" value={form.food_type} onChange={(e) => setForm({ ...form, food_type: e.target.value })}>
                    <option value="veg">Vegetarian</option>
                    <option value="non_veg">Non-Veg</option>
                    <option value="vegan">Vegan</option>
                  </select>
                </div>
              </div>
              <button type="submit" disabled={loading} className="glass-btn-primary w-full py-3">
                {loading ? 'Adding...' : 'Add Product'}
              </button>
            </form>
          </div>

          <div className="glass-card">
            <h2 className="font-semibold text-lg mb-4">Your Menu ({products.length})</h2>
            {products.length === 0 ? (
              <p className="text-white/50 text-sm">No products yet. Add your first item.</p>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {products.map((p) => (
                  <div key={p.id} className="flex justify-between items-center border-b border-white/10 pb-3">
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-white/50 text-sm">₹{p.effective_price || p.price}</p>
                    </div>
                    <Link to={`/products/${p.slug}`} className="text-primary-400 text-sm hover:underline">View</Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default function RestaurantDashboardPage() {
  return <ProtectedRoute roles={['restaurant']}><RestaurantDashboardContent /></ProtectedRoute>
}
