import { allowRequest } from '../_rateLimit.js'

function safeEqual(left, right) {
  if (typeof left !== 'string' || typeof right !== 'string' || left.length !== right.length) return false
  let difference = 0
  for (let index = 0; index < left.length; index += 1) difference |= left.charCodeAt(index) ^ right.charCodeAt(index)
  return difference === 0
}

export default function handler(request, response) {
  if (request.method !== 'POST') return response.status(405).json({ error: 'Faqat POST so‘rovi qabul qilinadi.' })
  if (!allowRequest(request, 'admin-pin', 5, 15 * 60 * 1000)) {
    return response.status(429).json({ error: 'Urinishlar soni oshdi. 15 daqiqadan so‘ng qayta urinib ko‘ring.' })
  }
  const pin = process.env.ADMIN_PIN
  if (!pin) return response.status(503).json({ error: 'Admin kirishi serverda sozlanmagan.' })
  if (!safeEqual(String(request.body?.pin || ''), pin)) return response.status(401).json({ error: 'PIN kod noto‘g‘ri.' })
  return response.status(200).json({ authenticated: true })
}
