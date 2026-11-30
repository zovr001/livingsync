import { pool } from '../config/database.js'

// ทำเครื่องหมายว่างานเสร็จ ถ้าเป็นงานซ้ำรายสัปดาห์ให้สร้างงานรอบถัดไปด้วย
export async function completeChore(req, res, next) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    const current = await client.query(
      'SELECT * FROM chores WHERE id = $1 AND house_id = $2 FOR UPDATE',
      [req.params.id, req.houseId],
    )
    if (!current.rowCount) {
      await client.query('ROLLBACK')
      return res.status(404).json({ error: 'ไม่พบงานบ้านที่ต้องการ' })
    }

    const chore = current.rows[0]
    if (chore.is_done) {
      await client.query('ROLLBACK')
      return res.json({ chore, next: null })
    }

    const done = await client.query('UPDATE chores SET is_done = TRUE WHERE id = $1 RETURNING *', [chore.id])

    let nextChore = null
    if (chore.repeat_type === 'weekly') {
      let assignee = chore.assigned_to
      if (chore.rotate) {
        const members = (
          await client.query('SELECT name FROM members WHERE house_id = $1 ORDER BY id', [req.houseId])
        ).rows.map(row => row.name)
        if (members.length) {
          const index = members.indexOf(chore.assigned_to)
          assignee = members[(index + 1) % members.length]
        }
      }

      const inserted = await client.query(
        `INSERT INTO chores (title, assigned_to, due_date, is_done, repeat_type, rotate, house_id)
         SELECT title, $2, GREATEST(COALESCE(due_date::date, CURRENT_DATE), CURRENT_DATE) + 7,
                FALSE, repeat_type, rotate, house_id
         FROM chores WHERE id = $1
         RETURNING *`,
        [chore.id, assignee],
      )
      nextChore = inserted.rows[0]
    }

    await client.query('COMMIT')
    res.json({ chore: done.rows[0], next: nextChore })
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {})
    next(error)
  } finally {
    client.release()
  }
}