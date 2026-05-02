import { ipcMain } from 'electron'
import { getDb } from '../services/database'
import { requireAuth, requireStaff } from '../services/auth'

export function registerMigrateHandlers(): void {
  ipcMain.handle('migrate:export', async () => {
    if (!requireStaff()) return { status: false, msg: '无权限' }
    try {
      const db = getDb()
      const data: any = {}
      data.settings = db.prepare('SELECT name, content FROM settings').all()
      data.images = db.prepare('SELECT name, url, size, date, type, deleteConfig FROM images').all()
      data.friends = db.prepare('SELECT name, url, imageUrl, time, description, status FROM friends').all()
      data.notifications = db.prepare('SELECT time, label, content FROM notifications').all()
      data.custom = db.prepare('SELECT name, content FROM custom_fields').all()
      data.uv = db.prepare('SELECT ip FROM statistic_uv').all()
      data.pv = db.prepare('SELECT url, number FROM statistic_pv').all()
      data.talks = db.prepare('SELECT content, tags, time, like_data as "like" FROM talks').all()
      data.posts = db.prepare('SELECT title, path, status, front_matter, date, filename FROM posts').all()
      return { status: true, data }
    } catch (e: any) {
      return { status: false, msg: `导出失败: ${e.message}` }
    }
  })

  ipcMain.handle('migrate:import', async (_event, type: string, importData: any) => {
    if (!requireStaff()) return { status: false, msg: '无权限' }
    try {
      const db = getDb()
      const importMap: Record<string, { table: string; fields: string[]; values: (item: any) => any[] }> = {
        settings: { table: 'settings', fields: ['id', 'name', 'content'], values: (i: any) => [require('uuid').v4(), i.name, i.content] },
        images: { table: 'images', fields: ['id', 'name', 'url', 'size', 'date', 'type', 'deleteConfig'], values: (i: any) => [require('uuid').v4(), i.name, i.url, i.size, i.date, i.type, i.deleteConfig] },
        friends: { table: 'friends', fields: ['id', 'name', 'url', 'imageUrl', 'time', 'description', 'status'], values: (i: any) => [require('uuid').v4(), i.name, i.url, i.imageUrl, i.time, i.description, i.status] },
        notifications: { table: 'notifications', fields: ['id', 'time', 'label', 'content'], values: (i: any) => [require('uuid').v4(), i.time, i.label, i.content] },
        custom: { table: 'custom_fields', fields: ['id', 'name', 'content'], values: (i: any) => [require('uuid').v4(), i.name, i.content] },
        uv: { table: 'statistic_uv', fields: ['id', 'ip'], values: (i: any) => [require('uuid').v4(), i.ip] },
        pv: { table: 'statistic_pv', fields: ['id', 'url', 'number'], values: (i: any) => [require('uuid').v4(), i.url, i.number] },
        talks: { table: 'talks', fields: ['id', 'content', 'tags', 'time', 'like_data', 'custom_values'], values: (i: any) => [require('uuid').v4(), i.content, i.tags || '[]', i.time, i.like || '[]', '{}'] },
        posts: { table: 'posts', fields: ['id', 'title', 'filename', 'path', 'date', 'front_matter', 'status'], values: (i: any) => [require('uuid').v4(), i.title, i.filename, i.path, i.date, i.front_matter, i.status] }
      }
      const config = importMap[type]
      if (!config) return { status: false, msg: '未知导入类型' }
      db.prepare(`DELETE FROM ${config.table}`).run()
      const insert = db.prepare(`INSERT INTO ${config.table} (${config.fields.join(',')}) VALUES (${config.fields.map(() => '?').join(',')})`)
      const tx = db.transaction(() => {
        for (const item of importData) {
          insert.run(...config.values(item))
        }
      })
      tx()
      return { status: true, msg: '导入成功' }
    } catch (e: any) {
      return { status: false, msg: `导入失败: ${e.message}` }
    }
  })
}
