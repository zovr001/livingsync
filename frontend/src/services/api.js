const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// วันที่ปัจจุบันตามเวลาเครื่อง (รูปแบบ YYYY-MM-DD)
// ไม่ใช้ toISOString() เพราะเป็นเวลา UTC ทำให้วันที่ช่วงเที่ยงคืนถึง 7 โมงเช้าของไทยเพี้ยนไป 1 วัน
export const todayLocal = () => {
  const now = new Date()
  const pad = number => String(number).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.error || data.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ API')
  }

  return data
}

export const getMembers = () => apiRequest('/members')
export const getExpenses = () => apiRequest('/expenses')
export const getChores = () => apiRequest('/chores')
export const getShopping = () => apiRequest('/shopping')

export const createMember = (item) =>
  apiRequest('/members', {
    method: 'POST',
    body: JSON.stringify({
      name: item.name,
      email: item.email || null,
      role: item.role || 'สมาชิก',
    }),
  })

export const createShoppingItem = (item) =>
  apiRequest('/shopping', {
    method: 'POST',
    body: JSON.stringify(item),
  })

export const updateShoppingItem = (id, updates) =>
  apiRequest(`/shopping/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  })

export const deleteExpense = (id) =>
  apiRequest(`/expenses/${id}`, { method: 'DELETE' })

export const deleteChore = (id) =>
  apiRequest(`/chores/${id}`, { method: 'DELETE' })

export const deleteShoppingItem = (id) =>
  apiRequest(`/shopping/${id}`, { method: 'DELETE' })

export const deleteMember = (id) =>
  apiRequest(`/members/${id}`, { method: 'DELETE' })

export const createExpense = (item) =>
  apiRequest('/expenses', {
    method: 'POST',
    body: JSON.stringify({
      title: item.title,
      amount: Number(item.amount),
      category: item.category || 'รายการทั่วไป',
      paid_by: item.paidBy,
      expense_date: item.expenseDate || todayLocal(),
    }),
  })

export const createChore = (item) =>
  apiRequest('/chores', {
    method: 'POST',
    body: JSON.stringify({
      title: item.title,
      assigned_to: item.assignee,
      due_date: item.dueDate || todayLocal(),
      is_done: Boolean(item.done),
    }),
  })

export const updateChore = (id, updates) =>
  apiRequest(`/chores/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({
      is_done: updates.done,
    }),
  })