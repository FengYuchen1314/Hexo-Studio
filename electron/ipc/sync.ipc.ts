import { ipcMain } from 'electron'
import { syncService } from '../services/sync'
import { requireAuth, requireStaff } from '../services/auth'

export function registerSyncHandlers(): void {
  ipcMain.handle('sync:fromCloud', async () => {
    if (!requireStaff()) return { status: false, msg: '无权限' }
    return await syncService.pullFromCloud()
  })

  ipcMain.handle('sync:toCloud', async () => {
    if (!requireStaff()) return { status: false, msg: '无权限' }
    return await syncService.pushToCloud()
  })

  ipcMain.handle('sync:bidirectional', async () => {
    if (!requireStaff()) return { status: false, msg: '无权限' }
    return await syncService.syncBidirectional()
  })

  ipcMain.handle('sync:status', async () => {
    if (!requireAuth()) return { localHash: '', remoteHash: '', isSync: false }
    return await syncService.getSyncStatus()
  })

  ipcMain.handle('sync:isConfigured', async () => {
    if (!requireAuth()) return false
    return syncService.isConfigured()
  })

  ipcMain.handle('source:pull', async () => {
    if (!requireStaff()) return { status: false, msg: '无权限' }
    return await syncService.pullFromSource()
  })

  ipcMain.handle('source:push', async () => {
    if (!requireStaff()) return { status: false, msg: '无权限' }
    return await syncService.pushToSource()
  })

  ipcMain.handle('source:clone', async () => {
    if (!requireStaff()) return { status: false, msg: '无权限' }
    return await syncService.cloneSourceRepo()
  })

  ipcMain.handle('source:isConfigured', async () => {
    if (!requireAuth()) return false
    return syncService.sourceRepoIsConfigured()
  })
}
