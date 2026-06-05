import express from 'express'
import cors from 'cors'
import { fileURLToPath } from 'url'
import path from 'path'
import { initDatabase } from './database.js'
import { seedData } from './seed.js'
import authRoutes from './routes/auth.js'
import residentRoutes from './routes/residents.js'
import repairRoutes from './routes/repair.js'
import visitorRoutes from './routes/visitors.js'
import expressRoutes from './routes/express.js'
import parkingRoutes from './routes/parking.js'
import mutualAidRoutes from './routes/mutual-aid.js'
import activityRoutes from './routes/activities.js'
import dashboardRoutes from './routes/dashboard.js'
import referenceRoutes from './routes/reference.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const PORT = 3001

const app = express()

app.use(cors({ origin: 'http://localhost:5173' }))
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/residents', residentRoutes)
app.use('/api/repairs', repairRoutes)
app.use('/api/visitors', visitorRoutes)
app.use('/api/expresses', expressRoutes)
app.use('/api/parking', parkingRoutes)
app.use('/api/mutual-aid', mutualAidRoutes)
app.use('/api/activities', activityRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api', referenceRoutes)

const distPath = path.join(__dirname, '..', 'dist')
app.use(express.static(distPath))
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(distPath, 'index.html'))
  }
})

async function start() {
  try {
    initDatabase()
    seedData()
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`)
    })
  } catch (err) {
    console.error('Failed to start server:', err)
    process.exit(1)
  }
}

start()
