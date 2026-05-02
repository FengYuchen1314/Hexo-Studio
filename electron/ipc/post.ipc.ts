import { ipcMain } from 'electron'
import { getCurrentProvider } from '../services/providers'
import { requireAuth, requireStaff } from '../services/auth'
import { getDb } from '../services/database'
import { getPostDetails, getCrcByTime, saveSetting } from '../services/helpers'
import { v4 as uuidv4 } from 'uuid'
import * as yaml from 'js-yaml'

function buildFullContent(front_matter: any, content: string): string {
  if (!front_matter || Object.keys(front_matter).length === 0) {
    return content
  }
  const fmStr = yaml.dump(front_matter, { lineWidth: -1, quotingType: '"' })
  return `---\n${fmStr}---\n${content}`
}

export function registerPostHandlers(): void {
  ipcMain.handle('post:save', async (_event, data: { file: string; content: string; front_matter: any; path: string }) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const provider = getCurrentProvider()
      const fullContent = buildFullContent(data.front_matter, data.content)
      const [result, savePath, draftFile] = await provider.savePost(data.file, fullContent, data.path, true)
      markPost(data.path || savePath, data.front_matter, true, data.file)
      return { status: true, msg: '发布成功', path: savePath }
    } catch (e: any) {
      return { status: false, msg: `发布失败: ${e.message}` }
    }
  })

  ipcMain.handle('post:saveDraft', async (_event, data: { file: string; content: string; front_matter: any; path: string }) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const provider = getCurrentProvider()
      const fullContent = buildFullContent(data.front_matter, data.content)
      await provider.savePost(data.file, fullContent, data.path, false)
      markPost(data.path, data.front_matter, false, data.file)
      return { status: true, msg: '草稿保存成功' }
    } catch (e: any) {
      return { status: false, msg: `保存失败: ${e.message}` }
    }
  })

  ipcMain.handle('post:publish', async (_event, file: string) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const name = file.replace(/^.*[\\/]/, '').replace(/\.\w+$/, '')
      const provider = getCurrentProvider()
      const [result, savePath] = await provider.publishPost(name, file)
      const content = await provider.getContent(savePath)
      const { front_matter } = getPostDetails(content)
      markPost(savePath, front_matter, true, name)
      return { status: true, msg: '发布成功' }
    } catch (e: any) {
      return { status: false, msg: `发布失败: ${e.message}` }
    }
  })

  ipcMain.handle('post:unpublish', async (_event, file: string) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const name = file.replace(/^.*[\\/]/, '').replace(/\.\w+$/, '')
      const provider = getCurrentProvider()
      await provider.unpublishPost(name, file)
      const db = getDb()
      db.prepare('DELETE FROM posts WHERE path = ?').run(file)
      return { status: true, msg: '取消发布成功' }
    } catch (e: any) {
      return { status: false, msg: `取消发布失败: ${e.message}` }
    }
  })

  ipcMain.handle('post:new', async (_event, file: string) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const provider = getCurrentProvider()
      const content = await provider.getScaffold('posts')
      const savePath = provider.config.posts.save_path.replace('${filename}', file)
      await provider.save(savePath, content)
      return { status: true, msg: '创建成功' }
    } catch (e: any) {
      return { status: false, msg: `创建失败: ${e.message}` }
    }
  })

  ipcMain.handle('post:mark', async (_event, data: { path: string; front_matter: any; status: boolean; filename: string }) => {
    markPost(data.path, data.front_matter, data.status, data.filename)
  })

  ipcMain.handle('post:delMark', async (_event, path: string) => {
    const db = getDb()
    db.prepare('DELETE FROM posts WHERE path = ?').run(path)
  })
}

function markPost(path: string, front_matter: any, status: boolean, filename: string): void {
  const db = getDb()
  db.prepare('DELETE FROM posts WHERE path = ?').run(path)
  db.prepare('INSERT INTO posts (id, title, filename, path, date, front_matter, status) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    uuidv4(),
    front_matter?.title || '未命名',
    filename,
    path,
    Date.now() / 1000,
    JSON.stringify(front_matter || {}),
    status ? 1 : 0
  )
}
