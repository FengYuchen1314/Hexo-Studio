import React, { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import SaveIcon from '@mui/icons-material/Save'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ChatIcon from '@mui/icons-material/Chat'
import { useAppStore } from '../../store/appStore'

export default function TalkEditor() {
  const { setPage } = useAppStore()
  const [content, setContent] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')

  const addTag = () => {
    if (tagInput && !tags.includes(tagInput)) {
      setTags([...tags, tagInput])
      setTagInput('')
    }
  }

  const handleSave = async () => {
    await window.electronAPI.saveTalk({ content, tags, values: '{}' })
    setPage('talks')
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Tooltip title="返回">
          <IconButton onClick={() => setPage('talks')} sx={{ mr: 1 }}>
            <ArrowBackIcon />
          </IconButton>
        </Tooltip>
        <ChatIcon sx={{ mr: 1, color: 'primary.main' }} />
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          新建说说
        </Typography>
        <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave}>
          保存
        </Button>
      </Box>

      <Card>
        <CardContent>
          <TextField
            fullWidth
            label="内容"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            multiline
            rows={6}
            sx={{ mb: 2 }}
            placeholder="分享你的想法..."
          />
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 1 }}>
            <TextField
              size="small"
              label="添加标签"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
            />
            <Button size="small" onClick={addTag}>添加</Button>
          </Box>
          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
            {tags.map((tag, i) => (
              <Chip key={i} label={tag} size="small" onDelete={() => setTags(tags.filter((_, j) => j !== i))} />
            ))}
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}
