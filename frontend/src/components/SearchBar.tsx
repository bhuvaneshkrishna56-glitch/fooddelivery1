import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { productAPI } from '../services/api'
import type { Product } from '../types'

export default function SearchBar({ autoFocus = false }: { autoFocus?: boolean }) {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<Product[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const navigate = useNavigate()

  const debouncedSearch = useCallback(async (q: string) => {
    if (q.length < 2) { setSuggestions([]); return }
    try {
      const { data } = await productAPI.search(q)
      setSuggestions(data.results || data)
    } catch { setSuggestions([]) }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => debouncedSearch(query), 300)
    return () => clearTimeout(timer)
  }, [query, debouncedSearch])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query)}`)
  }

  return (
    <div className="relative w-full max-w-2xl">
      <form onSubmit={handleSubmit}>
        <div className="glass rounded-2xl flex items-center px-4 py-3 gap-3">
          <span>🔍</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            placeholder="Search for food, restaurants..."
            className="flex-1 bg-transparent outline-none text-white placeholder-white/40"
            autoFocus={autoFocus}
            aria-label="Search food and restaurants"
          />
          <button type="submit" className="glass-btn-primary px-4 py-2 text-sm">Search</button>
        </div>
      </form>
      {showSuggestions && suggestions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-full mt-2 w-full glass rounded-xl overflow-hidden z-50"
        >
          {suggestions.slice(0, 6).map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(`/products/${item.slug}`)}
              className="w-full px-4 py-3 text-left hover:bg-white/10 flex items-center gap-3 border-b border-white/5 last:border-0"
            >
              <span>🍽️</span>
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-white/50 text-sm">{item.restaurant_name}</p>
              </div>
              <span className="ml-auto text-primary-400">₹{item.effective_price}</span>
            </button>
          ))}
        </motion.div>
      )}
    </div>
  )
}
