import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { restaurantAPI } from '../services/api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import FoodCard from '../components/FoodCard'
import type { Restaurant, Product } from '../types'
import { useAddToCart } from '../hooks/useAddToCart'

export default function RestaurantDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const addToCart = useAddToCart()

  useEffect(() => {
    if (slug) {
      restaurantAPI.detail(slug).then(r => setRestaurant(r.data)).catch(() => {})
    }
  }, [slug])

  useEffect(() => {
    if (restaurant) {
      import('../services/api').then(({ productAPI }) => {
        productAPI.list({ restaurant: restaurant.id }).then(r => setProducts(r.data.results || r.data))
      })
    }
  }, [restaurant])

  if (!restaurant) return <div className="min-h-screen flex items-center justify-center"><Navbar /><span className="text-white/50 mt-16">Loading...</span></div>

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-16">
        <div className="h-48 bg-gradient-to-r from-primary-500/30 to-purple-500/30 flex items-end">
          <div className="max-w-7xl mx-auto px-4 pb-6 w-full">
            <h1 className="font-display text-3xl font-bold">{restaurant.name}</h1>
            <p className="text-white/60">{restaurant.city} • ★ {restaurant.rating} • {restaurant.delivery_time_min}-{restaurant.delivery_time_max} min</p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map(p => <FoodCard key={p.id} product={p} onAddToCart={(id) => addToCart(id)} />)}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
