import { create } from 'zustand'

interface Notification {
  label: string
  content: string
  timestamp: string
  time: string
}

interface NotificationStore {
  notifications: Notification[]
  unreadCount: number
  fetchNotifications: () => Promise<void>
  deleteNotification: (timestamp: string) => Promise<void>
  clearNotifications: () => Promise<void>
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  fetchNotifications: async () => {
    try {
      const data = await window.electronAPI.getNotifications()
      const notifications = data || []
      set({ notifications, unreadCount: notifications.length })
    } catch {
      set({ notifications: [], unreadCount: 0 })
    }
  },
  deleteNotification: async (timestamp) => {
    await window.electronAPI.deleteNotification(timestamp)
    const notifications = get().notifications.filter((n) => n.timestamp !== timestamp)
    set({ notifications, unreadCount: notifications.length })
  },
  clearNotifications: async () => {
    await window.electronAPI.clearNotifications()
    set({ notifications: [], unreadCount: 0 })
  },
}))
