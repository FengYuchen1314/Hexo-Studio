import React, { useState, useEffect } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Alert from '@mui/material/Alert'
import Stepper from '@mui/material/Stepper'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import Grid from '@mui/material/Grid'
import Chip from '@mui/material/Chip'
import BuildIcon from '@mui/icons-material/Build'
import GitHubIcon from '@mui/icons-material/GitHub'
import BackupIcon from '@mui/icons-material/Backup'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import FolderIcon from '@mui/icons-material/Folder'
import { useAppStore } from '../../store/appStore'
import { TaskProgress, useTaskProgress } from '../../components/common/TaskProgress'

export default function DeployPage() {
  const { setPage } = useAppStore()
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')
  const [localPath, setLocalPath] = useState('')
  const [githubConfig, setGithubConfig] = useState<any>(null)
  const [sourceConfig, setSourceConfig] = useState<any>(null)
  const [initialized, setInitialized] = useState(false)
  const [activeStep, setActiveStep] = useState(0)
  const { progressOpen, startTask, closeProgress } = useTaskProgress()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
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

      const isInit = await window.electronAPI.isHexoInitialized()
      setInitialized(isInit)
      setActiveStep(isInit ? 1 : 0)
    } catch (e) {
      console.error('加载配置失败:', e)
    }
  }

  const handleInit = async () => {
    setLoading(true)
    startTask()
    try {
      const result = await window.electronAPI.initHexo()
      if (result.success) {
        setMsg(result.message)
        setInitialized(true)
        setActiveStep(1)
      } else {
        setMsg(result.message)
      }
    } catch (e: any) {
      setMsg('初始化失败: ' + e.message)
    }
    setLoading(false)
  }

  const handleBuild = async () => {
    setLoading(true)
    startTask()
    try {
      const result = await window.electronAPI.buildSite()
      if (result.status) {
        setMsg('构建成功！静态文件已生成到 public 目录')
        setActiveStep(2)
      } else {
        setMsg(result.msg)
      }
    } catch (e: any) {
      setMsg('构建失败: ' + e.message)
    }
    setLoading(false)
  }

  const handleDeploy = async () => {
    setLoading(true)
    startTask()
    try {
      const result = await window.electronAPI.deploySite()
      if (result.status) {
        setMsg('部署成功！' + (sourceConfig?.repo ? '源文件已同步到备份仓库' : ''))
      } else {
        setMsg(result.msg)
      }
    } catch (e: any) {
      setMsg('部署失败: ' + e.message)
    }
    setLoading(false)
  }

  const isConfigured = localPath && githubConfig?.repo && githubConfig?.token
  const hasSourceRepo = sourceConfig?.repo && sourceConfig?.token
  const steps = ['初始化 Hexo', '生成站点', '部署']

  return (
    <Box>
      <TaskProgress open={progressOpen} title="部署进度" onClose={closeProgress} />

      <Typography variant="h4" sx={{ mb: 3 }}>部署</Typography>

      {msg && <Alert severity="info" sx={{ mb: 2 }} onClose={() => setMsg('')}>{msg}</Alert>}

      {!isConfigured && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          请先在设置中配置本地路径和 GitHub 仓库信息。
          <Button size="small" onClick={() => setPage('settings')} sx={{ ml: 1 }}>
            前往设置
          </Button>
        </Alert>
      )}

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>部署流程</Typography>
          <Stepper activeStep={activeStep} sx={{ mb: 2 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
          <Typography variant="body2" color="text.secondary">
            1. 初始化/克隆 → 2. 生成静态文件 → 3. 部署到 GitHub
            {hasSourceRepo && ' + 自动推送源文件到备份仓库'}
          </Typography>
        </CardContent>
      </Card>

      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <BuildIcon sx={{ fontSize: 48, color: initialized ? 'success.main' : 'primary.main', mb: 2 }} />
              <Typography variant="h6" sx={{ mb: 1 }}>初始化 Hexo</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {hasSourceRepo
                  ? '从源文件仓库克隆到本地'
                  : initialized
                    ? 'Hexo 已初始化'
                    : '在本地目录初始化 Hexo 博客'}
              </Typography>
              {initialized ? (
                <Chip icon={<CheckCircleIcon />} label="已完成" color="success" />
              ) : (
                <Button variant="contained" onClick={handleInit} disabled={loading || !localPath}>
                  {hasSourceRepo ? '克隆源文件' : '初始化'}
                </Button>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <BuildIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6" sx={{ mb: 1 }}>生成站点</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                运行 hexo generate 生成静态文件
              </Typography>
              <Button
                variant="contained"
                onClick={handleBuild}
                disabled={loading || !initialized}
              >
                生成
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <GitHubIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6" sx={{ mb: 1 }}>部署到 GitHub</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {githubConfig?.repo
                  ? `推送到 ${githubConfig.repo}`
                  : '请先配置 GitHub 仓库'}
              </Typography>
              <Button
                variant="contained"
                onClick={handleDeploy}
                disabled={loading || !isConfigured || !initialized}
              >
                部署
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
            <Chip
              icon={<GitHubIcon />}
              label={githubConfig?.repo || '未配置部署仓库'}
              color={githubConfig?.repo ? 'success' : 'default'}
              variant="outlined"
            />
            <Chip
              label={`分支: ${githubConfig?.branch || 'main'}`}
              variant="outlined"
            />
            <Chip
              icon={<BackupIcon />}
              label={sourceConfig?.repo || '未配置源文件仓库'}
              color={hasSourceRepo ? 'secondary' : 'default'}
              variant="outlined"
            />
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}
