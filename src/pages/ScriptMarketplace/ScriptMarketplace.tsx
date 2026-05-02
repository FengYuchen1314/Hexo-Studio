import React, { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'

export default function ScriptMarketplace() {
  const [scripts, setScripts] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [runDialog, setRunDialog] = useState<{ open: boolean; script: any }>({ open: false, script: null })
  const [argv, setArgv] = useState('')
  const [output, setOutput] = useState('')
  const pageSize = 15

  useEffect(() => { loadScripts() }, [])

  const loadScripts = async () => {
    try { setScripts((await window.electronAPI.getScripts()) || []) } catch {}
  }

  const handleRun = async () => {
    const result = await window.electronAPI.runScript(runDialog.script.path, argv)
    setOutput(result.data || result.msg || '')
  }

  const filtered = scripts.filter((s) => !search || s.name.toUpperCase().includes(search.toUpperCase()))
  const totalPages = Math.ceil(filtered.length / pageSize)
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">在线脚本</Typography>
        <TextField size="small" placeholder="搜索脚本..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} />
      </Box>
      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow><TableCell>名称</TableCell><TableCell>作者</TableCell><TableCell>描述</TableCell><TableCell align="right">操作</TableCell></TableRow>
              </TableHead>
              <TableBody>
                {paged.map((s: any, i: number) => (
                  <TableRow key={i} hover>
                    <TableCell>{s.name}</TableCell>
                    <TableCell>{s.author}</TableCell>
                    <TableCell>{s.description || '-'}</TableCell>
                    <TableCell align="right">
                      <Button size="small" startIcon={<PlayArrowIcon />} variant="outlined"
                        onClick={() => { setRunDialog({ open: true, script: s }); setArgv(''); setOutput('') }}>
                        运行
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {paged.length === 0 && <TableRow><TableCell colSpan={4} align="center">暂无脚本</TableCell></TableRow>}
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

      <Dialog open={runDialog.open} onClose={() => setRunDialog({ open: false, script: null })} maxWidth="md" fullWidth>
        <DialogTitle>运行: {runDialog.script?.name}</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="参数" value={argv} onChange={(e) => setArgv(e.target.value)} sx={{ mt: 2, mb: 2 }} />
          <Button variant="contained" startIcon={<PlayArrowIcon />} onClick={handleRun} sx={{ mb: 2 }}>运行</Button>
          {output && (
            <TextField fullWidth label="输出" value={output} multiline rows={10}
              sx={{ '& .MuiInputBase-root': { fontFamily: 'monospace', fontSize: 13, bgcolor: '#1a1d23', color: '#e0e0e0' } }}
              InputProps={{ readOnly: true }}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRunDialog({ open: false, script: null })}>关闭</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
