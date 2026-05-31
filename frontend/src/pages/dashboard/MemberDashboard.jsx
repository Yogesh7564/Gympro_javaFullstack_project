import { useAuth } from '../../context/AuthContext'
import { useMemberData } from '../../hooks/useMemberData'
import { attendanceAPI } from '../../api/services'
import StatCard from '../../components/ui/StatCard'
import Badge from '../../components/ui/Badge'
import { Calendar, CreditCard, Activity, Clock, CheckCircle2, AlertCircle } from 'lucide-react'
import { format, differenceInDays } from 'date-fns'
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function MemberDashboard() {
  const { user }    = useAuth()
  const { member, sub, payments, visits, loading, error, reload } = useMemberData({ paymentSize: 5 })
  const [checkingIn, setCheckingIn] = useState(false)

  const handleCheckIn = async () => {
    if (!member) return
    setCheckingIn(true)
    try {
      await attendanceAPI.checkIn(member.id)
      toast.success('Check-in successful!')
      reload()
    } catch (err) {
      // error shown by interceptor
    } finally {
      setCheckingIn(false)
    }
  }

  const remainingDays = sub?.endDate
    ? Math.max(0, differenceInDays(new Date(sub.endDate), new Date()))
    : 0

  // ── Loading skeleton ──────────────────────────────────────────────────────
  if (loading) return (
    <div className="space-y-6 animate-pulse">
      <div className="h-10 w-64 bg-gray-200 dark:bg-slate-700 rounded-xl" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="h-28 bg-gray-200 dark:bg-slate-700 rounded-2xl" />)}
      </div>
      <div className="h-40 bg-gray-200 dark:bg-slate-700 rounded-2xl" />
    </div>
  )

  // ── Pending approval state ────────────────────────────────────────────────
  if (error === 'no_member') return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="w-20 h-20 bg-yellow-100 dark:bg-yellow-900/20 rounded-full flex items-center justify-center mb-4">
        <Clock className="w-10 h-10 text-yellow-500" />
      </div>
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
        Account Pending Setup
      </h2>
      <p className="text-gray-500 dark:text-gray-400 text-sm max-w-sm mb-6">
        Your account has been approved but your member profile is still being set up by the admin.
        Please check back shortly or contact the gym.
      </p>
      <button onClick={reload} className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-xl transition-colors">
        Refresh
      </button>
    </div>
  )

  return (
    <div className="space-y-6">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Welcome back, {user.firstName}!
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Membership ID:{' '}
            <span className="font-mono font-semibold text-blue-600">
              {member?.membershipId || '—'}
            </span>
          </p>
        </div>
        <button
          onClick={handleCheckIn}
          disabled={checkingIn || !member}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2.5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Activity className="w-4 h-4" />
          {checkingIn ? 'Checking in...' : 'Check In Today'}
        </button>
      </div>

      {/* ── Stat cards ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Membership Status"
          value={sub?.status || 'N/A'}
          icon={Calendar}
          color={sub?.status === 'ACTIVE' ? 'green' : 'red'}
        />
        <StatCard
          title="Days Remaining"
          value={sub ? remainingDays : 'N/A'}
          icon={Clock}
          color={!sub ? 'red' : remainingDays < 7 ? 'red' : 'blue'}
        />
        <StatCard
          title="Total Visits"
          value={visits}
          icon={Activity}
          color="purple"
        />
        <StatCard
          title="Plan"
          value={sub?.planName || 'None'}
          icon={CreditCard}
          color="orange"
        />
      </div>

      {/* ── Subscription card ──────────────────────────────────────────────── */}
      {sub ? (
        <div className={`bg-white dark:bg-slate-800 rounded-2xl border-l-4 border border-gray-100 dark:border-slate-700 p-6 ${remainingDays < 7 ? 'border-l-red-500' : 'border-l-green-500'}`}>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Current Subscription</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{sub.planName}</p>
              <div className="flex items-center gap-3 mt-2">
                <Badge value={sub.status} />
                <span className="text-sm text-gray-500">
                  Expires: <span className="font-medium">{sub.endDate ? format(new Date(sub.endDate), 'dd MMM yyyy') : '—'}</span>
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className={`text-5xl font-black ${remainingDays < 7 ? 'text-red-500' : 'text-green-500'}`}>
                {remainingDays}
              </p>
              <p className="text-sm text-gray-400">days left</p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-4">
            <div className="w-full bg-gray-100 dark:bg-slate-700 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-500 ${remainingDays < 7 ? 'bg-red-500' : 'bg-green-500'}`}
                style={{ width: `${Math.max(2, Math.min(100, (remainingDays / 30) * 100))}%` }}
              />
            </div>
          </div>

          {remainingDays < 7 && (
            <div className="mt-3 flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-xl">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-600 dark:text-red-400 font-medium">
                Membership expiring soon — contact admin to renew
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-8 text-center">
          <CreditCard className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No active subscription</p>
          <p className="text-sm text-gray-400 mt-1">Contact admin to assign a membership plan</p>
        </div>
      )}

      {/* ── Recent payments ────────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-6">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Recent Payments</h3>
        {payments.length === 0 ? (
          <div className="text-center py-8">
            <CreditCard className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-gray-400">No payment history yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {payments.map(p => (
              <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-slate-700/50">
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    ₹{Number(p.amount).toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">{p.description || p.paymentMethod}</p>
                </div>
                <div className="text-right">
                  <Badge value={p.status} />
                  <p className="text-xs text-gray-400 mt-1">
                    {p.paymentDate ? format(new Date(p.paymentDate), 'dd MMM yyyy') : '—'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
