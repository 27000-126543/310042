import { Router } from 'express'
import { getDb } from '../database.js'
import crypto from 'crypto'

const router = Router()

function checkExpiry(db) {
  db.prepare(
    "UPDATE visitor_appointments SET status = 'expired' WHERE status = 'pending' AND valid_until < datetime('now')"
  ).run()
}

router.get('/', (req, res) => {
  try {
    const db = getDb()
    checkExpiry(db)
    const { resident_id, status } = req.query
    let query = 'SELECT * FROM visitor_appointments WHERE 1=1'
    const params = []
    if (resident_id) {
      query += ' AND resident_id = ?'
      params.push(resident_id)
    }
    if (status) {
      query += ' AND status = ?'
      params.push(status)
    }
    query += ' ORDER BY valid_until DESC'
    const visitors = db.prepare(query).all(...params)
    res.json({ success: true, data: visitors })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.get('/:id', (req, res) => {
  try {
    const db = getDb()
    checkExpiry(db)
    const visitor = db.prepare('SELECT * FROM visitor_appointments WHERE id = ?').get(req.params.id)
    if (!visitor) {
      return res.status(404).json({ success: false, error: '访客预约不存在' })
    }
    res.json({ success: true, data: visitor })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.post('/', (req, res) => {
  try {
    const db = getDb()
    const { resident_id, visitor_name, visitor_phone, purpose, valid_until } = req.body
    if (!resident_id || !visitor_name || !visitor_phone || !purpose || !valid_until) {
      return res.status(400).json({ success: false, error: '参数不完整' })
    }
    const id = 'va' + Date.now()
    const qr_code = crypto.randomBytes(16).toString('hex')
    db.prepare(
      'INSERT INTO visitor_appointments (id, resident_id, visitor_name, visitor_phone, purpose, qr_code, valid_until, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, resident_id, visitor_name, visitor_phone, purpose, qr_code, valid_until, 'pending')
    const visitor = db.prepare('SELECT * FROM visitor_appointments WHERE id = ?').get(id)
    res.status(201).json({ success: true, data: visitor })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.put('/:id/arrive', (req, res) => {
  try {
    const db = getDb()
    const existing = db.prepare('SELECT * FROM visitor_appointments WHERE id = ?').get(req.params.id)
    if (!existing) {
      return res.status(404).json({ success: false, error: '访客预约不存在' })
    }
    if (existing.status === 'expired') {
      return res.status(400).json({ success: false, error: '预约已过期' })
    }
    if (existing.status === 'arrived') {
      return res.status(400).json({ success: false, error: '访客已到访' })
    }
    db.prepare("UPDATE visitor_appointments SET status = 'arrived' WHERE id = ?").run(req.params.id)
    const updated = db.prepare('SELECT * FROM visitor_appointments WHERE id = ?').get(req.params.id)
    res.json({ success: true, data: updated })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.get('/:id/check', (req, res) => {
  try {
    const db = getDb()
    const visitor = db.prepare('SELECT * FROM visitor_appointments WHERE id = ?').get(req.params.id)
    if (!visitor) {
      return res.status(404).json({ success: false, error: '访客预约不存在' })
    }
    if (visitor.status === 'expired' || new Date(visitor.valid_until) < new Date()) {
      if (visitor.status !== 'expired') {
        db.prepare("UPDATE visitor_appointments SET status = 'expired' WHERE id = ?").run(req.params.id)
      }
      return res.json({ success: true, data: { valid: false, reason: 'expired' } })
    }
    if (visitor.status === 'arrived') {
      return res.json({ success: true, data: { valid: false, reason: 'already_used' } })
    }
    res.json({ success: true, data: { valid: true } })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

export default router
