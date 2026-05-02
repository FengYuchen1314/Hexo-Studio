import React, { useEffect } from 'react'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import MenuIcon from '@mui/icons-material/Menu'
import Badge from '@mui/material/Badge'
import NotificationsIcon from '@mui/icons-material/Notifications'
import Brightness4Icon from '@mui/icons-material/Brightness4'
import Brightness7Icon from '@mui/icons-material/Brightness7'
import Box from '@mui/material/Box'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import ListItemText from '@mui/material/ListItemText'
import CloseIcon from '@mui/icons-material/Close'
import Avatar from '@mui/material/Avatar'
import Tooltip from '@mui/material/Tooltip'
import { useThemeStore } from '../../store/themeStore'
import { useNotificationStore } from '../../store/notificationStore'

export function Navbar() {
  const { darkMode, toggleDarkMode, toggleSidebar } = useThemeStore()
  const { notifications, unreadCount, fetchNotifications, deleteNotification } = useNotificationStore()
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null)

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [fetchNotifications])

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        ml: 0,
        width: '100%',
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar sx={{ minHeight: 64 }}>
        <IconButton
          edge="start"
          onClick={toggleSidebar}
          sx={{ mr: 2 }}
          aria-label="打开侧边栏"
        >
          <MenuIcon />
        </IconButton>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 2 }}>
          <img src="/icon.png" alt="Qexo" style={{ width: 28, height: 28 }} />
          <Typography variant="h6" sx={{ fontWeight: 500, display: { xs: 'none', sm: 'block' } }}>
            Qexo
          </Typography>
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        <Tooltip title={darkMode ? '切换到亮色模式' : '切换到暗色模式'}>
          <IconButton onClick={toggleDarkMode} sx={{ mr: 1 }}>
            {darkMode ? <Brightness7Icon /> : <Brightness4Icon />}
          </IconButton>
        </Tooltip>

        <Tooltip title="通知">
          <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ mr: 1 }}>
            <Badge badgeContent={unreadCount} color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>
        </Tooltip>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
          PaperProps={{
            sx: {
              maxHeight: 400,
              width: 360,
              borderRadius: 3,
              mt: 1,
            }
          }}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          {notifications.length === 0 ? (
            <MenuItem disabled>
              <ListItemText primary="暂无通知" />
            </MenuItem>
          ) : (
            notifications.map((n) => (
              <MenuItem key={n.timestamp} sx={{ alignItems: 'flex-start', whiteSpace: 'normal' }}>
                <ListItemText
                  primary={n.label}
                  secondary={
                    <>
                      <span dangerouslySetInnerHTML={{ __html: n.content }} />
                      <br />
                      <Typography variant="caption" color="text.secondary">
                        {n.time}
                      </Typography>
                    </>
                  }
                />
                <IconButton size="small" onClick={() => deleteNotification(n.timestamp)} sx={{ ml: 1 }}>
                  <CloseIcon fontSize="small" />
                </IconButton>
              </MenuItem>
            ))
          )}
        </Menu>
      </Toolbar>
    </AppBar>
  )
}
