import React, { useState, useRef, useCallback } from 'react'
import Box from '@mui/material/Box'
import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Snackbar from '@mui/material/Snackbar'
import Alert from '@mui/material/Alert'
import Divider from '@mui/material/Divider'
import EditIcon from '@mui/icons-material/Edit'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VerticalSplitIcon from '@mui/icons-material/VerticalSplit'
import FormatBoldIcon from '@mui/icons-material/FormatBold'
import FormatItalicIcon from '@mui/icons-material/FormatItalic'
import CodeIcon from '@mui/icons-material/Code'
import LinkIcon from '@mui/icons-material/Link'
import ImageIcon from '@mui/icons-material/Image'
import TitleIcon from '@mui/icons-material/Title'
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted'
import FormatQuoteIcon from '@mui/icons-material/FormatQuote'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  height?: number
}

export default function MarkdownEditor({
  value,
  onChange,
  placeholder = '在此输入 Markdown 内容...',
  height = 500
}: MarkdownEditorProps) {
  const [mode, setMode] = useState<'edit' | 'preview' | 'split'>('split')
  const [snackbar, setSnackbar] = useState<{ open: boolean; msg: string; severity: 'success' | 'error' }>({
    open: false,
    msg: '',
    severity: 'success'
  })
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const insertText = useCallback((before: string, after: string = '') => {
    const textarea = textareaRef.current
    if (!textarea) return
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selected = value.substring(start, end)
    const newText = value.substring(0, start) + before + selected + after + value.substring(end)
    onChange(newText)
    setTimeout(() => {
      textarea.focus()
      textarea.setSelectionRange(start + before.length, start + before.length + selected.length)
    }, 0)
  }, [value, onChange])

  const handlePaste = useCallback(async (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items
    if (!items) return
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        e.preventDefault()
        const file = item.getAsFile()
        if (!file) continue
        try {
          const reader = new FileReader()
          const base64 = await new Promise<string>((resolve, reject) => {
            reader.onload = () => resolve((reader.result as string).split(',')[1])
            reader.onerror = reject
            reader.readAsDataURL(file)
          })
          const ext = file.type.split('/')[1] || 'png'
          const fileName = `image-${Date.now()}.${ext}`
          const result = await window.electronAPI.uploadImage({ file: base64, name: fileName, type: file.type })
          if (result.status && result.url) {
            insertText(`![${fileName}](${result.url})`)
            setSnackbar({ open: true, msg: '图片上传成功', severity: 'success' })
          } else {
            setSnackbar({ open: true, msg: result.msg || '上传失败', severity: 'error' })
          }
        } catch (err: any) {
          setSnackbar({ open: true, msg: '上传失败: ' + err.message, severity: 'error' })
        }
        return
      }
    }
  }, [insertText])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case 'b': e.preventDefault(); insertText('**', '**'); break
        case 'i': e.preventDefault(); insertText('*', '*'); break
        case 'k': e.preventDefault(); insertText('[', '](url)'); break
      }
    }
  }, [insertText])

  const toolbarButtons = [
    { icon: <TitleIcon />, tip: '标题', action: () => insertText('## ') },
    { icon: <FormatBoldIcon />, tip: '粗体', action: () => insertText('**', '**') },
    { icon: <FormatItalicIcon />, tip: '斜体', action: () => insertText('*', '*') },
    { icon: <CodeIcon />, tip: '代码', action: () => insertText('`', '`') },
    { icon: <LinkIcon />, tip: '链接', action: () => insertText('[', '](url)') },
    { icon: <ImageIcon />, tip: '图片', action: () => insertText('![alt](', ')') },
    { icon: <FormatListBulletedIcon />, tip: '列表', action: () => insertText('- ') },
    { icon: <FormatQuoteIcon />, tip: '引用', action: () => insertText('> ') },
  ]

  return (
    <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid', borderColor: 'divider', px: 1, py: 0.5, bgcolor: 'background.paper' }}>
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {toolbarButtons.map((btn, i) => (
            <Tooltip key={i} title={btn.tip}>
              <IconButton size="small" onClick={btn.action}>{btn.icon}</IconButton>
            </Tooltip>
          ))}
        </Box>
        <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />
        <Tabs value={mode} onChange={(_, v) => setMode(v)} sx={{ minHeight: 36 }}>
          <Tab icon={<EditIcon />} label="编辑" value="edit" sx={{ minHeight: 36, minWidth: 60 }} />
          <Tab icon={<VerticalSplitIcon />} label="分栏" value="split" sx={{ minHeight: 36, minWidth: 60 }} />
          <Tab icon={<VisibilityIcon />} label="预览" value="preview" sx={{ minHeight: 36, minWidth: 60 }} />
        </Tabs>
      </Box>

      <Box sx={{ display: 'flex', height: height }}>
        {(mode === 'edit' || mode === 'split') && (
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onPaste={handlePaste}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            style={{
              flex: 1,
              padding: '16px',
              border: 'none',
              outline: 'none',
              resize: 'none',
              fontFamily: '"JetBrains Mono", "Fira Code", monospace',
              fontSize: 14,
              lineHeight: 1.6,
              backgroundColor: 'transparent',
              color: 'inherit',
              boxSizing: 'border-box'
            }}
          />
        )}

        {mode === 'split' && <Divider orientation="vertical" flexItem />}

        {(mode === 'preview' || mode === 'split') && (
          <Box sx={{ flex: 1, overflow: 'auto', p: 2, bgcolor: mode === 'split' ? 'grey.50' : 'transparent' }}>
            <Box className="markdown-body" sx={{
              '& h1': { fontSize: '2em', fontWeight: 600, mb: 2, mt: 2 },
              '& h2': { fontSize: '1.5em', fontWeight: 600, mb: 1.5, mt: 2 },
              '& h3': { fontSize: '1.25em', fontWeight: 600, mb: 1, mt: 1.5 },
              '& p': { mb: 1.5, lineHeight: 1.8 },
              '& a': { color: 'primary.main' },
              '& code': { fontFamily: 'monospace', bgcolor: 'grey.200', px: 0.5, py: 0.25, borderRadius: 1, fontSize: '0.9em' },
              '& pre': { bgcolor: 'grey.900', color: 'grey.100', p: 2, borderRadius: 2, overflow: 'auto', '& code': { bgcolor: 'transparent', p: 0 } },
              '& blockquote': { borderLeft: '4px solid', borderColor: 'primary.main', pl: 2, ml: 0, my: 1.5, color: 'text.secondary' },
              '& ul, & ol': { pl: 3, mb: 1.5 },
              '& li': { mb: 0.5 },
              '& img': { maxWidth: '100%', borderRadius: 1 },
              '& table': { borderCollapse: 'collapse', width: '100%', mb: 2 },
              '& th, & td': { border: '1px solid', borderColor: 'divider', px: 1.5, py: 1 },
              '& th': { bgcolor: 'grey.100', fontWeight: 600 },
            }}>
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[rehypeKatex]}
              >
                {value || '*暂无内容*'}
              </ReactMarkdown>
            </Box>
          </Box>
        )}
      </Box>

      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert severity={snackbar.severity}>{snackbar.msg}</Alert>
      </Snackbar>
    </Box>
  )
}
