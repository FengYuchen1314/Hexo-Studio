import React, { useState } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Alert from '@mui/material/Alert'
import Grid from '@mui/material/Grid'
import DownloadIcon from '@mui/icons-material/Download'
import UploadIcon from '@mui/icons-material/Upload'
import { LoadingOverlay } from '../../components/common/LoadingOverlay'

const importTypes = [
  { key: 'settings', label: '设置' },
  { key: 'images', label: '图片' },
  { key: 'friends', label: '友链' },
  { key: 'notifications', label: '通知' },
  { key: 'custom', label: '自定义字段' },
  { key: 'uv', label: 'UV 统计' },
  { key: 'pv', label: 'PV 统计' },
  { key: 'talks', label: '说说' },
  { key: 'posts', label: '文章' },
]

export default function DataMigration() {
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  const handleExport = async () => {
    setLoading(true)
    try {
      const result = await window.electronAPI.exportData()
      if (result.status) {
        const blob = new Blob([JSON.stringify(result.data, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'qexo-export.json'
        a.click()
        URL.revokeObjectURL(url)
        setMsg('导出成功')
      } else {
        setMsg(result.msg || '导出失败')
      }
    } catch (e: any) { setMsg('导出失败: ' + e.message) }
    setLoading(false)
  }

  const handleImport = async (type: string) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async (e: any) => {
      setLoading(true)
      try {
        const file = e.target.files[0]
        const text = await file.text()
        const data = JSON.parse(text)
        const items = data[type] || []
        const result = await window.electronAPI.importData(type, items)
        setMsg(result.msg || '导入成功')
      } catch (e: any) { setMsg('导入失败: ' + e.message) }
      setLoading(false)
    }
    input.click()
  }

  return (
    <Box>
      <LoadingOverlay open={loading} />
      <Typography variant="h4" sx={{ mb: 3 }}>数据迁移</Typography>
      {msg && <Alert severity="info" sx={{ mb: 2 }} onClose={() => setMsg('')}>{msg}</Alert>}

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>导出</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                将所有数据导出为 JSON 文件
              </Typography>
              <Button variant="contained" startIcon={<DownloadIcon />} onClick={handleExport}>
                导出全部数据
              </Button>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>导入</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                选择要导入的数据类型
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {importTypes.map((t) => (
                  <Button key={t.key} variant="outlined" size="small" startIcon={<UploadIcon />}
                    onClick={() => handleImport(t.key)}>
                    {t.label}
                  </Button>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
