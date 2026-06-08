import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAddToCart } from '../hooks/useAddToCart'
import { productAPI } from '../services/api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import SearchBar from '../components/SearchBar'
import FoodCard from '../components/FoodCard'
import type { Product } from '../types'

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState({ food_type: '', ordering: '-rating' })
  const addToCart = useAddToCart()
  const query = searchParams.get('q') || ''

  useEffect(() => {
    setLoading(true)
    const params: Record<string, string> = { ordering: filters.ordering }
    if (query) params.search = query
    if (filters.food_type) params.food_type = filters.food_type
    productAPI.list(params).then(r => {
      setProducts(r.data.results || r.data)
    }).finally(() => setLoading(false))
  }, [query, filters])

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 max-w-7xl mx-auto px-4 py-8">
        <SearchBar autoFocus />
        <div className="flex flex-wrap gap-4 mt-8 mb-8">
          <select className="glass-input w-auto" value={filters.food_type} onChange={(e) => setFilters({ ...filters, food_type: e.target.value })}>
            <option value="">All Types</option>
            <option value="veg">Vegetarian</option>
            <option value="non_veg">Non-Veg</option>
          </select>
          <select className="glass-input w-auto" value={filters.ordering} onChange={(e) => setFilters({ ...filters, ordering: e.target.value })}>
            <option value="-rating">Top Rated</option>
            <option value="-total_orders">Popular</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
          </select>
        </div>
        {loading ? (
          <div className="text-center py-20 text-white/50">Searching...</div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map(p => (
              <FoodCard key={p.id} product={p} onAddToCart={(id) => addToCart(id)} />
            ))}
            {products.length === 0 && <p className="col-span-full text-center text-white/50 py-20">No results found</p>}
          </motion.div>
        )}
      </main>
      <Footer />
    </div>
  )
}
