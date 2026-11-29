import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import rateLimit from 'express-rate-limit'
import aiDoctorHandler from './api/ai-doctor/chat.js'
import verifyAdminHandler from './api/admin/verify.js'
import commentsHandler from './api/comments.js'
import deleteCommentHandler from './api/comments/[id].js'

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

app.get('/api/health', (_request, response) => response.json({ ok: true }))
app.post('/api/ai-doctor/chat', chatLimiter, aiDoctorHandler)
app.all('/api/admin/verify', verifyAdminHandler)
app.all('/api/comments', commentsHandler)
app.all('/api/comments/:id', deleteCommentHandler)

app.listen(port, () => {
  console.log(`FAYZ SAMO MED API: http://localhost:${port}`)
})
