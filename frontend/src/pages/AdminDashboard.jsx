import { useEffect, useState } from "react"
import api from "../lib/api"
import { useAuth } from "../context/AuthContext"

export default function AdminDashboard() {
  const { logout } = useAuth()

  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  // 🔥 load users
  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const res = await api.get("/admin/users")
      console.log("🔥 USERS:", res.data)
      setUsers(res.data)
    } catch (err) {
      console.log("❌ ERROR:", err.response?.status, err.response?.data)
      alert("Users load failed")
    } finally {
      setLoading(false)
    }
  }

  // ✏️ edit user
  const editUser = async (id) => {
    const name = prompt("New name:")
    const email = prompt("New email:")

    if (!name || !email) return

    try {
      await api.put(`/admin/users/${id}`, { name, email })
      fetchUsers()
    } catch {
      alert("Update failed")
    }
  }

  // ❌ delete user
  const deleteUser = async (id) => {
    if (!confirm("Delete this user?")) return

    try {
      await api.delete(`/admin/users/${id}`)
      fetchUsers()
    } catch {
      alert("Delete failed")
    }
  }

  // 🚪 logout
  const handleLogout = async () => {
    await logout()
    localStorage.removeItem("auth_token")
    window.location.href = "/login"
  }

  if (loading) return <h2>Loading...</h2>

  return (
    <div style={{ padding: 20 }}>
      <h1>👑 Admin Dashboard</h1>

      <button onClick={handleLogout}>Logout</button>

      <h2>Users ({users.length})</h2>

      {users.length === 0 ? (
        <p>No users found</p>
      ) : (
        <table border="1" cellPadding="10" style={{ marginTop: 20 }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  <button onClick={() => editUser(user.id)}>Edit</button>
                  <button
                    onClick={() => deleteUser(user.id)}
                    style={{ marginLeft: 10, color: "red" }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}