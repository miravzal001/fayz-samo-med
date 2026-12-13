import { allowRequest } from '../_rateLimit.js'
import { getAdminPin } from '../../_adminPin.js'

function safeEqual(left, right) {
  if (typeof left !== 'string' || typeof right !== 'string' || left.length !== right.length) return false
  let difference = 0
  for (let index = 0; index < left.length; index += 1) difference |= left.charCodeAt(index) ^ right.charCodeAt(index)
  return difference === 0
}

export default async function handler(request, response) {
  if (request.method !== 'DELETE') return response.status(405).json({ error: 'Faqat DELETE so‘rovi qabul qilinadi.' })
  if (!allowRequest(request, 'review-delete', 20, 60 * 60 * 1000)) {
    return response.status(429).json({ error: 'O‘chirish limiti tugadi. Keyinroq qayta urinib ko‘ring.' })
  }

  const adminPin = getAdminPin()
  if (!safeEqual(String(request.headers['x-admin-pin'] || ''), adminPin)) {
    return response.status(401).json({ error: 'Admin PIN tasdiqlanmadi.' })
  }

  const url = process.env.SUPABASE_URL?.replace(/\/$/, '')
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return response.status(503).json({ error: 'Sharhlar bazasi sozlanmagan.' })

  try {
    const commentId = request.params?.id || request.query?.id
    if (!commentId) return response.status(400).json({ error: 'Izoh identifikatori topilmadi.' })

    const result = await fetch(`${url}/rest/v1/reviews?id=eq.${encodeURIComponent(commentId)}`, {
      method: 'DELETE',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        Prefer: 'return=minimal',
      },
    })
    if (!result.ok) throw new Error('Supabase review delete failed')
    return response.status(200).json({ deleted: true })
  } catch (error) {
    console.error('Review deletion failed:', error.message)
    return response.status(502).json({ error: 'Sharhni o‘chirib bo‘lmadi. Qayta urinib ko‘ring.' })
  }
}
