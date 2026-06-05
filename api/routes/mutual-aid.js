import { Router } from 'express'
import { getDb } from '../database.js'

const router = Router()

function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

router.get('/', (req, res) => {
  try {
    const db = getDb()
    const { status } = req.query
    let query = 'SELECT * FROM mutual_aid_requests WHERE 1=1'
    const params = []
    if (status) {
      query += ' AND status = ?'
      params.push(status)
    }
    query += ' ORDER BY id'
    const requests = db.prepare(query).all(...params)
    res.json({ success: true, data: requests })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.post('/', (req, res) => {
  try {
    const db = getDb()
    const { publisher_id, title, description, location, points, lat, lng } = req.body
    if (!publisher_id || !title || !description || !location) {
      return res.status(400).json({ success: false, error: '参数不完整' })
    }
    const id = 'ma' + Date.now()
    db.prepare(
      'INSERT INTO mutual_aid_requests (id, publisher_id, title, description, location, points, lat, lng, status, acceptor_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, publisher_id, title, description, location, points || 0, lat || 0, lng || 0, 'open', null)
    const request = db.prepare('SELECT * FROM mutual_aid_requests WHERE id = ?').get(id)
    res.status(201).json({ success: true, data: request })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.put('/:id/accept', (req, res) => {
  try {
    const db = getDb()
    const { acceptor_id } = req.body
    if (!acceptor_id) {
      return res.status(400).json({ success: false, error: '接受者ID不能为空' })
    }
    const existing = db.prepare('SELECT * FROM mutual_aid_requests WHERE id = ?').get(req.params.id)
    if (!existing) {
      return res.status(404).json({ success: false, error: '互助请求不存在' })
    }
    if (existing.status !== 'open') {
      return res.status(400).json({ success: false, error: '该请求已被接受' })
    }
    db.prepare("UPDATE mutual_aid_requests SET status = 'accepted', acceptor_id = ? WHERE id = ?")
      .run(acceptor_id, req.params.id)
    const updated = db.prepare('SELECT * FROM mutual_aid_requests WHERE id = ?').get(req.params.id)
    res.json({ success: true, data: updated })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.put('/:id/complete', (req, res) => {
  try {
    const db = getDb()
    const existing = db.prepare('SELECT * FROM mutual_aid_requests WHERE id = ?').get(req.params.id)
    if (!existing) {
      return res.status(404).json({ success: false, error: '互助请求不存在' })
    }
    if (existing.status !== 'accepted') {
      return res.status(400).json({ success: false, error: '当前状态无法完成' })
    }
    db.prepare("UPDATE mutual_aid_requests SET status = 'completed' WHERE id = ?").run(req.params.id)
    if (existing.acceptor_id && existing.points > 0) {
      db.prepare('UPDATE residents SET points = points + ? WHERE id = ?')
        .run(existing.points, existing.acceptor_id)
    }
    const updated = db.prepare('SELECT * FROM mutual_aid_requests WHERE id = ?').get(req.params.id)
    res.json({ success: true, data: updated })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.get('/:id/recommend', (req, res) => {
  try {
    const db = getDb()
    const request = db.prepare('SELECT * FROM mutual_aid_requests WHERE id = ?').get(req.params.id)
    if (!request) {
      return res.status(404).json({ success: false, error: '互助请求不存在' })
    }

    const residents = db.prepare(
      'SELECT * FROM residents WHERE id != ?'
    ).all(request.publisher_id)

    if (residents.length === 0) {
      return res.json({ success: true, data: [] })
    }

    const maxPoints = Math.max(...residents.map(r => r.points), 1)
    let maxDistance = 0

    const scored = residents.map(r => {
      const distance = haversineDistance(request.lat, request.lng, r.lat, r.lng)
      if (distance > maxDistance) maxDistance = distance
      return { ...r, distance }
    })

    maxDistance = Math.max(maxDistance, 0.001)

    const recommended = scored.map(r => {
      const distanceScore = (1 / r.distance) / (1 / maxDistance)
      const pointsScore = r.points / maxPoints
      const score = 0.6 * distanceScore + 0.4 * pointsScore
      return {
        id: r.id,
        name: r.name,
        phone: r.phone,
        avatar: r.avatar,
        points: r.points,
        distance: Math.round(r.distance * 100) / 100,
        score: Math.round(score * 1000) / 1000,
      }
    })

    recommended.sort((a, b) => b.score - a.score)

    res.json({ success: true, data: recommended.slice(0, 5) })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

export default router
