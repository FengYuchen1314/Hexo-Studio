import React, { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import AddIcon from '@mui/icons-material/Add'
import BuildIcon from '@mui/icons-material/Build'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'

export default function AdvancedSettings() {
  const [settings, setSettings] = useState<{ name: string; content: string }[]>([])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [editorOpen, setEditorOpen] = useState(false)
  const [editItem, setEditItem] = useState<{ name: string; content: string } | null>(null)
  const [form, setForm] = useState({ name: '', content: '' })
  const [confirmDialog, setConfirmDialog] = useState<any>({ open: false })
  const pageSize = 15

  useEffect(() => { loadSettings() }, [])

  const loadSettings = async () => {
    try { setSettings((await window.electronAPI.getSettings()) || []) } catch {}
  }

  const openEditor = (item?: { name: string; content: string }) => {
    setEditItem(item || null)
    setForm(item || { name: '', content: '' })
    setEditorOpen(true)
  }

  const handleSave = async () => {
    if (editItem) {
      await window.electronAPI.setSetting(form.name, form.content)
    } else {
      await window.electronAPI.newCustomField(form.name, form.content)
    }
    setEditorOpen(false)
    loadSettings()
  }

  const handleFix = async () => {
    const result = await window.electronAPI.fixSettings()
    loadSettings()
  }

  const filtered = settings.filter((s) => !search || s.name.toUpperCase().includes(search.toUpperCase()))
  const totalPages = Math.ceil(filtered.length / pageSize)
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">高级设置</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField size="small" placeholder="搜索..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} />
          <Button variant="outlined" startIcon={<BuildIcon />} onClick={handleFix}>修复设置</Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => openEditor()}>新建</Button>
        </Box>
      </Box>
      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow><TableCell>键名</TableCell><TableCell>值</TableCell><TableCell align="right">操作</TableCell></TableRow>
              </TableHead>
              <TableBody>
                {paged.map((s, i) => (
                  <TableRow key={i} hover>
                    <TableCell sx={{ fontFamily: 'monospace' }}>{s.name}</TableCell>
                    <TableCell sx={{ maxWidth: 400, overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.content}</TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => openEditor(s)}><EditIcon /></IconButton>
                      <IconButton size="small" color="error" onClick={() => setConfirmDialog({
                        open: true, title: '确认删除', content: `确定删除 "${s.name}"?`,
                        action: async () => { await window.electronAPI.deleteSetting(s.name); loadSettings() }
                      })}><DeleteIcon /></IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {paged.length === 0 && <TableRow><TableCell colSpan={3} align="center">暂无设置</TableCell></TableRow>}
              </TableBody>
            </Table>
          </TableContainer>
          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mt: 2 }}>
              {Array.from({ length: totalPages }, (_, i) => (
                <Button key={i} size="small" variant={page === i + 1 ? 'contained' : 'outlined'} onClick={() => setPage(i + 1)}>{i + 1}</Button>
              ))}
            </Box>
          )}
        </CardContent>
      </Card>

      <Dialog open={editorOpen} onClose={() => setEditorOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editItem ? '编辑设置' : '新建设置'}</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="键名" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} sx={{ mt: 2, mb: 2 }} disabled={!!editItem} />
          <TextField fullWidth label="值" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} multiline rows={4} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditorOpen(false)}>取消</Button>
          <Button variant="contained" onClick={handleSave}>保存</Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog {...confirmDialog} onConfirm={() => { confirmDialog.action(); setConfirmDialog({ open: false }) }} onCancel={() => setConfirmDialog({ open: false })} />
    </Box>
  )
}
