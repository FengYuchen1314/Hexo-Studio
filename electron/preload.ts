/**
 * Hexo Studio - A cross-platform desktop application for managing Hexo blogs.
 * Inspired by and derived from Qexo (https://github.com/Qexo/Qexo).
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

import { contextBridge, ipcRenderer } from 'electron'

const api = {
  // Auth
  login: (data: { username: string; password: string; verify?: string; type?: string }) =>
    ipcRenderer.invoke('auth:login', data),
  logout: () => ipcRenderer.invoke('auth:logout'),
  checkAuth: () => ipcRenderer.invoke('auth:check'),
  changePassword: (data: { old: string; pass: string }) =>
    ipcRenderer.invoke('auth:changePassword', data),

  // Initialization
  getInitStep: () => ipcRenderer.invoke('init:getStep'),
  setInitStep: (step: string) => ipcRenderer.invoke('init:setStep', step),
  initStep: (data: any) => ipcRenderer.invoke('init:step', data),

  // Settings
  getSettings: () => ipcRenderer.invoke('setting:getAll'),
  getSetting: (name: string) => ipcRenderer.invoke('setting:get', name),
  setSetting: (name: string, content: string) => ipcRenderer.invoke('setting:set', name, content),
  deleteSetting: (name: string) => ipcRenderer.invoke('setting:delete', name),
  fixSettings: () => ipcRenderer.invoke('setting:fix'),
  getCustomConfig: () => ipcRenderer.invoke('setting:getCustomConfig'),

  // Provider
  getProvider: () => ipcRenderer.invoke('provider:get'),
  setProvider: (config: any) => ipcRenderer.invoke('provider:set', config),
  verifyProvider: (config: any) => ipcRenderer.invoke('provider:verify', config),
  getProviderContent: (path: string) => ipcRenderer.invoke('provider:getContent', path),
  getPostDetails: (path: string) => ipcRenderer.invoke('provider:getPostDetails', path),
  getPosts: () => ipcRenderer.invoke('provider:getPosts'),
  getPages: () => ipcRenderer.invoke('provider:getPages'),
  getConfigs: () => ipcRenderer.invoke('provider:getConfigs'),
  getSiteConfig: () => ipcRenderer.invoke('provider:getSiteConfig'),
  setSiteConfig: (updates: Record<string, any>) => ipcRenderer.invoke('provider:setSiteConfig', updates),
  saveFile: (file: string, content: string) => ipcRenderer.invoke('provider:save', file, content),
  deleteFile: (file: string) => ipcRenderer.invoke('provider:delete', file),
  renameFile: (old: string, newName: string) => ipcRenderer.invoke('provider:rename', old, newName),
  buildSite: () => ipcRenderer.invoke('provider:build'),
  deploySite: () => ipcRenderer.invoke('provider:deploy'),
  cleanSite: () => ipcRenderer.invoke('provider:clean'),
  initHexo: () => ipcRenderer.invoke('provider:initHexo'),
  isHexoInitialized: () => ipcRenderer.invoke('provider:isHexoInitialized'),
  getThemes: () => ipcRenderer.invoke('provider:getThemes'),
  getCurrentTheme: () => ipcRenderer.invoke('provider:getCurrentTheme'),
  setTheme: (themeName: string) => ipcRenderer.invoke('provider:setTheme', themeName),
  installTheme: (name: string, repo: string) => ipcRenderer.invoke('provider:installTheme', name, repo),
  deleteTheme: (name: string) => ipcRenderer.invoke('provider:deleteTheme', name),

  // Posts
  savePost: (data: { file: string; content: string; front_matter: any; path: string }) =>
    ipcRenderer.invoke('post:save', data),
  saveDraft: (data: { file: string; content: string; front_matter: any; path: string }) =>
    ipcRenderer.invoke('post:saveDraft', data),
  publishPost: (file: string) => ipcRenderer.invoke('post:publish', file),
  unpublishPost: (file: string) => ipcRenderer.invoke('post:unpublish', file),
  newPost: (file: string) => ipcRenderer.invoke('post:new', file),
  markPost: (data: { path: string; front_matter: any; status: boolean; filename: string }) =>
    ipcRenderer.invoke('post:mark', data),
  deletePostMark: (path: string) => ipcRenderer.invoke('post:delMark', path),

  // Pages
  savePage: (data: { file: string; content: string; path: string }) =>
    ipcRenderer.invoke('page:save', data),
  newPage: (file: string) => ipcRenderer.invoke('page:new', file),

  // Images
  uploadImage: (data: { file: string; name: string; type: string }) =>
    ipcRenderer.invoke('image:upload', data),
  deleteImage: (data: { name: string; sync: boolean }) =>
    ipcRenderer.invoke('image:delete', data),
  getImages: () => ipcRenderer.invoke('image:getAll'),

  // Friends
  getFriends: () => ipcRenderer.invoke('friend:getAll'),
  addFriend: (data: any) => ipcRenderer.invoke('friend:add', data),
  editFriend: (data: any) => ipcRenderer.invoke('friend:edit', data),
  deleteFriend: (time: string) => ipcRenderer.invoke('friend:delete', time),
  cleanFriends: () => ipcRenderer.invoke('friend:clean'),

  // Talks
  getTalks: () => ipcRenderer.invoke('talk:getAll'),
  saveTalk: (data: any) => ipcRenderer.invoke('talk:save', data),
  deleteTalk: (id: string) => ipcRenderer.invoke('talk:delete', id),

  // Notifications
  getNotifications: () => ipcRenderer.invoke('notification:getAll'),
  deleteNotification: (timestamp: string) => ipcRenderer.invoke('notification:delete', timestamp),
  clearNotifications: () => ipcRenderer.invoke('notification:clear'),
  createNotification: (label: string, content: string) =>
    ipcRenderer.invoke('notification:create', label, content),

  // Custom Fields
  getCustomFields: () => ipcRenderer.invoke('custom:getAll'),
  setCustomField: (name: string, content: string) =>
    ipcRenderer.invoke('custom:set', name, content),
  deleteCustomField: (name: string) => ipcRenderer.invoke('custom:delete', name),
  newCustomField: (name: string, content: string) =>
    ipcRenderer.invoke('custom:new', name, content),

  // Migration
  exportData: () => ipcRenderer.invoke('migrate:export'),
  importData: (type: string, data: any) => ipcRenderer.invoke('migrate:import', type, data),

  // Update
  checkUpdate: () => ipcRenderer.invoke('update:check'),
  doUpdate: () => ipcRenderer.invoke('update:do'),

  // Script
  runScript: (path: string, argv: string) => ipcRenderer.invoke('script:run', path, argv),
  getScripts: () => ipcRenderer.invoke('script:getList'),

  // Language
  changeLanguage: (lang: string) => ipcRenderer.invoke('setting:changeLang', lang),

  // Passkey
  getPasskeyDevices: () => ipcRenderer.invoke('passkey:getDevices'),
  deletePasskeyDevice: (deviceId: string) => ipcRenderer.invoke('passkey:deleteDevice', deviceId),
  renamePasskeyDevice: (deviceId: string, name: string) =>
    ipcRenderer.invoke('passkey:renameDevice', deviceId, name),

  // Webhook
  createWebhook: () => ipcRenderer.invoke('webhook:create'),

  // Cache
  purgeCache: () => ipcRenderer.invoke('cache:purge'),

  // Sync
  syncFromCloud: () => ipcRenderer.invoke('sync:fromCloud'),
  syncToCloud: () => ipcRenderer.invoke('sync:toCloud'),
  syncBidirectional: () => ipcRenderer.invoke('sync:bidirectional'),
  getSyncStatus: () => ipcRenderer.invoke('sync:status'),
  isSyncConfigured: () => ipcRenderer.invoke('sync:isConfigured'),

  sourceRepoPull: () => ipcRenderer.invoke('source:pull'),
  sourceRepoPush: () => ipcRenderer.invoke('source:push'),
  sourceRepoClone: () => ipcRenderer.invoke('source:clone'),
  sourceRepoIsConfigured: () => ipcRenderer.invoke('source:isConfigured'),

  // Events (main -> renderer)
  onNotification: (callback: (data: any) => void) => {
    const handler = (_event: any, data: any) => callback(data)
    ipcRenderer.on('notification:new', handler)
    return () => ipcRenderer.removeListener('notification:new', handler)
  },
  onUpdateAvailable: (callback: (data: any) => void) => {
    const handler = (_event: any, data: any) => callback(data)
    ipcRenderer.on('update:available', handler)
    return () => ipcRenderer.removeListener('update:available', handler)
  },
  onProgress: (callback: (data: { step: string; message: string; progress: number }) => void) => {
    const handler = (_event: any, data: { step: string; message: string; progress: number }) => callback(data)
    ipcRenderer.on('task:progress', handler)
    return () => ipcRenderer.removeListener('task:progress', handler)
  },

  // Dialog
  selectFolder: () => ipcRenderer.invoke('dialog:selectFolder'),
}

contextBridge.exposeInMainWorld('electronAPI', api)
