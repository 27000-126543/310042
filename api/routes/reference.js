import { Router } from 'express'
import { getDb } from '../database.js'

const router = Router()

router.get('/buildings', (req, res) => {
  try {
    const db = getDb()
    const buildings = db.prepare('SELECT * FROM buildings').all()
    res.json({ success: true, data: buildings })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.get('/rooms', (req, res) => {
  try {
    const db = getDb()
    const { building_id } = req.query
    let rooms
    if (building_id) {
      rooms = db.prepare('SELECT * FROM rooms WHERE building_id = ?').all(building_id)
    } else {
      rooms = db.prepare('SELECT * FROM rooms').all()
    }
    res.json({ success: true, data: rooms })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.get('/workers', (req, res) => {
  try {
    const db = getDb()
    const workers = db.prepare('SELECT * FROM repair_workers ORDER BY rating DESC').all()
    res.json({ success: true, data: workers })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

export default router
