import { ipcMain } from 'electron'
import { requireStaff } from '../services/auth'

export function registerUpdateHandlers(): void {
  ipcMain.handle('update:check', async () => {
    if (!requireStaff()) return { status: false }
    try {
      const axios = require('axios')
      const response = await axios.get('https://api.github.com/repos/Qexo/Qexo/releases/latest')
      const latest = response.data
      const currentVersion = '4.1.1'
      const hasNew = latest.tag_name !== currentVersion
      return { status: true, hasNew, newer: latest.tag_name, newer_link: latest.html_url }
    } catch {
      return { status: false }
    }
  })

  ipcMain.handle('update:do', async () => {
    if (!requireStaff()) return { status: false, msg: '无权限' }
    return { status: false, msg: '桌面版暂不支持在线更新，请从 GitHub 下载新版本' }
  })
}
