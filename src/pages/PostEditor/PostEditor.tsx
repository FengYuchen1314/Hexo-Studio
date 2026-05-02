import React, { useEffect, useState, useRef, useCallback } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import IconButton from '@mui/material/IconButton'
import Chip from '@mui/material/Chip'
import Collapse from '@mui/material/Collapse'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Grid from '@mui/material/Grid'
import Snackbar from '@mui/material/Snackbar'
import Alert from '@mui/material/Alert'
import SaveIcon from '@mui/icons-material/Save'
import PublishIcon from '@mui/icons-material/Publish'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ArticleIcon from '@mui/icons-material/Article'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import ImageIcon from '@mui/icons-material/Image'
import LinkIcon from '@mui/icons-material/Link'
import MarkdownEditor from '../../components/MarkdownEditor/MarkdownEditor'
import { LoadingOverlay } from '../../components/common/LoadingOverlay'
import { useAppStore } from '../../store/appStore'

export default function PostEditor() {
  const { editingFile, editingName, setPage, setEditing } = useAppStore()
  const [content, setContent] = useState('')
  const [title, setTitle] = useState('')
  const [tags, setTags] = useState('')
  const [categories, setCategories] = useState('')
  const [author, setAuthor] = useState('')
  const [cover, setCover] = useState('')
  const [coverField, setCoverField] = useState('cover')
  const [excerpt, setExcerpt] = useState('')
  const [originalFrontMatter, setOriginalFrontMatter] = useState<any>({})
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)
  const [infoExpanded, setInfoExpanded] = useState(true)
  const [linkDialogOpen, setLinkDialogOpen] = useState(false)
  const [linkInput, setLinkInput] = useState('')
  const [snackbar, setSnackbar] = useState<{ open: boolean; msg: string; severity: 'success' | 'error' }>({
    open: false,
    msg: '',
    severity: 'success'
  })
  const coverInputRef = useRef<HTMLInputElement>(null)
  const autoSaveRef = useRef(false)
  const savingRef = useRef(false)

  const stateRef = useRef({ content, title, tags, categories, author, cover, coverField, excerpt, originalFrontMatter, editingName, editingFile, hasChanges })
  stateRef.current = { content, title, tags, categories, author, cover, coverField, excerpt, originalFrontMatter, editingName, editingFile, hasChanges }

  const buildFrontMatter = (st: typeof stateRef.current) => {
    const fm: any = { ...st.originalFrontMatter }
    if (st.title) fm.title = st.title
    else delete fm.title
    const tagList = st.tags.split(',').map(t => t.trim()).filter(Boolean)
    if (tagList.length > 0) fm.tags = tagList
    else delete fm.tags
    const catList = st.categories.split(',').map(c => c.trim()).filter(Boolean)
    if (catList.length > 0) fm.categories = catList
    else delete fm.categories
    if (st.author) fm.author = st.author
    else delete fm.author
    const knownCoverFields = ['cover', 'cover_image', 'banner', 'thumbnail']
    for (const f of knownCoverFields) delete fm[f]
    if (st.cover) fm[st.coverField] = st.cover
    if (st.excerpt) fm.excerpt = st.excerpt
    else delete fm.excerpt
    return fm
  }

  const doAutoSave = useCallback(async () => {
    const st = stateRef.current
    if (!st.editingName || !st.editingFile || !st.hasChanges || savingRef.current) return
    savingRef.current = true
    autoSaveRef.current = true
    try {
      const front_matter = buildFrontMatter(st)
      await window.electronAPI.saveDraft({ file: st.editingName, content: st.content, front_matter, path: st.editingFile })
      setHasChanges(false)
      setSnackbar({ open: true, msg: '已自动保存草稿', severity: 'success' })
    } catch {}
    savingRef.current = false
    autoSaveRef.current = false
  }, [])

  useEffect(() => {
    if (editingFile) loadPost()
  }, [editingFile])

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasChanges) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [hasChanges])

  useEffect(() => {
    if (!editingFile) return
    const timer = setInterval(doAutoSave, 10000)
    return () => clearInterval(timer)
  }, [editingFile, doAutoSave])

  const loadPost = async () => {
    if (!editingFile) return
    setLoading(true)
    try {
      const result = await window.electronAPI.getPostDetails(editingFile)
      const fm = result.front_matter || {}

      const newTitle = fm.title || ''
      const newTags = Array.isArray(fm.tags) ? fm.tags.join(', ') : String(fm.tags || '')
      const newCategories = Array.isArray(fm.categories) ? fm.categories.join(', ') : String(fm.categories || '')
      const newExcerpt = fm.excerpt || fm.description || ''
      let newAuthor = fm.author || ''

      let detectedCoverField = 'cover'
      let newCover = ''
      if (fm.cover) { newCover = fm.cover; detectedCoverField = 'cover' }
      else if (fm.cover_image) { newCover = fm.cover_image; detectedCoverField = 'cover_image' }
      else if (fm.banner) { newCover = fm.banner; detectedCoverField = 'banner' }
      else if (fm.thumbnail) { newCover = fm.thumbnail; detectedCoverField = 'thumbnail' }

      const savedCoverField = await window.electronAPI.getSetting('COVER_FIELD')
      if (savedCoverField && !newCover) detectedCoverField = savedCoverField

      if (!newAuthor) {
        const defaultAuthor = await window.electronAPI.getSetting('POST_AUTHOR')
        if (defaultAuthor) newAuthor = defaultAuthor
      }

      setTitle(newTitle)
      setTags(newTags)
      setCategories(newCategories)
      setAuthor(newAuthor)
      setExcerpt(newExcerpt)
      setCover(newCover)
      setCoverField(detectedCoverField)
      setContent(result.content || '')
      setOriginalFrontMatter(fm)
    } catch (e) {
      console.error('加载失败:', e)
    }
    setLoading(false)
  }

  const getFrontMatter = () => {
    const fm: any = { ...originalFrontMatter }
    if (title) fm.title = title
    else delete fm.title
    const tagList = tags.split(',').map(t => t.trim()).filter(Boolean)
    if (tagList.length > 0) fm.tags = tagList
    else delete fm.tags
    const catList = categories.split(',').map(c => c.trim()).filter(Boolean)
    if (catList.length > 0) fm.categories = catList
    else delete fm.categories
    if (author) fm.author = author
    else delete fm.author
    const knownCoverFields = ['cover', 'cover_image', 'banner', 'thumbnail']
    for (const f of knownCoverFields) delete fm[f]
    if (cover) fm[coverField] = cover
    if (excerpt) fm.excerpt = excerpt
    else delete fm.excerpt
    return fm
  }

  const handleSave = async (publish: boolean) => {
    if (!editingName || !editingFile || savingRef.current) return
    setSaving(true)
    savingRef.current = true
    try {
      const front_matter = getFrontMatter()
      if (publish) {
        await window.electronAPI.savePost({ file: editingName, content, front_matter, path: editingFile })
      } else {
        await window.electronAPI.saveDraft({ file: editingName, content, front_matter, path: editingFile })
      }
      setHasChanges(false)
      setSnackbar({ open: true, msg: publish ? '发布成功' : '草稿已保存', severity: 'success' })
    } catch (e: any) {
      setSnackbar({ open: true, msg: '保存失败: ' + e.message, severity: 'error' })
    }
    setSaving(false)
    savingRef.current = false
  }

  const handleBack = () => {
    setEditing(null, null)
    setPage('posts')
  }

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const reader = new FileReader()
      const base64 = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve((reader.result as string).split(',')[1])
        reader.onerror = reject
        reader.readAsDataURL(file)
      })
      const ext = file.type.split('/')[1] || 'png'
      const fileName = `cover-${Date.now()}.${ext}`
      const result = await window.electronAPI.uploadImage({ file: base64, name: fileName, type: file.type })
      if (result.status && result.url) {
        setCover(result.url)
        setHasChanges(true)
        setSnackbar({ open: true, msg: '封面上传成功', severity: 'success' })
      } else {
        setSnackbar({ open: true, msg: result.msg || '上传失败', severity: 'error' })
      }
    } catch (err: any) {
      setSnackbar({ open: true, msg: '上传失败: ' + err.message, severity: 'error' })
    }
  }

  const handleLinkConfirm = () => {
    if (linkInput.trim()) {
      setCover(linkInput.trim())
      setHasChanges(true)
    }
    setLinkDialogOpen(false)
    setLinkInput('')
  }

  return (
    <Box>
      <LoadingOverlay open={saving} message="保存中..." />
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2.5 }}>
        <IconButton onClick={handleBack} sx={{ mr: 1 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>
          {editingName || '编辑文章'}
        </Typography>
        {hasChanges && (
          <Chip label="未保存" color="warning" size="small" sx={{ mr: 2 }} />
        )}
        <Button variant="outlined" startIcon={<SaveIcon />} onClick={() => handleSave(false)} disabled={saving} sx={{ mr: 1 }}>
          保存草稿
        </Button>
        <Button variant="contained" startIcon={<PublishIcon />} onClick={() => handleSave(true)} disabled={saving}>
          发布
        </Button>
      </Box>

      <Card sx={{ mb: 2 }}>
        <Box
          sx={{ display: 'flex', alignItems: 'center', px: 2, py: 1, cursor: 'pointer' }}
          onClick={() => setInfoExpanded(!infoExpanded)}
        >
          <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
            {title || '未设置标题'} {tags ? `· ${tags}` : ''}
          </Typography>
          <IconButton size="small">
            {infoExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </Box>
        <Collapse in={infoExpanded}>
          <CardContent sx={{ pt: 0 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  label="标题"
                  value={title}
                  onChange={(e) => { setTitle(e.target.value); setHasChanges(true) }}
                  size="small"
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="作者"
                  value={author}
                  onChange={(e) => { setAuthor(e.target.value); setHasChanges(true) }}
                  size="small"
                  placeholder="留空使用默认"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="标签"
                  value={tags}
                  onChange={(e) => { setTags(e.target.value); setHasChanges(true) }}
                  size="small"
                  helperText="用逗号分隔"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="分类"
                  value={categories}
                  onChange={(e) => { setCategories(e.target.value); setHasChanges(true) }}
                  size="small"
                  helperText="用逗号分隔"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="摘要"
                  value={excerpt}
                  onChange={(e) => { setExcerpt(e.target.value); setHasChanges(true) }}
                  size="small"
                  multiline
                  rows={2}
                  placeholder="文章摘要，留空则自动截取"
                />
              </Grid>
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                  <TextField
                    label="封面字段"
                    value={coverField}
                    onChange={(e) => { setCoverField(e.target.value); setHasChanges(true) }}
                    size="small"
                    sx={{ width: 140, flexShrink: 0 }}
                  />
                  <Box sx={{ flexGrow: 1 }}>
                    <TextField
                      fullWidth
                      label="封面图片链接"
                      value={cover}
                      onChange={(e) => { setCover(e.target.value); setHasChanges(true) }}
                      size="small"
                      placeholder="https://example.com/cover.jpg"
                      InputProps={{
                        endAdornment: (
                          <Box sx={{ display: 'flex', gap: 0.5 }}>
                            <input
                              ref={coverInputRef}
                              type="file"
                              accept="image/*"
                              style={{ display: 'none' }}
                              onChange={handleCoverUpload}
                            />
                            <IconButton size="small" onClick={() => coverInputRef.current?.click()}>
                              <ImageIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                            <IconButton size="small" onClick={() => { setLinkInput(cover); setLinkDialogOpen(true) }}>
                              <LinkIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                            {cover && (
                              <IconButton size="small" color="error" onClick={() => { setCover(''); setHasChanges(true) }}>
                                <span style={{ fontSize: 14 }}>✕</span>
                              </IconButton>
                            )}
                          </Box>
                        )
                      }}
                    />
                  </Box>
                </Box>
                {cover && (
                  <Box
                    component="img"
                    src={cover}
                    sx={{
                      mt: 1,
                      width: '100%',
                      maxHeight: 160,
                      objectFit: 'cover',
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                    onError={(e: any) => { e.target.style.display = 'none' }}
                  />
                )}
              </Grid>
            </Grid>
          </CardContent>
        </Collapse>
      </Card>

      <MarkdownEditor
        value={content}
        onChange={(val) => { setContent(val); setHasChanges(true) }}
        height={500}
      />

      <Dialog open={linkDialogOpen} onClose={() => setLinkDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>输入封面图片链接</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="图片链接"
            value={linkInput}
            onChange={(e) => setLinkInput(e.target.value)}
            placeholder="https://example.com/cover.jpg"
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLinkDialogOpen(false)}>取消</Button>
          <Button variant="contained" onClick={handleLinkConfirm}>确定</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert severity={snackbar.severity}>{snackbar.msg}</Alert>
      </Snackbar>
    </Box>
  )
}
