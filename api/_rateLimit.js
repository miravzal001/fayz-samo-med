const buckets = new Map()

export function allowRequest(request, bucketName, limit, windowMs) {
  const ip = String(request.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim()
  const key = `${bucketName}:${ip}`
  const now = Date.now()
  const recent = (buckets.get(key) || []).filter((timestamp) => now - timestamp < windowMs)
  if (recent.length >= limit) return false
  recent.push(now)
  buckets.set(key, recent)
  return true
}
