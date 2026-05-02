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
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import SearchIcon from '@mui/icons-material/Search'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'

export default function FriendLinks() {
  const [friends, setFriends] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [editorOpen, setEditorOpen] = useState(false)
  const [editItem, setEditItem] = useState<any>(null)
  const [confirmDialog, setConfirmDialog] = useState<any>({ open: false })
  const [form, setForm] = useState({ name: '', url: '', image: '', description: '', status: true })
  const pageSize = 15

  useEffect(() => { loadFriends() }, [])

  const loadFriends = async () => {
    try { setFriends((await window.electronAPI.getFriends()) || []) } catch {}
  }

  const openEditor = (item?: any) => {
    if (item) {
      setEditItem(item)
      setForm({ name: item.name, url: item.url, image: item.imageUrl, description: item.description, status: !!item.status })
    } else {
      setEditItem(null)
      setForm({ name: '', url: '', image: '', description: '', status: true })
    }
    setEditorOpen(true)
  }

  const handleSave = async () => {
    if (editItem) {
      await window.electronAPI.editFriend({ ...form, time: editItem.time })
    } else {
      await window.electronAPI.addFriend(form)
    }
    setEditorOpen(false)
    loadFriends()
  }

  const filtered = friends.filter((f: any) => !search || f.name.toUpperCase().includes(search.toUpperCase()))
  const totalPages = Math.ceil(filtered.length / pageSize)
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">友链管理</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            size="small"
            placeholder="搜索友链..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => openEditor()}>
            添加友链
          </Button>
        </Box>
      </Box>
      <Card>
        <CardContent sx={{ p: 0 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>名称</TableCell>
                  <TableCell>网址</TableCell>
                  <TableCell>状态</TableCell>
                  <TableCell align="right">操作</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paged.map((f: any, i: number) => (
                  <TableRow key={i} hover>
                    <TableCell>{f.name}</TableCell>
                    <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.url}</TableCell>
                    <TableCell>
                      <Chip label={f.status ? '显示' : '隐藏'} color={f.status ? 'success' : 'default'} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => openEditor(f)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" color="error" onClick={() => setConfirmDialog({
                        open: true, title: '确认删除', content: `确定删除 "${f.name}"?`,
                        action: async () => { await window.electronAPI.deleteFriend(f.time); loadFriends() }
                      })}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {paged.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      暂无友链
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5, p: 2 }}>
              {Array.from({ length: totalPages }, (_, i) => (
                <Button key={i} size="small" variant={page === i + 1 ? 'contained' : 'text'} onClick={() => setPage(i + 1)} sx={{ minWidth: 36 }}>
                  {i + 1}
                </Button>
              ))}
            </Box>
          )}
        </CardContent>
      </Card>

      <Dialog open={editorOpen} onClose={() => setEditorOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editItem ? '编辑友链' : '添加友链'}</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="网站名称" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} sx={{ mt: 2, mb: 2 }} />
          <TextField fullWidth label="网站网址" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} sx={{ mb: 2 }} />
          <TextField fullWidth label="头像地址" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} sx={{ mb: 2 }} />
          <TextField fullWidth label="描述" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} sx={{ mb: 2 }} multiline rows={2} />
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
