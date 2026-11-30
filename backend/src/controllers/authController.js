import bcrypt from 'bcryptjs'
import { pool } from '../config/database.js'
import { signToken } from '../middleware/auth.js'
import { housesOf } from './houseController.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const toUser = row => ({ id: row.id, email: row.email, name: row.display_name })

export async function register(req, res, next) {
  try {
    const name = String(req.body.name || '').trim()
    const email = String(req.body.email || '').trim().toLowerCase()
    const password = String(req.body.password || '')

    if (!name) return res.status(400).json({ error: 'กรุณาใส่ชื่อที่ใช้แสดง' })
    if (!EMAIL_PATTERN.test(email)) return res.status(400).json({ error: 'รูปแบบอีเมลไม่ถูกต้อง' })
    if (password.length < 8) {
      return res.status(400).json({ error: 'รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร' })
    }

    const hash = await bcrypt.hash(password, 10)
    const result = await pool.query(
      'INSERT INTO users (email, password_hash, display_name) VALUES ($1, $2, $3) RETURNING id, email, display_name',
      [email, hash, name],
    )
    const user = toUser(result.rows[0])
    res.status(201).json({ token: signToken(user.id), user, houses: [] })
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'อีเมลนี้ถูกใช้สมัครแล้ว' })
    }
    next(error)
  }
}

export async function login(req, res, next) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const password = String(req.body.password || '')

    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email])
    const row = result.rows[0]
    const ok = row && (await bcrypt.compare(password, row.password_hash))

    if (!ok) return res.status(401).json({ error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' })

    const user = toUser(row)
    res.json({ token: signToken(user.id), user, houses: await housesOf(user.id) })
  } catch (error) {
    next(error)
  }
}

export async function me(req, res, next) {
  try {
    const result = await pool.query(
      'SELECT id, email, display_name FROM users WHERE id = $1',
      [req.userId],
    )
    if (!result.rowCount) return res.status(401).json({ error: 'ไม่พบบัญชีผู้ใช้' })

    res.json({ user: toUser(result.rows[0]), houses: await housesOf(req.userId) })
  } catch (error) {
    next(error)
  }
}