import React from 'react'
import Box from '@mui/material/Box'
import Sidebar from './Sidebar'
import Dashboard from '../../pages/Dashboard/DashboardPage'
import PostList from '../../pages/PostList/PostList'
import PostEditor from '../../pages/PostEditor/PostEditor'
import NewPost from '../../pages/NewPost/NewPost'
import PageList from '../../pages/PageList/PageList'
import PageEditor from '../../pages/PageEditor/PageEditor'
import NewPage from '../../pages/NewPage/NewPage'
import ImageGallery from '../../pages/ImageGallery/ImageGallery'
import ImageBedConfig from '../../pages/ImageBedConfig/ImageBedConfig'
import FriendLinks from '../../pages/FriendLinks/FriendLinks'
import TalkList from '../../pages/TalkList/TalkList'
import TalkEditor from '../../pages/TalkEditor/TalkEditor'
import ThemeManager from '../../pages/ThemeManager/ThemeManager'
import SettingsPage from '../../pages/Settings/SettingsPage'
import DeployPage from '../../pages/Deploy/DeployPage'
import CloudSync from '../../pages/CloudSync/CloudSync'
import { useAppStore } from '../../store/appStore'

const PAGES: Record<string, React.ComponentType> = {
  'dashboard': Dashboard,
  'posts': PostList,
  'post-editor': PostEditor,
  'new-post': NewPost,
  'pages': PageList,
  'page-editor': PageEditor,
  'new-page': NewPage,
  'images': ImageGallery,
  'image-bed-config': ImageBedConfig,
  'friends': FriendLinks,
  'talks': TalkList,
  'talk-editor': TalkEditor,
  'themes': ThemeManager,
  'settings': SettingsPage,
  'deploy': DeployPage,
  'sync': CloudSync,
}

export default function MainLayout() {
  const currentPage = useAppStore((s) => s.currentPage)
  const PageComponent = PAGES[currentPage] || Dashboard

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      <Sidebar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          overflow: 'auto',
          p: 3,
          maxWidth: 1200,
        }}
      >
        <PageComponent />
      </Box>
    </Box>
  )
}
