import { Router } from 'express'
import { getDb } from '../database.js'

const router = Router()

router.get('/stats', (req, res) => {
  try {
    const db = getDb()
    const { building_id } = req.query

    let residentFilter = ''
    let residentParams = []
    if (building_id) {
      residentFilter = ' AND r.building_id = ?'
      residentParams = [building_id]
    }

    const totalRepairs = db.prepare(
      `SELECT COUNT(*) as count FROM repair_orders ro LEFT JOIN residents r ON ro.resident_id = r.id WHERE 1=1${residentFilter}`
    ).get(...residentParams).count

    const completedRepairs = db.prepare(
      `SELECT COUNT(*) as count FROM repair_orders ro LEFT JOIN residents r ON ro.resident_id = r.id WHERE ro.status = 'completed'${residentFilter}`
    ).get(...residentParams).count

    const repairRate = totalRepairs > 0 ? Math.round(completedRepairs / totalRepairs * 100) / 100 : 0

    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)
    const todayEnd = new Date()
    todayEnd.setHours(23, 59, 59, 999)
    const todayVisitors = db.prepare(
      `SELECT COUNT(*) as count FROM visitor_appointments va LEFT JOIN residents r ON va.resident_id = r.id
       WHERE va.valid_until >= ? AND va.valid_until <= ? AND va.status != 'expired'${residentFilter}`
    ).get(todayStart.toISOString(), todayEnd.toISOString(), ...residentParams).count

    const totalSpots = db.prepare('SELECT COUNT(*) as count FROM parking_spots').get().count
    const occupiedSpots = db.prepare("SELECT COUNT(*) as count FROM parking_spots WHERE status = 'occupied'").get().count
    const sharedSpots = db.prepare("SELECT COUNT(*) as count FROM parking_spots WHERE status = 'shared'").get().count
    const parkingUsage = totalSpots > 0 ? Math.round((occupiedSpots + sharedSpots) / totalSpots * 100) / 100 : 0

    const overdueExpresses = db.prepare(
      "SELECT COUNT(*) as count FROM expresses WHERE status = 'overdue'"
    ).get().count

    const repairTrend = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dayStart = new Date(date)
      dayStart.setHours(0, 0, 0, 0)
      const dayEnd = new Date(date)
      dayEnd.setHours(23, 59, 59, 999)
      const count = db.prepare(
        `SELECT COUNT(*) as count FROM repair_orders ro LEFT JOIN residents r ON ro.resident_id = r.id
         WHERE ro.created_at >= ? AND ro.created_at <= ?${residentFilter}`
      ).get(dayStart.toISOString(), dayEnd.toISOString(), ...residentParams).count
      repairTrend.push({
        date: dayStart.toISOString().split('T')[0],
        count,
      })
    }

    const parkingDistribution = {
      occupied: occupiedSpots,
      shared: sharedSpots,
      available: totalSpots - occupiedSpots - sharedSpots,
    }

    const recentRepairs = db.prepare(
      `SELECT ro.*, r.name as resident_name FROM repair_orders ro LEFT JOIN residents r ON ro.resident_id = r.id
       WHERE 1=1${residentFilter} ORDER BY ro.created_at DESC LIMIT 5`
    ).all(...residentParams)
    recentRepairs.forEach(o => {
      o.images = JSON.parse(o.images || '[]')
    })

    const upcomingActivities = db.prepare(
      `SELECT * FROM activities WHERE status IN ('upcoming', 'ongoing') ORDER BY start_time ASC LIMIT 5`
    ).all()

    const overdueExpressList = db.prepare(
      "SELECT * FROM expresses WHERE status = 'overdue' ORDER BY deposited_at ASC"
    ).all()

    res.json({
      success: true,
      data: {
        repair_rate: repairRate,
        today_visitors: todayVisitors,
        parking_usage: parkingUsage,
        overdue_expresses: overdueExpresses,
        repair_trend: repairTrend,
        parking_distribution: parkingDistribution,
        recent_repairs: recentRepairs,
        upcoming_activities: upcomingActivities,
        overdue_express_list: overdueExpressList,
      },
    })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

export default router
