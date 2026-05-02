import { create } from 'zustand'

interface ThemeStore {
  darkMode: boolean
  sidebarOpen: boolean
  toggleDarkMode: () => void
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
}

export const useThemeStore = create<ThemeStore>((set) => ({
  darkMode: localStorage.getItem('qexo-dark-mode') === 'true',
  sidebarOpen: true,
  toggleDarkMode: () =>
    set((state) => {
      const next = !state.darkMode
      localStorage.setItem('qexo-dark-mode', String(next))
      return { darkMode: next }
    }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}))
