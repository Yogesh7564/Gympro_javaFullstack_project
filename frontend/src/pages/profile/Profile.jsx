import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { Sun, Moon, User, Shield, Loader2 } from 'lucide-react'
import api from '../../api/axios'
import toast from 'react-hot-toast'

export default function Profile() {
  const { user, logout } = useAuth()
  const { dark, toggle } = useTheme()
  const [form, setForm]  = useState({
    firstName: user?.firstName || '',
    lastName:  user?.lastName  || '',
    phone:     user?.phone     || '',
  })
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [saving, setSaving]   = useState(false)
  const [changingPwd, setChangingPwd] = useState(false)

  const handleProfileSave = async () => {
    setSaving(true)
    try {
      await api.put(`/users/${user.id}`, form)
      toast.success('Profile updated!')
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = async () => {
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    setChangingPwd(true)
    try {
      await api.post('/auth/change-password', {
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      })
      toast.success('Password changed! Please login again.')
      setTimeout(logout, 1500)
    } finally {
      setChangingPwd(false)
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Profile Settings</h1>

      {/* Profile info */}
      <div className="card space-y-5">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 text-xl font-bold">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{user?.firstName} {user?.lastName}</h2>
            <p className="text-sm text-gray-500">{user?.email}</p>
            <div className="flex items-center gap-1 mt-1">
              <Shield className="w-3 h-3 text-primary-500" />
              <span className="text-xs text-primary-600 font-medium">
                {user?.roles?.[0]?.replace('ROLE_', '')}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">First Name</label>
            <input className="input" value={form.firstName} onChange={e => setForm(f => ({...f, firstName: e.target.value}))} />
          </div>
          <div>
            <label className="label">Last Name</label>
            <input className="input" value={form.lastName} onChange={e => setForm(f => ({...f, lastName: e.target.value}))} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))} />
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input opacity-60 cursor-not-allowed" value={user?.email} disabled />
          </div>
        </div>

        <button onClick={handleProfileSave} disabled={saving} className="btn-primary flex items-center gap-2">
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* Change password */}
      <div className="card space-y-4">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Change Password</h3>
        <div>
          <label className="label">Current Password</label>
          <input type="password" className="input" value={pwdForm.currentPassword}
            onChange={e => setPwdForm(f => ({...f, currentPassword: e.target.value}))} />
        </div>
        <div>
          <label className="label">New Password</label>
          <input type="password" className="input" value={pwdForm.newPassword}
            onChange={e => setPwdForm(f => ({...f, newPassword: e.target.value}))} />
        </div>
        <div>
          <label className="label">Confirm New Password</label>
          <input type="password" className="input" value={pwdForm.confirmPassword}
            onChange={e => setPwdForm(f => ({...f, confirmPassword: e.target.value}))} />
        </div>
        <button onClick={handlePasswordChange} disabled={changingPwd} className="btn-primary flex items-center gap-2">
          {changingPwd && <Loader2 className="w-4 h-4 animate-spin" />}
          {changingPwd ? 'Changing...' : 'Change Password'}
        </button>
      </div>

      {/* Appearance */}
      <div className="card">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Appearance</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Dark Mode</p>
            <p className="text-xs text-gray-500 mt-0.5">Toggle between light and dark theme</p>
          </div>
          <button
            onClick={toggle}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${dark ? 'bg-primary-600' : 'bg-gray-200'}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${dark ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>
      </div>
    </div>
  )
}
