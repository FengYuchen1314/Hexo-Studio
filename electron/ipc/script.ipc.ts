import { ipcMain } from 'electron'
import { requireStaff } from '../services/auth'

export function registerScriptHandlers(): void {
  ipcMain.handle('script:getList', async () => {
    if (!requireStaff()) return []
    try {
      const axios = require('axios')
      const response = await axios.get('https://raw.githubusercontent.com/Qexo/Scripts/main/index.json')
      return response.data
    } catch {
      return []
    }
  })

  ipcMain.handle('script:run', async (_event, path: string, _argv: string) => {
    if (!requireStaff()) return { status: false, msg: '无权限' }
    try {
      const axios = require('axios')
      const response = await axios.get(`https://raw.githubusercontent.com/Qexo/Scripts/main/${path}`)
      const scriptContent = response.data
      try {
        const func = new Function('argv', scriptContent + '\n return main(argv)')
        const result = func(_argv)
        return { status: true, data: String(result) }
      } catch (e: any) {
        return { status: false, msg: `脚本执行错误: ${e.message}` }
      }
    } catch (e: any) {
      return { status: false, msg: `获取脚本失败: ${e.message}` }
    }
  })
}
