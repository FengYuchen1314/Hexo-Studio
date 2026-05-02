import { getDb } from './database'

interface CacheEntry {
  content: string
  timestamp: number
}

const memoryCache: Map<string, CacheEntry> = new Map()
const CACHE_TTL = 3600000

export function getCached(name: string): string | null {
  const entry = memoryCache.get(name)
  if (entry && Date.now() - entry.timestamp < CACHE_TTL) {
    return entry.content
  }
  const db = getDb()
  const row = db.prepare('SELECT content FROM caches WHERE name = ?').get(name) as any
  if (row) {
    memoryCache.set(name, { content: row.content, timestamp: Date.now() })
    return row.content
  }
  return null
}

export function setCache(name: string, content: string): void {
  const db = getDb()
  db.prepare('DELETE FROM caches WHERE name = ?').run(name)
  const { v4: uuidv4 } = require('uuid')
  db.prepare('INSERT INTO caches (id, name, content) VALUES (?, ?, ?)').run(uuidv4(), name, content)
  memoryCache.set(name, { content, timestamp: Date.now() })
}

export function deleteCache(name: string): void {
  const db = getDb()
  db.prepare('DELETE FROM caches WHERE name = ?').run(name)
  memoryCache.delete(name)
}

export function deleteAllCaches(): void {
  const db = getDb()
  db.prepare('DELETE FROM caches').run()
  memoryCache.clear()
}

export function getSetting(name: string): string {
  const db = getDb()
  const row = db.prepare('SELECT content FROM settings WHERE name = ?').get(name) as any
  return row ? row.content : ''
}

export function getSettingCached(name: string): string {
  const cached = getCached(`setting_${name}`)
  if (cached) return cached
  const value = getSetting(name)
  setCache(`setting_${name}`, value)
  return value
}

export function saveSetting(name: string, content: string): void {
  const crypto = require('crypto')
  let finalContent = content
  if (name === 'WEBHOOK_APIKEY' && content) {
    finalContent = crypto.createHash('sha256').update(content).digest('hex')
  }
  const db = getDb()
  db.prepare('DELETE FROM settings WHERE name = ?').run(name)
  const { v4: uuidv4 } = require('uuid')
  db.prepare('INSERT INTO settings (id, name, content) VALUES (?, ?, ?)').run(uuidv4(), name, finalContent)
  deleteCache(`setting_${name}`)
}

export function deleteSetting(name: string): void {
  const db = getDb()
  db.prepare('DELETE FROM settings WHERE name = ?').run(name)
  deleteCache(`setting_${name}`)
}

export function getAllSettings(): { name: string; content: string }[] {
  const db = getDb()
  return db.prepare('SELECT name, content FROM settings ORDER BY name').all() as any[]
}
