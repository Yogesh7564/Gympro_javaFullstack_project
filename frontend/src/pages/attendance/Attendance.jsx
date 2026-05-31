import { useEffect, useState } from 'react'
import { attendanceAPI, memberAPI } from '../../api/services'
import DataTable from '../../components/ui/DataTable'
import Badge from '../../components/ui/Badge'
import SearchInput from '../../components/ui/SearchInput'
import { Calendar, Download, LogOut } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { exportAPI } from '../../api/services'

export default function Attendance() {
  const [today, setToday]           = useState([])
  const [search, setSearch]         = useState('')
  const [loading, setLoading]       = useState(true)
  const [todayCount, setTodayCount] = useState(0)
  const [checkingOut, setCheckingOut] = useState(null) // holds memberId being checked out

  const loadToday = () => {
    Promise.all([
      attendanceAPI.getToday(),
      attendanceAPI.getTodayCount(),
    ]).then(([t, c]) => {
      setToday(t.data.data || [])
      setTodayCount(c.data.data || 0)
    }).finally(() => setLoading(false))
  }

  useEffect(() => { loadToday() }, [])

  const handleCheckIn = async () => {
    const mid = prompt('Enter Membership ID:')
    if (!mid) return
    try {
      const r = await memberAPI.getByMembershipId(mid)
      const member = r.data.data
      await attendanceAPI.checkIn(member.id)
      toast.success(`Check-in successful for ${member.firstName}!`)
      loadToday()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-in failed')
    }
  }

  const handleCheckOut = async (memberId, memberName) => {
    setCheckingOut(memberId)
    try {
      await attendanceAPI.checkOut(memberId)
      toast.success(`Check-out successful for ${memberName}!`)
      loadToday()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-out failed')
    } finally {
      setCheckingOut(null)
    }
  }

  const handleExport = async () => {
    const start = format(new Date(new Date().getFullYear(), 0, 1), 'yyyy-MM-dd')
    const end   = format(new Date(), 'yyyy-MM-dd')
    const r = await exportAPI.attendanceExcel(start, end)
    const url = URL.createObjectURL(new Blob([r.data]))
    const a = document.createElement('a'); a.href = url; a.download = 'attendance.xlsx'; a.click()
    URL.revokeObjectURL(url)
  }

  const filtered = today.filter(a =>
    a.memberName?.toLowerCase().includes(search.toLowerCase()) ||
    a.membershipId?.toLowerCase().includes(search.toLowerCase())
  )

  const columns = [
    { key: 'memberName',   label: 'Member' },
    { key: 'membershipId', label: 'Membership ID' },
    { key: 'checkInTime',  label: 'Check In',  render: v => v ? v.slice(0,5) : '—' },
    {
      key: 'checkOutTime', label: 'Check Out',
      render: (v, row) => v
        ? <span className="text-orange-600 font-medium">{v.slice(0,5)}</span>
        : <span className="text-gray-300 italic text-xs">—</span>
    },
    { key: 'status', label: 'Status', render: v => <Badge value={v} /> },
    {
      key: 'actions', label: 'Action',
      render: (_, row) => !row.checkOutTime ? (
        <button
          onClick={() => handleCheckOut(row.memberId, row.memberName)}
          disabled={checkingOut === row.memberId}
          className="flex items-center gap-1 px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-medium rounded-lg transition-colors disabled:opacity-50"
        >
          <LogOut className="w-3 h-3" />
          {checkingOut === row.memberId ? '...' : 'Check Out'}
        </button>
      ) : (
        <span className="text-xs text-gray-400 italic">Done</span>
      )
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Attendance</h1>
          <p className="text-sm text-gray-500 mt-1">
            {format(new Date(), 'EEEE, MMMM d yyyy')} · <span className="font-semibold">{todayCount}</span> members present
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExport} className="btn-secondary flex items-center gap-2">
            <Download className="w-4 h-4" /> Export
          </button>
          <button onClick={handleCheckIn} className="btn-primary flex items-center gap-2">
            <Calendar className="w-4 h-4" /> Check In Member
          </button>
        </div>
      </div>

      <div className="card">
        <div className="mb-4">
          <SearchInput value={search} onChange={setSearch} placeholder="Search by name or ID..." />
        </div>
        <DataTable columns={columns} data={filtered} loading={loading} page={0} totalPages={1} onPageChange={() => {}} />
      </div>
    </div>
  )
}
