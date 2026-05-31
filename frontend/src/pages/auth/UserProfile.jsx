import { useAuth } from '../../context/AuthContext'
import { useMemberData } from '../../hooks/useMemberData'
import { memberAPI, attendanceAPI } from '../../api/services'
import api from '../../api/axios'
import {
  User, Mail, Phone, Shield, Calendar, CreditCard,
  Activity, Clock, MapPin, Heart, AlertCircle, Info,
  RefreshCw, Pencil, X, Save, LogOut
} from 'lucide-react'
import { format } from 'date-fns'
import Badge from '../../components/ui/Badge'
import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

const NA = () => <span className="text-gray-300 dark:text-slate-600 italic text-xs">N/A</span>
const val = (v) => (v && String(v).trim() !== '' ? v : <NA />)

// Field component defined OUTSIDE to prevent remount on every render
const F = ({ label, name, type = 'text', options, textarea, editForm, setEditForm }) => (
  <div>
    <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">{label}</label>
    {options ? (
      <select
        className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        value={editForm[name] ?? ''}
        onChange={e => setEditForm(f => ({ ...f, [name]: e.target.value }))}
      >
        <option value="">Select...</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    ) : textarea ? (
      <textarea
        rows={2}
        className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        value={editForm[name] ?? ''}
        onChange={e => setEditForm(f => ({ ...f, [name]: e.target.value }))}
      />
    ) : (
      <input
        type={type}
        className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        value={editForm[name] ?? ''}
        onChange={e => setEditForm(f => ({ ...f, [name]: e.target.value }))}
      />
    )}
  </div>
)

const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 py-2.5 border-b border-gray-100 dark:border-slate-700 last:border-0">
    <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center flex-shrink-0 mt-0.5">
      <Icon className="w-3.5 h-3.5 text-blue-500" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs text-gray-400 dark:text-gray-500">{label}</p>
      <p className="text-sm font-medium text-gray-900 dark:text-white mt-0.5">{value}</p>
    </div>
  </div>
)

export default function UserProfile() {
  const { user } = useAuth()
  const { member, sub, payments, visits, loading, error, reload } = useMemberData({ paymentSize: 10 })

  // ── Edit state ────────────────────────────────────────────────────────────
  const [editing, setEditing]   = useState(false)
  const [saving, setSaving]     = useState(false)
  const [editForm, setEditForm] = useState({})

  // ── Checkout state ────────────────────────────────────────────────────────
  const [todayRecord, setTodayRecord]   = useState(null)
  const [checkingOut, setCheckingOut]   = useState(false)
  const [checkingIn, setCheckingIn]     = useState(false)

  // Load today's attendance for this member
  useEffect(() => {
    if (!member?.id) return
    attendanceAPI.getByMember(member.id, { page: 0, size: 5 })
      .then(r => {
        const list = r.data.data?.content || []
        const todayStr = format(new Date(), 'yyyy-MM-dd')
        setTodayRecord(list.find(a => a.attendanceDate === todayStr) || null)
      })
      .catch(() => {})
  }, [member?.id])

  // Pre-fill edit form when member loads
  useEffect(() => {
    if (!member) return
    setEditForm({
      firstName:             user.firstName || '',
      lastName:              user.lastName  || '',
      phone:                 user.phone || member.phone || '',
      city:                  member.city || '',
      state:                 member.state || '',
      bloodGroup:            member.bloodGroup || '',
      gender:                member.gender || '',
      dateOfBirth:           member.dateOfBirth || '',
      medicalConditions:     member.medicalConditions || '',
      emergencyContactName:  member.emergencyContactName || '',
      emergencyContactPhone: member.emergencyContactPhone || '',
    })
  }, [member, user])

  const handleSave = async () => {
    setSaving(true)
    try {
      await memberAPI.update(member.id, {
        // identity fields the backend needs
        id:           member.id,
        membershipId: member.membershipId,
        userId:       member.userId,
        status:       member.status,
        trainerId:    member.trainerId || null,
        // editable fields from the form
        firstName:             editForm.firstName,
        lastName:              editForm.lastName,
        phone:                 editForm.phone,
        city:                  editForm.city,
        state:                 editForm.state,
        bloodGroup:            editForm.bloodGroup || null,
        gender:                editForm.gender     || null,
        dateOfBirth:           editForm.dateOfBirth || null,
        medicalConditions:     editForm.medicalConditions     || null,
        emergencyContactName:  editForm.emergencyContactName  || null,
        emergencyContactPhone: editForm.emergencyContactPhone || null,
      })
      toast.success('Profile updated successfully!')
      setEditing(false)
      reload()
    } catch {
      // error shown by interceptor
    } finally {
      setSaving(false)
    }
  }

  const handleCheckIn = async () => {
    if (!member) return
    setCheckingIn(true)
    try {
      await attendanceAPI.checkIn(member.id)
      toast.success('Check-in successful!')
      // Reload today record
      const r = await attendanceAPI.getByMember(member.id, { page: 0, size: 5 })
      const todayStr = format(new Date(), 'yyyy-MM-dd')
      setTodayRecord((r.data.data?.content || []).find(a => a.attendanceDate === todayStr) || null)
      reload()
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
      toast.success('Check-out recorded!')
      const r = await attendanceAPI.getByMember(member.id, { page: 0, size: 5 })
      const todayStr = format(new Date(), 'yyyy-MM-dd')
      setTodayRecord((r.data.data?.content || []).find(a => a.attendanceDate === todayStr) || null)
      reload()
    } catch {
    } finally {
      setCheckingOut(false)
    }
  }

  // F is defined outside this component — no inline definition needed

  // ── Loading ───────────────────────────────────────────────────────────────
  if (loading) return (
    <div className="space-y-4 animate-pulse max-w-3xl">
      <div className="h-8 w-48 bg-gray-200 dark:bg-slate-700 rounded-xl" />
      <div className="h-36 bg-gray-200 dark:bg-slate-700 rounded-2xl" />
      <div className="grid grid-cols-4 gap-3">
        {[1,2,3,4].map(i => <div key={i} className="h-24 bg-gray-200 dark:bg-slate-700 rounded-2xl" />)}
      </div>
    </div>
  )

  if (error === 'no_member') return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">My Profile</h1>
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-10 text-center">
        <Clock className="w-12 h-12 text-yellow-400 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Profile Being Set Up</h3>
        <p className="text-sm text-gray-400 mb-4">Your member profile will appear here once the admin completes your setup.</p>
        <button onClick={reload} className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-2 rounded-xl transition-colors text-sm">
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>
    </div>
  )

  const remainingDays = sub?.remainingDays ?? null

  return (
    <div className="space-y-5 max-w-3xl">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Profile</h1>
        <div className="flex items-center gap-2">
          {/* Check In / Check Out button */}
          {todayRecord && !todayRecord.checkOutTime ? (
            <button
              onClick={handleCheckOut}
              disabled={checkingOut}
              className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-medium px-4 py-2 rounded-xl transition-colors disabled:opacity-50 text-sm"
            >
              <LogOut className="w-4 h-4" />
              {checkingOut ? 'Checking out...' : 'Check Out'}
            </button>
          ) : !todayRecord ? (
            <button
              onClick={handleCheckIn}
              disabled={checkingIn}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-xl transition-colors disabled:opacity-50 text-sm"
            >
              <Activity className="w-4 h-4" />
              {checkingIn ? 'Checking in...' : 'Check In Today'}
            </button>
          ) : (
            <span className="flex items-center gap-1.5 px-3 py-2 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 text-sm font-medium rounded-xl">
              ✓ Checked in & out
            </span>
          )}

          {/* Edit / Save / Cancel */}
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-200 font-medium rounded-xl transition-colors text-sm"
            >
              <Pencil className="w-4 h-4" /> Edit Profile
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-medium px-4 py-2 rounded-xl transition-colors disabled:opacity-50 text-sm"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => setEditing(false)}
                className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-200 font-medium rounded-xl transition-colors text-sm"
              >
                <X className="w-4 h-4" /> Cancel
              </button>
            </div>
          )}

          <button onClick={reload} className="p-2 rounded-xl border border-gray-200 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors" title="Refresh">
            <RefreshCw className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </div>

      {/* Today's attendance status bar */}
      {todayRecord && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm">
            <span className="text-gray-500">Today's Attendance</span>
            <span className="flex items-center gap-1.5 text-green-600 font-medium">
              <Activity className="w-3.5 h-3.5" />
              In: {todayRecord.checkInTime?.slice(0,5) || '—'}
            </span>
            {todayRecord.checkOutTime ? (
              <span className="flex items-center gap-1.5 text-orange-600 font-medium">
                <LogOut className="w-3.5 h-3.5" />
                Out: {todayRecord.checkOutTime.slice(0,5)}
              </span>
            ) : (
              <span className="text-gray-400 italic text-xs">Not checked out yet</span>
            )}
          </div>
          <Badge value={todayRecord.status} />
        </div>
      )}

      {/* Profile banner */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 overflow-hidden">
        <div className="h-20 bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-500" />
        <div className="px-6 pb-5">
          <div className="-mt-9 mb-3 flex items-end justify-between">
            <div className="w-[72px] h-[72px] rounded-2xl border-4 border-white dark:border-slate-800 bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-600 text-xl font-bold shadow overflow-hidden">
              {user.profilePhoto
                ? <img src={user.profilePhoto} alt="" className="w-full h-full object-cover" />
                : `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`
              }
            </div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                <Shield className="w-3 h-3" />
                {user.roles?.[0]?.replace('ROLE_', '') || 'Member'}
              </span>
              <Badge value={member?.status || 'ACTIVE'} />
            </div>
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user.firstName} {user.lastName}</h2>
          <p className="text-sm text-gray-400">@{user.username}</p>
          <p className="text-xs font-mono text-blue-600 dark:text-blue-400 mt-1">
            Membership ID: <span className="font-bold">{member?.membershipId || '—'}</span>
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Visits',  value: visits,                  icon: Activity,  color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20' },
          { label: 'Current Plan',  value: sub?.planName || 'None', icon: CreditCard,color: 'text-blue-600',   bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Days Left',     value: remainingDays ?? 'N/A',  icon: Clock,     color: remainingDays !== null && remainingDays < 7 ? 'text-red-500' : 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
          { label: 'Payments Made', value: payments.length,         icon: Calendar,  color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20' },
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

      {/* Personal info — VIEW or EDIT */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {/* Personal info card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <User className="w-4 h-4 text-blue-500" /> Personal Information
            {!editing && (
              <button onClick={() => setEditing(true)} className="ml-auto text-blue-500 hover:text-blue-600">
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
          </h3>

          {editing ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">First Name</label>
                  <input className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={editForm.firstName ?? ''} onChange={e => setEditForm(f => ({...f, firstName: e.target.value}))} />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Last Name</label>
                  <input className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={editForm.lastName ?? ''} onChange={e => setEditForm(f => ({...f, lastName: e.target.value}))} />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Phone</label>
                <input className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={editForm.phone ?? ''} onChange={e => setEditForm(f => ({...f, phone: e.target.value}))} />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">City</label>
                <input className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={editForm.city ?? ''} onChange={e => setEditForm(f => ({...f, city: e.target.value}))} />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">State</label>
                <input className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={editForm.state ?? ''} onChange={e => setEditForm(f => ({...f, state: e.target.value}))} />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Blood Group</label>
                <select className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={editForm.bloodGroup ?? ''} onChange={e => setEditForm(f => ({...f, bloodGroup: e.target.value}))}>
                  <option value="">Select...</option>
                  {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Gender</label>
                <select className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={editForm.gender ?? ''} onChange={e => setEditForm(f => ({...f, gender: e.target.value}))}>
                  <option value="">Select...</option>
                  {['MALE','FEMALE','OTHER'].map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Date of Birth</label>
                <input type="date" className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={editForm.dateOfBirth ?? ''} onChange={e => setEditForm(f => ({...f, dateOfBirth: e.target.value}))} />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Medical Conditions</label>
                <textarea rows={2} className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  value={editForm.medicalConditions ?? ''} onChange={e => setEditForm(f => ({...f, medicalConditions: e.target.value}))} />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Emergency Contact Name</label>
                <input className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={editForm.emergencyContactName ?? ''} onChange={e => setEditForm(f => ({...f, emergencyContactName: e.target.value}))} />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Emergency Contact Phone</label>
                <input className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={editForm.emergencyContactPhone ?? ''} onChange={e => setEditForm(f => ({...f, emergencyContactPhone: e.target.value}))} />
              </div>
              <div className="flex gap-2 pt-1">
                <button onClick={handleSave} disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-medium py-2 rounded-xl transition-colors disabled:opacity-50 text-sm">
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button onClick={() => setEditing(false)}
                  className="flex-1 flex items-center justify-center gap-2 border border-gray-200 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-200 font-medium py-2 rounded-xl transition-colors text-sm">
                  <X className="w-4 h-4" /> Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <InfoRow icon={Mail}        label="Email"              value={val(user.email)} />
              <InfoRow icon={Phone}       label="Phone"              value={val(user.phone || member?.phone)} />
              <InfoRow icon={MapPin}      label="City"               value={val(member?.city)} />
              <InfoRow icon={MapPin}      label="State"              value={val(member?.state)} />
              <InfoRow icon={Heart}       label="Blood Group"        value={val(member?.bloodGroup)} />
              <InfoRow icon={User}        label="Gender"             value={val(member?.gender)} />
              <InfoRow icon={Calendar}    label="Date of Birth"      value={member?.dateOfBirth ? format(new Date(member.dateOfBirth), 'dd MMM yyyy') : <NA />} />
              <InfoRow icon={AlertCircle} label="Medical Conditions" value={val(member?.medicalConditions)} />
              <InfoRow icon={Phone}       label="Emergency Contact"  value={val(member?.emergencyContactName)} />
              <InfoRow icon={User}        label="Assigned Trainer"   value={val(member?.trainerName)} />
            </>
          )}
        </div>

        {/* Subscription card — unchanged */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-blue-500" /> Subscription Details
          </h3>
          {sub ? (
            <>
              <InfoRow icon={CreditCard} label="Plan Name"      value={<span className="text-blue-600 font-semibold">{sub.planName}</span>} />
              <InfoRow icon={Shield}     label="Plan Type"      value={val(sub.planType)} />
              <InfoRow icon={Calendar}   label="Start Date"     value={val(sub.startDate)} />
              <InfoRow icon={Calendar}   label="Expiry Date"    value={val(sub.endDate)} />
              <InfoRow icon={Clock}      label="Days Remaining" value={`${sub.remainingDays} days`} />
              <div className="py-2"><Badge value={sub.status} /></div>
              <div className="mt-1">
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>{sub.startDate}</span><span>{sub.endDate}</span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-slate-700 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${sub.remainingDays < 7 ? 'bg-red-500' : 'bg-blue-500'}`}
                    style={{ width: `${Math.max(3, Math.min(100, (sub.remainingDays / 30) * 100))}%` }}
                  />
                </div>
                {sub.remainingDays < 7 && (
                  <p className="text-xs text-red-500 mt-1 font-medium">⚠ Expiring soon — contact admin to renew</p>
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <CreditCard className="w-10 h-10 text-gray-200 dark:text-slate-600 mb-3" />
              <p className="text-sm font-medium text-gray-500">No active subscription</p>
              <p className="text-xs text-gray-400 mt-1">Contact admin to assign a plan</p>
            </div>
          )}
        </div>
      </div>

      {/* Payment history — unchanged */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-blue-500" /> Payment History
        </h3>
        {payments.length === 0 ? (
          <div className="text-center py-8">
            <Info className="w-8 h-8 text-gray-200 mx-auto mb-2" />
            <p className="text-sm text-gray-400">No payment records yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-slate-700">
                  {['Transaction ID','Amount','Method','Status','Date'].map(h => (
                    <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-gray-400 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-slate-700">
                {payments.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                    <td className="px-3 py-2.5 font-mono text-xs text-gray-400">{p.transactionId}</td>
                    <td className="px-3 py-2.5 font-semibold text-green-600">₹{Number(p.amount).toLocaleString()}</td>
                    <td className="px-3 py-2.5 text-gray-500">{p.paymentMethod}</td>
                    <td className="px-3 py-2.5"><Badge value={p.status} /></td>
                    <td className="px-3 py-2.5 text-gray-400 text-xs">
                      {p.paymentDate ? format(new Date(p.paymentDate), 'dd MMM yyyy') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
