import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import {
  Dumbbell, Eye, EyeOff, Loader2,
  Sun, Moon, Mail, Lock, ChevronDown, ChevronUp
} from 'lucide-react'

const schema = yup.object({
  usernameOrEmail: yup.string().required('Username or email is required'),
  password:        yup.string().required('Password is required'),
})

// Quick-fill demo credentials
const DEMO_USERS = [
  { label: 'Admin',   email: 'admin@gym.com',   password: 'Admin@123',   color: 'bg-purple-100 text-purple-700 border-purple-200' },
  { label: 'Trainer', email: 'trainer@gym.com', password: 'Trainer@123', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  { label: 'Member',  email: 'member@gym.com',  password: 'Member@123',  color: 'bg-green-100 text-green-700 border-green-200' },
]

export default function Login() {
  const { login }        = useAuth()
  const { dark, toggle } = useTheme()
  const [showPwd, setShowPwd]       = useState(false)
  const [loading, setLoading]       = useState(false)
  const [showDemo, setShowDemo]     = useState(false)

  const { register, handleSubmit, setValue, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  })

  // Fill form with demo credentials on click
  const fillDemo = (user) => {
    setValue('usernameOrEmail', user.email)
    setValue('password', user.password)
  }

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      await login(data.usernameOrEmail, data.password)
    } catch (err) {
      // error already shown by axios interceptor or AuthContext
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4">
      {/* Gym background image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/gym-bg.jpg')" }}
      />
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/60" />

      {/* Theme toggle */}
      <button
        onClick={toggle}
        className="fixed top-4 right-4 z-20 p-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors"
      >
        {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>

      {/* Content */}
      <div className="relative z-10 w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-lg mb-4">
            <Dumbbell className="w-9 h-9 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-white">GymPro</h1>
          <p className="text-blue-200 mt-1 text-sm">Membership Management System</p>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">Welcome back</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Sign in to your account to continue</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

            {/* Email / Username */}
            <div>
              <label className="label">Username or Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  {...register('usernameOrEmail')}
                  className="input pl-9"
                  placeholder="admin@gym.com"
                  autoComplete="username"
                />
              </div>
              {errors.usernameOrEmail && (
                <p className="mt-1 text-xs text-red-500">{errors.usernameOrEmail.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  {...register('password')}
                  type={showPwd ? 'text' : 'password'}
                  className="input pl-9 pr-10"
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Sign up link */}
          <p className="mt-5 text-center text-sm text-gray-500 dark:text-gray-400">
            Don't have an account?{' '}
            <Link to="/signup" className="text-blue-600 hover:text-blue-700 font-semibold">
              Create one
            </Link>
          </p>

          {/* Demo credentials collapsible */}
          <div className="mt-5 border border-gray-200 dark:border-slate-600 rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowDemo(s => !s)}
              className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-slate-700 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-600 transition-colors"
            >
              <span>🔑 Demo Credentials — click to fill</span>
              {showDemo ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showDemo && (
              <div className="p-3 space-y-2 bg-white dark:bg-slate-800">
                {DEMO_USERS.map(u => (
                  <button
                    key={u.label}
                    type="button"
                    onClick={() => fillDemo(u)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-sm transition-all hover:scale-[1.01] ${u.color}`}
                  >
                    <div className="text-left">
                      <p className="font-semibold">{u.label}</p>
                      <p className="text-xs opacity-75">{u.email}</p>
                    </div>
                    <span className="text-xs font-mono opacity-75">{u.password}</span>
                  </button>
                ))}
                <p className="text-xs text-center text-gray-400 pt-1">Click any row to auto-fill the form</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
