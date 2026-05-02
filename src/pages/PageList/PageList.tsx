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
import SearchIcon from '@mui/icons-material/Search'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { useAppStore } from '../../store/appStore'

export default function PageList() {
  const { setPage, setEditing } = useAppStore()
  const [pages, setPages] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [pageNum, setPageNum] = useState(1)
  const [confirmDialog, setConfirmDialog] = useState<any>({ open: false })
  const pageSize = 15

  useEffect(() => { loadPages() }, [])

  const loadPages = async () => {
    try { setPages((await window.electronAPI.getPages()) || []) } catch {}
  }

  const handleEdit = (page: any) => {
    setEditing(page.path, page.name)
    setPage('page-editor')
  }

  const filtered = pages.filter((p: any) => !search || p.name.toUpperCase().includes(search.toUpperCase()))
  const totalPages = Math.ceil(filtered.length / pageSize)
  const paged = filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize)

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">页面管理</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            size="small"
            placeholder="搜索页面..."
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
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setPage('new-page')}>
            新建页面
          </Button>
        </Box>
      </Box>
      <Card>
        <CardContent sx={{ p: 0 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>文件名</TableCell>
                  <TableCell>大小</TableCell>
                  <TableCell align="right">操作</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paged.map((p: any, i: number) => (
                  <TableRow key={i} hover>
                    <TableCell>{p.name}</TableCell>
                    <TableCell>{p.size || '-'}</TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => handleEdit(p)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" color="error" onClick={() => setConfirmDialog({
                        open: true,
                        title: '确认删除',
                        content: `确定删除 "${p.name}"?`,
                        action: async () => { await window.electronAPI.deleteFile(p.path); loadPages() }
                      })}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {paged.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      暂无页面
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
