import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { lazy, Suspense } from 'react'
import AppBootstrap from './components/AppBootstrap'

const HomePage = lazy(() => import('./pages/HomePage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'))
const SearchPage = lazy(() => import('./pages/SearchPage'))
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'))
const CartPage = lazy(() => import('./pages/CartPage'))
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'))
const OrdersPage = lazy(() => import('./pages/OrdersPage'))
const OrderTrackPage = lazy(() => import('./pages/OrderTrackPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'))
const RestaurantDashboardPage = lazy(() => import('./pages/RestaurantDashboardPage'))
const DeliveryDashboardPage = lazy(() => import('./pages/DeliveryDashboardPage'))
const RestaurantsPage = lazy(() => import('./pages/RestaurantsPage'))
const RestaurantDetailPage = lazy(() => import('./pages/RestaurantDetailPage'))

function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  )
}

function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="glass-card animate-pulse">Loading...</div>
    </div>
  )
}

export default function App() {
  const location = useLocation()

  return (
    <Suspense fallback={<Loading />}>
      <AppBootstrap />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<PageWrapper><HomePage /></PageWrapper>} />
          <Route path="/login" element={<PageWrapper><LoginPage /></PageWrapper>} />
          <Route path="/register" element={<PageWrapper><RegisterPage /></PageWrapper>} />
          <Route path="/forgot-password" element={<PageWrapper><ForgotPasswordPage /></PageWrapper>} />
          <Route path="/search" element={<PageWrapper><SearchPage /></PageWrapper>} />
          <Route path="/products/:slug" element={<PageWrapper><ProductDetailPage /></PageWrapper>} />
          <Route path="/restaurants" element={<PageWrapper><RestaurantsPage /></PageWrapper>} />
          <Route path="/restaurants/:slug" element={<PageWrapper><RestaurantDetailPage /></PageWrapper>} />
          <Route path="/cart" element={<PageWrapper><CartPage /></PageWrapper>} />
          <Route path="/checkout" element={<PageWrapper><CheckoutPage /></PageWrapper>} />
          <Route path="/orders" element={<PageWrapper><OrdersPage /></PageWrapper>} />
          <Route path="/orders/:id" element={<PageWrapper><OrderTrackPage /></PageWrapper>} />
          <Route path="/profile" element={<PageWrapper><ProfilePage /></PageWrapper>} />
          <Route path="/admin/dashboard" element={<PageWrapper><AdminDashboardPage /></PageWrapper>} />
          <Route path="/restaurant/dashboard" element={<PageWrapper><RestaurantDashboardPage /></PageWrapper>} />
          <Route path="/delivery/dashboard" element={<PageWrapper><DeliveryDashboardPage /></PageWrapper>} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  )
}
