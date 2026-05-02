import React, { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import SaveIcon from '@mui/icons-material/Save'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import DescriptionIcon from '@mui/icons-material/Description'
import MarkdownEditor from '../../components/MarkdownEditor/MarkdownEditor'
import { LoadingOverlay } from '../../components/common/LoadingOverlay'
import { useAppStore } from '../../store/appStore'

export default function PageEditor() {
  const { editingFile, editingName, setPage, setEditing } = useAppStore()
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (editingFile) loadPage()
  }, [editingFile])

  const loadPage = async () => {
    if (!editingFile) return
    setLoading(true)
    try {
      const content = await window.electronAPI.getProviderContent(editingFile)
      setContent(content || '')
    } catch { setContent('') }
    setLoading(false)
  }

  const handleSave = async () => {
    if (!editingName || !editingFile) return
    setSaving(true)
    try {
      await window.electronAPI.savePage({ file: editingName, content, path: editingFile })
    } catch {}
    setSaving(false)
  }

  const handleBack = () => {
    setEditing(null, null)
    setPage('pages')
  }

  return (
    <Box>
      <LoadingOverlay open={saving} message="保存中..." />
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Tooltip title="返回">
          <IconButton onClick={handleBack} sx={{ mr: 1 }}>
            <ArrowBackIcon />
          </IconButton>
        </Tooltip>
        <DescriptionIcon sx={{ mr: 1, color: 'primary.main' }} />
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          编辑页面
        </Typography>
        <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave} disabled={saving}>
          保存
        </Button>
      </Box>

      <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2, ml: 5 }}>
        {editingName}
      </Typography>

      <MarkdownEditor
        value={content}
        onChange={setContent}
        height={500}
      />
    </Box>
  )
}
