import jwt from 'jsonwebtoken'
import { pool } from '../config/database.js'

export const signToken = userId =>
  jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: '7d' })

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null

  if (!token) return res.status(401).json({ error: 'กรุณาเข้าสู่ระบบ' })

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    req.userId = Number(payload.sub)
    next()
  } catch {
    res.status(401).json({ error: 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่' })
  }
}

// ตรวจว่าผู้ใช้เป็นสมาชิกของบ้านที่ระบุใน header X-House-Id จริง
export async function requireHouse(req, res, next) {
  try {
    const houseId = Number(req.headers['x-house-id'])
    if (!Number.isInteger(houseId)) {
      return res.status(400).json({ error: 'กรุณาเลือกบ้านก่อน' })
    }

    const result = await pool.query(
      'SELECT id, name, role FROM members WHERE user_id = $1 AND house_id = $2',
      [req.userId, houseId],
    )
    if (!result.rowCount) {
      return res.status(403).json({ error: 'คุณไม่ได้เป็นสมาชิกของบ้านนี้' })
    }

    req.houseId = houseId
    req.member = result.rows[0]
    next()
  } catch (error) {
    next(error)
  }
}