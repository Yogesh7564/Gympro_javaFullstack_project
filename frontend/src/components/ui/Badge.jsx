import clsx from 'clsx'

const variants = {
  ACTIVE:      'badge-active',
  PAID:        'badge-active',
  PRESENT:     'badge-active',
  EXPIRED:     'badge-expired',
  OVERDUE:     'badge-expired',
  CANCELLED:   'badge-expired',
  INACTIVE:    'badge-inactive',
  SUSPENDED:   'badge-inactive',
  ABSENT:      'badge-inactive',
  PENDING:     'badge-pending',
  LATE:        'badge-pending',
  MONTHLY:     'badge-active',
  QUARTERLY:   'badge-pending',
  YEARLY:      'badge-inactive',
}

export default function Badge({ value }) {
  if (!value) return <span className="badge-inactive">—</span>
  const cls = variants[value.toUpperCase()] || 'badge-inactive'
  return <span className={cls}>{value}</span>
}
