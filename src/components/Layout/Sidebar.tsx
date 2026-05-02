import React from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Divider from '@mui/material/Divider'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import { useAppStore, PageType } from '../../store/appStore'
import { useThemeStore } from '../../store/themeStore'
import DashboardIcon from '@mui/icons-material/SpaceDashboard'
import ArticleIcon from '@mui/icons-material/Article'
import DescriptionIcon from '@mui/icons-material/Description'
import ImageIcon from '@mui/icons-material/Image'
import LinkIcon from '@mui/icons-material/Link'
import PaletteIcon from '@mui/icons-material/Palette'
import SettingsIcon from '@mui/icons-material/Settings'
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch'
import CloudSyncIcon from '@mui/icons-material/CloudSync'
import Brightness4Icon from '@mui/icons-material/Brightness4'
import Brightness7Icon from '@mui/icons-material/Brightness7'

interface NavItem {
  id: PageType
  label: string
  icon: React.ReactNode
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: '仪表盘', icon: <DashboardIcon /> },
  { id: 'posts', label: '文章', icon: <ArticleIcon /> },
  { id: 'pages', label: '页面', icon: <DescriptionIcon /> },
  { id: 'images', label: '图片', icon: <ImageIcon /> },
  { id: 'friends', label: '友链', icon: <LinkIcon /> },
  { id: 'themes', label: '主题', icon: <PaletteIcon /> },
]

const bottomItems: NavItem[] = [
  { id: 'deploy', label: '部署', icon: <RocketLaunchIcon /> },
  { id: 'sync', label: '同步', icon: <CloudSyncIcon /> },
  { id: 'settings', label: '设置', icon: <SettingsIcon /> },
]

export default function Sidebar() {
  const { currentPage, setPage } = useAppStore()
  const { darkMode, toggleDarkMode, sidebarOpen, toggleSidebar } = useThemeStore()

  const renderNavItem = (item: NavItem) => {
    const isActive = currentPage === item.id

    const activeSx = {
      bgcolor: 'secondaryContainer.main',
      color: 'onSecondaryContainer.main',
      '&:hover': { bgcolor: 'secondaryContainer.main' },
    }
    const inactiveSx = {
      color: 'text.primary',
      '&:hover': { bgcolor: 'action.hover' },
    }

    if (sidebarOpen) {
      return (
        <Box
          key={item.id}
          onClick={() => setPage(item.id)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            width: '100%',
            px: 2,
            py: 1,
            borderRadius: 28,
            cursor: 'pointer',
            transition: 'background-color 0.2s',
            ...(isActive ? activeSx : inactiveSx),
          }}
        >
          {item.icon}
          <Typography variant="body2" sx={{ fontWeight: isActive ? 600 : 400, whiteSpace: 'nowrap' }}>
            {item.label}
          </Typography>
        </Box>
      )
    }
    return (
      <Tooltip key={item.id} title={item.label} placement="right">
        <Box
          onClick={() => setPage(item.id)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 48,
            height: 48,
            borderRadius: 28,
            cursor: 'pointer',
            mb: 0.5,
            transition: 'background-color 0.2s',
            ...(isActive ? activeSx : { color: 'text.secondary', '&:hover': { bgcolor: 'action.hover' } }),
          }}
        >
          {item.icon}
        </Box>
      </Tooltip>
    )
  }

  const width = sidebarOpen ? 200 : 72

  return (
    <Box
      sx={{
        width,
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        py: 1.5,
        px: sidebarOpen ? 1.5 : 0,
        bgcolor: 'background.paper',
        borderRight: '1px solid',
        borderColor: 'divider',
        transition: 'width 0.2s',
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: sidebarOpen ? 'space-between' : 'center',
          px: sidebarOpen ? 1 : 0,
          py: 1,
          mb: 1,
        }}
      >
        {sidebarOpen && (
          <Typography variant="subtitle1" sx={{ fontWeight: 700, whiteSpace: 'nowrap', px: 1 }}>
            Hexo Studio
          </Typography>
        )}
        <IconButton size="small" onClick={toggleSidebar}>
          {sidebarOpen ? <ChevronLeftIcon fontSize="small" /> : <ChevronRightIcon fontSize="small" />}
        </IconButton>
      </Box>

      <Divider sx={{ mb: 1.5 }} />

      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: sidebarOpen ? 'stretch' : 'center', gap: 0.25 }}>
        {navItems.map(renderNavItem)}
      </Box>

      <Divider sx={{ mb: 1.5 }} />

      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: sidebarOpen ? 'stretch' : 'center', gap: 0.25 }}>
        {bottomItems.map(renderNavItem)}
        {sidebarOpen ? (
          <Box
            onClick={toggleDarkMode}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              width: '100%',
              px: 2,
              py: 1,
              borderRadius: 28,
              cursor: 'pointer',
              color: 'text.secondary',
              '&:hover': { bgcolor: 'action.hover' },
            }}
          >
            {darkMode ? <Brightness7Icon /> : <Brightness4Icon />}
            <Typography variant="body2">{darkMode ? '亮色模式' : '暗色模式'}</Typography>
          </Box>
        ) : (
          <Tooltip title={darkMode ? '亮色模式' : '暗色模式'} placement="right">
            <Box
              onClick={toggleDarkMode}
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 48,
                height: 48,
                borderRadius: 28,
                cursor: 'pointer',
                color: 'text.secondary',
                '&:hover': { bgcolor: 'action.hover' },
              }}
            >
              {darkMode ? <Brightness7Icon /> : <Brightness4Icon />}
            </Box>
          </Tooltip>
        )}
      </Box>
    </Box>
  )
}
