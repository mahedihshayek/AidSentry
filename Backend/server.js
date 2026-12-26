import dns from 'node:dns'
dns.setDefaultResultOrder('ipv4first')
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import checkRoutes from './routes/check.js'

const app = express()

app.set('trust proxy', 1)

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
  .filter(Boolean)

app.use(cors({ origin: allowedOrigins }))
app.use(express.json({ limit: '10kb' }))

app.get('/api/health', (req, res) => {
  res.json({ ok: true, db: mongoose.connection.readyState === 1 })
})

app.use('/api', checkRoutes)


app.use((req, res) => {
  res.status(404).json({ error: 'Not found' })
})

app.use((err, req, res, next) => {
  console.error('Request error:', err.message)
  const status = err.status >= 400 && err.status < 500 ? err.status : 500
  res.status(status).json({
    error: status === 500 ? 'Something went wrong. Please try again.' : 'Invalid request.',
  })
})

const PORT = process.env.PORT || 5001

async function start() {
  if (!process.env.MONGODB_URI) {
    console.error('Missing MONGODB_URI in .env')
    process.exit(1)
  }
  await mongoose.connect(process.env.MONGODB_URI)
  console.log('MongoDB connected')
  app.listen(PORT, () => console.log(`API running on port ${PORT}`))
}

start().catch((err) => {
  console.error('Startup failed:', err.message)
  process.exit(1)
})