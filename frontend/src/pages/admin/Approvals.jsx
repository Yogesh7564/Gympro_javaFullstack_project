import { useEffect, useState, useCallback } from 'react'
import api from '../../api/axios'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import {
  CheckCircle, XCircle, Clock, Mail, Phone,
  Dumbbell, RefreshCw, ChevronDown, UserCheck
} from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

const STATUS_TABS = ['PENDING', 'APPROVED', 'REJECTED', 'ALL']

export default function Approvals() {
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading]     = useState(true)
  const [tab, setTab]             = useState('PENDING')
  const [pendingCount, setPendingCount] = useState(0)
  const [plans, setPlans]         = useState([])

  // Approve modal state
  const [approveModal, setApproveModal] = useState(null)  // holds registration object
  const [selectedPlanId, setSelectedPlanId] = useState('')
  const [acting, setActing]       = useState(false)

  // Reject modal state
  const [rejectModal, setRejectModal] = useState(null)
  const [rejectReason, setRejectReason] = useState('')

  // Load plans once
  useEffect(() => {
    api.get('/plans/active').then(r => setPlans(r.data.data || [])).catch(() => {})
  }, [])

  const load = useCallback(() => {
    setLoading(true)
    const url = tab === 'ALL' ? '/auth/registrations' : '/auth/registrations/pending'
    api.get(url, { params: { size: 100 } })
      .then(r => {
        let data = r.data.data?.content || []
        if (tab === 'APPROVED') data = data.filter(x => x.status === 'APPROVED')
        if (tab === 'REJECTED')  data = data.filter(x => x.status === 'REJECTED')
        setRegistrations(data)
      })
      .finally(() => setLoading(false))

    api.get('/auth/registrations/pending/count')
      .then(r => setPendingCount(r.data.data || 0))
      .catch(() => {})
  }, [tab])

  useEffect(() => { load() }, [load])

  // ── Open approve modal ────────────────────────────────────────────────────
  const openApprove = (reg) => {
    setApproveModal(reg)
    // Pre-select the plan the user requested
    setSelectedPlanId(reg.requestedPlanId ? String(reg.requestedPlanId) : '')
  }

  // ── Confirm approve ───────────────────────────────────────────────────────
  const handleApprove = async () => {
    if (!approveModal) return
    setActing(true)
    try {
      const params = {}
      if (selectedPlanId) params.planId = selectedPlanId
      await api.post(`/auth/registrations/${approveModal.id}/approve`, null, { params })
      toast.success(`✅ ${approveModal.firstName} approved! Member account created${selectedPlanId ? ' with subscription.' : '.'}`)
      setApproveModal(null)
      load()
    } finally {
      setActing(false)
    }
  }

  // ── Confirm reject ────────────────────────────────────────────────────────
  const handleReject = async () => {
    if (!rejectReason.trim()) { toast.error('Please enter a reason'); return }
    setActing(true)
    try {
      await api.post(`/auth/registrations/${rejectModal}/reject`, null, {
        params: { reason: rejectReason }
      })
      toast.success('Registration rejected.')
      setRejectModal(null)
      setRejectReason('')
      load()
    } finally {
      setActing(false)
    }
  }

  const statusBadge = (status) => {
    const map = { PENDING: 'badge-pending', APPROVED: 'badge-active', REJECTED: 'badge-expired' }
    return <span className={map[status] || 'badge-inactive'}>{status}</span>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Member Approvals</h1>
          <p className="text-sm text-gray-500 mt-1">Review, assign plans, and approve new member registrations</p>
        </div>
        <div className="flex items-center gap-3">
          {pendingCount > 0 && (
            <span className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded-full text-sm font-semibold">
              <Clock className="w-4 h-4" /> {pendingCount} Pending
            </span>
          )}
          <button onClick={load} className="p-2 rounded-lg border border-gray-200 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
            <RefreshCw className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-slate-800 p-1 rounded-xl w-fit">
        {STATUS_TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              tab === t
                ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
            }`}>
            {t}
            {t === 'PENDING' && pendingCount > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full">
                {pendingCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-44 bg-gray-200 dark:bg-slate-700 rounded-2xl animate-pulse" />)}
        </div>
      ) : registrations.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-16 text-center">
          <UserCheck className="w-12 h-12 text-green-400 mx-auto mb-3 opacity-40" />
          <p className="text-gray-500 font-medium">No {tab.toLowerCase()} registrations</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {registrations.map(reg => (
            <div key={reg.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5 hover:shadow-md transition-shadow">
              {/* Top */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 font-bold text-sm">
                    {reg.firstName?.[0]}{reg.lastName?.[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{reg.firstName} {reg.lastName}</p>
                    <p className="text-xs text-gray-400">@{reg.username}</p>
                  </div>
                </div>
                {statusBadge(reg.status)}
              </div>

              {/* Details */}
              <div className="space-y-1.5 mb-4 text-sm">
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                  <Mail className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" /> {reg.email}
                </div>
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                  <Phone className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" /> {reg.phone || 'N/A'}
                </div>
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                  <Dumbbell className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                  Requested Plan:{' '}
                  <span className={`font-medium ${reg.requestedPlanName ? 'text-blue-600' : 'text-gray-400 italic'}`}>
                    {reg.requestedPlanName || 'None selected'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <Clock className="w-3 h-3" />
                  {reg.createdAt ? format(new Date(reg.createdAt), 'dd MMM yyyy, hh:mm a') : '—'}
                </div>
                {reg.status === 'APPROVED' && reg.approvedAt && (
                  <div className="flex items-center gap-2 text-xs text-green-600">
                    <CheckCircle className="w-3 h-3" />
                    Approved: {format(new Date(reg.approvedAt), 'dd MMM yyyy, hh:mm a')}
                  </div>
                )}
                {reg.status === 'REJECTED' && reg.rejectionReason && (
                  <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
                    <p className="text-xs text-red-600 dark:text-red-400">
                      <span className="font-semibold">Reason:</span> {reg.rejectionReason}
                    </p>
                  </div>
                )}
              </div>

              {/* Actions */}
              {reg.status === 'PENDING' && (
                <div className="flex gap-2 pt-3 border-t border-gray-100 dark:border-slate-700">
                  <button
                    onClick={() => openApprove(reg)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-green-500 hover:bg-green-600 text-white text-sm font-medium rounded-xl transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" /> Approve
                  </button>
                  <button
                    onClick={() => { setRejectModal(reg.id); setRejectReason('') }}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-xl transition-colors"
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ── Approve Modal ─────────────────────────────────────────────────── */}
      <Modal open={!!approveModal} onClose={() => setApproveModal(null)} title="Approve Registration" size="sm">
        {approveModal && (
          <div className="space-y-4">
            {/* User summary */}
            <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-slate-700 rounded-xl">
              <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 font-bold text-sm">
                {approveModal.firstName?.[0]}{approveModal.lastName?.[0]}
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white text-sm">{approveModal.firstName} {approveModal.lastName}</p>
                <p className="text-xs text-gray-400">{approveModal.email}</p>
              </div>
            </div>

            {/* Plan selector */}
            <div>
              <label className="label">
                Assign Membership Plan
                <span className="text-gray-400 font-normal ml-1">(optional)</span>
              </label>
              <select
                className="input"
                value={selectedPlanId}
                onChange={e => setSelectedPlanId(e.target.value)}
              >
                <option value="">— No plan (assign later) —</option>
                {plans.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} — ₹{Number(p.price).toLocaleString()} / {p.durationMonths} month{p.durationMonths > 1 ? 's' : ''}
                    {String(p.id) === String(approveModal.requestedPlanId) ? ' ★ Requested' : ''}
                  </option>
                ))}
              </select>
              {selectedPlanId && (
                <p className="text-xs text-green-600 mt-1">
                  ✓ Subscription + payment record will be auto-created on approval
                </p>
              )}
              {!selectedPlanId && (
                <p className="text-xs text-gray-400 mt-1">
                  Member will have no subscription — admin can assign one later
                </p>
              )}
            </div>

            <div className="flex gap-3 pt-1">
              <button
                onClick={handleApprove}
                disabled={acting}
                className="flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                {acting ? 'Approving...' : 'Confirm Approve'}
              </button>
              <button onClick={() => setApproveModal(null)} className="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-200 font-medium py-2.5 rounded-xl transition-colors">
                Cancel
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* ── Reject Modal ──────────────────────────────────────────────────── */}
      <Modal open={!!rejectModal} onClose={() => setRejectModal(null)} title="Reject Registration" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Provide a reason — this will be shown to the user if they try to log in.
          </p>
          <div>
            <label className="label">Rejection Reason</label>
            <textarea
              className="input"
              rows={3}
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="e.g. Incomplete information, duplicate account..."
            />
          </div>
          <div className="flex gap-3">
            <button onClick={handleReject} disabled={acting}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white font-medium py-2.5 rounded-xl transition-colors disabled:opacity-50">
              {acting ? 'Rejecting...' : 'Confirm Reject'}
            </button>
            <button onClick={() => setRejectModal(null)}
              className="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-200 font-medium py-2.5 rounded-xl transition-colors">
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
