import crypto from 'node:crypto'
import { pool } from '../config/database.js'

const ADMIN_ROLE = 'ผู้ดูแลบ้าน'
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const newCode = () =>
  'LIV-' + Array.from(crypto.randomBytes(6), byte => CODE_CHARS[byte % CODE_CHARS.length]).join('')

export async function housesOf(userId) {
  const result = await pool.query(
    `SELECT h.id, h.name, h.invite_code, m.role, m.name AS member_name
     FROM members m
     JOIN houses h ON h.id = m.house_id
     WHERE m.user_id = $1
     ORDER BY h.id`,
    [userId],
  )
  return result.rows
}

export async function listHouses(req, res, next) {
  try {
    res.json(await housesOf(req.userId))
  } catch (error) {
    next(error)
  }
}

export async function createHouse(req, res, next) {
  const client = await pool.connect()
  try {
    const name = String(req.body.name || '').trim()
    if (!name) return res.status(400).json({ error: 'กรุณาตั้งชื่อบ้าน' })

    const user = (
      await client.query('SELECT display_name, email FROM users WHERE id = $1', [req.userId])
    ).rows[0]

    await client.query('BEGIN')
    const house = (
      await client.query(
        'INSERT INTO houses (name, invite_code, created_by) VALUES ($1, $2, $3) RETURNING *',
        [name, newCode(), req.userId],
      )
    ).rows[0]

    await client.query(
      'INSERT INTO members (name, email, role, user_id, house_id) VALUES ($1, $2, $3, $4, $5)',
      [user.display_name, user.email, ADMIN_ROLE, req.userId, house.id],
    )
    await client.query('COMMIT')

    res.status(201).json({
      id: house.id,
      name: house.name,
      invite_code: house.invite_code,
      role: ADMIN_ROLE,
      member_name: user.display_name,
    })
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {})
    next(error)
  } finally {
    client.release()
  }
}

export async function joinHouse(req, res, next) {
  try {
    const code = String(req.body.code || '').trim().toUpperCase()
    if (!code) return res.status(400).json({ error: 'กรุณาใส่รหัสเชิญ' })

    const house = (await pool.query('SELECT * FROM houses WHERE invite_code = $1', [code])).rows[0]
    if (!house) return res.status(404).json({ error: 'รหัสเชิญไม่ถูกต้อง' })

    const already = await pool.query(
      'SELECT role, name FROM members WHERE user_id = $1 AND house_id = $2',
      [req.userId, house.id],
    )
    if (already.rowCount) {
      return res.json({
        id: house.id,
        name: house.name,
        invite_code: house.invite_code,
        role: already.rows[0].role,
        member_name: already.rows[0].name,
      })
    }

    const user = (
      await pool.query('SELECT display_name, email FROM users WHERE id = $1', [req.userId])
    ).rows[0]
    const wantedName = String(req.body.name || '').trim() || user.display_name

    const sameName = await pool.query(
      'SELECT id, user_id FROM members WHERE house_id = $1 AND LOWER(name) = LOWER($2)',
      [house.id, wantedName],
    )

    let member
    if (sameName.rowCount && sameName.rows[0].user_id === null) {
      // สมาชิกเดิมที่ยังไม่มีบัญชี: ให้รับสิทธิ์ชื่อนี้
      member = (
        await pool.query(
          'UPDATE members SET user_id = $1, email = COALESCE(email, $2) WHERE id = $3 RETURNING *',
          [req.userId, user.email, sameName.rows[0].id],
        )
      ).rows[0]
    } else if (sameName.rowCount) {
      return res.status(409).json({ error: 'มีสมาชิกชื่อนี้ในบ้านแล้ว กรุณาใช้ชื่ออื่น' })
    } else {
      member = (
        await pool.query(
          `INSERT INTO members (name, email, role, user_id, house_id)
           VALUES ($1, $2, 'สมาชิก', $3, $4) RETURNING *`,
          [wantedName, user.email, req.userId, house.id],
        )
      ).rows[0]
    }

    res.status(201).json({
      id: house.id,
      name: house.name,
      invite_code: house.invite_code,
      role: member.role,
      member_name: member.name,
    })
  } catch (error) {
    next(error)
  }
}