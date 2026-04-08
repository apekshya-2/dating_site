import { Navigate, useLocation } from "react-router-dom"
import { useAuth } from "../context/AuthContext"

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  // ⏳ loading
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  // 👑 admin protection
  if (location.pathname.startsWith("/admin")) {
    if (!user) return <Navigate to="/login" />
    if (user.role !== "admin") return <Navigate to="/" />
    return children
  }

  // 🔐 normal user protection
  if (!user) {
    return <Navigate to="/login" />
  }

  return children
}