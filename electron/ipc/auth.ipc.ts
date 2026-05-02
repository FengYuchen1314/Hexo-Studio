import { ipcMain } from 'electron'
import * as auth from '../services/auth'

export function registerAuthHandlers(): void {
  ipcMain.handle('auth:login', async (_event, data: { username: string; password: string; verify?: string; type?: string }) => {
    return auth.login(data.username, data.password)
  })

  ipcMain.handle('auth:logout', async () => {
    auth.logout()
  })

  ipcMain.handle('auth:check', async () => {
    return auth.checkAuth()
  })

  ipcMain.handle('auth:changePassword', async (_event, data: { old: string; pass: string }) => {
    return auth.changePassword(data.old, data.pass)
  })
}
