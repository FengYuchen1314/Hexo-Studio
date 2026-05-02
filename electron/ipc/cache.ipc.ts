import { ipcMain } from 'electron'
import { deleteAllCaches } from '../services/cache'
import { requireAuth } from '../services/auth'

export function registerCacheHandlers(): void {
  ipcMain.handle('cache:purge', async () => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      deleteAllCaches()
      return { status: true, msg: '缓存已清除' }
    } catch (e: any) {
      return { status: false, msg: `清除失败: ${e.message}` }
    }
  })
}
