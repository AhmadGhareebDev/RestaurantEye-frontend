import { Routes, Route, Navigate } from 'react-router-dom'
import Auth from './features/auth/auth'
import Dashboard from "@/features/dashboard/dashboard"
import Live from "@/features/live/live"
import Reports from "@/features/reports/reports"
import Alerts from "@/features/alerts/alerts"
import Profile from "@/features/profile/profile"
import AppLayout from './layouts/AppLayout'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Auth />} />
      <Route path="/" element={<AppLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/live" element={<Live />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/profile" element={<Profile />} />
      </Route>
    </Routes>
  )
}

export default App
