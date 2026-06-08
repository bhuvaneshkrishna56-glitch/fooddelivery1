export interface User {
  id: string
  username: string
  email: string
  first_name: string
  last_name: string
  phone: string
  role: 'guest' | 'customer' | 'restaurant' | 'delivery' | 'admin'
  avatar: string | null
  email_verified: boolean
  phone_verified: boolean
}

export interface Tokens {
  access: string
  refresh: string
}

export interface Category {
  id: string
  name: string
  slug: string
  icon: string
  image: string | null
}

export interface Restaurant {
  id: string
  name: string
  slug: string
  description: string
  logo: string | null
  cover_image: string | null
  city: string
  rating: number
  total_reviews: number
  delivery_time_min: number
  delivery_time_max: number
  delivery_fee: number
  min_order_amount: number
  is_veg: boolean
  is_featured: boolean
  cuisines?: Category[]
}

export interface Product {
  id: string
  name: string
  slug: string
  description: string
  price: number
  discounted_price: number | null
  effective_price: number
  image: string | null
  food_type: string
  rating: number
  total_reviews: number
  restaurant_name: string
  restaurant: string
  is_bestseller: boolean
  is_featured: boolean
  ingredients?: string
  calories?: number
  protein?: number
  carbs?: number
  fat?: number
}

export interface CartItem {
  id: string
  product: Product
  quantity: number
  line_total: number
  saved_for_later: boolean
}

export interface Cart {
  id: string
  items: CartItem[]
  subtotal: number
  item_count: number
  restaurant: string | null
}

export interface Order {
  id: string
  order_number: string
  restaurant_name: string
  status: string
  grand_total: number
  subtotal: number
  delivery_fee: number
  tax_amount: number
  platform_fee: number
  discount_amount: number
  created_at: string
  items: { product_name: string; quantity: number; line_total: number }[]
  tracking_logs: { status: string; message: string; created_at: string }[]
}

export interface Address {
  id: string
  label: string
  full_name: string
  phone: string
  address_line1: string
  address_line2: string
  city: string
  state: string
  pincode: string
  is_default: boolean
}

export interface Offer {
  id: string
  title: string
  description: string
  discount_percent: number
  image: string | null
}

export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}
