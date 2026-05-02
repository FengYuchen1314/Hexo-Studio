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
import InputAdornment from '@mui/material/InputAdornment'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import ChatIcon from '@mui/icons-material/Chat'
import ThumbUpIcon from '@mui/icons-material/ThumbUp'
import SearchIcon from '@mui/icons-material/Search'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { useAppStore } from '../../store/appStore'

export default function TalkList() {
  const { setPage } = useAppStore()
  const [talks, setTalks] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [pageNum, setPageNum] = useState(1)
  const [confirmDialog, setConfirmDialog] = useState<any>({ open: false })
  const pageSize = 15

  useEffect(() => { loadTalks() }, [])

  const loadTalks = async () => {
    try { setTalks((await window.electronAPI.getTalks()) || []) } catch {}
  }

  const filtered = talks.filter((t: any) => !search || (t.content || '').toUpperCase().includes(search.toUpperCase()))
  const totalPages = Math.ceil(filtered.length / pageSize)
  const paged = filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize)

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <ChatIcon sx={{ fontSize: 32, color: 'primary.main' }} />
          <Typography variant="h4">说说管理</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            size="small"
            placeholder="搜索说说..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPageNum(1) }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setPage('talk-editor')}>
            新建说说
          </Button>
        </Box>
      </Box>
      <Card>
        <CardContent sx={{ p: 0 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>内容</TableCell>
                  <TableCell>标签</TableCell>
                  <TableCell>点赞</TableCell>
                  <TableCell>时间</TableCell>
                  <TableCell align="right">操作</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paged.map((t: any, i: number) => (
                  <TableRow key={i} hover>
                    <TableCell sx={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {t.content?.substring(0, 100)}
                    </TableCell>
                    <TableCell>{t.tags ? (Array.isArray(t.tags) ? t.tags.join(', ') : t.tags) : '-'}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <ThumbUpIcon fontSize="small" />
                        {t.like || 0}
                      </Box>
                    </TableCell>
                    <TableCell>{t.time || '-'}</TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => setPage('talk-editor')}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" color="error" onClick={() => setConfirmDialog({
                        open: true, title: '确认删除', content: '确定删除这条说说?',
                        action: async () => { await window.electronAPI.deleteTalk(t.id); loadTalks() }
                      })}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {paged.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      暂无说说
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5, p: 2 }}>
              {Array.from({ length: totalPages }, (_, i) => (
                <Button key={i} size="small" variant={pageNum === i + 1 ? 'contained' : 'text'} onClick={() => setPageNum(i + 1)} sx={{ minWidth: 36 }}>
                  {i + 1}
                </Button>
              ))}
            </Box>
          )}
        </CardContent>
      </Card>
      <ConfirmDialog {...confirmDialog} onConfirm={() => { confirmDialog.action(); setConfirmDialog({ open: false }) }} onCancel={() => setConfirmDialog({ open: false })} />
    </Box>
  )
}
