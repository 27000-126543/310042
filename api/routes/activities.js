import { Router } from 'express'
import { getDb } from '../database.js'

const router = Router()

router.get('/', (req, res) => {
  try {
    const db = getDb()
    const { status } = req.query
    let query = 'SELECT * FROM activities WHERE 1=1'
    const params = []
    if (status) {
      query += ' AND status = ?'
      params.push(status)
    }
    query += ' ORDER BY start_time DESC'
    const activities = db.prepare(query).all(...params)
    res.json({ success: true, data: activities })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.get('/:id', (req, res) => {
  try {
    const db = getDb()
    const activity = db.prepare('SELECT * FROM activities WHERE id = ?').get(req.params.id)
    if (!activity) {
      return res.status(404).json({ success: false, error: '活动不存在' })
    }
    res.json({ success: true, data: activity })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.post('/', (req, res) => {
  try {
    const db = getDb()
    const { title, description, organizer_id, location, start_time, end_time, max_participants } = req.body
    if (!title || !organizer_id || !location || !start_time || !end_time || !max_participants) {
      return res.status(400).json({ success: false, error: '参数不完整' })
    }
    const id = 'act' + Date.now()
    db.prepare(
      'INSERT INTO activities (id, title, description, organizer_id, location, start_time, end_time, max_participants, current_participants, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)'
    ).run(id, title, description || '', organizer_id, location, start_time, end_time, max_participants, 'upcoming')
    const activity = db.prepare('SELECT * FROM activities WHERE id = ?').get(id)
    res.status(201).json({ success: true, data: activity })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.put('/:id', (req, res) => {
  try {
    const db = getDb()
    const { title, description, location, start_time, end_time, max_participants, status } = req.body
    const existing = db.prepare('SELECT * FROM activities WHERE id = ?').get(req.params.id)
    if (!existing) {
      return res.status(404).json({ success: false, error: '活动不存在' })
    }
    db.prepare(
      `UPDATE activities SET title = COALESCE(?, title), description = COALESCE(?, description),
       location = COALESCE(?, location), start_time = COALESCE(?, start_time),
       end_time = COALESCE(?, end_time), max_participants = COALESCE(?, max_participants),
       status = COALESCE(?, status) WHERE id = ?`
    ).run(title || null, description || null, location || null, start_time || null, end_time || null, max_participants || null, status || null, req.params.id)
    const updated = db.prepare('SELECT * FROM activities WHERE id = ?').get(req.params.id)
    res.json({ success: true, data: updated })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.post('/:id/register', (req, res) => {
  try {
    const db = getDb()
    const activity = db.prepare('SELECT * FROM activities WHERE id = ?').get(req.params.id)
    if (!activity) {
      return res.status(404).json({ success: false, error: '活动不存在' })
    }
    if (activity.current_participants >= activity.max_participants) {
      return res.status(400).json({ success: false, error: '活动人数已满' })
    }
    db.prepare('UPDATE activities SET current_participants = current_participants + 1 WHERE id = ?')
      .run(req.params.id)
    const updated = db.prepare('SELECT * FROM activities WHERE id = ?').get(req.params.id)
    res.json({ success: true, data: updated })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.post('/:id/cancel-register', (req, res) => {
  try {
    const db = getDb()
    const activity = db.prepare('SELECT * FROM activities WHERE id = ?').get(req.params.id)
    if (!activity) {
      return res.status(404).json({ success: false, error: '活动不存在' })
    }
    if (activity.current_participants <= 0) {
      return res.status(400).json({ success: false, error: '没有可取消的报名' })
    }
    db.prepare('UPDATE activities SET current_participants = current_participants - 1 WHERE id = ?')
      .run(req.params.id)
    const updated = db.prepare('SELECT * FROM activities WHERE id = ?').get(req.params.id)
    res.json({ success: true, data: updated })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.post('/:id/checkin', (req, res) => {
  try {
    const db = getDb()
    const activity = db.prepare('SELECT * FROM activities WHERE id = ?').get(req.params.id)
    if (!activity) {
      return res.status(404).json({ success: false, error: '活动不存在' })
    }
    if (activity.status !== 'ongoing') {
      return res.status(400).json({ success: false, error: '当前活动状态不可签到' })
    }
    res.json({ success: true, data: { checked_in: true, activity_id: req.params.id } })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.post('/:id/rate', (req, res) => {
  try {
    const db = getDb()
    const { rating, comment } = req.body
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, error: '评分必须在1-5之间' })
    }
    const activity = db.prepare('SELECT * FROM activities WHERE id = ?').get(req.params.id)
    if (!activity) {
      return res.status(404).json({ success: false, error: '活动不存在' })
    }
    if (activity.status !== 'ended') {
      return res.status(400).json({ success: false, error: '只能评价已结束的活动' })
    }
    res.json({ success: true, data: { activity_id: req.params.id, rating, comment: comment || '' } })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

export default router
