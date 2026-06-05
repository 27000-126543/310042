import { getDb, transaction } from './database.js'

export function seedData() {
  const db = getDb()

  const buildingCount = db.prepare('SELECT COUNT(*) as count FROM buildings').get().count
  if (buildingCount > 0) {
    console.log('Data already seeded, skipping...')
    return
  }

  console.log('Seeding database...')

  const insertBuilding = db.prepare(
    'INSERT INTO buildings (id, name, units, floors) VALUES (?, ?, ?, ?)'
  )
  const insertRoom = db.prepare(
    'INSERT INTO rooms (id, building_id, unit_id, number, area, resident_count) VALUES (?, ?, ?, ?, ?, ?)'
  )
  const insertResident = db.prepare(
    'INSERT INTO residents (id, name, phone, role, building_id, unit_id, room_id, avatar, points, lat, lng) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  )
  const insertWorker = db.prepare(
    'INSERT INTO repair_workers (id, name, phone, specialty, rating, completed_jobs, avatar, lat, lng) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  )
  const insertRepairOrder = db.prepare(
    `INSERT INTO repair_orders (id, resident_id, type, description, images, status, worker_id, worker_lat, worker_lng, created_at, assigned_at, completed_at, rating, rating_comment)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
  const insertVisitor = db.prepare(
    `INSERT INTO visitor_appointments (id, resident_id, visitor_name, visitor_phone, purpose, qr_code, valid_until, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  )
  const insertExpress = db.prepare(
    `INSERT INTO expresses (id, resident_id, courier_name, courier_phone, tracking_no, locker_code, deposited_at, collected_at, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
  const insertParkingSpot = db.prepare(
    'INSERT INTO parking_spots (id, number, building_id, floor, status, owner_id) VALUES (?, ?, ?, ?, ?, ?)'
  )
  const insertParkingShare = db.prepare(
    'INSERT INTO parking_shares (id, owner_id, parking_spot_id, available_from, available_to, price, renter_id, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  )
  const insertMutualAid = db.prepare(
    'INSERT INTO mutual_aid_requests (id, publisher_id, title, description, location, points, lat, lng, status, acceptor_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  )
  const insertActivity = db.prepare(
    'INSERT INTO activities (id, title, description, organizer_id, location, start_time, end_time, max_participants, current_participants, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  )

  transaction(db, () => {
    insertBuilding.run('b1', 'A栋', 3, 18)
    insertBuilding.run('b2', 'B栋', 2, 12)
    insertBuilding.run('b3', 'C栋', 2, 6)

    insertRoom.run('r1', 'b1', 'u1', 'A-1-101', 89.5, 3)
    insertRoom.run('r2', 'b1', 'u1', 'A-1-502', 120.0, 4)
    insertRoom.run('r3', 'b1', 'u2', 'A-2-803', 105.0, 2)
    insertRoom.run('r4', 'b2', 'u1', 'B-1-302', 95.0, 3)
    insertRoom.run('r5', 'b2', 'u2', 'B-2-601', 78.0, 2)
    insertRoom.run('r6', 'b3', 'u1', 'C-1-201', 110.0, 4)
    insertRoom.run('r7', 'b3', 'u1', 'C-1-402', 88.0, 2)
    insertRoom.run('r8', 'b1', 'u3', 'A-3-1201', 135.0, 5)

    insertResident.run('res1', '张经理', '13800000001', 'property_manager', 'b1', 'u1', 'r1',
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20Chinese%20manager%20avatar%20headshot%20minimalist&image_size=square',
      2580, 39.9140, 116.4070)
    insertResident.run('res2', '李大伟', '13800000002', 'building_leader', 'b1', 'u1', 'r2',
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=friendly%20Chinese%20community%20leader%20avatar%20headshot&image_size=square',
      1860, 39.9145, 116.4075)
    insertResident.run('res3', '王秀英', '13800000003', 'resident', 'b1', 'u2', 'r3',
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=kind%20Chinese%20elderly%20woman%20avatar%20headshot&image_size=square',
      620, 39.9135, 116.4068)
    insertResident.run('res4', '赵明远', '13800000004', 'resident', 'b2', 'u1', 'r4',
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=young%20Chinese%20man%20professional%20avatar%20headshot&image_size=square',
      890, 39.9155, 116.4088)
    insertResident.run('res5', '陈丽华', '13800000005', 'resident', 'b2', 'u2', 'r5',
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20middle-aged%20woman%20avatar%20headshot&image_size=square',
      440, 39.9152, 116.4085)
    insertResident.run('res6', '刘建国', '13800000006', 'resident', 'b3', 'u1', 'r6',
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20middle-aged%20man%20avatar%20headshot&image_size=square',
      1120, 39.9130, 116.4060)
    insertResident.run('res7', '孙小美', '13800000007', 'resident', 'b3', 'u1', 'r7',
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=young%20Chinese%20woman%20smiling%20avatar%20headshot&image_size=square',
      730, 39.9128, 116.4058)
    insertResident.run('res8', '周洋', '13800000008', 'building_leader', 'b2', 'u1', 'r4',
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20man%20community%20organizer%20avatar%20headshot&image_size=square',
      1540, 39.9158, 116.4090)

    insertWorker.run('w1', '马师傅', '13900000001', '水管维修', 4.8, 156,
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20plumber%20worker%20avatar%20headshot&image_size=square',
      39.9142, 116.4074)
    insertWorker.run('w2', '刘电工', '13900000002', '电路维修', 4.6, 203,
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20electrician%20worker%20avatar%20headshot&image_size=square',
      39.9155, 116.4088)
    insertWorker.run('w3', '张锁匠', '13900000003', '门锁维修', 4.9, 89,
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20locksmith%20worker%20avatar%20headshot&image_size=square',
      39.9130, 116.4060)
    insertWorker.run('w4', '王电梯工', '13900000004', '电梯维修', 4.5, 67,
      'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20elevator%20technician%20avatar%20headshot&image_size=square',
      39.9168, 116.4095)

    insertRepairOrder.run('ro1', 'res3', 'plumbing', '厨房水龙头漏水严重，已经滴了一整晚，需要尽快维修',
      JSON.stringify(['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=leaking%20kitchen%20faucet%20water%20dripping&image_size=square']),
      'assigned', 'w1', 39.9145, 116.4078,
      '2026-06-03T08:30:00Z', '2026-06-03T09:00:00Z', '', 0, '')
    insertRepairOrder.run('ro2', 'res4', 'electrical', '客厅灯开关失灵，按下没有反应，有时会闪烁',
      JSON.stringify(['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=broken%20light%20switch%20on%20wall&image_size=square']),
      'in_progress', 'w2', 39.9158, 116.4090,
      '2026-06-02T14:20:00Z', '2026-06-02T14:45:00Z', '', 0, '')
    insertRepairOrder.run('ro3', 'res7', 'door', '入户门锁转动困难，钥匙插拔费力，担心哪天打不开',
      JSON.stringify(['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=stuck%20door%20lock%20key%20problem&image_size=square']),
      'pending', null, 0, 0,
      '2026-06-04T10:15:00Z', '', '', 0, '')
    insertRepairOrder.run('ro4', 'res5', 'elevator', 'B栋2单元电梯运行时有异响，且偶尔停层不准确',
      JSON.stringify([]),
      'completed', 'w4', 0, 0,
      '2026-05-28T09:00:00Z', '2026-05-28T09:30:00Z', '2026-05-28T16:00:00Z', 5, '维修很专业，电梯现在运行正常，非常满意！')
    insertRepairOrder.run('ro5', 'res6', 'plumbing', '卫生间马桶冲水不畅，疑似管道堵塞',
      JSON.stringify(['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=clogged%20toilet%20bathroom%20plumbing%20issue&image_size=square']),
      'pending', null, 0, 0,
      '2026-06-04T07:45:00Z', '', '', 0, '')

    insertVisitor.run('va1', 'res2', '李小红', '13711112222', '家庭聚会', 'QR-VA1-20260604', '2026-06-04T18:00:00Z', 'pending')
    insertVisitor.run('va2', 'res4', '赵父', '13722223333', '探亲', 'QR-VA2-20260603', '2026-06-03T20:00:00Z', 'arrived')
    insertVisitor.run('va3', 'res7', '孙明', '13733334444', '送家具', 'QR-VA3-20260601', '2026-06-01T14:00:00Z', 'expired')
    insertVisitor.run('va4', 'res6', '刘芳', '13744445555', '朋友拜访', 'QR-VA4-20260605', '2026-06-05T12:00:00Z', 'pending')

    insertExpress.run('ex1', 'res3', '顺丰速运', '13600001111', 'SF1234567890', 'A-12', '2026-06-04T09:30:00Z', '', 'deposited')
    insertExpress.run('ex2', 'res4', '京东快递', '13600002222', 'JD9876543210', 'B-05', '2026-06-03T14:20:00Z', '2026-06-03T18:45:00Z', 'collected')
    insertExpress.run('ex3', 'res7', '中通快递', '13600003333', 'ZT2024060301', 'C-08', '2026-06-01T10:00:00Z', '', 'overdue')
    insertExpress.run('ex4', 'res2', '韵达快递', '13600004444', 'YD2024060201', 'A-19', '2026-06-02T11:30:00Z', '', 'overdue')
    insertExpress.run('ex5', 'res5', '圆通速递', '13600005555', 'YT2024060401', 'B-11', '2026-06-04T08:15:00Z', '', 'deposited')
    insertExpress.run('ex6', 'res6', '极兔速递', '13600006666', 'JT2024053101', 'C-03', '2026-05-31T16:00:00Z', '', 'overdue')

    insertParkingSpot.run('ps1', 'A-01', 'b1', -1, 'occupied', 'res2')
    insertParkingSpot.run('ps2', 'A-02', 'b1', -1, 'shared', 'res1')
    insertParkingSpot.run('ps3', 'A-03', 'b1', -1, 'available', null)
    insertParkingSpot.run('ps4', 'B-01', 'b2', -1, 'occupied', 'res4')
    insertParkingSpot.run('ps5', 'B-02', 'b2', -1, 'shared', 'res8')
    insertParkingSpot.run('ps6', 'B-03', 'b2', -1, 'available', null)
    insertParkingSpot.run('ps7', 'C-01', 'b3', -1, 'occupied', 'res6')
    insertParkingSpot.run('ps8', 'C-02', 'b3', -1, 'available', null)

    insertParkingShare.run('psh1', 'res1', 'ps2', '2026-06-05T08:00:00Z', '2026-06-05T20:00:00Z', 30, null, 'available')
    insertParkingShare.run('psh2', 'res8', 'ps5', '2026-06-04T07:00:00Z', '2026-06-04T22:00:00Z', 25, 'res5', 'rented')
    insertParkingShare.run('psh3', 'res2', 'ps1', '2026-05-20T08:00:00Z', '2026-05-20T20:00:00Z', 35, 'res3', 'expired')

    insertMutualAid.run('ma1', 'res3', '帮忙搬家具上楼', '新买了一个书柜，需要两个人帮忙从楼下搬到5楼，大约需要20分钟', 'A栋1单元楼下', 50, 39.9135, 116.4068, 'open', null)
    insertMutualAid.run('ma2', 'res4', '代取快递', '今天加班到很晚，帮忙取一下B栋快递柜的快递，柜号B-05', 'B栋快递柜', 20, 39.9155, 116.4088, 'accepted', 'res8')
    insertMutualAid.run('ma3', 'res7', '照看猫咪两天', '周末出差，需要有人帮忙照看家里的猫咪，喂食铲屎即可', 'C栋1单元402', 100, 39.9128, 116.4058, 'open', null)
    insertMutualAid.run('ma4', 'res6', '拼车去地铁站', '每天早上8点从C栋出发去地铁站，有车可搭2人，费用分摊', 'C栋楼下', 15, 39.9130, 116.4060, 'completed', 'res5')
    insertMutualAid.run('ma5', 'res2', '帮忙组装书桌', '网购了一个书桌需要组装，说明书比较复杂，希望有经验的人帮忙', 'A栋1单元502', 80, 39.9145, 116.4075, 'open', null)

    insertActivity.run('act1', '社区端午节包粽子活动', '邀请社区居民一起包粽子，感受传统文化，材料由物业提供，包好的粽子可以带回家', 'res1', '社区活动中心', '2026-06-07T09:00:00Z', '2026-06-07T12:00:00Z', 50, 38, 'upcoming')
    insertActivity.run('act2', '亲子手工DIY课堂', '亲子手工制作活动，适合3-10岁儿童和家长一起参加，制作创意手工品', 'res8', 'B栋一楼大厅', '2026-06-04T14:00:00Z', '2026-06-04T16:30:00Z', 30, 25, 'ongoing')
    insertActivity.run('act3', '社区春季义务植树', '在社区绿化带种植花草树木，美化小区环境，志愿者可获得积分奖励', 'res1', '社区中心花园', '2026-05-20T08:00:00Z', '2026-05-20T11:00:00Z', 40, 40, 'ended')
  })

  console.log('Database seeded successfully')
}
