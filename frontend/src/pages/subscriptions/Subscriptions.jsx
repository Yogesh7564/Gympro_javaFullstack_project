import { useEffect, useState, useCallback } from 'react'
import { subscriptionAPI, memberAPI, planAPI } from '../../api/services'
import DataTable from '../../components/ui/DataTable'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import { Plus, RefreshCw, Loader2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import {
  PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

export default function Subscriptions() {
  const { hasRole }   = useAuth()
  const [subs, setSubs]         = useState([])
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState(false)
  const [members, setMembers]   = useState([])
  const [plans, setPlans]       = useState([])
  const [saving, setSaving]     = useState(false)
  const [form, setForm]         = useState({
    memberId: '', planId: '', startDate: '', notes: ''
  })

  // ── Load all subscriptions ────────────────────────────────────────────────
  const load = useCallback(async () => {
    setLoading(true)
    try {
      // Fetch all members (no slice limit)
      const memRes  = await memberAPI.getAll({ size: 200, page: 0 })
      const allMems = memRes.data.data?.content || []

      // Fetch subscriptions for every member in parallel
      const results = await Promise.allSettled(
        allMems.map(m =>
          subscriptionAPI.getByMember(m.id)
            .then(r => r.data.data || [])
            .catch(() => [])
        )
      )

      const allSubs = results
        .filter(r => r.status === 'fulfilled')
        .flatMap(r => r.value)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

      setSubs(allSubs)
    } catch {
      toast.error('Failed to load subscriptions')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    memberAPI.getAll({ size: 200 }).then(r => setMembers(r.data.data?.content || []))
    planAPI.getActive().then(r => setPlans(r.data.data || []))
  }, [load])

  // ── Create subscription ───────────────────────────────────────────────────
  const handleCreate = async () => {
    if (!form.memberId || !form.planId) {
      toast.error('Please select a member and plan')
      return
    }
    setSaving(true)
    try {
      await subscriptionAPI.create({
        memberId:  Number(form.memberId),
        planId:    Number(form.planId),
        startDate: form.startDate || null,
        notes:     form.notes,
      })
      toast.success('Subscription created successfully!')
      setModal(false)
      setForm({ memberId: '', planId: '', startDate: '', notes: '' })
      await load()   // reload immediately after create
    } catch (err) {
      // error shown by interceptor
    } finally {
      setSaving(false)
    }
  }

  // ── Renew subscription ────────────────────────────────────────────────────
  const handleRenew = async (id) => {
    try {
      await subscriptionAPI.renew(id)
      toast.success('Subscription renewed!')
      await load()
    } catch {
      // error shown by interceptor
    }
  }

  // ── Table columns ─────────────────────────────────────────────────────────
  const columns = [
    { key: 'memberName',    label: 'Member' },
    { key: 'membershipId',  label: 'Membership ID' },
    { key: 'planName',      label: 'Plan' },
    {
      key: 'planType', label: 'Type',
      render: v => <Badge value={v} />,
    },
    { key: 'startDate',     label: 'Start' },
    { key: 'endDate',       label: 'End' },
    {
      key: 'remainingDays', label: 'Days Left',
      render: v => (
        <span className={
          v === 0 ? 'text-red-600 font-bold' :
          v < 7   ? 'text-red-500 font-semibold' :
                    'text-gray-700 dark:text-gray-300'
        }>
          {v ?? '—'}
        </span>
      ),
    },
    {
      key: 'status', label: 'Status',
      render: v => <Badge value={v} />,
    },
    {
      key: 'amountPaid', label: 'Amount',
      render: v => `₹${Number(v).toLocaleString()}`,
    },
    hasRole('ROLE_ADMIN') ? {
      key: 'actions', label: 'Actions',
      render: (_, row) => (
        <button
          onClick={() => handleRenew(row.id)}
          className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium"
        >
          <RefreshCw className="w-3 h-3" /> Renew
        </button>
      ),
    } : null,
  ].filter(Boolean)

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Subscriptions</h1>
          <p className="text-sm text-gray-500 mt-1">
            {subs.filter(s => s.status === 'ACTIVE').length} active ·{' '}
            {subs.filter(s => s.status === 'EXPIRED').length} expired
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={load}
            disabled={loading}
            className="p-2 rounded-xl border border-gray-200 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 text-gray-500 ${loading ? 'animate-spin' : ''}`} />
          </button>
          {hasRole('ROLE_ADMIN') && (
            <button
              onClick={() => setModal(true)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-xl transition-colors"
            >
              <Plus className="w-4 h-4" /> New Subscription
            </button>
          )}
        </div>
      </div>

      {/* Charts */}
      {!loading && subs.length > 0 && (() => {
        // Status distribution for pie chart
        const statusData = [
          { name: 'Active',    value: subs.filter(s => s.status === 'ACTIVE').length,    color: '#10b981' },
          { name: 'Expired',   value: subs.filter(s => s.status === 'EXPIRED').length,   color: '#ef4444' },
          { name: 'Cancelled', value: subs.filter(s => s.status === 'CANCELLED').length, color: '#6b7280' },
          { name: 'Pending',   value: subs.filter(s => s.status === 'PENDING').length,   color: '#f59e0b' },
        ].filter(d => d.value > 0)

        // Plan distribution for bar chart
        const planMap = {}
        subs.forEach(s => {
          if (!s.planName) return
          planMap[s.planName] = (planMap[s.planName] || 0) + 1
        })
        const planData = Object.entries(planMap).map(([name, count]) => ({ name, count }))

        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Status Pie */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Subscription Status</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                    dataKey="value" nameKey="name" paddingAngle={3}
                    label={({ name, value }) => `${name}: ${value}`}
                    labelLine={false}>
                    {statusData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Plan Bar */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Subscriptions by Plan</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={planData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3b82f6" radius={[4,4,0,0]} name="Subscriptions" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )
      })()}

      {/* Table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 overflow-hidden">
        <DataTable
          columns={columns}
          data={subs}
          loading={loading}
          page={0}
          totalPages={1}
          onPageChange={() => {}}
          emptyMessage="No subscriptions found"
        />
      </div>

      {/* Create Modal */}
      <Modal open={modal} onClose={() => { setModal(false); setForm({ memberId:'', planId:'', startDate:'', notes:'' }) }} title="New Subscription">
        <div className="space-y-4">

          {/* Member */}
          <div>
            <label className="label">Member <span className="text-red-500">*</span></label>
            <select
              className="input"
              value={form.memberId}
              onChange={e => setForm(f => ({ ...f, memberId: e.target.value }))}
            >
              <option value="">— Select member —</option>
              {members.map(m => (
                <option key={m.id} value={m.id}>
                  {m.firstName} {m.lastName} ({m.membershipId})
                </option>
              ))}
            </select>
          </div>

          {/* Plan */}
          <div>
            <label className="label">Membership Plan <span className="text-red-500">*</span></label>
            <select
              className="input"
              value={form.planId}
              onChange={e => setForm(f => ({ ...f, planId: e.target.value }))}
            >
              <option value="">— Select plan —</option>
              {plans.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} — ₹{Number(p.price).toLocaleString()} / {p.durationMonths} month{p.durationMonths > 1 ? 's' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Start date */}
          <div>
            <label className="label">Start Date <span className="text-gray-400 font-normal">(leave blank for today)</span></label>
            <input
              type="date"
              className="input"
              value={form.startDate}
              onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
            />
          </div>

          {/* Notes */}
          <div>
            <label className="label">Notes</label>
            <textarea
              className="input"
              rows={2}
              placeholder="Optional notes..."
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
            />
          </div>

          {/* Selected plan preview */}
          {form.planId && (() => {
            const p = plans.find(x => String(x.id) === String(form.planId))
            return p ? (
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-700">
                <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 mb-1">Plan Summary</p>
                <div className="grid grid-cols-3 gap-2 text-xs text-blue-600 dark:text-blue-300">
                  <div><span className="text-gray-500">Plan:</span> {p.name}</div>
                  <div><span className="text-gray-500">Duration:</span> {p.durationMonths} month{p.durationMonths > 1 ? 's' : ''}</div>
                  <div><span className="text-gray-500">Amount:</span> ₹{Number(p.price).toLocaleString()}</div>
                </div>
              </div>
            ) : null
          })()}

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              onClick={handleCreate}
              disabled={saving || !form.memberId || !form.planId}
              className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {saving ? 'Creating...' : 'Create Subscription'}
            </button>
            <button
              onClick={() => { setModal(false); setForm({ memberId:'', planId:'', startDate:'', notes:'' }) }}
              className="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-200 font-medium py-2.5 rounded-xl transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
