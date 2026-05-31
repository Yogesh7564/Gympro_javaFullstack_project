import axios from 'axios'
import toast from 'react-hot-toast'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle responses globally
api.interceptors.response.use(
  res => res,
  err => {
    const status = err.response?.status
    const msg    = err.response?.data?.message || 'Something went wrong'

    if (status === 401) {
      localStorage.clear()
      window.location.href = '/login'
    } else if (status === 403) {
      // Silently ignore — component handles gracefully
    } else if (status !== 404) {
      toast.error(msg)
    }
    return Promise.reject(err)
  }
)

export default api
