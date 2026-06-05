import { Router } from 'express'
import { getDb } from '../database.js'

const router = Router()

function checkOverdue(db) {
  const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()
  const result = db.prepare(
    "UPDATE expresses SET status = 'overdue' WHERE status = 'deposited' AND deposited_at < ?"
  ).run(cutoff)
  return result.changes
}

router.get('/', (req, res) => {
  try {
    const db = getDb()
    checkOverdue(db)
    const { status } = req.query
    let query = 'SELECT * FROM expresses WHERE 1=1'
    const params = []
    if (status) {
      query += ' AND status = ?'
      params.push(status)
    }
    query += ' ORDER BY deposited_at DESC'
    const expresses = db.prepare(query).all(...params)
    res.json({ success: true, data: expresses })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.get('/:id', (req, res) => {
  try {
    const db = getDb()
    checkOverdue(db)
    const express = db.prepare('SELECT * FROM expresses WHERE id = ?').get(req.params.id)
    if (!express) {
      return res.status(404).json({ success: false, error: '快递不存在' })
    }
    res.json({ success: true, data: express })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.post('/', (req, res) => {
  try {
    const db = getDb()
    const { resident_id, courier_name, courier_phone, tracking_no, locker_code } = req.body
    if (!resident_id || !courier_name || !courier_phone || !tracking_no || !locker_code) {
      return res.status(400).json({ success: false, error: '参数不完整' })
    }
    const id = 'ex' + Date.now()
    const now = new Date().toISOString()
    db.prepare(
      'INSERT INTO expresses (id, resident_id, courier_name, courier_phone, tracking_no, locker_code, deposited_at, collected_at, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, resident_id, courier_name, courier_phone, tracking_no, locker_code, now, '', 'deposited')
    const express = db.prepare('SELECT * FROM expresses WHERE id = ?').get(id)
    res.status(201).json({ success: true, data: express })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.put('/:id/collect', (req, res) => {
  try {
    const db = getDb()
    const existing = db.prepare('SELECT * FROM expresses WHERE id = ?').get(req.params.id)
    if (!existing) {
      return res.status(404).json({ success: false, error: '快递不存在' })
    }
    if (existing.status === 'collected') {
      return res.status(400).json({ success: false, error: '快递已取件' })
    }
    const now = new Date().toISOString()
    db.prepare("UPDATE expresses SET status = 'collected', collected_at = ? WHERE id = ?")
      .run(now, req.params.id)
    const updated = db.prepare('SELECT * FROM expresses WHERE id = ?').get(req.params.id)
    res.json({ success: true, data: updated })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.post('/check-overdue', (req, res) => {
  try {
    const db = getDb()
    const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()
    const newlyOverdue = db.prepare(
      "SELECT * FROM expresses WHERE status = 'deposited' AND deposited_at < ?"
    ).all(cutoff)
    const count = checkOverdue(db)
    const result = newlyOverdue.map(item => ({ ...item, notification: true }))
    res.json({ success: true, data: { count, items: result } })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

export default router
