import React, { useEffect, useState, useRef } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import ImageList from '@mui/material/ImageList'
import ImageListItem from '@mui/material/ImageListItem'
import ImageListItemBar from '@mui/material/ImageListItemBar'
import DeleteIcon from '@mui/icons-material/Delete'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import ImageIcon from '@mui/icons-material/Image'
import SearchIcon from '@mui/icons-material/Search'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import Snackbar from '@mui/material/Snackbar'
import Alert from '@mui/material/Alert'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { useAppStore } from '../../store/appStore'

export default function ImageGallery() {
  const { setPage } = useAppStore()
  const [images, setImages] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [confirmDialog, setConfirmDialog] = useState<any>({ open: false })
  const [snackbar, setSnackbar] = useState<{ open: boolean; msg: string }>({ open: false, msg: '' })
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { loadImages() }, [])

  const loadImages = async () => {
    try { setImages((await window.electronAPI.getImages()) || []) } catch {}
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const result = await window.electronAPI.uploadImage({
      file: file.path,
      name: file.name,
      type: file.type
    })
    if (result.status) {
      loadImages()
      setSnackbar({ open: true, msg: '上传成功' })
    }
  }

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url)
    setSnackbar({ open: true, msg: '已复制图片链接' })
  }

  const filtered = images.filter((img: any) => !search || img.name.toUpperCase().includes(search.toUpperCase()))

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">图片库</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            size="small"
            placeholder="搜索图片..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <Button
            variant="outlined"
            onClick={() => setPage('image-bed-config')}
          >
            图床配置
          </Button>
          <input type="file" ref={fileInputRef} style={{ display: 'none' }} accept="image/*" onChange={handleUpload} />
          <Button variant="contained" startIcon={<CloudUploadIcon />} onClick={() => fileInputRef.current?.click()}>
            上传图片
          </Button>
        </Box>
      </Box>

      <Card>
        <CardContent>
          {filtered.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
              <ImageIcon sx={{ fontSize: 48, mb: 1, opacity: 0.5 }} />
              <Typography>暂无图片</Typography>
              <Button
                variant="outlined"
                size="small"
                sx={{ mt: 2 }}
                onClick={() => fileInputRef.current?.click()}
              >
                上传第一张图片
              </Button>
            </Box>
          ) : (
            <ImageList cols={4} gap={16}>
              {filtered.map((img: any, i: number) => (
                <ImageListItem key={i}>
                  <img
                    src={img.url}
                    alt={img.name}
                    style={{ height: 200, objectFit: 'cover', borderRadius: 8 }}
                    loading="lazy"
                  />
                  <ImageListItemBar
                    title={img.name}
                    subtitle={img.date ? new Date(parseFloat(img.date) * 1000).toLocaleDateString() : ''}
                    actionIcon={
                      <Box>
                        <IconButton size="small" sx={{ color: '#fff' }} onClick={() => handleCopyUrl(img.url)}>
                          <ContentCopyIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" sx={{ color: '#fff' }} onClick={() => setConfirmDialog({
                          open: true, title: '确认删除', content: `确定删除 "${img.name}"?`,
                          action: async () => { await window.electronAPI.deleteImage({ name: img.name, sync: true }); loadImages() }
                        })}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    }
                  />
                </ImageListItem>
              ))}
            </ImageList>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog {...confirmDialog} onConfirm={() => { confirmDialog.action(); setConfirmDialog({ open: false }) }} onCancel={() => setConfirmDialog({ open: false })} />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity="success" onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.msg}
        </Alert>
      </Snackbar>
    </Box>
  )
}
