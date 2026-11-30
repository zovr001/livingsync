const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'เกิดข้อผิดพลาดในการเชื่อมต่อ')
  return data
}

export const createChoreFull = body =>
  request('/chores', { method: 'POST', body: JSON.stringify(body) })

export const completeChore = id =>
  request(`/chores/${id}/complete`, { method: 'POST' })

export const updateRecord = (resource, id, body) =>
  request(`/${resource}/${id}`, { method: 'PUT', body: JSON.stringify(body) })

export const getBalances = () => request('/balances')

export const createSettlement = body =>
  request('/settlements', { method: 'POST', body: JSON.stringify(body) })

export const setExpenseSplits = (id, members) =>
  request(`/expenses/${id}/splits`, { method: 'PUT', body: JSON.stringify({ members }) })