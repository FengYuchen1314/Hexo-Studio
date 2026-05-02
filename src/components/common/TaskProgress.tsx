import React, { useEffect, useState, useCallback, useRef } from 'react'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import LinearProgress from '@mui/material/LinearProgress'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import IconButton from '@mui/material/IconButton'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import ErrorIcon from '@mui/icons-material/Error'
import CloseIcon from '@mui/icons-material/Close'
import CircularProgress from '@mui/material/CircularProgress'
import Chip from '@mui/material/Chip'

export interface ProgressLogEntry {
  step: string
  message: string
  progress: number
  timestamp: number
}

interface TaskProgressProps {
  open: boolean
  title?: string
  onClose: () => void
}

export function TaskProgress({ open, title = '任务进度', onClose }: TaskProgressProps) {
  const [logs, setLogs] = useState<ProgressLogEntry[]>([])
  const [currentMessage, setCurrentMessage] = useState('')
  const [currentProgress, setCurrentProgress] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)

  const handleProgress = useCallback((data: { step: string; message: string; progress: number }) => {
    const entry: ProgressLogEntry = { ...data, timestamp: Date.now() }
    setLogs(prev => [...prev, entry])
    setCurrentMessage(data.message)
    setCurrentProgress(data.progress)
  }, [])

  useEffect(() => {
    if (!open) return
    const unsubscribe = window.electronAPI.onProgress(handleProgress)
    return () => { unsubscribe() }
  }, [open, handleProgress])

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [logs])

  useEffect(() => {
    if (!open) {
      setLogs([])
      setCurrentMessage('')
      setCurrentProgress(0)
    }
  }, [open])

  if (!open) return null

  const isFailed = currentProgress < 0
  const isDone = currentProgress >= 100

  const stepLabels: Record<string, string> = {
    init: '初始化',
    build: '构建',
    deploy: '部署',
    pull: '拉取',
    push: '推送',
    sync: '同步',
    clone: '克隆',
  }

  return (
    <Paper
      elevation={3}
      sx={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        width: 420,
        maxHeight: 360,
        zIndex: 10000,
        overflow: 'hidden',
        borderRadius: 3,
      }}
    >
      <Box sx={{ px: 2, py: 1.5, borderBottom: 1, borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            {title}
          </Typography>
          <Chip
            size="small"
            label={isFailed ? '失败' : isDone ? '完成' : '进行中'}
            color={isFailed ? 'error' : isDone ? 'success' : 'primary'}
            variant="outlined"
          />
        </Box>
        <IconButton size="small" onClick={onClose}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {currentMessage && (
        <Box sx={{ px: 2, pt: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            {isFailed ? (
              <ErrorIcon color="error" fontSize="small" />
            ) : isDone ? (
              <CheckCircleIcon color="success" fontSize="small" />
            ) : (
              <CircularProgress size={16} />
            )}
            <Typography variant="body2" noWrap sx={{ fontWeight: 500 }}>
              {currentMessage}
            </Typography>
          </Box>
          {!isFailed && !isDone && (
            <LinearProgress
              variant="determinate"
              value={Math.max(0, currentProgress)}
              sx={{ height: 6, borderRadius: 3 }}
            />
          )}
        </Box>
      )}

      <Box ref={listRef} sx={{ maxHeight: 180, overflow: 'auto', px: 1 }}>
        <List dense>
          {logs.map((log, i) => {
            const logFailed = log.progress < 0
            const logDone = log.progress >= 100
            return (
              <ListItem key={i} sx={{ py: 0.25, px: 1 }}>
                <ListItemIcon sx={{ minWidth: 24 }}>
                  {logFailed ? (
                    <ErrorIcon sx={{ fontSize: 14 }} color="error" />
                  ) : logDone ? (
                    <CheckCircleIcon sx={{ fontSize: 14 }} color="success" />
                  ) : (
                    <Box sx={{ width: 14, height: 14, borderRadius: '50%', bgcolor: 'action.disabled', opacity: 0.5 }} />
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography variant="caption" color="text.secondary">
                      [{stepLabels[log.step] || log.step}] {log.message}
                    </Typography>
                  }
                />
              </ListItem>
            )
          })}
        </List>
      </Box>
    </Paper>
  )
}

export function useTaskProgress() {
  const [progressOpen, setProgressOpen] = useState(false)

  const startTask = useCallback(() => {
    setProgressOpen(true)
  }, [])

  const endTask = useCallback(() => {
  }, [])

  const closeProgress = useCallback(() => {
    setProgressOpen(false)
  }, [])

  return { progressOpen, startTask, endTask, closeProgress }
}
