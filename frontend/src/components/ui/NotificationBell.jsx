import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useNotifications } from '../../hooks/useNotifications'
import {
  Bell, Activity, CreditCard, UserCheck,
  AlertCircle, X, RefreshCw, CheckCheck
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

const ICON_MAP = {
  activity:     { Icon: Activity,     bg: 'bg-green-100 dark:bg-green-900/30',  text: 'text-green-600 dark:text-green-400' },
  'credit-card':{ Icon: CreditCard,   bg: 'bg-blue-100 dark:bg-blue-900/30',   text: 'text-blue-600 dark:text-blue-400' },
  'user-check': { Icon: UserCheck,    bg: 'bg-yellow-100 dark:bg-yellow-900/30',text: 'text-yellow-600 dark:text-yellow-400' },
  'alert-circle':{ Icon: AlertCircle, bg: 'bg-red-100 dark:bg-red-900/30',     text: 'text-red-600 dark:text-red-400' },
}

const COLOR_DOT = {
  green:  'bg-green-500',
  yellow: 'bg-yellow-500',
  red:    'bg-red-500',
  orange: 'bg-orange-500',
  blue:   'bg-blue-500',
}

export default function NotificationBell() {
  const navigate = useNavigate()
  const { notifications, unreadCount, open, toggle, close, refresh } = useNotifications()
  const panelRef = useRef(null)

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) close()
    }
    if (open) document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open, close])

  const handleClick = (n) => {
    close()
    if (n.type === 'approval') navigate('/approvals')
    else if (n.type === 'payment') navigate('/payments')
    else if (n.type === 'checkin') navigate('/attendance')
    else if (n.type === 'expiry') navigate('/members')
  }

  const timeAgo = (t) => {
    if (!t) return ''
    try { return formatDistanceToNow(new Date(t), { addSuffix: true }) }
    catch { return '' }
  }

  return (
    <div className="relative" ref={panelRef}>
      {/* Bell button */}
      <button
        onClick={toggle}
        className="relative p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
        title="Notifications"
      >
        <Bell className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-slate-700 z-50 overflow-hidden">

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Notifications</h3>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-bold rounded-full">
                  {unreadCount} new
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={refresh}
                className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                title="Refresh"
              >
                <RefreshCw className="w-3.5 h-3.5 text-gray-400" />
              </button>
              <button
                onClick={close}
                className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
              >
                <X className="w-3.5 h-3.5 text-gray-400" />
              </button>
            </div>
          </div>

          {/* Notification list */}
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                <div className="w-12 h-12 bg-gray-100 dark:bg-slate-700 rounded-full flex items-center justify-center mb-3">
                  <CheckCheck className="w-6 h-6 text-gray-400" />
                </div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">All caught up!</p>
                <p className="text-xs text-gray-400 mt-1">No recent activity</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50 dark:divide-slate-700">
                {notifications.map(n => {
                  const { Icon, bg, text } = ICON_MAP[n.icon] || ICON_MAP['activity']
                  return (
                    <button
                      key={n.id}
                      onClick={() => handleClick(n)}
                      className="w-full flex items-start gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors text-left"
                    >
                      {/* Icon */}
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${bg}`}>
                        <Icon className={`w-4 h-4 ${text}`} />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white leading-snug">
                          {n.title}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                          {n.subtitle}
                        </p>
                        {n.time && (
                          <p className="text-xs text-gray-400 mt-0.5">{timeAgo(n.time)}</p>
                        )}
                      </div>

                      {/* Color dot */}
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 mt-2 ${COLOR_DOT[n.color] || 'bg-gray-300'}`} />
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="px-4 py-2.5 border-t border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-700/50">
              <p className="text-xs text-center text-gray-400">
                Showing {notifications.length} recent activities · Auto-refreshes every 30s
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
