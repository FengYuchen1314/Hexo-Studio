import React, { useEffect, useState } from 'react'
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
import Button from '@mui/material/Button'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import TextField from '@mui/material/TextField'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'

export default function PasskeyManager() {
  const [devices, setDevices] = useState<any[]>([])
  const [renameDialog, setRenameDialog] = useState<{ open: boolean; device: any }>({ open: false, device: null })
  const [newName, setNewName] = useState('')
  const [confirmDialog, setConfirmDialog] = useState<any>({ open: false })

  useEffect(() => { loadDevices() }, [])

  const loadDevices = async () => {
    try { setDevices((await window.electronAPI.getPasskeyDevices()) || []) } catch {}
  }

  const handleRename = async () => {
    if (renameDialog.device && newName) {
      await window.electronAPI.renamePasskeyDevice(renameDialog.device.id, newName)
      setRenameDialog({ open: false, device: null })
      loadDevices()
    }
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>Passkey 设备管理</Typography>
      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow><TableCell>设备名称</TableCell><TableCell>平台</TableCell><TableCell>创建时间</TableCell><TableCell>最后使用</TableCell><TableCell align="right">操作</TableCell></TableRow>
              </TableHead>
              <TableBody>
                {devices.map((d: any, i: number) => (
                  <TableRow key={i} hover>
                    <TableCell>{d.name}</TableCell>
                    <TableCell>{d.platform || '-'}</TableCell>
                    <TableCell>{d.created_at ? new Date(d.created_at).toLocaleString() : '-'}</TableCell>
                    <TableCell>{d.last_used ? new Date(d.last_used).toLocaleString() : '-'}</TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => { setRenameDialog({ open: true, device: d }); setNewName(d.name) }}><EditIcon /></IconButton>
                      <IconButton size="small" color="error" onClick={() => setConfirmDialog({
                        open: true, title: '确认删除', content: `确定删除设备 "${d.name}"?`,
                        action: async () => { await window.electronAPI.deletePasskeyDevice(d.id); loadDevices() }
                      })}><DeleteIcon /></IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {devices.length === 0 && <TableRow><TableCell colSpan={5} align="center">暂无 Passkey 设备</TableCell></TableRow>}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Dialog open={renameDialog.open} onClose={() => setRenameDialog({ open: false, device: null })}>
        <DialogTitle>重命名设备</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="设备名称" value={newName} onChange={(e) => setNewName(e.target.value)} sx={{ mt: 1 }} autoFocus />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRenameDialog({ open: false, device: null })}>取消</Button>
          <Button variant="contained" onClick={handleRename}>保存</Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog {...confirmDialog} onConfirm={() => { confirmDialog.action(); setConfirmDialog({ open: false }) }} onCancel={() => setConfirmDialog({ open: false })} />
    </Box>
  )
}
