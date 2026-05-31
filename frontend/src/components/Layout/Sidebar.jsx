import { NavLink } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/axios'
import {
  LayoutDashboard, Users, CreditCard, Calendar,
  ClipboardList, Dumbbell, LogOut, X, Activity,
  UserCircle, UserCheck
} from 'lucide-react'
import clsx from 'clsx'

const trainerNav = [
  { to: '/dashboard/trainer', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/members',           icon: Users,           label: 'Members' },
  { to: '/attendance',        icon: Calendar,        label: 'Attendance' },
]

const memberNav = [
  { to: '/dashboard/member', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/my-profile',       icon: UserCircle,      label: 'My Profile' },
  { to: '/my-attendance',    icon: Activity,        label: 'My Attendance' },
  { to: '/my-payments',      icon: CreditCard,      label: 'My Payments' },
]

export default function Sidebar({ open, onClose }) {
  const { user, logout, hasRole } = useAuth()
  const [pendingCount, setPendingCount] = useState(0)

  // Poll pending approvals count for admin
  useEffect(() => {
    if (!hasRole('ROLE_ADMIN')) return
    const fetch = () => {
      api.get('/auth/registrations/pending/count')
        .then(r => setPendingCount(r.data.data || 0))
        .catch(() => {})
    }
    fetch()
    const interval = setInterval(fetch, 30000) // refresh every 30s
    return () => clearInterval(interval)
  }, [hasRole])

  const adminNav = [
    { to: '/dashboard/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/approvals',       icon: UserCheck,       label: 'Approvals', badge: pendingCount },
    { to: '/members',         icon: Users,           label: 'Members' },
    { to: '/plans',           icon: Dumbbell,        label: 'Membership Plans' },
    { to: '/subscriptions',   icon: ClipboardList,   label: 'Subscriptions' },
    { to: '/payments',        icon: CreditCard,      label: 'Payments' },
    { to: '/attendance',      icon: Calendar,        label: 'Attendance' },
  ]

  const navItems = hasRole('ROLE_ADMIN')
    ? adminNav
    : hasRole('ROLE_TRAINER')
    ? trainerNav
    : memberNav

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-20 bg-black/50 lg:hidden" onClick={onClose} />
      )}

      <aside className={clsx(
        'fixed lg:static inset-y-0 left-0 z-30 w-64 flex flex-col',
        'bg-white dark:bg-slate-800 border-r border-gray-200 dark:border-slate-700',
        'transform transition-transform duration-300 ease-in-out',
        open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-0 lg:overflow-hidden'
      )}>
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900 dark:text-white">GymPro</span>
          </div>
          <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User info */}
        <div className="px-4 py-4 border-b border-gray-100 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 font-semibold text-sm">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {user?.roles?.[0]?.replace('ROLE_', '')}
              </p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label, badge }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-white'
              )}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="flex-1">{label}</span>
              {badge > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full flex items-center justify-center">
                  {badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-gray-200 dark:border-slate-700">
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>
    </>
  )
}
