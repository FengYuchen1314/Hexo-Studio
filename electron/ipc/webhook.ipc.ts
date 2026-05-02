import { ipcMain } from 'electron'
import { requireStaff } from '../services/auth'
import { getCurrentProvider } from '../services/providers'

export function registerWebhookHandlers(): void {
  ipcMain.handle('webhook:create', async () => {
    if (!requireStaff()) return { status: false, msg: '无权限' }
    try {
      const provider = getCurrentProvider()
      const result = await provider.createHook({
        url: 'http://localhost:8123/webhook',
        secret: require('crypto').randomBytes(16).toString('hex')
      })
      return { status: true, msg: 'Webhook 创建成功' }
    } catch (e: any) {
      return { status: false, msg: `创建失败: ${e.message}` }
    }
  })
}
