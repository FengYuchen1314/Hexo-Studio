import { create } from 'zustand'

interface SettingsStore {
  provider: any
  imageHost: any
  customConfig: Record<string, string>
  fetchCustomConfig: () => Promise<void>
  fetchProvider: () => Promise<void>
}

export const useSettingsStore = create<SettingsStore>((set) => ({
  provider: null,
  imageHost: null,
  customConfig: {},
  fetchCustomConfig: async () => {
    try {
      const config = await window.electronAPI.getCustomConfig()
      set({ customConfig: config || {} })
    } catch {}
  },
  fetchProvider: async () => {
    try {
      const provider = await window.electronAPI.getProvider()
      set({ provider })
    } catch {}
  },
}))
