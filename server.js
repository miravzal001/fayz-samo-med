import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import rateLimit from 'express-rate-limit'
import aiDoctorHandler from './api/ai-doctor/chat.js'
import verifyAdminHandler from './api/admin/verify.js'
import commentsHandler from './api/comments.js'
import deleteCommentHandler from './api/comments/[id].js'
import visitorsHandler from './api/visitors.js'
import settingsHandler from './api/settings.js'
import { getAdminPin } from './api/_adminPin.js'
import fs from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'

const app = express()
const port = Number(process.env.PORT || 3001)

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json({ limit: '32kb' }))

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'So‘rovlar soni oshdi. Bir daqiqadan so‘ng qayta urinib ko‘ring.' },
})

const localReviewsFile = path.resolve('data/local-reviews.json')
const localVisitorsFile = path.resolve('data/local-visitors.json')
const localSettingsFile = path.resolve('data/local-settings.json')

async function readLocalSettings() {
  try {
    return JSON.parse(await fs.readFile(localSettingsFile, 'utf8'))
  } catch {
    return null
  }
}

async function writeLocalSettings(settings) {
  await fs.mkdir(path.dirname(localSettingsFile), { recursive: true })
  await fs.writeFile(localSettingsFile, JSON.stringify(settings, null, 2), 'utf8')
}

async function readLocalReviews() {
  try {
    const content = await fs.readFile(localReviewsFile, 'utf8')
    const reviews = JSON.parse(content)
    return Array.isArray(reviews) ? reviews : []
  } catch {
    return []
  }
}

async function writeLocalReviews(reviews) {
  await fs.mkdir(path.dirname(localReviewsFile), { recursive: true })
  await fs.writeFile(localReviewsFile, JSON.stringify(reviews, null, 2), 'utf8')
}

async function readLocalVisitors() {
  try {
    const content = await fs.readFile(localVisitorsFile, 'utf8')
    const visitors = JSON.parse(content)
    return Array.isArray(visitors) ? visitors : []
  } catch {
    return []
  }
}

async function writeLocalVisitors(visitors) {
  await fs.mkdir(path.dirname(localVisitorsFile), { recursive: true })
  await fs.writeFile(localVisitorsFile, JSON.stringify(visitors, null, 2), 'utf8')
}

app.get('/api/health', (_request, response) => response.json({ ok: true }))
app.post('/api/ai-doctor/chat', chatLimiter, aiDoctorHandler)
app.all('/api/settings', async (request, response) => {
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) return settingsHandler(request, response)

  if (request.method === 'GET') return response.json({ settings: await readLocalSettings() })
  if (request.method !== 'PUT') return response.status(405).json({ error: 'Method not allowed' })
  if (String(request.headers['x-admin-pin'] || '') !== getAdminPin()) {
    return response.status(401).json({ error: 'Admin PIN tasdiqlanmadi.' })
  }

  const settings = request.body?.settings
  if (!settings || !Array.isArray(settings.doctors) || !Array.isArray(settings.prices) || !settings.clinic) {
    return response.status(400).json({ error: 'Saqlanadigan klinika ma’lumotlari noto‘g‘ri.' })
  }
  await writeLocalSettings(settings)
  return response.json({ settings })
})
app.all('/api/admin/verify', (request, response) => {
  if (process.env.ADMIN_PIN || process.env.SUPABASE_URL) return verifyAdminHandler(request, response)
  if (request.method !== 'POST') return response.status(405).json({ error: 'Faqat POST so‘rovi qabul qilinadi.' })
  return String(request.body?.pin || '') === '777277591201109245g'
    ? response.json({ authenticated: true })
    : response.status(401).json({ error: 'PIN kod noto‘g‘ri.' })
})
app.all('/api/comments', async (request, response) => {
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) return commentsHandler(request, response)

  if (request.method === 'GET') {
    return response.json({ comments: await readLocalReviews() })
  }

  if (request.method === 'POST') {
    const name = String(request.body?.name || '').trim().slice(0, 60)
    const text = String(request.body?.text || '').trim().slice(0, 1000)
    const rating = Number(request.body?.rating)
    if (!name || !text || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return response.status(400).json({ error: 'Ism, izoh va 1 dan 5 gacha baho kiriting.' })
    }
    const comment = { id: randomUUID(), name, text, rating, created_at: new Date().toISOString() }
    const reviews = await readLocalReviews()
    reviews.unshift(comment)
    await writeLocalReviews(reviews)
    return response.status(201).json({ comment })
  }

  return response.status(405).json({ error: 'Method not allowed' })
})
app.all('/api/visitors', async (request, response) => {
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) return visitorsHandler(request, response)

  if (request.method === 'POST') {
    const name = String(request.body?.name || '').trim().slice(0, 60)
    const phone = String(request.body?.phone || '').trim().slice(0, 30)
    if (name.length < 2 || (phone && phone.replace(/\D/g, '').length < 9)) {
      return response.status(400).json({ error: 'Ism va to‘g‘ri telefon raqam kiriting.' })
    }
    const visitor = { id: randomUUID(), name, phone, created_at: new Date().toISOString() }
    const visitors = await readLocalVisitors()
    visitors.unshift(visitor)
    await writeLocalVisitors(visitors)
    return response.status(201).json({ visitor })
  }

  if (request.method === 'GET') {
    const adminPin = process.env.ADMIN_PIN || '777277591201109245g'
    if (String(request.headers['x-admin-pin'] || '') !== adminPin) {
      return response.status(401).json({ error: 'Admin PIN tasdiqlanmadi.' })
    }
    return response.json({ visitors: await readLocalVisitors() })
  }

  return response.status(405).json({ error: 'Method not allowed' })
})
app.delete('/api/comments/:id', async (request, response) => {
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) return deleteCommentHandler(request, response)
  const adminPin = process.env.ADMIN_PIN || '777277591201109245g'
  if (String(request.headers['x-admin-pin'] || '') !== adminPin) {
    return response.status(401).json({ error: 'Admin PIN tasdiqlanmadi.' })
  }
  const reviews = await readLocalReviews()
  const remaining = reviews.filter((review) => review.id !== request.params.id)
  await writeLocalReviews(remaining)
  return response.json({ deleted: true })
})

app.listen(port, () => {
  console.log(`FAYZ SAMO MED API: http://localhost:${port}`)
})
