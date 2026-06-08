import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    const status = error.response?.status
    const url: string = original?.url || ''

    // Never hijack auth endpoints
    if (url.includes('/auth/login') || url.includes('/auth/register')) {
      return Promise.reject(error)
    }

    if (status === 401 && original && !original._retry) {
      original._retry = true
      const refresh = localStorage.getItem('refresh_token')
      if (refresh) {
        try {
          const { data } = await axios.post(`${API_BASE}/auth/token/refresh/`, { refresh })
          localStorage.setItem('access_token', data.access)
          original.headers.Authorization = `Bearer ${data.access}`
          return api(original)
        } catch {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          localStorage.removeItem('user')
          if (!window.location.pathname.includes('/login')) {
            window.location.href = '/login'
          }
        }
      }
    }
    return Promise.reject(error)
  }
)

export default api

export const authAPI = {
  register: (data: object) => api.post('/auth/register/', data),
  login: (data: object) => api.post('/auth/login/', data),
  logout: (data: object) => api.post('/auth/logout/', data),
  profile: () => api.get('/auth/profile/'),
  forgotPassword: (phone: string) => api.post('/auth/forgot-password/', { phone }),
  resetPassword: (data: object) => api.post('/auth/reset-password/', data),
  verifyOTP: (data: object) => api.post('/auth/verify-otp/', data),
  resendOTP: (data: object) => api.post('/auth/resend-otp/', data),
}

export const restaurantAPI = {
  list: (params?: object) => api.get('/restaurants/', { params }),
  featured: () => api.get('/restaurants/featured/'),
  topRated: () => api.get('/restaurants/top_rated/'),
  nearby: (city: string) => api.get('/restaurants/nearby/', { params: { city } }),
  detail: (slug: string) => api.get(`/restaurants/${slug}/`),
  myRestaurants: () => api.get('/restaurants/', { params: { mine: 'true' } }),
  categories: () => api.get('/categories/'),
  offers: () => api.get('/offers/'),
}

export const productAPI = {
  list: (params?: object) => api.get('/products/', { params }),
  myProducts: () => api.get('/products/', { params: { mine: 'true' } }),
  trending: () => api.get('/products/trending/'),
  bestsellers: () => api.get('/products/bestsellers/'),
  recommended: () => api.get('/products/recommended/'),
  detail: (slug: string) => api.get(`/products/${slug}/`),
  similar: (slug: string) => api.get(`/products/${slug}/similar/`),
  search: (q: string, params?: object) => api.get('/products/', { params: { search: q, ...params } }),
  create: (data: object) => api.post('/products/', data),
  update: (slug: string, data: object) => api.patch(`/products/${slug}/`, data),
  delete: (slug: string) => api.delete(`/products/${slug}/`),
}

export const cartAPI = {
  get: () => api.get('/cart/'),
  addItem: (product_id: string, quantity = 1) => api.post('/cart/add_item/', { product_id, quantity }),
  updateItem: (item_id: string, quantity: number) => api.post('/cart/update_item/', { item_id, quantity }),
  removeItem: (item_id: string) => api.post('/cart/remove_item/', { item_id }),
  clear: () => api.post('/cart/clear/'),
  applyCoupon: (code: string) => api.post('/cart/apply_coupon/', { code }),
}

export const orderAPI = {
  list: () => api.get('/orders/'),
  detail: (id: string) => api.get(`/orders/${id}/`),
  place: (data: object) => api.post('/orders/place/', data),
  cancel: (id: string, reason: string) => api.post(`/orders/${id}/cancel/`, { reason }),
  reorder: (id: string) => api.post(`/orders/${id}/reorder/`),
}

export const addressAPI = {
  list: () => api.get('/addresses/'),
  create: (data: object) => api.post('/addresses/', data),
  update: (id: string, data: object) => api.patch(`/addresses/${id}/`, data),
  delete: (id: string) => api.delete(`/addresses/${id}/`),
}

export const paymentAPI = {
  create: (order_id: string, method: string) => api.post('/payments/create/', { order_id, method }),
  verify: (data: object) => api.post('/payments/verify/', data),
}

export const wishlistAPI = {
  list: () => api.get('/wishlist/'),
  toggle: (product_id: string) => api.post('/wishlist/toggle/', { product_id }),
}

export const adminAPI = {
  dashboard: () => api.get('/admin/dashboard/'),
  sales: (period = 'daily', days = 30) => api.get('/admin/sales/', { params: { period, days } }),
}

export const notificationAPI = {
  list: () => api.get('/notifications/'),
  unreadCount: () => api.get('/notifications/unread_count/'),
  markRead: (id: string) => api.post(`/notifications/${id}/mark_read/`),
}

export const reviewAPI = {
  list: (params?: object) => api.get('/reviews/', { params }),
  create: (data: object) => api.post('/reviews/', data),
}

export const healthAPI = {
  check: () => api.get('/health/'),
}
