import { pool } from '../config/database.js'

const ADMIN_ROLE = 'ผู้ดูแลบ้าน'

const resources = {
  members: { table: 'members', fields: ['name', 'email', 'role'] },
  expenses: { table: 'expenses', fields: ['title', 'amount', 'category', 'paid_by', 'expense_date'] },
  chores: { table: 'chores', fields: ['title', 'assigned_to', 'due_date', 'is_done', 'repeat_type', 'rotate'] },
  shopping: { table: 'shopping_items', fields: ['title', 'quantity', 'is_checked'] },
}

const invalidAmount = value => !Number.isFinite(Number(value)) || Number(value) <= 0

export function list(resource) {
  return async (req, res, next) => {
    try {
      const config = resources[resource]
      const result = await pool.query(
        `SELECT * FROM ${config.table} WHERE house_id = $1 ORDER BY id DESC`,
        [req.houseId],
      )
      res.json(result.rows)
    } catch (error) { next(error) }
  }
}

export function create(resource) {
  return async (req, res, next) => {
    try {
      const config = resources[resource]
      if (resource === 'members' && req.member.role !== ADMIN_ROLE) {
        return res.status(403).json({ error: 'เฉพาะผู้ดูแลบ้านเท่านั้นที่เพิ่มสมาชิกได้' })
      }

      const keys = config.fields.filter(key => req.body[key] !== undefined)
      if (!keys.length) return res.status(400).json({ error: 'กรุณาส่งข้อมูลที่ต้องการบันทึก' })
      if (resource === 'expenses' && invalidAmount(req.body.amount)) {
        return res.status(400).json({ error: 'จำนวนเงินต้องมากกว่า 0' })
      }

      const columns = [...keys, 'house_id']
      const values = [...keys.map(key => req.body[key]), req.houseId]
      const placeholders = columns.map((_, index) => `$${index + 1}`)
      const sql = `INSERT INTO ${config.table} (${columns.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING *`
      const result = await pool.query(sql, values)
      res.status(201).json(result.rows[0])
    } catch (error) { next(error) }
  }
}

export function remove(resource) {
  return async (req, res, next) => {
    try {
      const config = resources[resource]

      if (resource === 'members') {
        if (req.member.role !== ADMIN_ROLE) {
          return res.status(403).json({ error: 'เฉพาะผู้ดูแลบ้านเท่านั้นที่ลบสมาชิกได้' })
        }
        if (String(req.member.id) === String(req.params.id)) {
          return res.status(400).json({ error: 'ไม่สามารถลบตัวเองออกจากบ้านได้' })
        }
      }

      const result = await pool.query(
        `DELETE FROM ${config.table} WHERE id = $1 AND house_id = $2 RETURNING *`,
        [req.params.id, req.houseId],
      )

      if (!result.rowCount) {
        return res.status(404).json({ error: 'ไม่พบรายการที่ต้องการลบ' })
      }

      res.json({ message: 'ลบรายการสำเร็จ', data: result.rows[0] })
    } catch (error) {
      next(error)
    }
  }
}

export function update(resource) {
  return async (req, res, next) => {
    try {
      const config = resources[resource]
      const allowedFields = config.fields.filter(key => req.body[key] !== undefined)

      if (!allowedFields.length) {
        return res.status(400).json({ error: 'กรุณาระบุข้อมูลที่ต้องการแก้ไข' })
      }
      if (resource === 'expenses' && req.body.amount !== undefined && invalidAmount(req.body.amount)) {
        return res.status(400).json({ error: 'จำนวนเงินต้องมากกว่า 0' })
      }

      const values = allowedFields.map(key => req.body[key])
      const sets = allowedFields.map((key, index) => `${key} = $${index + 1}`)

      values.push(req.params.id, req.houseId)

      const sql = `
        UPDATE ${config.table}
        SET ${sets.join(', ')}
        WHERE id = $${values.length - 1} AND house_id = $${values.length}
        RETURNING *
      `

      const result = await pool.query(sql, values)

      if (!result.rowCount) {
        return res.status(404).json({ error: 'ไม่พบรายการที่ต้องการแก้ไข' })
      }

      res.json(result.rows[0])
    } catch (error) {
      next(error)
    }
  }
}