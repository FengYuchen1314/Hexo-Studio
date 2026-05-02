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
import Fab from '@mui/material/Fab'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import PublishIcon from '@mui/icons-material/Publish'
import UnpublishedIcon from '@mui/icons-material/Unpublished'
import SearchIcon from '@mui/icons-material/Search'
import ArticleIcon from '@mui/icons-material/Article'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { LoadingOverlay } from '../../components/common/LoadingOverlay'
import { useAppStore } from '../../store/appStore'

export default function PostList() {
  const { setPage, setEditing } = useAppStore()
  const [posts, setPosts] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [page, setPageNum] = useState(1)
  const [loading, setLoading] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState<{ open: boolean; title: string; content: string; action: () => void }>({ open: false, title: '', content: '', action: () => {} })
  const pageSize = 15

  useEffect(() => { loadPosts() }, [])

  const loadPosts = async () => {
    setLoading(true)
    try {
      const data = await window.electronAPI.getPosts()
      setPosts(data || [])
    } catch { setPosts([]) }
    setLoading(false)
  }

  const handleEdit = (post: any) => {
    setEditing(post.path, post.fullname || post.name)
    setPage('post-editor')
  }

  const handleDelete = (file: string) => {
    setConfirmDialog({
      open: true,
      title: '确认删除',
      content: `确定要删除 "${file}" 吗？此操作不可撤销。`,
      action: async () => {
        await window.electronAPI.deleteFile(file)
        loadPosts()
      }
    })
  }

  const handlePublish = async (file: string) => {
    await window.electronAPI.publishPost(file)
    loadPosts()
  }

  const handleUnpublish = async (file: string) => {
    await window.electronAPI.unpublishPost(file)
    loadPosts()
  }

  const filtered = posts.filter((p: any) =>
    !search || (p.name || '').toUpperCase().includes(search.toUpperCase())
  )
  const totalPages = Math.ceil(filtered.length / pageSize)
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  return (
    <Box sx={{ position: 'relative' }}>
      <LoadingOverlay open={loading} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">文章管理</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            size="small"
            placeholder="搜索文章..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPageNum(1) }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{ width: 250 }}
          />
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setPage('new-post')}
          >
            新建文章
          </Button>
        </Box>
      </Box>

      <Card>
        <CardContent sx={{ p: 0 }}>
          <TableContainer>
            <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: 56 }}>封面</TableCell>
                    <TableCell>文件名</TableCell>
                    <TableCell>状态</TableCell>
                    <TableCell>大小</TableCell>
                    <TableCell align="right">操作</TableCell>
                  </TableRow>
                </TableHead>
              <TableBody>
                {paged.map((post: any, i: number) => (
                  <TableRow key={i} hover>
                    <TableCell>
                      {post.cover ? (
                        <Box
                          component="img"
                          src={post.cover}
                          sx={{
                            width: 40,
                            height: 40,
                            objectFit: 'cover',
                            borderRadius: 1,
                          }}
                          onError={(e: any) => { e.target.style.display = 'none' }}
                        />
                      ) : (
                        <Box sx={{ width: 40, height: 40, borderRadius: 2, bgcolor: 'primaryContainer.main', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <ArticleIcon sx={{ fontSize: 20, color: 'onPrimaryContainer.main' }} />
                        </Box>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {post.title || post.fullname || post.name}
                      </Typography>
                      {(post.title && post.fullname) && (
                        <Typography variant="caption" color="text.secondary">
                          {post.fullname}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={post.status ? '已发布' : '草稿'}
                        color={post.status ? 'success' : 'default'}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {post.size || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => handleEdit(post)} title="编辑">
                        <EditIcon fontSize="small" />
                      </IconButton>
                      {post.status ? (
                        <IconButton size="small" onClick={() => handleUnpublish(post.path)} title="取消发布">
                          <UnpublishedIcon fontSize="small" />
                        </IconButton>
                      ) : (
                        <IconButton size="small" onClick={() => handlePublish(post.path)} title="发布">
                          <PublishIcon fontSize="small" />
                        </IconButton>
                      )}
                      <IconButton size="small" color="error" onClick={() => handleDelete(post.path)} title="删除">
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {paged.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      暂无文章
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5, p: 2 }}>
              {Array.from({ length: totalPages }, (_, i) => (
                <Button
                  key={i}
                  size="small"
                  variant={page === i + 1 ? 'contained' : 'text'}
                  onClick={() => setPageNum(i + 1)}
                  sx={{ minWidth: 36 }}
                >
                  {i + 1}
                </Button>
              ))}
            </Box>
          )}
        </CardContent>
      </Card>

      <Fab
        color="primary"
        aria-label="新建文章"
        sx={{ position: 'fixed', bottom: 24, right: 24 }}
        onClick={() => setPage('new-post')}
      >
        <AddIcon />
      </Fab>

      <ConfirmDialog
        {...confirmDialog}
        onConfirm={() => { confirmDialog.action(); setConfirmDialog({ ...confirmDialog, open: false }) }}
        onCancel={() => setConfirmDialog({ ...confirmDialog, open: false })}
      />
    </Box>
  )
}
