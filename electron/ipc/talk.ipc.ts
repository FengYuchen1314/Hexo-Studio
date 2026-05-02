import { ipcMain } from 'electron'
import { getDb } from '../services/database'
import { requireAuth } from '../services/auth'
import { v4 as uuidv4 } from 'uuid'

export function registerTalkHandlers(): void {
  ipcMain.handle('talk:getAll', async () => {
    if (!requireAuth()) return []
    const db = getDb()
    return db.prepare('SELECT * FROM talks ORDER BY time DESC').all()
  })

  ipcMain.handle('talk:save', async (_event, data: any) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const db = getDb()
      const time = data.time || String(Date.now() / 1000)
      if (data.id) {
        db.prepare('UPDATE talks SET content = ?, tags = ?, time = ?, custom_values = ? WHERE id = ?').run(
          data.content, JSON.stringify(data.tags || []), time, JSON.stringify(data.custom_values || {}), data.id
        )
      } else {
        db.prepare('INSERT INTO talks (id, content, tags, time, like_data, custom_values) VALUES (?, ?, ?, ?, ?, ?)').run(
          uuidv4(), data.content, JSON.stringify(data.tags || []), time, '[]', JSON.stringify(data.custom_values || {})
        )
      }
      return { status: true, msg: '保存成功' }
    } catch (e: any) {
      return { status: false, msg: `保存失败: ${e.message}` }
    }
  })

  ipcMain.handle('talk:delete', async (_event, id: string) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const db = getDb()
      db.prepare('DELETE FROM talks WHERE id = ?').run(id)
      return { status: true, msg: '删除成功' }
    } catch (e: any) {
      return { status: false, msg: `删除失败: ${e.message}` }
    }
  })
}
