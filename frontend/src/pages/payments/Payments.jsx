import { useEffect, useState } from 'react'
import { paymentAPI, memberAPI } from '../../api/services'
import DataTable from '../../components/ui/DataTable'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import { Plus, Download, Loader2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { exportAPI } from '../../api/services'

export default function Payments() {
  const { hasRole } = useAuth()
  const [payments, setPayments] = useState([])
  const [loading, setLoading]   = useState(true)
  const [page, setPage]         = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [modal, setModal]       = useState(false)
  const [members, setMembers]   = useState([])
  const [form, setForm]         = useState({ memberId: '', amount: '', paymentMethod: 'CASH', description: '', status: 'PAID' })
  const [saving, setSaving]     = useState(false)
  const [totalRevenue, setTotalRevenue] = useState(0)

  const load = () => {
    setLoading(true)
    paymentAPI.getAll({ page, size: 10 })
      .then(r => {
        setPayments(r.data.data?.content || [])
        setTotalPages(r.data.data?.totalPages || 0)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    paymentAPI.getTotalRevenue().then(r => setTotalRevenue(r.data.data || 0))
    memberAPI.getAll({ size: 100 }).then(r => setMembers(r.data.data?.content || []))
  }, [page])

  const handleRecord = async () => {
    setSaving(true)
    try {
      await paymentAPI.record(form)
      toast.success('Payment recorded!')
      setModal(false)
      load()
      paymentAPI.getTotalRevenue().then(r => setTotalRevenue(r.data.data || 0))
    } finally {
      setSaving(false)
    }
  }

  const handleExport = async () => {
    const start = format(new Date(new Date().getFullYear(), 0, 1), 'yyyy-MM-dd')
    const end   = format(new Date(), 'yyyy-MM-dd')
    const r = await exportAPI.paymentsPdf(start, end)
    const url = URL.createObjectURL(new Blob([r.data], { type: 'application/pdf' }))
    const a = document.createElement('a'); a.href = url; a.download = 'payments.pdf'; a.click()
    URL.revokeObjectURL(url)
  }

  const columns = [
    { key: 'transactionId', label: 'Transaction ID', render: v => <span className="font-mono text-xs">{v}</span> },
    { key: 'memberName',    label: 'Member' },
    { key: 'membershipId',  label: 'Membership ID' },
    { key: 'amount',        label: 'Amount', render: v => <span className="font-semibold text-green-600">₹{Number(v).toLocaleString()}</span> },
    { key: 'paymentMethod', label: 'Method' },
    { key: 'status',        label: 'Status', render: v => <Badge value={v} /> },
    { key: 'paymentDate',   label: 'Date', render: v => v ? format(new Date(v), 'dd MMM yyyy') : '—' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Payments</h1>
          <p className="text-sm text-gray-500 mt-1">
            Total Revenue: <span className="font-bold text-green-600">₹{Number(totalRevenue).toLocaleString()}</span>
          </p>
        </div>
        <div className="flex gap-2">
          {hasRole('ROLE_ADMIN') && (
            <>
              <button onClick={handleExport} className="btn-secondary flex items-center gap-2">
                <Download className="w-4 h-4" /> Export PDF
              </button>
              <button onClick={() => setModal(true)} className="btn-primary flex items-center gap-2">
                <Plus className="w-4 h-4" /> Record Payment
              </button>
            </>
          )}
        </div>
      </div>

      <div className="card">
        <DataTable columns={columns} data={payments} loading={loading} page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Record Payment">
        <div className="space-y-4">
          <div>
            <label className="label">Member</label>
            <select className="input" value={form.memberId} onChange={e => setForm(f => ({...f, memberId: e.target.value}))}>
              <option value="">Select member</option>
              {members.map(m => <option key={m.id} value={m.id}>{m.firstName} {m.lastName} ({m.membershipId})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Amount (₹)</label>
              <input type="number" className="input" value={form.amount} onChange={e => setForm(f => ({...f, amount: e.target.value}))} />
            </div>
            <div>
              <label className="label">Payment Method</label>
              <select className="input" value={form.paymentMethod} onChange={e => setForm(f => ({...f, paymentMethod: e.target.value}))}>
                {['CASH','CARD','UPI','NET_BANKING','OTHER'].map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={e => setForm(f => ({...f, status: e.target.value}))}>
              {['PAID','PENDING','OVERDUE'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Description</label>
            <input className="input" value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} placeholder="e.g. Monthly membership fee" />
          </div>
          <div className="flex gap-3">
            <button onClick={handleRecord} disabled={saving || !form.memberId || !form.amount} className="btn-primary flex items-center gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {saving ? 'Recording...' : 'Record Payment'}
            </button>
            <button onClick={() => setModal(false)} className="btn-secondary">Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
