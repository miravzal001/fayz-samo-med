import { allowRequest } from './_rateLimit.js'

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return { url: url.replace(/\/$/, ''), key }
}

export default async function handler(request, response) {
  const config = getSupabaseConfig()
  if (!config) {
    return response.status(503).json({ error: 'Sharhlarni umumiy ko‘rsatish uchun Supabase sozlamalari hali ulanmagan.' })
  }

  const headers = {
    apikey: config.key,
    Authorization: `Bearer ${config.key}`,
    'Content-Type': 'application/json',
  }

  try {
    if (request.method === 'GET') {
      const result = await fetch(`${config.url}/rest/v1/reviews?select=id,name,rating,text,created_at&order=created_at.desc&limit=100`, { headers })
      const data = await result.json()
      if (!result.ok) throw new Error('Supabase reviews query failed')
      return response.status(200).json({ comments: data })
    }

    if (request.method === 'POST') {
      if (!allowRequest(request, 'review-submit', 5, 60 * 60 * 1000)) {
        return response.status(429).json({ error: 'Izoh yuborish limiti tugadi. Keyinroq qayta urinib ko‘ring.' })
      }

      const name = String(request.body?.name || '').trim().slice(0, 60)
      const text = String(request.body?.text || '').trim().slice(0, 1000)
      const rating = Number(request.body?.rating)
      if (!name || !text || !Number.isInteger(rating) || rating < 1 || rating > 5) {
        return response.status(400).json({ error: 'Ism, izoh va 1 dan 5 gacha baho kiriting.' })
      }

      const result = await fetch(`${config.url}/rest/v1/reviews`, {
        method: 'POST',
        headers: { ...headers, Prefer: 'return=representation' },
        body: JSON.stringify({ name, text, rating }),
      })
      const data = await result.json()
      if (!result.ok) throw new Error('Supabase review insert failed')
      return response.status(201).json({ comment: data[0] })
    }

    return response.status(405).json({ error: 'Method not allowed' })
  } catch (error) {
    console.error('Reviews API error:', error.message)
    return response.status(502).json({ error: 'Sharhlar xizmatida vaqtinchalik xatolik. Keyinroq qayta urinib ko‘ring.' })
  }
}
