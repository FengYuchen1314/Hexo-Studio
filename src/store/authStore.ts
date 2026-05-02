import { create } from 'zustand'

interface AuthStore {
  authenticated: boolean
  username: string
  isStaff: boolean
  checking: boolean
  checkAuth: () => Promise<boolean>
  login: (username: string, password: string) => Promise<{ status: boolean; msg: string }>
  logout: () => Promise<void>
  setAuth: (data: { username: string; isStaff: boolean }) => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  authenticated: true,
  username: 'admin',
  isStaff: true,
  checking: false,
  checkAuth: async () => {
    return true
  },
  login: async (_username, _password) => {
    return { status: true, msg: '已登录' }
  },
  logout: async () => {
  },
  setAuth: (data) => set({ authenticated: true, ...data }),
}))
