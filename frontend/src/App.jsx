import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout/Layout'

// Auth pages
import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'

// Dashboard pages
import AdminDashboard from './pages/dashboard/AdminDashboard'
import TrainerDashboard from './pages/dashboard/TrainerDashboard'
import MemberDashboard from './pages/dashboard/MemberDashboard'

// Member pages
import Members from './pages/members/Members'
import MemberDetail from './pages/members/MemberDetail'
import AddMember from './pages/members/AddMember'

// Plan pages
import Plans from './pages/plans/Plans'

// Subscription pages
import Subscriptions from './pages/subscriptions/Subscriptions'

// Payment pages
import Payments from './pages/payments/Payments'

// Attendance pages
import Attendance from './pages/attendance/Attendance'

// Member-specific pages
import MyAttendance from './pages/member/MyAttendance'
import MyPayments from './pages/member/MyPayments'

// Profile
import Profile from './pages/profile/Profile'
import UserProfile from './pages/auth/UserProfile'
import Approvals from './pages/admin/Approvals'

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Routes>
          <Route path="/login"  element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              {/* Admin routes */}
              <Route path="/dashboard/admin"   element={<ProtectedRoute roles={['ROLE_ADMIN']}><AdminDashboard /></ProtectedRoute>} />
              <Route path="/dashboard/trainer" element={<ProtectedRoute roles={['ROLE_TRAINER']}><TrainerDashboard /></ProtectedRoute>} />
              <Route path="/dashboard/member"  element={<ProtectedRoute roles={['ROLE_MEMBER']}><MemberDashboard /></ProtectedRoute>} />

              <Route path="/members"           element={<Members />} />
              <Route path="/members/add"       element={<AddMember />} />
              <Route path="/members/:id"       element={<MemberDetail />} />

              <Route path="/plans"             element={<Plans />} />
              <Route path="/subscriptions"     element={<Subscriptions />} />
              <Route path="/payments"          element={<Payments />} />
              <Route path="/attendance"        element={<Attendance />} />
              <Route path="/my-attendance"     element={<MyAttendance />} />
              <Route path="/my-payments"       element={<MyPayments />} />
              <Route path="/profile"           element={<Profile />} />
              <Route path="/my-profile"        element={<UserProfile />} />
              <Route path="/approvals"         element={<ProtectedRoute roles={['ROLE_ADMIN']}><Approvals /></ProtectedRoute>} />

              <Route path="/" element={<RoleRedirect />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  )
}

function RoleRedirect() {
  const roles = JSON.parse(localStorage.getItem('roles') || '[]')
  if (roles.includes('ROLE_ADMIN'))   return <Navigate to="/dashboard/admin" replace />
  if (roles.includes('ROLE_TRAINER')) return <Navigate to="/dashboard/trainer" replace />
  return <Navigate to="/dashboard/member" replace />
}
