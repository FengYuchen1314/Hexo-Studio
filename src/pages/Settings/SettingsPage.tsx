import React, { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Alert from '@mui/material/Alert'
import Grid from '@mui/material/Grid'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import FolderIcon from '@mui/icons-material/Folder'
import FolderOpenIcon from '@mui/icons-material/FolderOpen'
import GitHubIcon from '@mui/icons-material/GitHub'
import BackupIcon from '@mui/icons-material/Backup'
import { LoadingOverlay } from '../../components/common/LoadingOverlay'

export default function SettingsPage() {
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')
  const [localPath, setLocalPath] = useState('')
  const [githubRepo, setGithubRepo] = useState('')
  const [githubToken, setGithubToken] = useState('')
  const [githubBranch, setGithubBranch] = useState('main')
  const [gitUser, setGitUser] = useState('Qexo Desktop')
  const [gitEmail, setGitEmail] = useState('qexo@desktop.local')
  const [proxy, setProxy] = useState('')

  const [sourceRepo, setSourceRepo] = useState('')
  const [sourceToken, setSourceToken] = useState('')
  const [sourceBranch, setSourceBranch] = useState('main')
  const [sourceGitUser, setSourceGitUser] = useState('Qexo Desktop')
  const [sourceGitEmail, setSourceGitEmail] = useState('qexo@desktop.local')
  const [sourceProxy, setSourceProxy] = useState('')

  useEffect(() => { loadSettings() }, [])

  const loadSettings = async () => {
    try {
      const localSetting = await window.electronAPI.getSetting('LOCAL_PATH')
      if (localSetting) setLocalPath(localSetting)

      const githubSetting = await window.electronAPI.getSetting('GITHUB_CONFIG')
      if (githubSetting && githubSetting.trim()) {
        try {
          const config = JSON.parse(githubSetting)
          setGithubRepo(config.repo || '')
          setGithubToken(config.token || '')
          setGithubBranch(config.branch || 'main')
          setGitUser(config.gitUser || 'Qexo Desktop')
          setGitEmail(config.gitEmail || 'qexo@desktop.local')
          setProxy(config.proxy || '')
        } catch {}
      }

      const sourceSetting = await window.electronAPI.getSetting('SOURCE_GITHUB_CONFIG')
      if (sourceSetting && sourceSetting.trim()) {
        try {
          const config = JSON.parse(sourceSetting)
          setSourceRepo(config.repo || '')
          setSourceToken(config.token || '')
          setSourceBranch(config.branch || 'main')
          setSourceGitUser(config.gitUser || 'Qexo Desktop')
          setSourceGitEmail(config.gitEmail || 'qexo@desktop.local')
          setSourceProxy(config.proxy || '')
        } catch {}
      }
    } catch (e) {
      console.error('加载设置失败:', e)
    }
  }

  const handleSave = async () => {
    setLoading(true)
    setMsg('')
    try {
      await window.electronAPI.setSetting('LOCAL_PATH', localPath)

      const githubConfig = JSON.stringify({
        repo: githubRepo,
        token: githubToken,
        branch: githubBranch,
        gitUser,
        gitEmail,
        proxy
      })
      await window.electronAPI.setSetting('GITHUB_CONFIG', githubConfig)

      const sourceGithubConfig = JSON.stringify({
        repo: sourceRepo,
        token: sourceToken,
        branch: sourceBranch,
        gitUser: sourceGitUser,
        gitEmail: sourceGitEmail,
        proxy: sourceProxy
      })
      await window.electronAPI.setSetting('SOURCE_GITHUB_CONFIG', sourceGithubConfig)

      await window.electronAPI.setProvider({
        provider: 'local',
        params: { path: localPath, config: 'hexo' }
      })

      setMsg('配置保存成功')
    } catch (e: any) {
      setMsg('保存失败: ' + e.message)
    }
    setLoading(false)
  }

  return (
    <Box>
      <LoadingOverlay open={loading} />
      <Typography variant="h4" sx={{ mb: 3 }}>设置</Typography>

      {msg && <Alert severity={msg.includes('失败') ? 'error' : 'success'} sx={{ mb: 2 }} onClose={() => setMsg('')}>{msg}</Alert>}

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <FolderIcon color="primary" />
            <Typography variant="h6">本地博客目录</Typography>
          </Box>
          <TextField
            fullWidth
            label="本地路径"
            value={localPath}
            onChange={(e) => setLocalPath(e.target.value)}
            placeholder="C:/myblog"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={async () => {
                      const folder = await window.electronAPI.selectFolder()
                      if (folder) setLocalPath(folder)
                    }}
                    edge="end"
                  >
                    <FolderOpenIcon />
                  </IconButton>
                </InputAdornment>
              )
            }}
          />
        </CardContent>
      </Card>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <GitHubIcon color="primary" />
            <Typography variant="h6">GitHub 部署配置</Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            用于推送 <Chip label="public" size="small" variant="outlined" /> 静态文件的仓库，即博客展示仓库
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="仓库路径"
                value={githubRepo}
                onChange={(e) => setGithubRepo(e.target.value)}
                placeholder="username/repo"
                helperText="格式: owner/repo"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Token"
                value={githubToken}
                onChange={(e) => setGithubToken(e.target.value)}
                type="password"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="部署分支"
                value={githubBranch}
                onChange={(e) => setGithubBranch(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Git 用户名"
                value={gitUser}
                onChange={(e) => setGitUser(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Git 邮箱"
                value={gitEmail}
                onChange={(e) => setGitEmail(e.target.value)}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="代理地址（可选）"
                value={proxy}
                onChange={(e) => setProxy(e.target.value)}
                placeholder="http://127.0.0.1:7890"
                helperText="如果无法连接 GitHub，请填写代理地址"
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <BackupIcon color="secondary" />
            <Typography variant="h6">源文件备份仓库</Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            用于备份博客源文件（文章、配置、主题等），同步和拉取均与此仓库交互。部署时也会自动推送源文件到此仓库。
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="仓库路径"
                value={sourceRepo}
                onChange={(e) => setSourceRepo(e.target.value)}
                placeholder="username/blog-source"
                helperText="格式: owner/repo，留空则不启用源文件备份"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Token"
                value={sourceToken}
                onChange={(e) => setSourceToken(e.target.value)}
                type="password"
                helperText={sourceRepo ? "需要 repo 权限" : ""}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="分支"
                value={sourceBranch}
                onChange={(e) => setSourceBranch(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Git 用户名"
                value={sourceGitUser}
                onChange={(e) => setSourceGitUser(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Git 邮箱"
                value={sourceGitEmail}
                onChange={(e) => setSourceGitEmail(e.target.value)}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="代理地址（可选）"
                value={sourceProxy}
                onChange={(e) => setSourceProxy(e.target.value)}
                placeholder="http://127.0.0.1:7890"
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Button variant="contained" onClick={handleSave} disabled={loading}>
        保存所有配置
      </Button>
    </Box>
  )
}
