import React, { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Alert from '@mui/material/Alert'
import ArticleIcon from '@mui/icons-material/Article'
import ImageIcon from '@mui/icons-material/Image'
import PaletteIcon from '@mui/icons-material/Palette'
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch'
import SaveIcon from '@mui/icons-material/Save'
import Link from '@mui/material/Link'
import { useAppStore } from '../../store/appStore'

export default function Dashboard() {
  const { setPage } = useAppStore()
  const [stats, setStats] = useState({ posts: 0, images: 0, themes: 0 })
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  const [siteTitle, setSiteTitle] = useState('')
  const [siteSubtitle, setSiteSubtitle] = useState('')
  const [defaultAuthor, setDefaultAuthor] = useState('')
  const [icpBeian, setIcpBeian] = useState('')
  const [policeBeian, setPoliceBeian] = useState('')

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    try {
      const posts = await window.electronAPI.getPosts()
      const images = await window.electronAPI.getImages()
      const themes = await window.electronAPI.getThemes()
      setStats({ posts: posts?.length || 0, images: images?.length || 0, themes: themes?.length || 0 })

      const config = await window.electronAPI.getSiteConfig()
      setSiteTitle(config.title || '')
      setSiteSubtitle(config.subtitle || '')
      setIcpBeian(config.beian || config.ICP || '')
      setPoliceBeian(config.police_bei_an || config.公安备案 || '')

      const author = await window.electronAPI.getSetting('POST_AUTHOR')
      setDefaultAuthor(author || '')
    } catch {}
  }

  const handleSave = async () => {
    setSaving(true)
    setMsg('')
    try {
      const updates: Record<string, any> = {}
      if (siteTitle) updates.title = siteTitle
      if (siteSubtitle) updates.subtitle = siteSubtitle
      if (icpBeian) updates.beian = icpBeian
      if (policeBeian) updates.police_bei_an = policeBeian

      if (Object.keys(updates).length > 0) {
        await window.electronAPI.setSiteConfig(updates)
      }
      await window.electronAPI.setSetting('POST_AUTHOR', defaultAuthor)

      setMsg('保存成功')
    } catch (e: any) {
      setMsg('保存失败: ' + e.message)
    }
    setSaving(false)
  }

  const statCards = [
    { label: '文章', value: stats.posts, icon: <ArticleIcon />, page: 'posts' as const },
    { label: '图片', value: stats.images, icon: <ImageIcon />, page: 'images' as const },
    { label: '主题', value: stats.themes, icon: <PaletteIcon />, page: 'themes' as const },
  ]

  const icpLink = icpBeian ? 'https://beian.miit.gov.cn/' : ''
  const policeLink = policeBeian ? 'http://www.beian.gov.cn/' : ''

  return (
    <Box>
      {msg && <Alert severity={msg.includes('失败') ? 'error' : 'success'} sx={{ mb: 2 }} onClose={() => setMsg('')}>{msg}</Alert>}

      <Typography variant="h4" sx={{ mb: 0.5 }}>仪表盘</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>欢迎使用 Hexo Studio</Typography>

      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        {statCards.map((card) => (
          <Grid item xs={12} sm={4} key={card.label}>
            <Card
              sx={{
                cursor: 'pointer',
                transition: 'all 0.2s',
                '&:hover': { bgcolor: 'action.hover' }
              }}
              onClick={() => setPage(card.page)}
            >
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 3,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: 'primaryContainer.main',
                    color: 'onPrimaryContainer.main',
                  }}
                >
                  {card.icon}
                </Box>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="h4" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                    {card.value}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {card.label}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6">站点配置</Typography>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<SaveIcon />}
                  onClick={handleSave}
                  disabled={saving}
                >
                  保存
                </Button>
              </Box>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="站点标题"
                    value={siteTitle}
                    onChange={(e) => setSiteTitle(e.target.value)}
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="站点副标题"
                    value={siteSubtitle}
                    onChange={(e) => setSiteSubtitle(e.target.value)}
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="默认作者"
                    value={defaultAuthor}
                    onChange={(e) => setDefaultAuthor(e.target.value)}
                    size="small"
                    placeholder="新文章默认使用的作者名"
                    helperText="留空则不写入 author 字段"
                  />
                </Grid>
                <Grid item xs={12} sm={6} />
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="ICP 备案号"
                    value={icpBeian}
                    onChange={(e) => setIcpBeian(e.target.value)}
                    size="small"
                    placeholder="京ICP备xxxxxxxx号"
                    helperText="若主题有专属备案设定，此处留空"
                    InputProps={{
                      endAdornment: icpBeian ? (
                        <Link href={icpLink} target="_blank" rel="noopener" underline="hover" sx={{ fontSize: 12, whiteSpace: 'nowrap' }}>
                          查看
                        </Link>
                      ) : undefined
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="公安备案号"
                    value={policeBeian}
                    onChange={(e) => setPoliceBeian(e.target.value)}
                    size="small"
                    placeholder="京公网安备xxxxxxxxxxxxx号"
                    helperText="若主题有专属备案设定，此处留空"
                    InputProps={{
                      endAdornment: policeBeian ? (
                        <Link href={policeLink} target="_blank" rel="noopener" underline="hover" sx={{ fontSize: 12, whiteSpace: 'nowrap' }}>
                          查看
                        </Link>
                      ) : undefined
                    }}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>快速操作</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Button variant="outlined" startIcon={<ArticleIcon />} onClick={() => setPage('new-post')} fullWidth>
                  新建文章
                </Button>
                <Button variant="outlined" startIcon={<RocketLaunchIcon />} onClick={() => setPage('deploy')} fullWidth>
                  部署博客
                </Button>
                <Button variant="outlined" startIcon={<ImageIcon />} onClick={() => setPage('image-bed-config')} fullWidth>
                  图床配置
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
