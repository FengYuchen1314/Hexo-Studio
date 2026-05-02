import React, { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Alert from '@mui/material/Alert'
import Chip from '@mui/material/Chip'
import CloudDownloadIcon from '@mui/icons-material/CloudDownload'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import SyncIcon from '@mui/icons-material/Sync'
import GitHubIcon from '@mui/icons-material/GitHub'
import BackupIcon from '@mui/icons-material/Backup'
import FolderIcon from '@mui/icons-material/Folder'
import { TaskProgress, useTaskProgress } from '../../components/common/TaskProgress'

export default function CloudSync() {
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')
  const [localPath, setLocalPath] = useState('')
  const [githubConfig, setGithubConfig] = useState<any>(null)
  const [sourceConfig, setSourceConfig] = useState<any>(null)
  const [lastSync, setLastSync] = useState<string | null>(null)
  const { progressOpen, startTask, closeProgress } = useTaskProgress()

  useEffect(() => {
    loadConfig()
  }, [])

  const loadConfig = async () => {
    try {
      const lp = await window.electronAPI.getSetting('LOCAL_PATH')
      setLocalPath(lp || '')

      const github = await window.electronAPI.getSetting('GITHUB_CONFIG')
      if (github && github.trim()) {
        try { setGithubConfig(JSON.parse(github)) } catch {}
      }

      const source = await window.electronAPI.getSetting('SOURCE_GITHUB_CONFIG')
      if (source && source.trim()) {
        try { setSourceConfig(JSON.parse(source)) } catch {}
      }

      const last = await window.electronAPI.getSetting('LAST_SYNC_TIME')
      if (last) setLastSync(last)
    } catch {}
  }

  const isConfigured = localPath && (githubConfig?.repo && githubConfig?.token || sourceConfig?.repo && sourceConfig?.token)
  const hasSourceRepo = sourceConfig?.repo && sourceConfig?.token
  const activeRepo = hasSourceRepo ? sourceConfig : githubConfig
  const activeLabel = hasSourceRepo ? '源文件仓库' : '部署仓库'

  const handlePull = async () => {
    setLoading(true)
    startTask()
    try {
      const result = hasSourceRepo
        ? await window.electronAPI.sourceRepoPull()
        : await window.electronAPI.syncFromCloud()
      setMsg(result.msg)
      if (result.status) {
        await window.electronAPI.setSetting('LAST_SYNC_TIME', new Date().toISOString())
        setLastSync(new Date().toISOString())
      }
    } catch (e: any) {
      setMsg('拉取失败: ' + e.message)
    }
    setLoading(false)
  }

  const handlePush = async () => {
    setLoading(true)
    startTask()
    try {
      const result = hasSourceRepo
        ? await window.electronAPI.sourceRepoPush()
        : await window.electronAPI.syncToCloud()
      setMsg(result.msg)
      if (result.status) {
        await window.electronAPI.setSetting('LAST_SYNC_TIME', new Date().toISOString())
        setLastSync(new Date().toISOString())
      }
    } catch (e: any) {
      setMsg('推送失败: ' + e.message)
    }
    setLoading(false)
  }

  const handleSync = async () => {
    setLoading(true)
    startTask()
    try {
      const result = await window.electronAPI.syncBidirectional()
      setMsg(result.msg)
      if (result.status) {
        await window.electronAPI.setSetting('LAST_SYNC_TIME', new Date().toISOString())
        setLastSync(new Date().toISOString())
      }
    } catch (e: any) {
      setMsg('同步失败: ' + e.message)
    }
    setLoading(false)
  }

  return (
    <Box>
      <TaskProgress open={progressOpen} title="同步进度" onClose={closeProgress} />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">云端同步</Typography>
        {lastSync && (
          <Typography variant="caption" color="text.secondary">
            上次同步: {new Date(lastSync).toLocaleString()}
          </Typography>
        )}
      </Box>

      {msg && <Alert severity="info" sx={{ mb: 2 }} onClose={() => setMsg('')}>{msg}</Alert>}

      {hasSourceRepo && (
        <Alert severity="info" sx={{ mb: 2 }}>
          已配置源文件备份仓库，同步操作将与 <strong>{sourceConfig.repo}</strong> 交互
        </Alert>
      )}

      {!isConfigured && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          请先在设置中配置本地路径和 GitHub 仓库信息。
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <CloudDownloadIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6" sx={{ mb: 1 }}>从云端拉取</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                从{activeLabel}拉取最新内容到本地
              </Typography>
              <Button
                variant="contained"
                startIcon={<CloudDownloadIcon />}
                onClick={handlePull}
                disabled={!isConfigured || loading}
                fullWidth
              >
                拉取
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <CloudUploadIcon sx={{ fontSize: 48, color: 'secondary.main', mb: 2 }} />
              <Typography variant="h6" sx={{ mb: 1 }}>推送到云端</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                将本地更改推送到{activeLabel}
              </Typography>
              <Button
                variant="contained"
                color="secondary"
                startIcon={<CloudUploadIcon />}
                onClick={handlePush}
                disabled={!isConfigured || loading}
                fullWidth
              >
                推送
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <SyncIcon sx={{ fontSize: 48, color: 'success.main', mb: 2 }} />
              <Typography variant="h6" sx={{ mb: 1 }}>双向同步</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                智能合并本地和{activeLabel}的更改
              </Typography>
              <Button
                variant="contained"
                color="success"
                startIcon={<SyncIcon />}
                onClick={handleSync}
                disabled={!isConfigured || loading}
                fullWidth
              >
                同步
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>当前配置</Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Chip
              icon={<FolderIcon />}
              label={localPath || '未配置本地路径'}
              color={localPath ? 'primary' : 'default'}
              variant="outlined"
            />
            {hasSourceRepo ? (
              <Chip
                icon={<BackupIcon />}
                label={`源文件: ${sourceConfig.repo}`}
                color="secondary"
                variant="outlined"
              />
            ) : (
              <Chip
                icon={<GitHubIcon />}
                label={githubConfig?.repo || '未配置 GitHub 仓库'}
                color={githubConfig?.repo ? 'success' : 'default'}
                variant="outlined"
              />
            )}
            <Chip
              label={`分支: ${activeRepo?.branch || 'main'}`}
              variant="outlined"
            />
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}
