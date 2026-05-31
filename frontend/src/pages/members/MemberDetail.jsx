import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { memberAPI, subscriptionAPI, paymentAPI, attendanceAPI } from '../../api/services'
import Badge from '../../components/ui/Badge'
import { ArrowLeft, Camera, Loader2 } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'

export default function MemberDetail() {
  const { id }          = useParams()
  const navigate        = useNavigate()
  const { hasRole }     = useAuth()
  const [member, setMember]   = useState(null)
  const [subs, setSubs]       = useState([])
  const [payments, setPayments] = useState([])
  const [visits, setVisits]   = useState(0)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    Promise.all([
      memberAPI.getById(id),
      subscriptionAPI.getByMember(id),
      paymentAPI.getByMember(id, { size: 5 }),
      attendanceAPI.getVisitCount(id),
    ]).then(([m, s, p, v]) => {
      setMember(m.data.data)
      setSubs(s.data.data || [])
      setPayments(p.data.data?.content || [])
      setVisits(v.data.data || 0)
    }).finally(() => setLoading(false))
  }, [id])

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    try {
      const r = await memberAPI.uploadPhoto(id, file)
      setMember(m => ({ ...m, profilePhoto: r.data.data }))
      toast.success('Photo updated!')
    } finally {
      setUploading(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  if (!member) return <p className="text-gray-500">Member not found</p>

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="btn-secondary p-2">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Member Profile</h1>
      </div>

      {/* Profile header */}
      <div className="card">
        <div className="flex items-start gap-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 text-2xl font-bold overflow-hidden">
              {member.profilePhoto
                ? <img src={`${import.meta.env.VITE_API_BASE_URL?.replace('/api','')}${member.profilePhoto}`} alt="" className="w-full h-full object-cover" />
                : `${member.firstName?.[0]}${member.lastName?.[0]}`
              }
            </div>
            {hasRole('ROLE_ADMIN') && (
              <label className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-primary-700 transition-colors">
                {uploading ? <Loader2 className="w-3 h-3 text-white animate-spin" /> : <Camera className="w-3 h-3 text-white" />}
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
              </label>
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {member.firstName} {member.lastName}
              </h2>
              <Badge value={member.status} />
            </div>
            <p className="text-gray-500 text-sm mt-1">{member.email}</p>
            <p className="font-mono text-sm text-primary-600 mt-1">{member.membershipId}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Total Visits</p>
            <p className="text-3xl font-bold text-primary-600">{visits}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-100 dark:border-dark-700">
          {[
            ['Phone', member.phone],
            ['Gender', member.gender],
            ['Blood Group', member.bloodGroup],
            ['City', member.city],
            ['Date of Birth', member.dateOfBirth ? format(new Date(member.dateOfBirth), 'dd MMM yyyy') : '—'],
            ['Emergency Contact', member.emergencyContactName],
            ['Emergency Phone', member.emergencyContactPhone],
            ['Trainer', member.trainerName || 'Not assigned'],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white mt-0.5">{value || '—'}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Subscriptions */}
      <div className="card">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Subscriptions</h3>
        {subs.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-6">No subscriptions found</p>
        ) : (
          <div className="space-y-3">
            {subs.map(s => (
              <div key={s.id} className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-dark-700">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{s.planName}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {s.startDate} → {s.endDate}
                  </p>
                </div>
                <div className="text-right">
                  <Badge value={s.status} />
                  <p className="text-xs text-gray-500 mt-1">
                    {s.remainingDays > 0 ? `${s.remainingDays} days left` : 'Expired'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Payments */}
      <div className="card">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Payment History</h3>
        {payments.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-6">No payments found</p>
        ) : (
          <div className="space-y-2">
            {payments.map(p => (
              <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-dark-700">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">₹{Number(p.amount).toLocaleString()}</p>
                  <p className="text-xs text-gray-500">{p.paymentMethod} · {p.transactionId}</p>
                </div>
                <div className="text-right">
                  <Badge value={p.status} />
                  <p className="text-xs text-gray-400 mt-1">
                    {p.paymentDate ? format(new Date(p.paymentDate), 'dd MMM yyyy') : '—'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
