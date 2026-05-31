import { useEffect, useState } from 'react'
import { dashboardAPI } from '../../api/services'
import StatCard from '../../components/ui/StatCard'
import {
  Users, TrendingUp, CreditCard, Calendar,
  UserCheck, UserX, AlertCircle, Activity
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import Badge from '../../components/ui/Badge'
import { format } from 'date-fns'

const COLORS = ['#3b82f6', '#ef4444', '#6b7280', '#f59e0b']

export default function AdminDashboard() {
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardAPI.getAdmin()
      .then(r => setData(r.data.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({length: 8}).map((_, i) => (
          <div key={i} className="card h-28 bg-gray-200 dark:bg-dark-700" />
        ))}
      </div>
    </div>
  )

  if (!data) return null

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          {format(new Date(), 'EEEE, MMMM d yyyy')}
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Members"      value={data.totalMembers}       icon={Users}      color="blue" />
        <StatCard title="Active Members"     value={data.activeMembers}      icon={UserCheck}  color="green" />
        <StatCard title="Expired Members"    value={data.expiredMembers}     icon={UserX}      color="red" />
        <StatCard title="Today's Attendance" value={data.todayAttendance}    icon={Activity}   color="purple" />
        <StatCard title="Total Revenue"      value={`₹${Number(data.totalRevenue || 0).toLocaleString()}`} icon={TrendingUp} color="green" />
        <StatCard title="Monthly Revenue"    value={`₹${Number(data.monthlyRevenue || 0).toLocaleString()}`} icon={CreditCard} color="blue" />
        <StatCard title="Pending Payments"   value={data.pendingPayments}    icon={AlertCircle} color="yellow" />
        <StatCard title="Active Subscriptions" value={data.activeSubscriptions} icon={Calendar} color="purple" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <div className="card lg:col-span-2">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Monthly Revenue</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={data.monthlyRevenueChart}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `₹${v/1000}k`} />
              <Tooltip formatter={v => [`₹${Number(v).toLocaleString()}`, 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fill="url(#revGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Membership distribution */}
        <div className="card">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Membership Status</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={data.membershipDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                dataKey="value" nameKey="name" paddingAngle={3}>
                {data.membershipDistribution.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Attendance chart */}
      <div className="card">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Daily Attendance (Last 30 Days)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data.dailyAttendanceChart}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={d => d.slice(5)} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Members" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent payments */}
      <div className="card">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Recent Payments</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-dark-700">
                {['Transaction', 'Member', 'Amount', 'Method', 'Status', 'Date'].map(h => (
                  <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-dark-700">
              {(data.recentPayments || []).map(p => (
                <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-dark-700/50">
                  <td className="px-3 py-2 font-mono text-xs text-gray-500">{p.transactionId}</td>
                  <td className="px-3 py-2 font-medium text-gray-900 dark:text-white">{p.memberName}</td>
                  <td className="px-3 py-2 font-semibold text-green-600">₹{Number(p.amount).toLocaleString()}</td>
                  <td className="px-3 py-2 text-gray-500">{p.paymentMethod}</td>
                  <td className="px-3 py-2"><Badge value={p.status} /></td>
                  <td className="px-3 py-2 text-gray-500 text-xs">
                    {p.paymentDate ? format(new Date(p.paymentDate), 'dd MMM yyyy') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
