import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminRoute, Layout, PrivateRoute } from './presentation/components/Layout'
import { AdminPage } from './presentation/pages/AdminPage'
import { NotificationsPage } from './presentation/pages/NotificationsPage'
import { SearchPage } from './presentation/pages/SearchPage'
import { SignUpPage } from './presentation/pages/SignUpPage'
import { LoginPage } from './presentation/pages/LoginPage'
import { ProfilePage } from './presentation/pages/ProfilePage'
import { MatchPage } from './presentation/pages/MatchPage'
import { CalendarPage } from './presentation/pages/CalendarPage'
import { NewMatchPage } from './presentation/pages/NewMatchPage'

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<SearchPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/sign-up" element={<SignUpPage />} />
        <Route path="/matches/new" element={<PrivateRoute><NewMatchPage /></PrivateRoute>} />
        <Route path="/matches/:id" element={<MatchPage />} />
        <Route path="/calendar" element={<PrivateRoute><CalendarPage /></PrivateRoute>} />
        <Route path="/notifications" element={<PrivateRoute><NotificationsPage /></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
        <Route path="/admin/users" element={<AdminRoute><AdminPage /></AdminRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
