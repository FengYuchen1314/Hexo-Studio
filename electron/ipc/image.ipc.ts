import { ipcMain } from 'electron'
import { getImageProvider } from '../services/image'
import { getDb } from '../services/database'
import { requireAuth } from '../services/auth'
import { v4 as uuidv4 } from 'uuid'
import * as fs from 'fs'
import * as path from 'path'
import * as os from 'os'

export function registerImageHandlers(): void {
  ipcMain.handle('image:upload', async (_event, data: { file: string; name: string; type: string }) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    const provider = getImageProvider()
    if (!provider) return { status: false, msg: '未配置图床，请在图床配置中设置' }
    
    try {
      let filePath = data.file
      
      // 如果是 base64 数据（从粘贴上传），保存到临时文件
      if (!fs.existsSync(data.file)) {
        const tempDir = os.tmpdir()
        filePath = path.join(tempDir, data.name)
        const buffer = Buffer.from(data.file, 'base64')
        fs.writeFileSync(filePath, buffer)
      }
      
      const result = await provider.upload(filePath, data.name, data.type)
      
      // 清理临时文件
      if (!fs.existsSync(data.file) && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath)
      }
      
      if (result.status) {
        const db = getDb()
        db.prepare('INSERT INTO images (id, name, url, size, date, type, deleteConfig) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
          uuidv4(), data.name, result.url || '', '0', String(Date.now() / 1000), data.type, result.deleteConfig || '{}'
        )
      }
      return result
    } catch (e: any) {
      return { status: false, msg: `上传失败: ${e.message}` }
    }
  })

  ipcMain.handle('image:delete', async (_event, data: { name: string; sync: boolean }) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const db = getDb()
      const image = db.prepare('SELECT * FROM images WHERE name = ?').get(data.name) as any
      if (!image) return { status: false, msg: '图片不存在' }
      if (data.sync) {
        const provider = getImageProvider()
        if (provider) {
          const result = await provider.delete(data.name, image.deleteConfig)
          if (!result.status) return result
        }
      }
      db.prepare('DELETE FROM images WHERE name = ?').run(data.name)
      return { status: true, msg: '删除成功' }
    } catch (e: any) {
      return { status: false, msg: `删除失败: ${e.message}` }
    }
  })

  ipcMain.handle('image:getAll', async () => {
    if (!requireAuth()) return []
    const db = getDb()
    return db.prepare('SELECT * FROM images ORDER BY date DESC').all()
  })
}
