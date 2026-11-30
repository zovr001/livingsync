import { pool } from '../config/database.js'

// บันทึกว่าค่าใช้จ่ายนี้หารกับใคร (ส่ง members: [] = หารทุกคน)
export async function setSplits(req, res, next) {
  const client = await pool.connect()
  try {
    const members = [
      ...new Set((req.body.members || []).map(name => String(name).trim()).filter(Boolean)),
    ]

    const expense = await client.query(
      'SELECT id FROM expenses WHERE id = $1 AND house_id = $2',
      [req.params.id, req.houseId],
    )
    if (!expense.rowCount) {
      return res.status(404).json({ error: 'ไม่พบค่าใช้จ่ายที่ต้องการ' })
    }

    await client.query('BEGIN')
    await client.query('DELETE FROM expense_splits WHERE expense_id = $1', [req.params.id])
    for (const name of members) {
      await client.query(
        'INSERT INTO expense_splits (expense_id, member_name) VALUES ($1, $2)',
        [req.params.id, name],
      )
    }
    await client.query('COMMIT')

    res.json({ expense_id: Number(req.params.id), members })
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {})
    next(error)
  } finally {
    client.release()
  }
}

// สรุปยอดสุทธิของแต่ละคน และรายการโอนที่ต้องทำให้เคลียร์
export async function getBalances(req, res, next) {
  try {
    const houseId = req.houseId
    const [members, expenses, splits, settlements] = await Promise.all([
      pool.query('SELECT name FROM members WHERE house_id = $1', [houseId]),
      pool.query('SELECT id, amount, paid_by FROM expenses WHERE house_id = $1', [houseId]),
      pool.query(
        `SELECT s.expense_id, s.member_name
         FROM expense_splits s JOIN expenses e ON e.id = s.expense_id
         WHERE e.house_id = $1`,
        [houseId],
      ),
      pool.query(
        'SELECT from_member, to_member, amount FROM settlements WHERE house_id = $1',
        [houseId],
      ),
    ])

    const everyone = members.rows.map(row => row.name)
    const splitMap = new Map()
    for (const row of splits.rows) {
      if (!splitMap.has(row.expense_id)) splitMap.set(row.expense_id, [])
      splitMap.get(row.expense_id).push(row.member_name)
    }

    const net = Object.fromEntries(everyone.map(name => [name, 0]))
    const add = (name, value) => {
      net[name] = (net[name] || 0) + value
    }

    for (const expense of expenses.rows) {
      const amount = Number(expense.amount)
      if (!amount || !expense.paid_by) continue

      const group = splitMap.get(expense.id) || everyone
      if (!group.length) continue

      add(expense.paid_by, amount)
      const share = amount / group.length
      group.forEach(name => add(name, -share))
    }

    for (const item of settlements.rows) {
      add(item.from_member, Number(item.amount))
      add(item.to_member, -Number(item.amount))
    }

    const round = value => Math.round(value * 100) / 100
    const balances = Object.entries(net).map(([name, value]) => ({ name, net: round(value) }))

    const debtors = balances.filter(b => b.net < -0.005).map(b => ({ ...b })).sort((a, b) => a.net - b.net)
    const creditors = balances.filter(b => b.net > 0.005).map(b => ({ ...b })).sort((a, b) => b.net - a.net)
    const transfers = []

    let i = 0
    let j = 0
    while (i < debtors.length && j < creditors.length) {
      const pay = Math.min(-debtors[i].net, creditors[j].net)
      transfers.push({ from: debtors[i].name, to: creditors[j].name, amount: round(pay) })
      debtors[i].net += pay
      creditors[j].net -= pay
      if (-debtors[i].net < 0.005) i++
      if (creditors[j].net < 0.005) j++
    }

    res.json({ balances, transfers })
  } catch (error) {
    next(error)
  }
}

// กดปุ่ม "เคลียร์ยอดแล้ว"
export async function createSettlement(req, res, next) {
  try {
    const { from_member, to_member } = req.body
    const amount = Number(req.body.amount)

    if (!from_member || !to_member || from_member === to_member) {
      return res.status(400).json({ error: 'กรุณาระบุผู้โอนและผู้รับให้ถูกต้อง' })
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ error: 'จำนวนเงินต้องมากกว่า 0' })
    }

    const result = await pool.query(
      'INSERT INTO settlements (from_member, to_member, amount, house_id) VALUES ($1, $2, $3, $4) RETURNING *',
      [from_member, to_member, amount, req.houseId],
    )
    res.status(201).json(result.rows[0])
  } catch (error) {
    next(error)
  }
}