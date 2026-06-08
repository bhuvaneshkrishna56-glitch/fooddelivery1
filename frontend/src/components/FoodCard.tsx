import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { Product } from '../types'

interface Props {
  product: Product
  onAddToCart?: (id: string) => void
}

export default function FoodCard({ product, onAddToCart }: Props) {
  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      className="glass-card group cursor-pointer overflow-hidden"
    >
      <Link to={`/products/${product.slug}`}>
        <div className="relative h-40 -mx-6 -mt-6 mb-4 bg-gradient-to-br from-primary-500/20 to-purple-500/20 flex items-center justify-center overflow-hidden">
          {product.image ? (
            <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
          ) : (
            <span className="text-6xl animate-float">🍕</span>
          )}
          {product.is_bestseller && (
            <span className="absolute top-3 left-3 bg-primary-500 text-xs font-bold px-2 py-1 rounded-full">Bestseller</span>
          )}
          <span className={`absolute top-3 right-3 w-4 h-4 rounded border-2 ${product.food_type === 'veg' ? 'border-green-500' : 'border-red-500'}`}>
            <span className={`block w-2 h-2 rounded-full m-auto mt-0.5 ${product.food_type === 'veg' ? 'bg-green-500' : 'bg-red-500'}`} />
          </span>
        </div>
        <h3 className="font-semibold text-lg truncate">{product.name}</h3>
        <p className="text-white/50 text-sm truncate">{product.restaurant_name}</p>
        <div className="flex items-center gap-1 mt-1">
          <span className="text-yellow-400">★</span>
          <span className="text-sm">{product.rating}</span>
          <span className="text-white/40 text-sm">({product.total_reviews})</span>
        </div>
      </Link>
      <div className="flex items-center justify-between mt-4">
        <div>
          {product.discounted_price && (
            <span className="text-white/40 line-through text-sm mr-2">₹{product.price}</span>
          )}
          <span className="font-bold text-primary-400">₹{product.effective_price}</span>
        </div>
        <button
          onClick={(e) => { e.preventDefault(); onAddToCart?.(product.id) }}
          className="glass-btn-primary text-sm px-4 py-2"
        >
          Add +
        </button>
      </div>
    </motion.div>
  )
}
