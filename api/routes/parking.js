import { Router } from 'express'
import { getDb } from '../database.js'

const router = Router()

router.get('/spots', (req, res) => {
  try {
    const db = getDb()
    const { building_id } = req.query
    let query = 'SELECT * FROM parking_spots WHERE 1=1'
    const params = []
    if (building_id) {
      query += ' AND building_id = ?'
      params.push(building_id)
    }
    query += ' ORDER BY number'
    const spots = db.prepare(query).all(...params)
    res.json({ success: true, data: spots })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.get('/shares', (req, res) => {
  try {
    const db = getDb()
    const { status } = req.query
    let query = 'SELECT * FROM parking_shares WHERE 1=1'
    const params = []
    if (status) {
      query += ' AND status = ?'
      params.push(status)
    }
    query += ' ORDER BY available_from DESC'
    const shares = db.prepare(query).all(...params)
    res.json({ success: true, data: shares })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.post('/shares', (req, res) => {
  try {
    const db = getDb()
    const { owner_id, parking_spot_id, available_from, available_to, price } = req.body
    if (!owner_id || !parking_spot_id || !available_from || !available_to || !price) {
      return res.status(400).json({ success: false, error: '参数不完整' })
    }
    const id = 'psh' + Date.now()
    db.prepare(
      'INSERT INTO parking_shares (id, owner_id, parking_spot_id, available_from, available_to, price, renter_id, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, owner_id, parking_spot_id, available_from, available_to, price, null, 'available')
    db.prepare("UPDATE parking_spots SET status = 'shared' WHERE id = ?").run(parking_spot_id)
    const share = db.prepare('SELECT * FROM parking_shares WHERE id = ?').get(id)
    res.status(201).json({ success: true, data: share })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.put('/shares/:id/rent', (req, res) => {
  try {
    const db = getDb()
    const { renter_id } = req.body
    if (!renter_id) {
      return res.status(400).json({ success: false, error: '租户ID不能为空' })
    }
    const existing = db.prepare('SELECT * FROM parking_shares WHERE id = ?').get(req.params.id)
    if (!existing) {
      return res.status(404).json({ success: false, error: '共享车位不存在' })
    }
    if (existing.status !== 'available') {
      return res.status(400).json({ success: false, error: '该车位不可租用' })
    }
    db.prepare("UPDATE parking_shares SET status = 'rented', renter_id = ? WHERE id = ?")
      .run(renter_id, req.params.id)
    const updated = db.prepare('SELECT * FROM parking_shares WHERE id = ?').get(req.params.id)
    res.json({ success: true, data: updated })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.put('/shares/:id', (req, res) => {
  try {
    const db = getDb()
    const { available_from, available_to, price, status } = req.body
    const existing = db.prepare('SELECT * FROM parking_shares WHERE id = ?').get(req.params.id)
    if (!existing) {
      return res.status(404).json({ success: false, error: '共享车位不存在' })
    }
    db.prepare(
      'UPDATE parking_shares SET available_from = COALESCE(?, available_from), available_to = COALESCE(?, available_to), price = COALESCE(?, price), status = COALESCE(?, status) WHERE id = ?'
    ).run(available_from || null, available_to || null, price || null, status || null, req.params.id)
    const updated = db.prepare('SELECT * FROM parking_shares WHERE id = ?').get(req.params.id)
    res.json({ success: true, data: updated })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.get('/shares/expiring', (req, res) => {
  try {
    const db = getDb()
    const soon = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    const shares = db.prepare(
      "SELECT * FROM parking_shares WHERE status = 'rented' AND available_to <= ? AND available_to > datetime('now')"
    ).all(soon)
    res.json({ success: true, data: shares })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

export default router
