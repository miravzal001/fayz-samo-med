import { getAdminPin } from './_adminPin.js'

function safeEqual(left, right) {
  if (typeof left !== 'string' || typeof right !== 'string' || left.length !== right.length) return false
  let difference = 0
  for (let index = 0; index < left.length; index += 1) difference |= left.charCodeAt(index) ^ right.charCodeAt(index)
  return difference === 0
}

function supabaseConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, '')
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  return url && key ? { url, key } : null
}

export default async function handler(request, response) {
  const config = supabaseConfig()
  if (!config) {
    return response.status(503).json({ error: 'Umumiy sozlamalarni saqlash uchun Supabase Vercel’ga ulanmagan.' })
  }

  const headers = {
    apikey: config.key,
    Authorization: `Bearer ${config.key}`,
    'Content-Type': 'application/json',
  }

  try {
    if (request.method === 'GET') {
      const result = await fetch(`${config.url}/rest/v1/site_settings?id=eq.main&select=settings,updated_at&limit=1`, { headers })
      const rows = await result.json()
      if (!result.ok) throw new Error('Supabase settings query failed')
      return response.status(200).json({ settings: rows[0]?.settings || null })
    }

    if (request.method === 'PUT') {
      const suppliedPin = String(request.headers['x-admin-pin'] || '')
      if (!safeEqual(suppliedPin, getAdminPin())) {
        return response.status(401).json({ error: 'Admin PIN tasdiqlanmadi.' })
      }

      const settings = request.body?.settings
      if (!settings || !Array.isArray(settings.doctors) || !Array.isArray(settings.prices) || !settings.clinic) {
        return response.status(400).json({ error: 'Saqlanadigan klinika ma’lumotlari noto‘g‘ri.' })
      }
      if (JSON.stringify(settings).length > 100_000) {
        return response.status(413).json({ error: 'Sozlamalar hajmi juda katta.' })
      }

      const result = await fetch(`${config.url}/rest/v1/site_settings?on_conflict=id`, {
        method: 'POST',
        headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=representation' },
        body: JSON.stringify({ id: 'main', settings, updated_at: new Date().toISOString() }),
      })
      const rows = await result.json()
      if (!result.ok) throw new Error('Supabase settings upsert failed')
      return response.status(200).json({ settings: rows[0]?.settings || settings })
    }

    return response.status(405).json({ error: 'Method not allowed' })
  } catch (error) {
    console.error('Settings API error:', error.message)
    return response.status(502).json({ error: 'Klinika sozlamalarini saqlashda xatolik.' })
  }
}
