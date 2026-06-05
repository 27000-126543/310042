import { Router } from 'express'
import { getDb } from '../database.js'

const router = Router()

const typeSpecialtyMap = {
  plumbing: '水管维修',
  electrical: '电路维修',
  door: '门锁维修',
  elevator: '电梯维修',
  other: null,
}

router.get('/', (req, res) => {
  try {
    const db = getDb()
    const { status, building_id } = req.query
    let query = `
      SELECT ro.*, r.name as resident_name, r.phone as resident_phone, r.building_id
      FROM repair_orders ro
      LEFT JOIN residents r ON ro.resident_id = r.id
      WHERE 1=1
    `
    const params = []
    if (status) {
      query += ' AND ro.status = ?'
      params.push(status)
    }
    if (building_id) {
      query += ' AND r.building_id = ?'
      params.push(building_id)
    }
    query += ' ORDER BY ro.created_at DESC'
    const orders = db.prepare(query).all(...params)
    orders.forEach(o => {
      o.images = JSON.parse(o.images || '[]')
    })
    res.json({ success: true, data: orders })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.get('/:id', (req, res) => {
  try {
    const db = getDb()
    const order = db.prepare('SELECT * FROM repair_orders WHERE id = ?').get(req.params.id)
    if (!order) {
      return res.status(404).json({ success: false, error: '报修单不存在' })
    }
    order.images = JSON.parse(order.images || '[]')
    let worker = null
    if (order.worker_id) {
      worker = db.prepare('SELECT * FROM repair_workers WHERE id = ?').get(order.worker_id)
    }
    const resident = db.prepare('SELECT * FROM residents WHERE id = ?').get(order.resident_id)
    res.json({ success: true, data: { ...order, worker, resident } })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.post('/', (req, res) => {
  try {
    const db = getDb()
    const { resident_id, type, description, images } = req.body
    if (!resident_id || !type || !description) {
      return res.status(400).json({ success: false, error: '参数不完整' })
    }

    const id = 'ro' + Date.now()
    const now = new Date().toISOString()
    const imagesJson = JSON.stringify(images || [])

    const specialty = typeSpecialtyMap[type]
    let worker = null
    let workerId = null
    let workerLat = 0
    let workerLng = 0
    let status = 'pending'
    let assignedAt = ''

    if (specialty) {
      worker = db.prepare(
        'SELECT * FROM repair_workers WHERE specialty = ? ORDER BY rating DESC, completed_jobs DESC LIMIT 1'
      ).get(specialty)
    } else {
      worker = db.prepare(
        'SELECT * FROM repair_workers ORDER BY rating DESC, completed_jobs DESC LIMIT 1'
      ).get()
    }

    if (worker) {
      workerId = worker.id
      workerLat = worker.lat
      workerLng = worker.lng
      status = 'assigned'
      assignedAt = new Date().toISOString()
    }

    db.prepare(
      `INSERT INTO repair_orders (id, resident_id, type, description, images, status, worker_id, worker_lat, worker_lng, created_at, assigned_at, completed_at, rating, rating_comment)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', 0, '')`
    ).run(id, resident_id, type, description, imagesJson, status, workerId, workerLat, workerLng, now, assignedAt)

    const order = db.prepare('SELECT * FROM repair_orders WHERE id = ?').get(id)
    order.images = JSON.parse(order.images || '[]')
    const result = { ...order }
    if (worker) {
      result.worker = worker
    }
    res.status(201).json({ success: true, data: result })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.put('/:id', (req, res) => {
  try {
    const db = getDb()
    const { status, description, type } = req.body
    const existing = db.prepare('SELECT * FROM repair_orders WHERE id = ?').get(req.params.id)
    if (!existing) {
      return res.status(404).json({ success: false, error: '报修单不存在' })
    }
    db.prepare('UPDATE repair_orders SET status = COALESCE(?, status), description = COALESCE(?, description), type = COALESCE(?, type) WHERE id = ?')
      .run(status || null, description || null, type || null, req.params.id)
    const updated = db.prepare('SELECT * FROM repair_orders WHERE id = ?').get(req.params.id)
    updated.images = JSON.parse(updated.images || '[]')
    res.json({ success: true, data: updated })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.put('/:id/complete', (req, res) => {
  try {
    const db = getDb()
    const existing = db.prepare('SELECT * FROM repair_orders WHERE id = ?').get(req.params.id)
    if (!existing) {
      return res.status(404).json({ success: false, error: '报修单不存在' })
    }
    if (existing.status !== 'assigned' && existing.status !== 'in_progress') {
      return res.status(400).json({ success: false, error: '当前状态无法完成' })
    }
    const now = new Date().toISOString()
    db.prepare("UPDATE repair_orders SET status = 'completed', completed_at = ? WHERE id = ?")
      .run(now, req.params.id)
    if (existing.worker_id) {
      db.prepare('UPDATE repair_workers SET completed_jobs = completed_jobs + 1 WHERE id = ?')
        .run(existing.worker_id)
    }
    const updated = db.prepare('SELECT * FROM repair_orders WHERE id = ?').get(req.params.id)
    updated.images = JSON.parse(updated.images || '[]')
    res.json({ success: true, data: updated })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.put('/:id/rate', (req, res) => {
  try {
    const db = getDb()
    const { rating, rating_comment } = req.body
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, error: '评分必须在1-5之间' })
    }
    const existing = db.prepare('SELECT * FROM repair_orders WHERE id = ?').get(req.params.id)
    if (!existing) {
      return res.status(404).json({ success: false, error: '报修单不存在' })
    }
    if (existing.status !== 'completed') {
      return res.status(400).json({ success: false, error: '只能评价已完成的工单' })
    }

    db.prepare('UPDATE repair_orders SET rating = ?, rating_comment = ? WHERE id = ?')
      .run(rating, rating_comment || '', req.params.id)

    if (existing.worker_id) {
      const ratedOrders = db.prepare(
        'SELECT AVG(rating) as avg_rating FROM repair_orders WHERE worker_id = ? AND rating > 0'
      ).get(existing.worker_id)
      const newRating = Math.round(ratedOrders.avg_rating * 10) / 10
      db.prepare('UPDATE repair_workers SET rating = ? WHERE id = ?')
        .run(newRating, existing.worker_id)
    }

    const updated = db.prepare('SELECT * FROM repair_orders WHERE id = ?').get(req.params.id)
    updated.images = JSON.parse(updated.images || '[]')
    res.json({ success: true, data: updated })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

export default router
