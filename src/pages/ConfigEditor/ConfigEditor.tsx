import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import SaveIcon from '@mui/icons-material/Save'

export default function ConfigEditor() {
  const [searchParams] = useSearchParams()
  const filePath = searchParams.get('file') || ''
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const filename = filePath.split('/').pop() || ''

  useEffect(() => { if (filePath) loadConfig() }, [filePath])

  const loadConfig = async () => {
    setLoading(true)
    try {
      const data = await window.electronAPI.getProviderContent(filePath)
      setContent(data || '')
    } catch { setContent('') }
    setLoading(false)
  }

  const handleSave = async () => {
    await window.electronAPI.saveFile(filePath, content)
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">编辑配置: {filename}</Typography>
        <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave}>保存</Button>
      </Box>
      <Card>
        <CardContent>
          <TextField fullWidth multiline minRows={25} maxRows={50} value={content}
            onChange={(e) => setContent(e.target.value)}
            sx={{ '& .MuiInputBase-root': { fontFamily: 'monospace', fontSize: 14 } }}
          />
        </CardContent>
      </Card>
    </Box>
  )
}
