import React, { useState, useEffect } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import Stepper from '@mui/material/Stepper'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import Collapse from '@mui/material/Collapse'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import FolderOpenIcon from '@mui/icons-material/FolderOpen'

const steps = ['选择语言', '创建管理员', '配置博客']

interface SetupWizardProps {
  onComplete: () => void
}

export default function SetupWizard({ onComplete }: SetupWizardProps) {
  const [activeStep, setActiveStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [language, setLanguage] = useState('zh_CN')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [repassword, setRepassword] = useState('')
  const [blogPath, setBlogPath] = useState('')
  const [githubRepo, setGithubRepo] = useState('')
  const [githubToken, setGithubToken] = useState('')
  const [githubBranch, setGithubBranch] = useState('main')
  const [sourceRepo, setSourceRepo] = useState('')
  const [sourceToken, setSourceToken] = useState('')
  const [sourceBranch, setSourceBranch] = useState('main')
  const [sourceExpanded, setSourceExpanded] = useState(false)

  useEffect(() => {
    window.electronAPI.getInitStep().then((step) => {
      const s = parseInt(step)
      if (s >= 2) setActiveStep(1)
      if (s >= 3) setActiveStep(2)
    })
  }, [])

  const handleNext = async () => {
    setLoading(true)
    setError('')
    try {
      if (activeStep === 0) {
        await window.electronAPI.initStep({ step: '1', language })
        await window.electronAPI.setInitStep('2')
        setActiveStep(1)
      } else if (activeStep === 1) {
        if (password !== repassword) {
          setError('两次密码不一致')
          setLoading(false)
          return
        }
        await window.electronAPI.initStep({ step: '2', username, password, repassword })
        await window.electronAPI.setInitStep('3')
        setActiveStep(2)
      } else if (activeStep === 2) {
        await window.electronAPI.setSetting('LOCAL_PATH', blogPath)

        await window.electronAPI.setSetting('GITHUB_CONFIG', JSON.stringify({
          repo: githubRepo,
          token: githubToken,
          branch: githubBranch
        }))

        if (sourceRepo && sourceToken) {
          await window.electronAPI.setSetting('SOURCE_GITHUB_CONFIG', JSON.stringify({
            repo: sourceRepo,
            token: sourceToken,
            branch: sourceBranch
          }))
        }

        await window.electronAPI.setProvider({
          provider: 'local',
          params: { path: blogPath, config: 'hexo' }
        })

        await window.electronAPI.setInitStep('6')
        onComplete()
      }
    } catch (e: any) {
      setError(e.message || '操作失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        p: 2,
      }}
    >
      <Card sx={{ maxWidth: 520, width: '100%', borderRadius: 4 }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 4 }}>
            <img src="/icon.png" alt="Qexo" style={{ width: 40, height: 40 }} />
            <Typography variant="h5" sx={{ fontWeight: 500 }}>
              初始化 Qexo
            </Typography>
          </Box>

          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          {activeStep === 0 && (
            <Box>
              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 500 }}>
                选择界面语言
              </Typography>
              <TextField
                select
                fullWidth
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <MenuItem value="zh_CN">中文 (简体)</MenuItem>
                <MenuItem value="en_US">English</MenuItem>
              </TextField>
            </Box>
          )}

          {activeStep === 1 && (
            <Box>
              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 500 }}>
                创建管理员账户
              </Typography>
              <TextField
                fullWidth
                label="用户名"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="密码"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="确认密码"
                type="password"
                value={repassword}
                onChange={(e) => setRepassword(e.target.value)}
              />
            </Box>
          )}

          {activeStep === 2 && (
            <Box>
              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 500 }}>
                配置博客
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                配置本地博客目录和 GitHub 仓库
              </Typography>
              <TextField
                fullWidth
                label="本地博客路径"
                value={blogPath}
                onChange={(e) => setBlogPath(e.target.value)}
                placeholder="C:/myblog"
                helperText="Hexo 博客的根目录"
                sx={{ mb: 2 }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={async () => {
                          const folder = await window.electronAPI.selectFolder()
                          if (folder) setBlogPath(folder)
                        }}
                        edge="end"
                      >
                        <FolderOpenIcon />
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />
              <TextField
                fullWidth
                label="GitHub 部署仓库"
                value={githubRepo}
                onChange={(e) => setGithubRepo(e.target.value)}
                placeholder="username/blog-deploy"
                helperText="用于部署展示的仓库 (owner/repo)"
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="GitHub Token"
                value={githubToken}
                onChange={(e) => setGithubToken(e.target.value)}
                type="password"
                helperText="需要 repo 权限的 Personal Access Token"
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="部署分支"
                value={githubBranch}
                onChange={(e) => setGithubBranch(e.target.value)}
                sx={{ mb: 2 }}
              />

              <Box
                sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer', mb: 1 }}
                onClick={() => setSourceExpanded(!sourceExpanded)}
              >
                <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
                  源文件备份仓库（可选）
                </Typography>
                <IconButton size="small">
                  {sourceExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                </IconButton>
              </Box>
              <Collapse in={sourceExpanded}>
                <Alert severity="info" sx={{ mb: 2 }}>
                  源文件仓库用于备份博客源码，同步和拉取均与此仓库交互
                </Alert>
                <TextField
                  fullWidth
                  label="源文件仓库"
                  value={sourceRepo}
                  onChange={(e) => setSourceRepo(e.target.value)}
                  placeholder="username/blog-source"
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  label="源文件仓库 Token"
                  value={sourceToken}
                  onChange={(e) => setSourceToken(e.target.value)}
                  type="password"
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  label="源文件仓库分支"
                  value={sourceBranch}
                  onChange={(e) => setSourceBranch(e.target.value)}
                />
              </Collapse>
            </Box>
          )}

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4 }}>
            <Button
              variant="contained"
              onClick={handleNext}
              disabled={loading}
              size="large"
              sx={{ minWidth: 120 }}
            >
              {loading ? <CircularProgress size={24} /> : activeStep === 2 ? '完成' : '下一步'}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}
