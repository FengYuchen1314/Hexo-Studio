/**
 * Hexo Studio - A cross-platform desktop application for managing Hexo blogs.
 * Inspired by and derived from Qexo (https://github.com/Qexo/Qexo).
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

import React, { useEffect, useState } from 'react'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import Box from '@mui/material/Box'
import { getTheme } from './theme'
import { useThemeStore } from './store/themeStore'
import { useAppStore } from './store/appStore'
import SetupWizard from './pages/SetupWizard/SetupWizard'
import MainLayout from './components/Layout/MainLayout'

export default function App() {
  const darkMode = useThemeStore((s) => s.darkMode)
  const theme = React.useMemo(() => getTheme(darkMode ? 'dark' : 'light'), [darkMode])
  const [initStep, setInitStep] = useState<string | null>(null)
  const currentPage = useAppStore((s) => s.currentPage)

  useEffect(() => {
    window.electronAPI.getInitStep().then((step) => {
      setInitStep(step)
    })
  }, [])

  const isInitialized = initStep && parseInt(initStep) > 5

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        {!isInitialized ? (
          <SetupWizard onComplete={() => setInitStep('6')} />
        ) : (
          <MainLayout />
        )}
      </Box>
    </ThemeProvider>
  )
}
