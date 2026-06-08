import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useAddToCart } from '../hooks/useAddToCart'
import { restaurantAPI, productAPI } from '../services/api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import FoodHero3D from '../components/FoodHero3D'
import SearchBar from '../components/SearchBar'
import FoodCard from '../components/FoodCard'
import RestaurantCard from '../components/RestaurantCard'
import type { Category, Restaurant, Product, Offer } from '../types'

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } }

export default function HomePage() {
  const addToCart = useAddToCart()
  const [categories, setCategories] = useState<Category[]>([])
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [trending, setTrending] = useState<Product[]>([])
  const [bestsellers, setBestsellers] = useState<Product[]>([])
  const [offers, setOffers] = useState<Offer[]>([])

  useEffect(() => {
    restaurantAPI.categories().then(r => setCategories(r.data.results || r.data)).catch(() => {})
    restaurantAPI.featured().then(r => setRestaurants(r.data)).catch(() => {})
    productAPI.trending().then(r => setTrending(r.data)).catch(() => {})
    productAPI.bestsellers().then(r => setBestsellers(r.data)).catch(() => {})
    restaurantAPI.offers().then(r => setOffers(r.data.results || r.data)).catch(() => {})
  }, [])

  const handleAddToCart = (productId: string) => {
    addToCart(productId)
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-16">
        {/* Hero */}
        <section className="max-w-7xl mx-auto px-4 py-12 md:py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial="hidden" animate="visible" variants={fadeUp} transition={{ duration: 0.6 }}>
              <h1 className="font-display text-4xl md:text-6xl font-bold leading-tight mb-6">
                Premium Food,<br />
                <span className="bg-gradient-to-r from-primary-400 to-yellow-300 bg-clip-text text-transparent">
                  Delivered Fast
                </span>
              </h1>
              <p className="text-white/60 text-lg mb-8 max-w-lg">
                Discover the finest cuisines from top-rated restaurants. Order now and enjoy lightning-fast delivery.
              </p>
              <SearchBar />
              <div className="flex gap-4 mt-8">
                <Link to="/restaurants" className="glass-btn-primary">Explore Restaurants</Link>
                <Link to="/search" className="glass-btn">Browse Menu</Link>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.2 }}>
              <FoodHero3D />
            </motion.div>
          </div>
        </section>

        {/* Categories */}
        <section className="max-w-7xl mx-auto px-4 py-12">
          <h2 className="section-title mb-8">Categories</h2>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Link to={`/search?category=${cat.slug}`} className="glass-card text-center block hover:scale-105 transition-transform">
                  <span className="text-3xl block mb-2">{cat.icon || '🍽️'}</span>
                  <span className="text-sm font-medium">{cat.name}</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Offers */}
        {offers.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 py-12">
            <h2 className="section-title mb-8">Offers & Deals</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {offers.map((offer) => (
                <motion.div key={offer.id} whileHover={{ scale: 1.03 }} className="glass-card bg-gradient-to-r from-primary-500/20 to-purple-500/20">
                  <h3 className="font-bold text-xl mb-2">{offer.title}</h3>
                  <p className="text-white/60 text-sm mb-3">{offer.description}</p>
                  <span className="text-primary-400 font-bold text-2xl">{offer.discount_percent}% OFF</span>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Trending */}
        <section className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex justify-between items-center mb-8">
            <h2 className="section-title">Trending Now</h2>
            <Link to="/search" className="text-primary-400 hover:text-primary-300">View All →</Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trending.map((product) => (
              <FoodCard key={product.id} product={product} onAddToCart={handleAddToCart} />
            ))}
          </div>
        </section>

        {/* Best Sellers */}
        <section className="max-w-7xl mx-auto px-4 py-12">
          <h2 className="section-title mb-8">Best Sellers</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestsellers.map((product) => (
              <FoodCard key={product.id} product={product} onAddToCart={handleAddToCart} />
            ))}
          </div>
        </section>

        {/* Popular Restaurants */}
        <section className="max-w-7xl mx-auto px-4 py-12">
          <h2 className="section-title mb-8">Popular Restaurants</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {restaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
