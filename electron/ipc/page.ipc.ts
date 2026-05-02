import { ipcMain } from 'electron'
import { getCurrentProvider } from '../services/providers'
import { requireAuth } from '../services/auth'

export function registerPageHandlers(): void {
  ipcMain.handle('page:save', async (_event, data: { file: string; content: string; path: string }) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const provider = getCurrentProvider()
      const [result, savePath] = await provider.savePage(data.file, data.content)
      return { status: true, msg: '保存成功' }
    } catch (e: any) {
      return { status: false, msg: `保存失败: ${e.message}` }
    }
  })

  ipcMain.handle('page:new', async (_event, file: string) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const provider = getCurrentProvider()
      const content = await provider.getScaffold('pages')
      const savePath = provider.config.pages.save_path.replace('${filename}', file)
      await provider.save(savePath, content)
      return { status: true, msg: '创建成功' }
    } catch (e: any) {
      return { status: false, msg: `创建失败: ${e.message}` }
    }
  })
}
