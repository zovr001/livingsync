const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const TOKEN_KEY = 'livingsync-token'
const HOUSE_KEY = 'livingsync-house'

export const UNAUTHORIZED_EVENT = 'livingsync:unauthorized'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = token => localStorage.setItem(TOKEN_KEY, token)
export const getHouseId = () => localStorage.getItem(HOUSE_KEY)
export const setHouseId = id => localStorage.setItem(HOUSE_KEY, String(id))

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(HOUSE_KEY)
}

// ดักทุกคำขอที่ไปหา /api/... ให้แนบ token และบ้านที่เลือกอยู่
let installed = false

export function installAuthFetch() {
  if (installed) return
  installed = true
  const originalFetch = window.fetch.bind(window)

  window.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url

    let isApi = false
    try {
      isApi = new URL(url, window.location.href).pathname.startsWith('/api/')
    } catch {
      isApi = false
    }
    if (!isApi) return originalFetch(input, init)

    const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined))
    const token = getToken()
    const houseId = getHouseId()

    if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`)
    if (houseId && !headers.has('X-House-Id')) headers.set('X-House-Id', houseId)

    const response = await originalFetch(input, { ...init, headers })

    if (response.status === 401 && token) {
      clearSession()
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
    }
    return response
  }
}

async function call(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'เกิดข้อผิดพลาดในการเชื่อมต่อ')
  return data
}

export const register = body => call('/auth/register', { method: 'POST', body: JSON.stringify(body) })
export const login = body => call('/auth/login', { method: 'POST', body: JSON.stringify(body) })
export const fetchMe = () => call('/auth/me')
export const createHouse = name => call('/houses', { method: 'POST', body: JSON.stringify({ name }) })
export const joinHouse = (code, name) =>
  call('/houses/join', { method: 'POST', body: JSON.stringify({ code, name }) })