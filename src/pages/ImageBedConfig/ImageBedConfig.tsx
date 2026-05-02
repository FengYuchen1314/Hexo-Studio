import React, { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Alert from '@mui/material/Alert'
import Grid from '@mui/material/Grid'
import Link from '@mui/material/Link'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import GitHubIcon from '@mui/icons-material/GitHub'
import StorageIcon from '@mui/icons-material/Storage'
import { LoadingOverlay } from '../../components/common/LoadingOverlay'

export default function ImageBedConfig() {
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')
  const [providerType, setProviderType] = useState('github')
  const [config, setConfig] = useState({
    token: '',
    repo: '',
    branch: 'main',
    path: 'images',
    endpoint: '',
    bucket: '',
    region: '',
    accessKey: '',
    secretKey: '',
    url: ''
  })

  useEffect(() => {
    loadConfig()
  }, [])

  const loadConfig = async () => {
    try {
      const saved = await window.electronAPI.getSetting('IMG_HOST')
      if (saved) {
        const data = JSON.parse(saved)
        setProviderType(data.type || 'github')
        setConfig(data.params || {})
      }
    } catch {}
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      await window.electronAPI.setSetting('IMG_HOST', JSON.stringify({
        type: providerType,
        params: config
      }))
      setMsg('图床配置保存成功')
    } catch (e: any) {
      setMsg('保存失败: ' + e.message)
    }
    setLoading(false)
  }

  const getPreviewUrl = () => {
    if (providerType === 's3') {
      const path = (config.path || 'images').replace(/^\/+|\/+$/g, '')
      const publicUrl = (config.url || `${config.endpoint}/${config.bucket}`).replace(/\/+$/, '')
      return `${publicUrl}/${path ? path + '/' : ''}example.png`
    }
    return ''
  }

  const previewUrl = getPreviewUrl()

  return (
    <Box>
      <LoadingOverlay open={loading} />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
        <Typography variant="h4">图床配置</Typography>
      </Box>

      {msg && <Alert severity="info" sx={{ mb: 2 }} onClose={() => setMsg('')}>{msg}</Alert>}

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>选择图床类型</Typography>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Card
                variant="outlined"
                sx={{
                  p: 2,
                  cursor: 'pointer',
                  borderColor: providerType === 'github' ? 'primary.main' : 'divider',
                  bgcolor: providerType === 'github' ? 'secondaryContainer.main' : 'transparent',
                  '&:hover': { borderColor: 'primary.main' }
                }}
                onClick={() => setProviderType('github')}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <GitHubIcon />
                  <Typography variant="subtitle1" sx={{ color: providerType === 'github' ? 'onSecondaryContainer.main' : 'text.primary' }}>GitHub</Typography>
                </Box>
                <Typography variant="caption" color="text.secondary">
                  使用 GitHub 仓库存储图片
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={6}>
              <Card
                variant="outlined"
                sx={{
                  p: 2,
                  cursor: 'pointer',
                  borderColor: providerType === 's3' ? 'primary.main' : 'divider',
                  bgcolor: providerType === 's3' ? 'secondaryContainer.main' : 'transparent',
                  '&:hover': { borderColor: 'primary.main' }
                }}
                onClick={() => setProviderType('s3')}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <StorageIcon />
                  <Typography variant="subtitle1" sx={{ color: providerType === 's3' ? 'onSecondaryContainer.main' : 'text.primary' }}>S3 兼容存储</Typography>
                </Box>
                <Typography variant="caption" color="text.secondary">
                  支持 AWS S3、MinIO、Cloudflare R2 等
                </Typography>
              </Card>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>
            {providerType === 'github' ? 'GitHub 配置' : 'S3 配置'}
          </Typography>
          <Grid container spacing={2}>
            {providerType === 'github' ? (
              <>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="GitHub Token"
                    type="password"
                    value={config.token}
                    onChange={(e) => setConfig({ ...config, token: e.target.value })}
                    helperText="需要 repo 权限的 Personal Access Token"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="仓库 (owner/repo)"
                    value={config.repo}
                    onChange={(e) => setConfig({ ...config, repo: e.target.value })}
                    placeholder="username/image-repo"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="分支"
                    value={config.branch}
                    onChange={(e) => setConfig({ ...config, branch: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="存储路径"
                    value={config.path}
                    onChange={(e) => setConfig({ ...config, path: e.target.value })}
                    helperText="仓库内的文件夹路径，如 images"
                  />
                </Grid>
              </>
            ) : (
              <>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Endpoint"
                    value={config.endpoint}
                    onChange={(e) => setConfig({ ...config, endpoint: e.target.value })}
                    placeholder="https://s3.amazonaws.com"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Bucket"
                    value={config.bucket}
                    onChange={(e) => setConfig({ ...config, bucket: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Region"
                    value={config.region}
                    onChange={(e) => setConfig({ ...config, region: e.target.value })}
                    placeholder="us-east-1"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Access Key"
                    value={config.accessKey}
                    onChange={(e) => setConfig({ ...config, accessKey: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Secret Key"
                    type="password"
                    value={config.secretKey}
                    onChange={(e) => setConfig({ ...config, secretKey: e.target.value })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="自定义域名 (可选)"
                    value={config.url}
                    onChange={(e) => setConfig({ ...config, url: e.target.value })}
                    helperText="留空则使用默认地址"
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="存储路径"
                    value={config.path}
                    onChange={(e) => setConfig({ ...config, path: e.target.value })}
                    helperText="Bucket 内的文件夹路径"
                  />
                </Grid>
                <Grid item xs={12}>
                  <Card variant="outlined" sx={{ p: 2, bgcolor: 'secondaryContainer.main' }}>
                    <Typography variant="body2" sx={{ color: 'onSecondaryContainer.main', mb: 0.5 }}>
                      最终链接预览
                    </Typography>
                    {previewUrl && config.endpoint ? (
                      <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                        <Link href={previewUrl} target="_blank" rel="noopener" underline="hover">
                          {previewUrl}
                        </Link>
                      </Typography>
                    ) : (
                      <Typography variant="body2" color="text.disabled">
                        请填写 Endpoint 和 Bucket 以预览链接
                      </Typography>
                    )}
                  </Card>
                </Grid>
              </>
            )}
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', gap: 1 }}>
            <Button variant="contained" onClick={handleSave}>
              保存配置
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}
