import { useEffect, useState, useCallback, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

/**
 * Polls recent activity and builds a notification list.
 * Works for all roles — uses only endpoints each role can access.
 */
export function useNotifications() {
  const { user, hasRole }         = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount]     = useState(0)
  const [open, setOpen]                   = useState(false)
  const seenIdsRef                        = useRef(new Set())
  const lastReadRef                       = useRef(Date.now())

  const buildNotifications = useCallback(async () => {
    if (!user) return
    const items = []

    // ── Today's check-ins (all roles) ──────────────────────────────────
    try {
      const attRes = await api.get('/attendance/today')
      ;(attRes?.data?.data || []).slice(0, 5).forEach(a => {
        items.push({
          id:      `checkin-${a.id}`,
          type:    'checkin',
          title:   `${a.memberName} checked in`,
          subtitle: `${a.membershipId} · ${a.checkInTime?.slice(0,5) || ''}`,
          time:    a.checkInTime,
          icon:    'activity',
          color:   'green',
        })
      })
    } catch {}

    if (hasRole('ROLE_ADMIN')) {
      // ── Recent payments ─────────────────────────────────────────────
      try {
        const payRes = await api.get('/payments/recent?limit=5')
        ;(payRes?.data?.data || []).forEach(p => {
          items.push({
            id:      `payment-${p.id}`,
            type:    'payment',
            title:   `Payment from ${p.memberName}`,
            subtitle: `₹${Number(p.amount).toLocaleString()} · ${p.status}`,
            time:    p.paymentDate,
            icon:    'credit-card',
            color:   p.status === 'PAID' ? 'green' : 'yellow',
          })
        })
      } catch {}

      // ── Pending approvals ────────────────────────────────────────────
      try {
        const regRes = await api.get('/auth/registrations/pending?size=5')
        ;(regRes?.data?.data?.content || []).forEach(r => {
          items.push({
            id:      `reg-${r.id}`,
            type:    'approval',
            title:   `New registration: ${r.firstName} ${r.lastName}`,
            subtitle: `${r.email} · Pending approval`,
            time:    r.createdAt,
            icon:    'user-check',
            color:   'yellow',
          })
        })
      } catch {}

      // ── Expiring memberships (≤7 days) ───────────────────────────────
      try {
        const memRes = await api.get('/members?size=100')
        ;(memRes?.data?.data?.content || [])
          .filter(m => m.remainingDays != null && m.remainingDays <= 7 && m.remainingDays >= 0)
          .slice(0, 5)
          .forEach(m => {
            items.push({
              id:      `expiry-${m.id}`,
              type:    'expiry',
              title:   `Membership expiring: ${m.firstName} ${m.lastName}`,
              subtitle: `${m.membershipId} · ${m.remainingDays} day${m.remainingDays !== 1 ? 's' : ''} left`,
              time:    null,
              icon:    'alert-circle',
              color:   m.remainingDays === 0 ? 'red' : 'orange',
            })
          })
      } catch {}
    }

    // Sort by time desc, put expiry/approval at top
    items.sort((a, b) => {
      const priority = { expiry: 3, approval: 2, payment: 1, checkin: 0 }
      if (priority[b.type] !== priority[a.type]) return priority[b.type] - priority[a.type]
      if (!a.time) return -1
      if (!b.time) return 1
      return new Date(b.time) - new Date(a.time)
    })

    setNotifications(items.slice(0, 15))

    // Count new items since last read
    const newCount = items.filter(n => !seenIdsRef.current.has(n.id)).length
    if (newCount > 0) setUnreadCount(prev => prev + newCount)
    items.forEach(n => seenIdsRef.current.add(n.id))

  }, [user, hasRole])

  // Poll every 30 seconds
  useEffect(() => {
    buildNotifications()
    const interval = setInterval(buildNotifications, 30000)
    return () => clearInterval(interval)
  }, [buildNotifications])

  const markAllRead = () => {
    setUnreadCount(0)
    lastReadRef.current = Date.now()
  }

  const toggle = () => {
    setOpen(o => {
      if (!o) markAllRead()
      return !o
    })
  }

  return { notifications, unreadCount, open, toggle, close: () => setOpen(false), refresh: buildNotifications }
}
