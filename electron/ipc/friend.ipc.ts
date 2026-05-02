import { ipcMain } from 'electron'
import { getDb } from '../services/database'
import { requireAuth } from '../services/auth'
import { v4 as uuidv4 } from 'uuid'

export function registerFriendHandlers(): void {
  ipcMain.handle('friend:getAll', async () => {
    if (!requireAuth()) return []
    const db = getDb()
    return db.prepare('SELECT * FROM friends ORDER BY time DESC').all()
  })

  ipcMain.handle('friend:add', async (_event, data: any) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const db = getDb()
      const time = String(Date.now() / 1000)
      db.prepare('INSERT INTO friends (id, name, url, imageUrl, time, description, status) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
        uuidv4(), data.name, data.url, data.image || '', time, data.description || '', data.status !== undefined ? (data.status ? 1 : 0) : 1
      )
      return { status: true, msg: '添加成功', time }
    } catch (e: any) {
      return { status: false, msg: `添加失败: ${e.message}` }
    }
  })

  ipcMain.handle('friend:edit', async (_event, data: any) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const db = getDb()
      db.prepare('UPDATE friends SET name = ?, url = ?, imageUrl = ?, description = ?, status = ? WHERE time = ?').run(
        data.name, data.url, data.image || '', data.description || '', data.status !== undefined ? (data.status ? 1 : 0) : 1, data.time
      )
      return { status: true, msg: '编辑成功' }
    } catch (e: any) {
      return { status: false, msg: `编辑失败: ${e.message}` }
    }
  })

  ipcMain.handle('friend:delete', async (_event, time: string) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const db = getDb()
      db.prepare('DELETE FROM friends WHERE time = ?').run(time)
      return { status: true, msg: '删除成功' }
    } catch (e: any) {
      return { status: false, msg: `删除失败: ${e.message}` }
    }
  })

  ipcMain.handle('friend:clean', async () => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const db = getDb()
      db.prepare('DELETE FROM friends WHERE status = 0').run()
      return { status: true, msg: '清理成功' }
    } catch (e: any) {
      return { status: false, msg: `清理失败: ${e.message}` }
    }
  })
}
