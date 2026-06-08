import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { cartAPI } from '../services/api'
import { parseApiErrors } from '../utils/parseApiErrors'
import { normalizeCart } from '../utils/cartUtils'
import type { Cart } from '../types'

interface CartState {
  cart: Cart | null
  loading: boolean
  error: string | null
}

const initialState: CartState = { cart: null, loading: false, error: null }

export const fetchCart = createAsyncThunk('cart/fetch', async (_, { rejectWithValue }) => {
  try {
    const { data } = await cartAPI.get()
    return normalizeCart(data)
  } catch (err: unknown) {
    const error = err as { response?: { data?: object } }
    return rejectWithValue(error.response?.data || { detail: 'Failed to load cart' })
  }
})

export const addToCart = createAsyncThunk(
  'cart/add',
  async ({ product_id, quantity }: { product_id: string; quantity?: number }, { rejectWithValue }) => {
    try {
      const { data } = await cartAPI.addItem(product_id, quantity)
      return normalizeCart(data)
    } catch (err: unknown) {
      const error = err as { response?: { data?: object } }
      return rejectWithValue(error.response?.data || { detail: 'Failed to add item' })
    }
  }
)

export const updateCartItem = createAsyncThunk(
  'cart/update',
  async ({ item_id, quantity }: { item_id: string; quantity: number }, { rejectWithValue }) => {
    try {
      const { data } = await cartAPI.updateItem(item_id, quantity)
      return normalizeCart(data)
    } catch (err: unknown) {
      const error = err as { response?: { data?: object } }
      return rejectWithValue(error.response?.data || { detail: 'Failed to update item' })
    }
  }
)

export const removeFromCart = createAsyncThunk('cart/remove', async (item_id: string, { rejectWithValue }) => {
  try {
    const { data } = await cartAPI.removeItem(item_id)
    return normalizeCart(data)
  } catch (err: unknown) {
    const error = err as { response?: { data?: object } }
    return rejectWithValue(error.response?.data || { detail: 'Failed to remove item' })
  }
})

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: { clearCart: (state) => { state.cart = null; state.error = null } },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => { state.loading = true; state.error = null })
      .addCase(fetchCart.fulfilled, (state, action) => { state.loading = false; state.cart = action.payload })
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false
        state.error = parseApiErrors(action.payload).detail
      })
      .addCase(addToCart.pending, (state) => { state.error = null })
      .addCase(addToCart.fulfilled, (state, action) => { state.cart = action.payload })
      .addCase(addToCart.rejected, (state, action) => {
        state.error = parseApiErrors(action.payload).detail
      })
      .addCase(updateCartItem.fulfilled, (state, action) => { state.cart = action.payload })
      .addCase(removeFromCart.fulfilled, (state, action) => { state.cart = action.payload })
  },
})

export const { clearCart } = cartSlice.actions
export default cartSlice.reducer
