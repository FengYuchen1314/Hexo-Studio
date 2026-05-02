import React, { useState } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import AddIcon from '@mui/icons-material/Add'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ArticleIcon from '@mui/icons-material/Article'
import { useAppStore } from '../../store/appStore'

export default function NewPost() {
  const { setPage, setEditing } = useAppStore()
  const [filename, setFilename] = useState('')
  const [error, setError] = useState('')

  const handleCreate = async () => {
    if (!filename) { setError('请输入文件名'); return }
    setError('')
    try {
      await window.electronAPI.newPost(filename)
      setEditing(`source/_posts/${filename}.md`, `${filename}.md`)
      setPage('post-editor')
    } catch (e: any) {
      setError(e.message || '创建失败')
    }
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Tooltip title="返回">
          <IconButton onClick={() => setPage('posts')} sx={{ mr: 1 }}>
            <ArrowBackIcon />
          </IconButton>
        </Tooltip>
        <ArticleIcon sx={{ mr: 1, color: 'primary.main' }} />
        <Typography variant="h4">新建文章</Typography>
      </Box>

      <Card sx={{ maxWidth: 500 }}>
        <CardContent>
          <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 500 }}>
            创建新文章
          </Typography>
          <TextField
            fullWidth
            label="文件名（不含扩展名）"
            value={filename}
            onChange={(e) => { setFilename(e.target.value); setError('') }}
            error={!!error}
            helperText={error || `将创建为: source/_posts/${filename || '...'}.md`}
            sx={{ mb: 3 }}
            autoFocus
            placeholder="my-new-post"
          />
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreate}
            fullWidth
            size="large"
          >
            创建文章
          </Button>
        </CardContent>
      </Card>
    </Box>
  )
}
