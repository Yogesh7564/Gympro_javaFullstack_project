import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useNavigate } from 'react-router-dom'
import { memberAPI } from '../../api/services'
import toast from 'react-hot-toast'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { useState } from 'react'

const schema = yup.object({
  firstName: yup.string().required('First name is required'),
  lastName:  yup.string().required('Last name is required'),
  email:     yup.string().email().required('Email is required'),
  phone:     yup.string().required('Phone is required'),
  gender:    yup.string().required('Gender is required'),
})

export default function AddMember() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  })

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      await memberAPI.create(data)
      toast.success('Member created successfully!')
      navigate('/members')
    } finally {
      setLoading(false)
    }
  }

  const Field = ({ name, label, type = 'text', options }) => (
    <div>
      <label className="label">{label}</label>
      {options ? (
        <select {...register(name)} className="input">
          <option value="">Select {label}</option>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input {...register(name)} type={type} className="input" />
      )}
      {errors[name] && <p className="mt-1 text-xs text-red-500">{errors[name].message}</p>}
    </div>
  )

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="btn-secondary p-2">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Add New Member</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <Field name="firstName" label="First Name" />
          <Field name="lastName"  label="Last Name" />
          <Field name="email"     label="Email" type="email" />
          <Field name="phone"     label="Phone" />
          <Field name="gender"    label="Gender" options={['MALE', 'FEMALE', 'OTHER']} />
          <Field name="bloodGroup" label="Blood Group" options={['A+','A-','B+','B-','O+','O-','AB+','AB-']} />
          <Field name="dateOfBirth" label="Date of Birth" type="date" />
          <Field name="city"      label="City" />
          <Field name="state"     label="State" />
          <Field name="zipCode"   label="Zip Code" />
        </div>

        <div>
          <label className="label">Address</label>
          <textarea {...register('address')} className="input" rows={2} />
        </div>

        <div>
          <label className="label">Medical Conditions</label>
          <textarea {...register('medicalConditions')} className="input" rows={2} placeholder="Any known medical conditions..." />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field name="emergencyContactName"  label="Emergency Contact Name" />
          <Field name="emergencyContactPhone" label="Emergency Contact Phone" />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? 'Creating...' : 'Create Member'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  )
}
