import api from './axios'

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  login:    (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
}

// ── Members ───────────────────────────────────────────────────────────────────
export const memberAPI = {
  getAll:            (params)     => api.get('/members', { params }),
  getById:           (id)         => api.get(`/members/${id}`),
  getByUserId:       (userId)     => api.get(`/members/by-user/${userId}`),
  getByMembershipId: (mid)        => api.get(`/members/membership/${mid}`),
  create:            (data)       => api.post('/members', data),
  update:            (id, data)   => api.put(`/members/${id}`, data),
  delete:            (id)         => api.delete(`/members/${id}`),
  uploadPhoto:       (id, file)   => {
    const form = new FormData()
    form.append('file', file)
    return api.post(`/members/${id}/photo`, form, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
  getByTrainer:      (tid)        => api.get(`/members/trainer/${tid}`),
}

// ── Plans ─────────────────────────────────────────────────────────────────────
export const planAPI = {
  getAll:    ()       => api.get('/plans'),
  getActive: ()       => api.get('/plans/active'),
  getById:   (id)     => api.get(`/plans/${id}`),
  create:    (data)   => api.post('/plans', data),
  update:    (id, d)  => api.put(`/plans/${id}`, d),
  delete:    (id)     => api.delete(`/plans/${id}`),
}

// ── Subscriptions ─────────────────────────────────────────────────────────────
export const subscriptionAPI = {
  getByMember:  (mid)  => api.get(`/subscriptions/member/${mid}`),
  getActive:    (mid)  => api.get(`/subscriptions/member/${mid}/active`),
  getById:      (id)   => api.get(`/subscriptions/${id}`),
  create:       (data) => api.post('/subscriptions', data),
  renew:        (id)   => api.post(`/subscriptions/${id}/renew`),
  cancel:       (id)   => api.patch(`/subscriptions/${id}/cancel`),
}

// ── Payments ──────────────────────────────────────────────────────────────────
export const paymentAPI = {
  getAll:          (params) => api.get('/payments', { params }),
  getByMember:     (mid, params) => api.get(`/payments/member/${mid}`, { params }),
  getById:         (id)     => api.get(`/payments/${id}`),
  record:          (data)   => api.post('/payments', data),
  updateStatus:    (id, status) => api.patch(`/payments/${id}/status`, null, { params: { status } }),
  getTotalRevenue: ()       => api.get('/payments/revenue/total'),
  getMonthlyRevenue: (year) => api.get('/payments/revenue/monthly', { params: { year } }),
  getRecent:       (limit)  => api.get('/payments/recent', { params: { limit } }),
}

// ── Attendance ────────────────────────────────────────────────────────────────
export const attendanceAPI = {
  checkIn:       (mid)    => api.post(`/attendance/checkin/${mid}`),
  checkOut:      (mid)    => api.post(`/attendance/checkout/${mid}`),
  getByMember:   (mid, params) => api.get(`/attendance/member/${mid}`, { params }),
  getToday:      ()       => api.get('/attendance/today'),
  getRange:      (start, end) => api.get('/attendance/range', { params: { start, end } }),
  getVisitCount: (mid)    => api.get(`/attendance/member/${mid}/count`),
  getTodayCount: ()       => api.get('/attendance/today/count'),
  getStats:      (days)   => api.get('/attendance/stats', { params: { days } }),
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const dashboardAPI = {
  getAdmin: () => api.get('/dashboard/admin'),
}

// ── Export ────────────────────────────────────────────────────────────────────
export const exportAPI = {
  attendanceExcel: (start, end) =>
    api.get('/export/attendance/excel', { params: { start, end }, responseType: 'blob' }),
  paymentsPdf: (start, end) =>
    api.get('/export/payments/pdf', { params: { start, end }, responseType: 'blob' }),
}
