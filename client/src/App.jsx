import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import Listings from './pages/Listings'
import Contact from './pages/Contact'
import Maintenance from './pages/Maintenance'
import Login from './pages/Login'
import Register from './pages/Register'
import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminProperties from './pages/admin/AdminProperties'
import AdminTenants from './pages/admin/AdminTenants'
import AdminPayments from './pages/admin/AdminPayments'
import AdminMaintenance from './pages/admin/AdminMaintenance'

function AdminRoute({ children }) {
  return sessionStorage.getItem('loggedIn') === 'true' ? children : <Navigate to="/admin" />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public client pages */}
        <Route path="/" element={<Home />} />
        <Route path="/listings" element={<Listings />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/maintenance" element={<Maintenance />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Admin pages */}
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/properties" element={<AdminRoute><AdminProperties /></AdminRoute>} />
        <Route path="/admin/tenants" element={<AdminRoute><AdminTenants /></AdminRoute>} />
        <Route path="/admin/payments" element={<AdminRoute><AdminPayments /></AdminRoute>} />
        <Route path="/admin/maintenance" element={<AdminRoute><AdminMaintenance /></AdminRoute>} />
      </Routes>
    </BrowserRouter>
  )
}
