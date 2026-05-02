export interface ElectronAPI {
  login: (data: { username: string; password: string; verify?: string; type?: string }) => Promise<{ status: boolean; msg: string }>
  logout: () => Promise<void>
  checkAuth: () => Promise<{ authenticated: boolean; username?: string; isStaff?: boolean }>
  changePassword: (data: { old: string; pass: string }) => Promise<{ status: boolean; msg: string }>

  getInitStep: () => Promise<string>
  setInitStep: (step: string) => Promise<void>
  initStep: (data: any) => Promise<{ status: boolean; msg: string; next_step?: string; context?: any }>

  getSettings: () => Promise<{ name: string; content: string }[]>
  getSetting: (name: string) => Promise<string>
  setSetting: (name: string, content: string) => Promise<{ status: boolean; msg: string }>
  deleteSetting: (name: string) => Promise<{ status: boolean; msg: string }>
  fixSettings: () => Promise<{ status: boolean; msg: string }>
  getCustomConfig: () => Promise<Record<string, string>>

  getProvider: () => Promise<any>
  setProvider: (config: any) => Promise<{ status: boolean; msg: string }>
  verifyProvider: (config: any) => Promise<any>
  getProviderContent: (path: string) => Promise<string>
  getPostDetails: (path: string) => Promise<{ front_matter: any; content: string }>
  getPosts: () => Promise<any[]>
  getPages: () => Promise<any[]>
  getConfigs: () => Promise<any[]>
  getSiteConfig: () => Promise<any>
  setSiteConfig: (updates: Record<string, any>) => Promise<{ status: boolean; msg: string }>
  saveFile: (file: string, content: string) => Promise<{ status: boolean; msg: string }>
  deleteFile: (file: string) => Promise<{ status: boolean; msg: string }>
  renameFile: (old: string, newName: string) => Promise<{ status: boolean; msg: string }>
  buildSite: () => Promise<{ status: boolean; msg: string }>
  deploySite: () => Promise<{ status: boolean; msg: string }>
  cleanSite: () => Promise<{ status: boolean; msg: string }>
  initHexo: () => Promise<{ success: boolean; message: string }>
  isHexoInitialized: () => Promise<boolean>
  getThemes: () => Promise<string[]>
  getCurrentTheme: () => Promise<string>
  setTheme: (themeName: string) => Promise<{ status: boolean; msg: string }>
  installTheme: (name: string, repo: string) => Promise<{ status: boolean; msg: string }>
  deleteTheme: (name: string) => Promise<{ status: boolean; msg: string }>

  savePost: (data: { file: string; content: string; front_matter: any; path: string }) => Promise<{ status: boolean; msg: string; path?: string }>
  saveDraft: (data: { file: string; content: string; front_matter: any; path: string }) => Promise<{ status: boolean; msg: string }>
  publishPost: (file: string) => Promise<{ status: boolean; msg: string }>
  unpublishPost: (file: string) => Promise<{ status: boolean; msg: string }>
  newPost: (file: string) => Promise<{ status: boolean; msg: string }>
  markPost: (data: { path: string; front_matter: any; status: boolean; filename: string }) => Promise<void>
  deletePostMark: (path: string) => Promise<void>

  savePage: (data: { file: string; content: string; path: string }) => Promise<{ status: boolean; msg: string }>
  newPage: (file: string) => Promise<{ status: boolean; msg: string }>

  uploadImage: (data: { file: string; name: string; type: string }) => Promise<{ status: boolean; url?: string; msg: string }>
  deleteImage: (data: { name: string; sync: boolean }) => Promise<{ status: boolean; msg: string }>
  getImages: () => Promise<any[]>

  getFriends: () => Promise<any[]>
  addFriend: (data: any) => Promise<{ status: boolean; msg: string; time?: string }>
  editFriend: (data: any) => Promise<{ status: boolean; msg: string }>
  deleteFriend: (time: string) => Promise<{ status: boolean; msg: string }>
  cleanFriends: () => Promise<{ status: boolean; msg: string }>

  getTalks: () => Promise<any[]>
  saveTalk: (data: any) => Promise<{ status: boolean; msg: string }>
  deleteTalk: (id: string) => Promise<{ status: boolean; msg: string }>

  getNotifications: () => Promise<any[]>
  deleteNotification: (timestamp: string) => Promise<void>
  clearNotifications: () => Promise<void>
  createNotification: (label: string, content: string) => Promise<void>

  getCustomFields: () => Promise<{ name: string; content: string }[]>
  setCustomField: (name: string, content: string) => Promise<{ status: boolean; msg: string }>
  deleteCustomField: (name: string) => Promise<{ status: boolean; msg: string }>
  newCustomField: (name: string, content: string) => Promise<{ status: boolean; msg: string }>

  exportData: () => Promise<{ status: boolean; data?: any; msg?: string }>
  importData: (type: string, data: any) => Promise<{ status: boolean; msg?: string }>

  checkUpdate: () => Promise<{ status: boolean; hasNew?: boolean; newer?: string; newer_link?: string }>
  doUpdate: () => Promise<{ status: boolean; msg: string }>

  runScript: (path: string, argv: string) => Promise<{ status: boolean; data?: string; msg?: string }>
  getScripts: () => Promise<any[]>

  changeLanguage: (lang: string) => Promise<{ status: boolean; msg: string }>

  getPasskeyDevices: () => Promise<any[]>
  deletePasskeyDevice: (deviceId: string) => Promise<{ status: boolean; msg: string }>
  renamePasskeyDevice: (deviceId: string, name: string) => Promise<{ status: boolean; msg: string }>

  createWebhook: () => Promise<{ status: boolean; msg: string }>

  purgeCache: () => Promise<{ status: boolean; msg: string }>

  syncFromCloud: () => Promise<{ status: boolean; msg: string }>
  syncToCloud: () => Promise<{ status: boolean; msg: string }>
  syncBidirectional: () => Promise<{ status: boolean; msg: string }>
  getSyncStatus: () => Promise<{ localHash: string; remoteHash: string; isSync: boolean }>
  isSyncConfigured: () => Promise<boolean>

  sourceRepoPull: () => Promise<{ status: boolean; msg: string }>
  sourceRepoPush: () => Promise<{ status: boolean; msg: string }>
  sourceRepoClone: () => Promise<{ status: boolean; msg: string }>
  sourceRepoIsConfigured: () => Promise<boolean>

  onNotification: (callback: (data: any) => void) => () => void
  onUpdateAvailable: (callback: (data: any) => void) => () => void
  onProgress: (callback: (data: { step: string; message: string; progress: number }) => void) => () => void

  selectFolder: () => Promise<string | null>
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
