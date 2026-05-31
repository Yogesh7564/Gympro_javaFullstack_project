import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useMemberData } from '../../hooks/useMemberData'
import { attendanceAPI } from '../../api/services'
import Badge from '../../components/ui/Badge'
import { Activity, Calendar, Clock, RefreshCw, TrendingUp, LogOut } from 'lucide-react'
import { format } from 'date-fns'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts'

export default function MyAttendance() {
  const { user }  = useAuth()
  const { member, visits, loading, error, reload } = useMemberData()

  const [attendance, setAttendance] = useState([])
  const [attLoading, setAttLoading] = useState(false)
  const [page, setPage]             = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [stats, setStats]           = useState([])
  const [checkingIn, setCheckingIn]   = useState(false)
  const [checkingOut, setCheckingOut] = useState(false)

  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const todayRecord = attendance.find(a => a.attendanceDate === todayStr)

  useEffect(() => {
    if (!member?.id) return
    setAttLoading(true)
    attendanceAPI.getByMember(member.id, { page, size: 10 })
      .then(r => {
        setAttendance(r.data.data?.content || [])
        setTotalPages(r.data.data?.totalPages || 0)
      })
      .finally(() => setAttLoading(false))
  }, [member?.id, page])

  useEffect(() => {
    if (!member?.id) return
    attendanceAPI.getStats(30)
      .then(r => setStats(r.data.data || []))
      .catch(() => {})
  }, [member?.id])

  const refreshAttendance = () => {
    if (!member?.id) return
    attendanceAPI.getByMember(member.id, { page: 0, size: 10 })
      .then(r => { setAttendance(r.data.data?.content || []); setPage(0) })
  }

  const handleCheckIn = async () => {
    if (!member) return
    setCheckingIn(true)
    try {
      await attendanceAPI.checkIn(member.id)
      reload()
      refreshAttendance()
    } catch {
    } finally {
      setCheckingIn(false)
    }
  }

  const handleCheckOut = async () => {
    if (!member) return
    setCheckingOut(true)
    try {
      await attendanceAPI.checkOut(member.id)
      reload()
      refreshAttendance()
    } catch {
    } finally {
      setCheckingOut(false)
    }
  }

  if (loading) return (
    <div className="space-y-4 animate-pulse max-w-3xl">
      <div className="h-8 w-48 bg-gray-200 dark:bg-slate-700 rounded-xl" />
      <div className="h-40 bg-gray-200 dark:bg-slate-700 rounded-2xl" />
      <div className="h-64 bg-gray-200 dark:bg-slate-700 rounded-2xl" />
    </div>
  )

  if (error === 'no_member') return (
    <div className="text-center py-20">
      <Clock className="w-12 h-12 text-yellow-400 mx-auto mb-3" />
      <p className="text-gray-500">Profile not set up yet. Contact admin.</p>
    </div>
  )

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Attendance</h1>
          <p className="text-sm text-gray-400 mt-1">
            Total visits: <span className="font-bold text-blue-600">{visits}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={reload} className="p-2 rounded-xl border border-gray-200 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
            <RefreshCw className="w-4 h-4 text-gray-500" />
          </button>
          {/* Show Check Out if checked in today without checkout, else show Check In */}
          {todayRecord && !todayRecord.checkOutTime ? (
            <button
              onClick={handleCheckOut}
              disabled={checkingOut}
              className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-medium px-4 py-2 rounded-xl transition-colors disabled:opacity-50"
            >
              <LogOut className="w-4 h-4" />
              {checkingOut ? 'Checking out...' : 'Check Out'}
            </button>
          ) : (
            <button
              onClick={handleCheckIn}
              disabled={checkingIn || !!todayRecord}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-xl transition-colors disabled:opacity-50"
            >
              <Activity className="w-4 h-4" />
              {checkingIn ? 'Checking in...' : todayRecord ? 'Checked In ✓' : 'Check In Today'}
            </button>
          )}
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total Visits',    value: visits,                                icon: Activity,  color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20' },
          { label: "This Month",      value: attendance.filter(a => new Date(a.attendanceDate).getMonth() === new Date().getMonth()).length, icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Today',
            value: todayRecord
              ? (todayRecord.checkOutTime ? `Out: ${todayRecord.checkOutTime.slice(0,5)}` : '✓ In')
              : '—',
            icon: Clock, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
        ].map(s => (
          <div key={s.label} className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${s.bg}`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <div>
              <p className="text-xs text-gray-400">{s.label}</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Chart */}
      {stats.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-500" /> Attendance Last 30 Days
          </h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={stats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={d => d.slice(5)} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#3b82f6" radius={[3,3,0,0]} name="Members" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Attendance table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Attendance History</h3>
        {attLoading ? (
          <div className="space-y-2">
            {[1,2,3,4,5].map(i => <div key={i} className="h-12 bg-gray-100 dark:bg-slate-700 rounded-xl animate-pulse" />)}
          </div>
        ) : attendance.length === 0 ? (
          <div className="text-center py-10">
            <Calendar className="w-10 h-10 text-gray-200 mx-auto mb-2" />
            <p className="text-sm text-gray-400">No attendance records yet</p>
            <p className="text-xs text-gray-300 mt-1">Use "Check In Today" to record your first visit</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-slate-700">
                    {['Date', 'Check In', 'Check Out', 'Status'].map(h => (
                      <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-gray-400 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-slate-700">
                  {attendance.map(a => (
                    <tr key={a.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                      <td className="px-3 py-3 font-medium text-gray-900 dark:text-white">
                        {a.attendanceDate ? format(new Date(a.attendanceDate), 'EEE, dd MMM yyyy') : '—'}
                      </td>
                      <td className="px-3 py-3 text-green-600 font-medium">
                        {a.checkInTime ? a.checkInTime.slice(0,5) : '—'}
                      </td>
                      <td className="px-3 py-3 text-gray-500">
                        {a.checkOutTime ? a.checkOutTime.slice(0,5) : <span className="text-gray-300 italic text-xs">Not checked out</span>}
                      </td>
                      <td className="px-3 py-3"><Badge value={a.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100 dark:border-slate-700">
                <p className="text-xs text-gray-400">Page {page + 1} of {totalPages}</p>
                <div className="flex gap-2">
                  <button disabled={page === 0} onClick={() => setPage(p => p - 1)}
                    className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-slate-600 disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
                    Previous
                  </button>
                  <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}
                    className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-slate-600 disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
