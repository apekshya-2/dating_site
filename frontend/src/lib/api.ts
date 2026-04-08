import axios from "axios"

const tokenKey = "auth_token"

// 🔑 token helpers
export const getStoredToken = () => localStorage.getItem(tokenKey)

export const setStoredToken = (token) => {
  if (token) {
    localStorage.setItem(tokenKey, token)
  } else {
    localStorage.removeItem(tokenKey)
  }
}

// 🌐 axios instance
const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000"}/api`,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
})

// 🔐 attach token automatically
api.interceptors.request.use((config) => {
  const token = getStoredToken()

  console.log("TOKEN:", token)

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// ❌ auto logout if token invalid
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      setStoredToken(null)
      window.location.href = "/login"
    }
    return Promise.reject(err)
  }
)

export default api