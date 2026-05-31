import { useEffect, useState } from 'react'
import { useMemberData } from '../../hooks/useMemberData'
import { paymentAPI } from '../../api/services'
import Badge from '../../components/ui/Badge'
import { CreditCard, TrendingUp, Clock, CheckCircle, RefreshCw } from 'lucide-react'
import { format } from 'date-fns'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts'

export default function MyPayments() {
  const { member, sub, loading, error, reload } = useMemberData()

  const [payments, setPayments] = useState([])
  const [payLoading, setPayLoading] = useState(false)
  const [page, setPage]         = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalPaid, setTotalPaid]   = useState(0)

  useEffect(() => {
    if (!member?.id) return
    setPayLoading(true)
    paymentAPI.getByMember(member.id, { page, size: 10 })
      .then(r => {
        const content = r.data.data?.content || []
        setPayments(content)
        setTotalPages(r.data.data?.totalPages || 0)
        // Calculate total paid
        const paid = content
          .filter(p => p.status === 'PAID')
          .reduce((sum, p) => sum + Number(p.amount), 0)
        setTotalPaid(paid)
      })
      .finally(() => setPayLoading(false))
  }, [member?.id, page])

  // Build monthly chart from payments
  const monthlyData = () => {
    const map = {}
    payments.forEach(p => {
      if (!p.paymentDate || p.status !== 'PAID') return
      const key = format(new Date(p.paymentDate), 'MMM yyyy')
      map[key] = (map[key] || 0) + Number(p.amount)
    })
    return Object.entries(map).map(([month, amount]) => ({ month, amount }))
  }

  if (loading) return (
    <div className="space-y-4 animate-pulse max-w-3xl">
      <div className="h-8 w-48 bg-gray-200 dark:bg-slate-700 rounded-xl" />
      <div className="grid grid-cols-3 gap-3">
        {[1,2,3].map(i => <div key={i} className="h-24 bg-gray-200 dark:bg-slate-700 rounded-2xl" />)}
      </div>
      <div className="h-64 bg-gray-200 dark:bg-slate-700 rounded-2xl" />
    </div>
  )

  if (error === 'no_member') return (
    <div className="text-center py-20">
      <Clock className="w-12 h-12 text-yellow-400 mx-auto mb-3" />
      <p className="text-gray-500">Profile not set up yet. Contact admin.</p>
    </div>
  )

  const paidCount    = payments.filter(p => p.status === 'PAID').length
  const pendingCount = payments.filter(p => p.status === 'PENDING' || p.status === 'OVERDUE').length
  const chartData    = monthlyData()

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Payments</h1>
        <button onClick={reload} className="p-2 rounded-xl border border-gray-200 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
          <RefreshCw className="w-4 h-4 text-gray-500" />
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total Paid',    value: `₹${totalPaid.toLocaleString()}`, icon: TrendingUp,   color: 'text-green-600',  bg: 'bg-green-50 dark:bg-green-900/20' },
          { label: 'Paid',          value: paidCount,                        icon: CheckCircle,  color: 'text-blue-600',   bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Pending/Overdue', value: pendingCount,                   icon: Clock,        color: pendingCount > 0 ? 'text-red-500' : 'text-gray-400', bg: pendingCount > 0 ? 'bg-red-50 dark:bg-red-900/20' : 'bg-gray-50 dark:bg-slate-700' },
        ].map(s => (
          <div key={s.label} className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${s.bg}`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-400 truncate">{s.label}</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white truncate">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Current subscription info */}
      {sub && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-blue-500" /> Current Subscription
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Plan',        value: sub.planName },
              { label: 'Amount Paid', value: `₹${Number(sub.amountPaid || 0).toLocaleString()}` },
              { label: 'Expires',     value: sub.endDate || 'N/A' },
              { label: 'Status',      value: <Badge value={sub.status} /> },
            ].map(item => (
              <div key={item.label}>
                <p className="text-xs text-gray-400">{item.label}</p>
                <p className="text-sm font-semibold text-gray-900 dark:text-white mt-0.5">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-500" /> Payment History Chart
          </h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${v/1000}k`} />
              <Tooltip formatter={v => [`₹${Number(v).toLocaleString()}`, 'Amount']} />
              <Bar dataKey="amount" fill="#10b981" radius={[3,3,0,0]} name="Amount" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Payment table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">All Transactions</h3>
        {payLoading ? (
          <div className="space-y-2">
            {[1,2,3,4].map(i => <div key={i} className="h-12 bg-gray-100 dark:bg-slate-700 rounded-xl animate-pulse" />)}
          </div>
        ) : payments.length === 0 ? (
          <div className="text-center py-10">
            <CreditCard className="w-10 h-10 text-gray-200 mx-auto mb-2" />
            <p className="text-sm text-gray-400">No payment records yet</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-slate-700">
                    {['Transaction ID','Amount','Method','Description','Status','Date'].map(h => (
                      <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-gray-400 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-slate-700">
                  {payments.map(p => (
                    <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                      <td className="px-3 py-3 font-mono text-xs text-gray-400">{p.transactionId}</td>
                      <td className="px-3 py-3 font-bold text-green-600">₹{Number(p.amount).toLocaleString()}</td>
                      <td className="px-3 py-3 text-gray-500">{p.paymentMethod}</td>
                      <td className="px-3 py-3 text-gray-500 text-xs max-w-[120px] truncate">{p.description || '—'}</td>
                      <td className="px-3 py-3"><Badge value={p.status} /></td>
                      <td className="px-3 py-3 text-gray-400 text-xs">
                        {p.paymentDate ? format(new Date(p.paymentDate), 'dd MMM yyyy') : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
