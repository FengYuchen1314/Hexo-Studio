import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import EditIcon from '@mui/icons-material/Edit'

export default function ConfigList() {
  const navigate = useNavigate()
  const [configs, setConfigs] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const pageSize = 15

  useEffect(() => { loadConfigs() }, [])

  const loadConfigs = async () => {
    setLoading(true)
    try { setConfigs((await window.electronAPI.getConfigs()) || []) } catch {}
    setLoading(false)
  }

  const filtered = configs.filter((c: any) => !search || c.name.toUpperCase().includes(search.toUpperCase()))
  const totalPages = Math.ceil(filtered.length / pageSize)
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">配置文件</Typography>
        <TextField size="small" placeholder="搜索配置..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} />
      </Box>
      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow><TableCell>文件名</TableCell><TableCell>大小</TableCell><TableCell align="right">操作</TableCell></TableRow>
              </TableHead>
              <TableBody>
                {paged.map((c: any, i: number) => (
                  <TableRow key={i} hover>
                    <TableCell>{c.name}</TableCell>
                    <TableCell>{c.size || '-'}</TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => navigate(`/edit_config?file=${c.path}`)}><EditIcon /></IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {paged.length === 0 && <TableRow><TableCell colSpan={3} align="center">暂无配置文件</TableCell></TableRow>}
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
    </Box>
  )
}
