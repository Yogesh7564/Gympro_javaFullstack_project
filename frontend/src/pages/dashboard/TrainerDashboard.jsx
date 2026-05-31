import { useEffect, useState, useCallback } from 'react'
import { useAuth } from '../../context/AuthContext'
import { memberAPI, attendanceAPI } from '../../api/services'
import { Users, Activity, UserCheck, Calendar, Search, RefreshCw } from 'lucide-react'
import Badge from '../../components/ui/Badge'

export default function TrainerDashboard() {
  const { user }              = useAuth()
  const [allMembers, setAllMembers] = useState([])
  const [today, setToday]     = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch]   = useState('')

  const load = useCallback(() => {
    setLoading(true)
    Promise.all([
      memberAPI.getAll({ size: 200, page: 0 }),   // trainer has access
      attendanceAPI.getToday(),                    // trainer has access
    ])
    .then(([m, a]) => {
      setAllMembers(m.data.data?.content || [])
      setToday(a.data.data || [])
    })
    .catch(() => {})
    .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  // Dynamically compute from member data
  const activeMembers  = allMembers.filter(m => m.subscriptionStatus === 'ACTIVE')
  const totalMembers   = allMembers.length
  const todayCount     = today.length

  // Search filter on active members
  const filtered = activeMembers.filter(m =>
    !search ||
    `${m.firstName} ${m.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
    (m.membershipId || '').toLowerCase().includes(search.toLowerCase())
  )

  // ── Stat box component ────────────────────────────────────────────────────
  const StatBox = ({ title, value, icon: Icon, color, bg }) => (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${bg}`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
        {loading
          ? <div className="h-8 w-12 bg-gray-200 dark:bg-slate-700 rounded-lg animate-pulse mt-1" />
          : <p className="text-3xl font-bold text-gray-900 dark:text-white mt-0.5">{value}</p>
        }
      </div>
    </div>
  )

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Welcome, {user.firstName}!
          </h1>
          <p className="text-gray-500 text-sm mt-1">Trainer Dashboard</p>
        </div>
        <button
          onClick={load}
          className="p-2 rounded-xl border border-gray-200 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 text-gray-500 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Stats — all computed from member/attendance data, no admin API */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatBox
          title="Active Members"
          value={activeMembers.length}
          icon={UserCheck}
          color="text-green-600"
          bg="bg-green-50 dark:bg-green-900/20"
        />
        <StatBox
          title="Today's Check-ins"
          value={todayCount}
          icon={Activity}
          color="text-purple-600"
          bg="bg-purple-50 dark:bg-purple-900/20"
        />
        <StatBox
          title="Total Members"
          value={totalMembers}
          icon={Users}
          color="text-blue-600"
          bg="bg-blue-50 dark:bg-blue-900/20"
        />
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Active Members list */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-green-500" />
              Active Members
              {!loading && (
                <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-bold rounded-full">
                  {activeMembers.length}
                </span>
              )}
            </h3>
          </div>

          {/* Search */}
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name or ID..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-xl bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {loading ? (
            <div className="space-y-2">
              {[1,2,3,4].map(i => (
                <div key={i} className="h-14 bg-gray-100 dark:bg-slate-700 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-10">
              <UserCheck className="w-10 h-10 text-gray-200 dark:text-slate-600 mx-auto mb-2" />
              <p className="text-sm text-gray-400">
                {search ? 'No members match your search' : 'No active members yet'}
              </p>
            </div>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {filtered.map(m => (
                <div
                  key={m.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-slate-700/50 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 text-sm font-bold flex-shrink-0">
                      {m.firstName?.[0]}{m.lastName?.[0]}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {m.firstName} {m.lastName}
                      </p>
                      <p className="text-xs text-gray-400 font-mono">{m.membershipId}</p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <Badge value="ACTIVE" />
                    {m.remainingDays != null && (
                      <p className={`text-xs mt-0.5 font-medium ${m.remainingDays < 7 ? 'text-red-500' : 'text-gray-400'}`}>
                        {m.remainingDays}d left
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Today's Check-ins */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4 text-purple-500" />
            Today's Check-ins
            {!loading && (
              <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 text-xs font-bold rounded-full">
                {todayCount}
              </span>
            )}
          </h3>

          {loading ? (
            <div className="space-y-2">
              {[1,2,3].map(i => (
                <div key={i} className="h-14 bg-gray-100 dark:bg-slate-700 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : today.length === 0 ? (
            <div className="text-center py-10">
              <Calendar className="w-10 h-10 text-gray-200 dark:text-slate-600 mx-auto mb-2" />
              <p className="text-sm text-gray-400">No check-ins today yet</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {today.map(a => (
                <div key={a.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-slate-700/50">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 text-sm font-bold flex-shrink-0">
                      {a.memberName?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{a.memberName}</p>
                      <p className="text-xs text-gray-400 font-mono">{a.membershipId}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-green-600">
                      {a.checkInTime ? a.checkInTime.slice(0, 5) : '—'}
                    </p>
                    <p className="text-xs text-gray-400">
                      {a.checkOutTime ? `Out: ${a.checkOutTime.slice(0, 5)}` : 'Still active'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
