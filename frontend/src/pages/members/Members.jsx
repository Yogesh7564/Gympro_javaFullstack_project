import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { memberAPI } from '../../api/services'
import DataTable from '../../components/ui/DataTable'
import SearchInput from '../../components/ui/SearchInput'
import Badge from '../../components/ui/Badge'
import { Plus, Eye } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function Members() {
  const navigate = useNavigate()
  const { hasRole } = useAuth()
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch]   = useState('')
  const [page, setPage]       = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  useEffect(() => {
    setLoading(true)
    memberAPI.getAll({ search, page, size: 10 })
      .then(r => {
        setMembers(r.data.data.content || [])
        setTotalPages(r.data.data.totalPages || 0)
      })
      .finally(() => setLoading(false))
  }, [search, page])

  const columns = [
    { key: 'membershipId', label: 'ID' },
    { key: 'firstName', label: 'Name', render: (_, row) => `${row.firstName} ${row.lastName}` },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'status', label: 'Status', render: v => <Badge value={v} /> },
    { key: 'subscriptionStatus', label: 'Subscription', render: v => v ? <Badge value={v} /> : '—' },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <button onClick={() => navigate(`/members/${row.id}`)} className="text-primary-600 hover:text-primary-700">
          <Eye className="w-4 h-4" />
        </button>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Members</h1>
        {hasRole('ROLE_ADMIN') && (
          <button onClick={() => navigate('/members/add')} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Member
          </button>
        )}
      </div>

      <div className="card">
        <div className="mb-4">
          <SearchInput value={search} onChange={setSearch} placeholder="Search by name, email, phone, or ID..." />
        </div>
        <DataTable
          columns={columns}
          data={members}
          loading={loading}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </div>
    </div>
  )
}
