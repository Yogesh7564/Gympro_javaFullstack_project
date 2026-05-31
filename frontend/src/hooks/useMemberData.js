import { useEffect, useState, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { memberAPI, subscriptionAPI, paymentAPI, attendanceAPI } from '../api/services'

/**
 * Shared hook — fetches member record by user.id (reliable after approval),
 * then loads subscription, payments, and visit count in parallel.
 */
export function useMemberData({ paymentSize = 10 } = {}) {
  const { user } = useAuth()

  const [member,   setMember]   = useState(null)
  const [sub,      setSub]      = useState(null)
  const [payments, setPayments] = useState([])
  const [visits,   setVisits]   = useState(0)
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)

  const load = useCallback(async () => {
    if (!user?.id) return
    setLoading(true)
    setError(null)
    try {
      // Use user.id — works immediately after admin approval
      const memberRes = await memberAPI.getByUserId(user.id)
      const m = memberRes.data.data
      setMember(m)

      // Load everything in parallel
      const [subRes, payRes, visitRes] = await Promise.allSettled([
        subscriptionAPI.getActive(m.id),
        paymentAPI.getByMember(m.id, { size: paymentSize, page: 0 }),
        attendanceAPI.getVisitCount(m.id),
      ])

      if (subRes.status === 'fulfilled') setSub(subRes.value.data.data)
      else setSub(null)

      if (payRes.status === 'fulfilled')
        setPayments(payRes.value.data.data?.content || [])

      if (visitRes.status === 'fulfilled')
        setVisits(visitRes.value.data.data || 0)

    } catch (err) {
      // Member record not found yet (pending approval or not created)
      setMember(null)
      setError('no_member')
    } finally {
      setLoading(false)
    }
  }, [user?.id, paymentSize])

  useEffect(() => { load() }, [load])

  return { member, sub, payments, visits, loading, error, reload: load }
}
