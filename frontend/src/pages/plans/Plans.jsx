import { useEffect, useState } from 'react'
import { planAPI } from '../../api/services'
import Modal from '../../components/ui/Modal'
import Badge from '../../components/ui/Badge'
import { Plus, Pencil, Trash2, Loader2, Check } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import { useForm } from 'react-hook-form'

export default function Plans() {
  const { hasRole }     = useAuth()
  const [plans, setPlans]   = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal]   = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving]   = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const load = () => {
    setLoading(true)
    planAPI.getAll().then(r => setPlans(r.data.data || [])).finally(() => setLoading(false))
  }

  useEffect(load, [])

  const openAdd = () => { setEditing(null); reset({}); setModal(true) }
  const openEdit = (p) => { setEditing(p); reset(p); setModal(true) }

  const onSubmit = async (data) => {
    setSaving(true)
    try {
      if (editing) {
        await planAPI.update(editing.id, data)
        toast.success('Plan updated!')
      } else {
        await planAPI.create(data)
        toast.success('Plan created!')
      }
      setModal(false)
      load()
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this plan?')) return
    await planAPI.delete(id)
    toast.success('Plan deleted')
    load()
  }

  const planColors = { MONTHLY: 'blue', QUARTERLY: 'purple', YEARLY: 'orange', CUSTOM: 'green' }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Membership Plans</h1>
        {hasRole('ROLE_ADMIN') && (
          <button onClick={openAdd} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> New Plan
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({length:3}).map((_,i) => (
            <div key={i} className="card h-48 animate-pulse bg-gray-200 dark:bg-dark-700" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map(plan => (
            <div key={plan.id} className="card hover:shadow-md transition-shadow relative">
              {!plan.active && (
                <span className="absolute top-3 right-3 badge-inactive">Inactive</span>
              )}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span className={`text-xs font-semibold uppercase tracking-wide text-primary-600 dark:text-primary-400`}>
                    {plan.planType}
                  </span>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-1">{plan.name}</h3>
                </div>
                {hasRole('ROLE_ADMIN') && (
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(plan)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700 text-gray-400 hover:text-primary-600">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(plan.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                ₹{Number(plan.price).toLocaleString()}
                <span className="text-sm font-normal text-gray-500 ml-1">/ {plan.durationMonths} month{plan.durationMonths > 1 ? 's' : ''}</span>
              </p>

              {plan.description && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{plan.description}</p>
              )}

              {plan.features && (
                <ul className="mt-4 space-y-1.5">
                  {plan.features.split(',').map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                      {f.trim()}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Plan' : 'New Membership Plan'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Plan Name</label>
            <input {...register('name', { required: true })} className="input" placeholder="e.g. Monthly Basic" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Plan Type</label>
              <select {...register('planType', { required: true })} className="input">
                <option value="">Select type</option>
                {['MONTHLY','QUARTERLY','YEARLY','CUSTOM'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Duration (months)</label>
              <input {...register('durationMonths', { required: true, min: 1 })} type="number" className="input" />
            </div>
          </div>
          <div>
            <label className="label">Price (₹)</label>
            <input {...register('price', { required: true })} type="number" step="0.01" className="input" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea {...register('description')} className="input" rows={2} />
          </div>
          <div>
            <label className="label">Features (comma-separated)</label>
            <input {...register('features')} className="input" placeholder="Gym Floor, Locker Room, Classes" />
          </div>
          <div className="flex items-center gap-2">
            <input {...register('active')} type="checkbox" id="active" className="rounded" defaultChecked />
            <label htmlFor="active" className="text-sm text-gray-700 dark:text-gray-300">Active</label>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {saving ? 'Saving...' : 'Save Plan'}
            </button>
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
