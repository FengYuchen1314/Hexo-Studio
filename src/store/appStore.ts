import { create } from 'zustand'

export type PageType = 
  | 'dashboard'
  | 'posts'
  | 'post-editor'
  | 'new-post'
  | 'pages'
  | 'page-editor'
  | 'new-page'
  | 'images'
  | 'image-bed-config'
  | 'friends'
  | 'talks'
  | 'talk-editor'
  | 'themes'
  | 'settings'
  | 'deploy'
  | 'sync'

interface AppStore {
  currentPage: PageType
  editingFile: string | null
  editingName: string | null
  setPage: (page: PageType) => void
  setEditing: (file: string | null, name: string | null) => void
}

export const useAppStore = create<AppStore>((set) => ({
  currentPage: 'dashboard',
  editingFile: null,
  editingName: null,
  setPage: (page) => set({ currentPage: page }),
  setEditing: (file, name) => set({ editingFile: file, editingName: name }),
}))
