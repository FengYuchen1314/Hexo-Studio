import React, { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Chip from '@mui/material/Chip'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import DeleteIcon from '@mui/icons-material/Delete'
import DownloadIcon from '@mui/icons-material/Download'
import RefreshIcon from '@mui/icons-material/Refresh'
import PaletteIcon from '@mui/icons-material/Palette'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { LoadingOverlay } from '../../components/common/LoadingOverlay'

interface Theme {
  name: string
  isCurrent: boolean
}

export default function ThemeManager() {
  const [themes, setThemes] = useState<Theme[]>([])
  const [currentTheme, setCurrentTheme] = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')
  const [installOpen, setInstallOpen] = useState(false)
  const [installForm, setInstallForm] = useState({ name: '', repo: '' })
  const [installing, setInstalling] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState<any>({ open: false })

  useEffect(() => { loadThemes() }, [])

  const loadThemes = async () => {
    setLoading(true)
    try {
      const themeList = await window.electronAPI.getThemes()
      const current = await window.electronAPI.getCurrentTheme()
      setCurrentTheme(current)
      setThemes(themeList.map((name: string) => ({
        name,
        isCurrent: name === current
      })))
    } catch (e: any) {
      setMsg('加载主题失败: ' + e.message)
    }
    setLoading(false)
  }

  const handleSetActive = async (themeName: string) => {
    setLoading(true)
    try {
      const result = await window.electronAPI.setTheme(themeName)
      if (result.status) {
        setMsg('主题切换成功，请重新生成站点')
        await loadThemes()
      } else {
        setMsg('主题切换失败')
      }
    } catch (e: any) {
      setMsg('主题切换失败: ' + e.message)
    }
    setLoading(false)
  }

  const handleInstall = async () => {
    if (!installForm.name || !installForm.repo) {
      setMsg('请填写主题名称和仓库地址')
      return
    }
    setInstalling(true)
    try {
      const result = await window.electronAPI.installTheme(installForm.name, installForm.repo)
      if (result.status) {
        setMsg('主题安装成功')
        setInstallOpen(false)
        setInstallForm({ name: '', repo: '' })
        await loadThemes()
      } else {
        setMsg('主题安装失败')
      }
    } catch (e: any) {
      setMsg('主题安装失败: ' + e.message)
    }
    setInstalling(false)
  }

  const handleDelete = (themeName: string) => {
    if (themeName === currentTheme) {
      setMsg('不能删除当前使用的主题')
      return
    }
    setConfirmDialog({
      open: true,
      title: '确认删除',
      content: `确定要删除主题 "${themeName}" 吗？`,
      action: async () => {
        try {
          const result = await window.electronAPI.deleteTheme(themeName)
          if (result.status) {
            setMsg('主题删除成功')
            await loadThemes()
          } else {
            setMsg('主题删除失败')
          }
        } catch (e: any) {
          setMsg('主题删除失败: ' + e.message)
        }
      }
    })
  }

  return (
    <Box>
      <LoadingOverlay open={loading} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">主题管理</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<RefreshIcon />} onClick={loadThemes}>
            刷新
          </Button>
          <Button variant="contained" startIcon={<DownloadIcon />} onClick={() => setInstallOpen(true)}>
            安装主题
          </Button>
        </Box>
      </Box>

      {msg && <Alert severity="info" sx={{ mb: 2 }} onClose={() => setMsg('')}>{msg}</Alert>}

      <Box sx={{ mb: 2 }}>
        <Typography variant="body1" color="text.secondary">
          当前主题: <Chip label={currentTheme || '未设置'} color="primary" size="small" />
        </Typography>
      </Box>

      <Grid container spacing={2}>
        {themes.map((theme) => (
          <Grid item xs={12} sm={6} md={4} key={theme.name}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PaletteIcon color={theme.isCurrent ? 'primary' : 'action'} />
                    <Typography variant="h6">{theme.name}</Typography>
                  </Box>
                  {theme.isCurrent && (
                    <Chip icon={<CheckCircleIcon />} label="当前" color="success" size="small" />
                  )}
                </Box>
                <Typography variant="body2" color="text.secondary">
                  主题目录: themes/{theme.name}
                </Typography>
              </CardContent>
              <Box sx={{ p: 2, pt: 0, display: 'flex', gap: 1 }}>
                {!theme.isCurrent && (
                  <>
                    <Button size="small" variant="outlined" onClick={() => handleSetActive(theme.name)}>
                      使用
                    </Button>
                    <IconButton size="small" color="error" onClick={() => handleDelete(theme.name)}>
                      <DeleteIcon />
                    </IconButton>
                  </>
                )}
              </Box>
            </Card>
          </Grid>
        ))}
        {themes.length === 0 && (
          <Grid item xs={12}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 4 }}>
                <PaletteIcon sx={{ fontSize: 48, mb: 1, opacity: 0.5, color: 'text.secondary' }} />
                <Typography variant="body1" color="text.secondary">
                  暂无已安装的主题
                </Typography>
                <Button variant="outlined" startIcon={<DownloadIcon />} onClick={() => setInstallOpen(true)} sx={{ mt: 2 }}>
                  安装主题
                </Button>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      <Dialog open={installOpen} onClose={() => setInstallOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>安装主题</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            从 Git 仓库安装 Hexo 主题
          </Typography>
          <TextField
            fullWidth
            label="主题名称"
            value={installForm.name}
            onChange={(e) => setInstallForm({ ...installForm, name: e.target.value })}
            placeholder="例如: next"
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Git 仓库地址"
            value={installForm.repo}
            onChange={(e) => setInstallForm({ ...installForm, repo: e.target.value })}
            placeholder="https://github.com/theme-next/hexo-theme-next.git"
            helperText="支持 GitHub、GitLab 等 Git 仓库"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInstallOpen(false)}>取消</Button>
          <Button variant="contained" onClick={handleInstall} disabled={installing}>
            {installing ? <CircularProgress size={24} /> : '安装'}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        {...confirmDialog}
        onConfirm={() => { confirmDialog.action(); setConfirmDialog({ open: false }) }}
        onCancel={() => setConfirmDialog({ open: false })}
      />
    </Box>
  )
}
