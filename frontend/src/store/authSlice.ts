import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { authAPI } from '../services/api'
import type { User, Tokens } from '../types'

interface AuthState {
  user: User | null
  tokens: Tokens | null
  isAuthenticated: boolean
  loading: boolean
  error: string | null
}

const storedUser = localStorage.getItem('user')
const initialState: AuthState = {
  user: storedUser ? JSON.parse(storedUser) : null,
  tokens: {
    access: localStorage.getItem('access_token') || '',
    refresh: localStorage.getItem('refresh_token') || '',
  },
  isAuthenticated: !!localStorage.getItem('access_token'),
  loading: false,
  error: null,
}

export const login = createAsyncThunk(
  'auth/login',
  async (credentials: { username: string; password: string; remember_me?: boolean }, { rejectWithValue }) => {
    try {
      const deviceId = localStorage.getItem('device_id') || crypto.randomUUID()
      localStorage.setItem('device_id', deviceId)
      const { data } = await authAPI.login({ ...credentials, device_id: deviceId })
      return data
    } catch (err: unknown) {
      const error = err as { response?: { data?: object } }
      return rejectWithValue(error.response?.data || { detail: 'Login failed' })
    }
  }
)

export const register = createAsyncThunk(
  'auth/register',
  async (userData: object, { rejectWithValue }) => {
    try {
      const { data } = await authAPI.register(userData)
      return data
    } catch (err: unknown) {
      const error = err as { response?: { data?: object } }
      return rejectWithValue(error.response?.data || 'Registration failed')
    }
  }
)

export const fetchProfile = createAsyncThunk('auth/profile', async (_, { rejectWithValue }) => {
  try {
    const { data } = await authAPI.profile()
    return data
  } catch {
    return rejectWithValue('Failed to fetch profile')
  }
})

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null
      state.tokens = null
      state.isAuthenticated = false
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user')
    },
    clearError: (state) => { state.error = null },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => { state.loading = true; state.error = null })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload.user
        state.tokens = action.payload.tokens
        state.isAuthenticated = true
        localStorage.setItem('access_token', action.payload.tokens.access)
        localStorage.setItem('refresh_token', action.payload.tokens.refresh)
        localStorage.setItem('user', JSON.stringify(action.payload.user))
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
      .addCase(register.pending, (state) => { state.loading = true; state.error = null })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload.user
        state.tokens = action.payload.tokens
        state.isAuthenticated = true
        localStorage.setItem('access_token', action.payload.tokens.access)
        localStorage.setItem('refresh_token', action.payload.tokens.refresh)
        localStorage.setItem('user', JSON.stringify(action.payload.user))
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false
        state.error = 'Registration failed'
      })
      .addCase(fetchProfile.fulfilled, (state, action: PayloadAction<User>) => {
        state.user = action.payload
        localStorage.setItem('user', JSON.stringify(action.payload))
      })
  },
})

export const { logout, clearError } = authSlice.actions
export default authSlice.reducer
