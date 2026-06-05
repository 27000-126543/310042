import { Router } from 'express'
import { getDb } from '../database.js'

const router = Router()

router.post('/login', (req, res) => {
  try {
    const { phone, role } = req.body
    if (!phone || !role) {
      return res.status(400).json({ success: false, error: '手机号和角色不能为空' })
    }

    const db = getDb()
    const resident = db.prepare('SELECT * FROM residents WHERE phone = ? AND role = ?').get(phone, role)

    if (!resident) {
      return res.status(401).json({ success: false, error: '用户不存在或角色不匹配' })
    }

    db.prepare(
      "UPDATE visitor_appointments SET status = 'expired' WHERE status = 'pending' AND valid_until < datetime('now')"
    ).run()

    const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()
    db.prepare(
      "UPDATE expresses SET status = 'overdue' WHERE status = 'deposited' AND deposited_at < ?"
    ).run(cutoff)

    res.json({ success: true, data: resident })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

export default router
