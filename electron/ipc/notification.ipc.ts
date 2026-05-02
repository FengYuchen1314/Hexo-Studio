import { ipcMain, BrowserWindow } from 'electron'
import { getDb } from '../services/database'
import { requireAuth } from '../services/auth'
import { v4 as uuidv4 } from 'uuid'

export function registerNotificationHandlers(): void {
  ipcMain.handle('notification:getAll', async () => {
    if (!requireAuth()) return []
    const db = getDb()
    const rows = db.prepare('SELECT * FROM notifications ORDER BY time DESC').all() as any[]
    return rows.map((n: any) => ({
      label: n.label,
      content: n.content,
      timestamp: n.time,
      time: new Date(parseFloat(n.time) * 1000).toLocaleString()
    }))
  })

  ipcMain.handle('notification:delete', async (_event, timestamp: string) => {
    if (!requireAuth()) return
    const db = getDb()
    db.prepare('DELETE FROM notifications WHERE time = ?').run(timestamp)
  })

  ipcMain.handle('notification:clear', async () => {
    if (!requireAuth()) return
    const db = getDb()
    db.prepare('DELETE FROM notifications').run()
  })

  ipcMain.handle('notification:create', async (_event, label: string, content: string) => {
    if (!requireAuth()) return
    const db = getDb()
    const time = String(Date.now() / 1000)
    db.prepare('INSERT INTO notifications (id, time, label, content) VALUES (?, ?, ?, ?)').run(
      uuidv4(), time, label, content
    )
    BrowserWindow.getAllWindows().forEach(w => w.webContents.send('notification:new', { label, content, timestamp: time }))
  })
}
