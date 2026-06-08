import { useEffect, useState } from 'react'
import { restaurantAPI } from '../services/api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import RestaurantCard from '../components/RestaurantCard'
import type { Restaurant } from '../types'

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])

  useEffect(() => {
    restaurantAPI.list().then(r => setRestaurants(r.data.results || r.data)).catch(() => {})
  }, [])

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 max-w-7xl mx-auto px-4 py-8">
        <h1 className="section-title mb-8">All Restaurants</h1>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {restaurants.map(r => <RestaurantCard key={r.id} restaurant={r} />)}
        </div>
      </main>
      <Footer />
    </div>
  )
}
