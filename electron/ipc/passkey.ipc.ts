import { ipcMain } from 'electron'
import { getDb } from '../services/database'
import { requireAuth } from '../services/auth'

export function registerPasskeyHandlers(): void {
  ipcMain.handle('passkey:getDevices', async () => {
    if (!requireAuth()) return []
    const db = getDb()
    const rows = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='passkeys'").all()
    if (rows.length === 0) return []
    return db.prepare('SELECT id, name, created_at, last_used, platform FROM passkeys').all()
  })

  ipcMain.handle('passkey:deleteDevice', async (_event, deviceId: string) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const db = getDb()
      db.prepare('DELETE FROM passkeys WHERE id = ?').run(deviceId)
      return { status: true, msg: '删除成功' }
    } catch (e: any) {
      return { status: false, msg: `删除失败: ${e.message}` }
    }
  })

  ipcMain.handle('passkey:renameDevice', async (_event, deviceId: string, name: string) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const db = getDb()
      db.prepare('UPDATE passkeys SET name = ? WHERE id = ?').run(name, deviceId)
      return { status: true, msg: '重命名成功' }
    } catch (e: any) {
      return { status: false, msg: `重命名失败: ${e.message}` }
    }
  })
}
