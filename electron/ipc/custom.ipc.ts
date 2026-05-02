import { ipcMain } from 'electron'
import { getDb } from '../services/database'
import { requireAuth, requireStaff } from '../services/auth'
import { v4 as uuidv4 } from 'uuid'

export function registerCustomHandlers(): void {
  ipcMain.handle('custom:getAll', async () => {
    if (!requireAuth()) return []
    const db = getDb()
    return db.prepare('SELECT name, content FROM custom_fields ORDER BY name').all()
  })

  ipcMain.handle('custom:set', async (_event, name: string, content: string) => {
    if (!requireStaff()) return { status: false, msg: '无权限' }
    try {
      const db = getDb()
      db.prepare('DELETE FROM custom_fields WHERE name = ?').run(name)
      db.prepare('INSERT INTO custom_fields (id, name, content) VALUES (?, ?, ?)').run(uuidv4(), name, content)
      return { status: true, msg: '保存成功' }
    } catch (e: any) {
      return { status: false, msg: `保存失败: ${e.message}` }
    }
  })

  ipcMain.handle('custom:delete', async (_event, name: string) => {
    if (!requireStaff()) return { status: false, msg: '无权限' }
    try {
      const db = getDb()
      db.prepare('DELETE FROM custom_fields WHERE name = ?').run(name)
      return { status: true, msg: '删除成功' }
    } catch (e: any) {
      return { status: false, msg: `删除失败: ${e.message}` }
    }
  })

  ipcMain.handle('custom:new', async (_event, name: string, content: string) => {
    return await ipcMain.emit('custom:set', _event, name, content) as any
  })
}
