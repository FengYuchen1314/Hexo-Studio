import { ipcMain } from 'electron'
import { getSetting, getSettingCached, saveSetting, deleteSetting, getAllSettings } from '../services/cache'
import { getCustomConfig } from '../services/customConfig'
import { requireAuth, requireStaff } from '../services/auth'

export function registerSettingHandlers(): void {
  ipcMain.handle('setting:getAll', async () => {
    if (!requireAuth()) return []
    return getAllSettings()
  })

  ipcMain.handle('setting:get', async (_event, name: string) => {
    return getSetting(name)
  })

  ipcMain.handle('setting:set', async (_event, name: string, content: string) => {
    if (!requireStaff()) return { status: false, msg: '无权限' }
    saveSetting(name, content)
    return { status: true, msg: '保存成功' }
  })

  ipcMain.handle('setting:delete', async (_event, name: string) => {
    if (!requireStaff()) return { status: false, msg: '无权限' }
    deleteSetting(name)
    return { status: true, msg: '删除成功' }
  })

  ipcMain.handle('setting:fix', async () => {
    if (!requireStaff()) return { status: false, msg: '无权限' }
    const { fixAll } = require('../services/fix')
    const count = await fixAll()
    return { status: true, msg: `修复完成，处理了 ${count} 项` }
  })

  ipcMain.handle('setting:getCustomConfig', async () => {
    return getCustomConfig()
  })

  ipcMain.handle('setting:changeLang', async (_event, lang: string) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    saveSetting('LANGUAGE', lang)
    const { getLanguage } = require('../services/i18n')
    await getLanguage(lang)
    return { status: true, msg: '语言切换成功' }
  })

  ipcMain.handle('init:getStep', async () => {
    const step = getSetting('INIT')
    return step || '1'
  })

  ipcMain.handle('init:setStep', async (_event, step: string) => {
    saveSetting('INIT', step)
  })

  ipcMain.handle('init:step', async (_event, data: any) => {
    const { InitService } = require('../services/init')
    const service = new InitService()
    return service.handleStep(data)
  })
}
