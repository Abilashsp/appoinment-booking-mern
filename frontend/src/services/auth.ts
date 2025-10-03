import axios from 'axios'

const STORAGE_KEY = 'appointment_user'

export function saveUser(data: any) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function logout() {
  localStorage.removeItem(STORAGE_KEY)
}

export async function login(email: string, password: string) {
  const res = await axios.post('/api/auth/login', { email, password })
  saveUser({ ...res.data.user, token: res.data.token })
  return res.data
}

export async function register(email: string, password: string, name?: string, role?: string) {
  const res = await axios.post('/api/auth/register', { email, password, name, role })
  saveUser({ ...res.data.user, token: res.data.token })
  return res.data
}

export function authHeader() {
  const user = getCurrentUser()
  return user?.token ? { Authorization: `Bearer ${user.token}` } : {}
}
