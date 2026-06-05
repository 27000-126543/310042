import { Router } from 'express'
import { getDb } from '../database.js'

const router = Router()

router.get('/', (req, res) => {
  try {
    const db = getDb()
    const { building_id } = req.query
    let residents
    if (building_id) {
      residents = db.prepare('SELECT * FROM residents WHERE building_id = ?').all(building_id)
    } else {
      residents = db.prepare('SELECT * FROM residents').all()
    }
    res.json({ success: true, data: residents })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.post('/bind-room', (req, res) => {
  try {
    const db = getDb()
    const { resident_id, building_id, unit_id, room_id } = req.body
    if (!resident_id || !building_id || !unit_id || !room_id) {
      return res.status(400).json({ success: false, error: '参数不完整' })
    }
    const resident = db.prepare('SELECT * FROM residents WHERE id = ?').get(resident_id)
    if (!resident) {
      return res.status(404).json({ success: false, error: '居民不存在' })
    }
    const room = db.prepare('SELECT * FROM rooms WHERE id = ? AND building_id = ?').get(room_id, building_id)
    if (!room) {
      return res.status(404).json({ success: false, error: '房间不存在' })
    }
    db.prepare('UPDATE residents SET building_id = ?, unit_id = ?, room_id = ? WHERE id = ?')
      .run(building_id, unit_id, room_id, resident_id)
    const updated = db.prepare('SELECT * FROM residents WHERE id = ?').get(resident_id)
    res.json({ success: true, data: updated })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.post('/property-fee', (req, res) => {
  try {
    const { area, residentCount } = req.body
    if (!area || !residentCount) {
      return res.status(400).json({ success: false, error: '面积和人数不能为空' })
    }

    const baseRate = 2.0
    let surcharge = 0
    if (residentCount >= 5) surcharge = 1.0
    else if (residentCount >= 3) surcharge = 0.5

    let discount = 0
    if (area < 80) discount = -0.3
    else if (area > 120) discount = 0.2

    const rate = baseRate + surcharge + discount

    const plans = [
      {
        name: '基础方案',
        pricePerSqm: Math.round(rate * 100) / 100,
        monthlyTotal: Math.round(area * rate * 100) / 100,
        description: '包含基础物业服务：公共区域保洁、安保巡逻、绿化养护、垃圾清运',
        recommended: false,
      },
      {
        name: '标准方案',
        pricePerSqm: Math.round(rate * 1.5 * 100) / 100,
        monthlyTotal: Math.round(area * rate * 1.5 * 100) / 100,
        description: '包含基础服务，另加：24小时安保、电梯维保、公共设施维修、社区活动组织',
        recommended: true,
      },
      {
        name: '尊享方案',
        pricePerSqm: Math.round(rate * 2.2 * 100) / 100,
        monthlyTotal: Math.round(area * rate * 2.2 * 100) / 100,
        description: '包含标准服务，另加：专属管家服务、VIP报修通道、入户维修2次/年、代收代寄服务',
        recommended: false,
      },
    ]

    res.json({ success: true, data: plans })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.get('/:id', (req, res) => {
  try {
    const db = getDb()
    const resident = db.prepare('SELECT * FROM residents WHERE id = ?').get(req.params.id)
    if (!resident) {
      return res.status(404).json({ success: false, error: '居民不存在' })
    }
    let room = null
    if (resident.room_id) {
      room = db.prepare('SELECT * FROM rooms WHERE id = ?').get(resident.room_id)
    }
    res.json({ success: true, data: { ...resident, room } })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.put('/:id', (req, res) => {
  try {
    const db = getDb()
    const { name, phone, avatar } = req.body
    const existing = db.prepare('SELECT * FROM residents WHERE id = ?').get(req.params.id)
    if (!existing) {
      return res.status(404).json({ success: false, error: '居民不存在' })
    }
    db.prepare('UPDATE residents SET name = COALESCE(?, name), phone = COALESCE(?, phone), avatar = COALESCE(?, avatar) WHERE id = ?')
      .run(name || null, phone || null, avatar || null, req.params.id)
    const updated = db.prepare('SELECT * FROM residents WHERE id = ?').get(req.params.id)
    res.json({ success: true, data: updated })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

export default router
