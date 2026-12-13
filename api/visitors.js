import { getAdminPin } from './_adminPin.js'
import { randomUUID } from 'node:crypto'

const visitorFallback = new Map()

function safeEqual(left, right) {
  if (typeof left !== 'string' || typeof right !== 'string' || left.length !== right.length) return false
  let difference = 0
  for (let index = 0; index < left.length; index += 1) difference |= left.charCodeAt(index) ^ right.charCodeAt(index)
  return difference === 0
}

export default async function handler(request, response) {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, '')
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    if (request.method === 'POST') {
      const name = String(request.body?.name || '').trim().slice(0, 60)
      const phone = String(request.body?.phone || '').trim().slice(0, 30)
      if (name.length < 2 || (phone && phone.replace(/\D/g, '').length < 9)) {
        return response.status(400).json({ error: 'Ism va to‘g‘ri telefon raqam kiriting.' })
      }
      const visitor = { id: randomUUID(), name, phone, created_at: new Date().toISOString() }
      visitorFallback.set(visitor.id, visitor)
      return response.status(201).json({ visitor })
    }

    if (request.method === 'GET') {
      const adminPin = getAdminPin()
      if (!safeEqual(String(request.headers['x-admin-pin'] || ''), adminPin)) {
        return response.status(401).json({ error: 'Admin PIN tasdiqlanmadi.' })
      }
      return response.status(200).json({ visitors: [...visitorFallback.values()].reverse() })
    }

    return response.status(405).json({ error: 'Method not allowed' })
  }

  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
  }

  try {
    if (request.method === 'POST') {
      const name = String(request.body?.name || '').trim().slice(0, 60)
      const phone = String(request.body?.phone || '').trim().slice(0, 30)
      if (name.length < 2 || (phone && phone.replace(/\D/g, '').length < 9)) {
        return response.status(400).json({ error: 'Ism va to‘g‘ri telefon raqam kiriting.' })
      }

      const result = await fetch(`${url}/rest/v1/visitors`, {
        method: 'POST',
        headers: { ...headers, Prefer: 'return=representation' },
        body: JSON.stringify({ name, phone }),
      })
      const data = await result.json()
      if (!result.ok) throw new Error('Supabase visitor insert failed')
      return response.status(201).json({ visitor: data[0] })
    }

    if (request.method === 'GET') {
      const adminPin = getAdminPin()
      if (!safeEqual(String(request.headers['x-admin-pin'] || ''), adminPin)) {
        return response.status(401).json({ error: 'Admin PIN tasdiqlanmadi.' })
      }
      const result = await fetch(`${url}/rest/v1/visitors?select=id,name,phone,created_at&order=created_at.desc&limit=500`, { headers })
      const data = await result.json()
      if (!result.ok) throw new Error('Supabase visitors query failed')
      return response.status(200).json({ visitors: data })
    }

    return response.status(405).json({ error: 'Method not allowed' })
  } catch (error) {
    console.error('Visitors API error:', error.message)
    return response.status(502).json({ error: 'Mehmon ma’lumotlarini saqlashda xatolik.' })
  }
}
