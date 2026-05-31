import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useTheme } from '../../context/ThemeContext'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import {
  Dumbbell, Eye, EyeOff, Loader2, Sun, Moon,
  User, Mail, Phone, Lock, CheckCircle2, Clock
} from 'lucide-react'

const schema = yup.object({
  firstName: yup.string().required('First name is required'),
  lastName:  yup.string().required('Last name is required'),
  username:  yup.string().min(3, 'Min 3 characters').required('Username is required'),
  email:     yup.string().email('Invalid email').required('Email is required'),
  phone:     yup.string()
    .matches(/^[+]?[0-9]{10,15}$/, 'Enter a valid phone number')
    .required('Phone is required'),
  password:  yup.string()
    .min(6, 'Minimum 6 characters')
    .matches(/[A-Z]/, 'Must contain an uppercase letter')
    .matches(/[a-z]/, 'Must contain a lowercase letter')
    .matches(/[0-9]/, 'Must contain a number')
    .required('Password is required'),
  confirmPassword: yup.string()
    .oneOf([yup.ref('password')], 'Passwords do not match')
    .required('Please confirm your password'),
})

export default function Signup() {
  const navigate         = useNavigate()
  const { dark, toggle } = useTheme()
  const [showPwd, setShowPwd]         = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading]         = useState(false)
  const [success, setSuccess]         = useState(false)
  const [plans, setPlans]             = useState([])
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [serverError, setServerError] = useState('')

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  })

  useEffect(() => {
    // Use public axios instance (no auth header needed)
    fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/plans/active`)
      .then(r => r.json())
      .then(r => setPlans(r.data || []))
      .catch(() => setPlans([]))
  }, [])

  const password = watch('password', '')
  const strengthScore = () => {
    let s = 0
    if (password.length >= 6)           s++
    if (/[A-Z]/.test(password))         s++
    if (/[a-z]/.test(password))         s++
    if (/[0-9]/.test(password))         s++
    if (/[^A-Za-z0-9]/.test(password))  s++
    return s
  }
  const strength = strengthScore()
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong']
  const strengthColor = ['', 'bg-red-500', 'bg-orange-400', 'bg-yellow-400', 'bg-blue-500', 'bg-green-500']

  const onSubmit = async (data) => {
    setServerError('')
    setLoading(true)
    try {
      await api.post('/auth/register', {
        firstName:         data.firstName,
        lastName:          data.lastName,
        username:          data.username,
        email:             data.email,
        phone:             data.phone,
        password:          data.password,
        roles:             ['member'],
        requestedPlanId:   selectedPlan?.id   || null,
        requestedPlanName: selectedPlan?.name || null,
      })
      setSuccess(true)
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.'
      setServerError(msg)
    } finally {
      setLoading(false)
    }
  }

  // ── Success screen ────────────────────────────────────────────────────────
  if (success) {
    return (
      <div className="min-h-screen relative flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/gym-bg.jpg')" }} />
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative z-10 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-10 text-center max-w-sm w-full">
          <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock className="w-10 h-10 text-yellow-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Registration Submitted!</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
            Your account request has been sent to the admin for approval.
            You will be able to log in once approved.
          </p>
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-xl p-4 mb-6 text-left">
            <p className="text-xs font-semibold text-yellow-700 dark:text-yellow-400 mb-1">What happens next?</p>
            <ul className="text-xs text-yellow-600 dark:text-yellow-300 space-y-1">
              <li>✓ Admin reviews your request</li>
              <li>✓ Account gets approved &amp; activated</li>
              <li>✓ You can then log in and access your dashboard</li>
            </ul>
          </div>
          <Link to="/login" className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors text-center">
            Back to Login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/gym-bg.jpg')" }} />
      <div className="absolute inset-0 bg-black/60" />
      <button onClick={toggle} className="fixed top-4 right-4 z-20 p-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors">
        {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>

      <div className="relative z-10 w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-white rounded-2xl shadow-lg mb-3">
            <Dumbbell className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-white">GymPro</h1>
          <p className="text-blue-200 mt-1 text-sm">Create your member account</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">Sign Up</h2>
          <p className="text-sm text-gray-400 mb-5">Fill in your details — admin will review and approve your account.</p>

          {/* Server error banner */}
          {serverError && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-xl flex items-start gap-2">
              <span className="text-red-500 text-lg leading-none">⚠</span>
              <p className="text-sm text-red-600 dark:text-red-400 font-medium">{serverError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Name */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">First Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input {...register('firstName')} className="input pl-9" placeholder="John" />
                </div>
                {errors.firstName && <p className="mt-1 text-xs text-red-500">{errors.firstName.message}</p>}
              </div>
              <div>
                <label className="label">Last Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input {...register('lastName')} className="input pl-9" placeholder="Doe" />
                </div>
                {errors.lastName && <p className="mt-1 text-xs text-red-500">{errors.lastName.message}</p>}
              </div>
            </div>

            {/* Username */}
            <div>
              <label className="label">Username</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">@</span>
                <input {...register('username')} className="input pl-8" placeholder="johndoe" autoComplete="username" />
              </div>
              {errors.username && <p className="mt-1 text-xs text-red-500">{errors.username.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input {...register('email')} type="email" className="input pl-9" placeholder="john@example.com" autoComplete="email" />
              </div>
              {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="label">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input {...register('phone')} type="tel" className="input pl-9" placeholder="9876543210" />
              </div>
              {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone.message}</p>}
            </div>

            {/* Plan selection */}
            {plans.length > 0 && (
              <div>
                <label className="label">Preferred Membership Plan <span className="text-gray-400 font-normal">(optional)</span></label>
                <div className="grid grid-cols-1 gap-2">
                  {plans.map(plan => (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedPlan(selectedPlan?.id === plan.id ? null : plan)}
                      className={`flex items-center justify-between p-3 rounded-xl border-2 text-left transition-all ${
                        selectedPlan?.id === plan.id
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-slate-600 hover:border-blue-300'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">{plan.name}</p>
                        <p className="text-xs text-gray-400">{plan.planType} · {plan.durationMonths} month{plan.durationMonths > 1 ? 's' : ''}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-blue-600">₹{Number(plan.price).toLocaleString()}</p>
                        {selectedPlan?.id === plan.id && (
                          <CheckCircle2 className="w-4 h-4 text-blue-500 ml-auto mt-0.5" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Password */}
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input {...register('password')} type={showPwd ? 'text' : 'password'} className="input pl-9 pr-10" placeholder="Min 6 chars, upper, lower, number" autoComplete="new-password" />
                <button type="button" onClick={() => setShowPwd(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {password.length > 0 && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= strength ? strengthColor[strength] : 'bg-gray-200'}`} />
                    ))}
                  </div>
                  <p className={`text-xs font-medium ${strength <= 2 ? 'text-red-500' : strength <= 3 ? 'text-yellow-500' : 'text-green-600'}`}>
                    {strengthLabel[strength]}
                  </p>
                </div>
              )}
              {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="label">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input {...register('confirmPassword')} type={showConfirm ? 'text' : 'password'} className="input pl-9 pr-10" placeholder="Re-enter your password" autoComplete="new-password" />
                <button type="button" onClick={() => setShowConfirm(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirmPassword && <p className="mt-1 text-xs text-red-500">{errors.confirmPassword.message}</p>}
            </div>

            <p className="text-xs text-gray-400">
              By signing up you agree to our Terms of Service. Your account will be registered as a <span className="font-semibold text-blue-600">Member</span> after admin approval.
            </p>

            <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Submitting...' : 'Submit Registration'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-gray-500 dark:text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 hover:text-blue-700 font-semibold">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
