import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAddToCart } from '../hooks/useAddToCart'
import { productAPI, wishlistAPI } from '../services/api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import FoodCard from '../components/FoodCard'
import type { Product } from '../types'

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const [product, setProduct] = useState<Product | null>(null)
  const [similar, setSimilar] = useState<Product[]>([])
  const [quantity, setQuantity] = useState(1)
  const [wishlisted, setWishlisted] = useState(false)
  const addToCart = useAddToCart()

  useEffect(() => {
    if (slug) {
      productAPI.detail(slug).then(r => setProduct(r.data)).catch(() => {})
      productAPI.similar(slug).then(r => setSimilar(r.data)).catch(() => {})
    }
  }, [slug])

  if (!product) return (
    <div className="min-h-screen flex items-center justify-center">
      <Navbar /><span className="text-white/50 mt-16">Loading...</span>
    </div>
  )

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-12">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-card">
            <div className="h-80 bg-gradient-to-br from-primary-500/20 to-purple-500/20 rounded-xl flex items-center justify-center">
              {product.image ? <img src={product.image} alt={product.name} className="w-full h-full object-cover rounded-xl" /> : <span className="text-8xl">🍽️</span>}
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="font-display text-3xl font-bold mb-2">{product.name}</h1>
            <p className="text-white/60 mb-4">{product.restaurant_name}</p>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-yellow-400">★ {product.rating}</span>
              <span className="text-white/40">({product.total_reviews} reviews)</span>
            </div>
            <p className="text-white/70 mb-6">{product.description}</p>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-3xl font-bold text-primary-400">₹{product.effective_price}</span>
              {product.discounted_price && <span className="text-white/40 line-through">₹{product.price}</span>}
            </div>
            {product.ingredients && (
              <div className="glass-card mb-6">
                <h3 className="font-semibold mb-2">Ingredients</h3>
                <p className="text-white/60 text-sm">{product.ingredients}</p>
              </div>
            )}
            {(product.calories || product.protein) && (
              <div className="grid grid-cols-4 gap-3 mb-6">
                {product.calories && <div className="glass-card text-center p-3"><p className="text-xs text-white/50">Calories</p><p className="font-bold">{product.calories}</p></div>}
                {product.protein && <div className="glass-card text-center p-3"><p className="text-xs text-white/50">Protein</p><p className="font-bold">{product.protein}g</p></div>}
                {product.carbs && <div className="glass-card text-center p-3"><p className="text-xs text-white/50">Carbs</p><p className="font-bold">{product.carbs}g</p></div>}
                {product.fat && <div className="glass-card text-center p-3"><p className="text-xs text-white/50">Fat</p><p className="font-bold">{product.fat}g</p></div>}
              </div>
            )}
            <div className="flex items-center gap-4">
              <div className="flex items-center glass rounded-xl">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 py-2">-</button>
                <span className="px-4">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="px-4 py-2">+</button>
              </div>
              <button onClick={() => addToCart(product.id, quantity)} className="glass-btn-primary flex-1 py-3">
                Add to Cart
              </button>
              <button onClick={() => { wishlistAPI.toggle(product.id).then(r => setWishlisted(r.data.wishlisted)) }} className="glass-btn px-4 py-3">
                {wishlisted ? '❤️' : '🤍'}
              </button>
            </div>
          </motion.div>
        </div>
        {similar.length > 0 && (
          <section className="mt-16">
            <h2 className="section-title mb-8">Similar Items</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {similar.map(p => <FoodCard key={p.id} product={p} onAddToCart={(id) => addToCart(id)} />)}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  )
}
