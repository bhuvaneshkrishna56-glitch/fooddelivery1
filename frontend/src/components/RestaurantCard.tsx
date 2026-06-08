import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { Restaurant } from '../types'

export default function RestaurantCard({ restaurant }: { restaurant: Restaurant }) {
  return (
    <motion.div whileHover={{ y: -5 }} className="glass-card">
      <Link to={`/restaurants/${restaurant.slug}`}>
        <div className="h-32 -mx-6 -mt-6 mb-4 bg-gradient-to-r from-primary-500/30 to-purple-500/30 rounded-t-2xl flex items-center justify-center">
          <span className="text-5xl">🏪</span>
        </div>
        <h3 className="font-semibold text-lg">{restaurant.name}</h3>
        <p className="text-white/50 text-sm">{restaurant.city} • {restaurant.cuisines?.map(c => c.name).join(', ') || 'Multi-cuisine'}</p>
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-1">
            <span className="text-yellow-400">★</span>
            <span>{restaurant.rating}</span>
          </div>
          <span className="text-white/50 text-sm">{restaurant.delivery_time_min}-{restaurant.delivery_time_max} min</span>
        </div>
      </Link>
    </motion.div>
  )
}
