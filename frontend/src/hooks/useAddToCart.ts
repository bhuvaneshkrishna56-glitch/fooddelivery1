import { useNavigate, useLocation } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../hooks/redux'
import { addToCart } from '../store/cartSlice'
import { useToast } from '../components/Toast'
import { parseApiErrors } from '../utils/parseApiErrors'

export function useAddToCart() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated } = useAppSelector((s) => s.auth)
  const { showToast } = useToast()

  return async (productId: string, quantity = 1) => {
    if (!isAuthenticated) {
      showToast('Please login to add items to your cart', 'info')
      navigate('/login', { state: { from: location } })
      return false
    }

    const result = await dispatch(addToCart({ product_id: productId, quantity }))
    if (addToCart.fulfilled.match(result)) {
      showToast('Added to cart!', 'success')
      return true
    }

    const errors = parseApiErrors(result.payload)
    showToast(errors.detail || 'Could not add to cart', 'error')
    return false
  }
}
