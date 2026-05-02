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

import { createTheme } from '@mui/material/styles'

declare module '@mui/material/styles' {
  interface Palette {
    primaryContainer: Palette['primary']
    onPrimaryContainer: Palette['primary']
    secondaryContainer: Palette['primary']
    onSecondaryContainer: Palette['primary']
    tertiaryContainer: Palette['primary']
    onTertiaryContainer: Palette['primary']
    errorContainer: Palette['primary']
    onErrorContainer: Palette['primary']
  }

  interface PaletteOptions {
    primaryContainer?: PaletteOptions['primary']
    onPrimaryContainer?: PaletteOptions['primary']
    secondaryContainer?: PaletteOptions['primary']
    onSecondaryContainer?: PaletteOptions['primary']
    tertiaryContainer?: PaletteOptions['primary']
    onTertiaryContainer?: PaletteOptions['primary']
    errorContainer?: PaletteOptions['primary']
    onErrorContainer?: PaletteOptions['primary']
  }
}

const md3LightColors = {
  primary: '#6750A4',
  onPrimary: '#FFFFFF',
  primaryContainer: '#EADDFF',
  onPrimaryContainer: '#21005D',
  secondary: '#625B71',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#E8DEF8',
  onSecondaryContainer: '#1D192B',
  tertiary: '#7D5260',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#FFD8E4',
  onTertiaryContainer: '#31111D',
  error: '#B3261E',
  onError: '#FFFFFF',
  errorContainer: '#F9DEDC',
  onErrorContainer: '#410E0B',
  background: '#FFFBFE',
  onBackground: '#1C1B1F',
  surface: '#FFFBFE',
  onSurface: '#1C1B1F',
  surfaceVariant: '#E7E0EC',
  onSurfaceVariant: '#49454F',
  outline: '#79747E',
  outlineVariant: '#CAC4D0',
  shadow: '#000000',
  scrim: '#000000',
  inverseSurface: '#313033',
  inverseOnSurface: '#F4EFF4',
  inversePrimary: '#D0BCFF',
}

const md3DarkColors = {
  primary: '#D0BCFF',
  onPrimary: '#381E72',
  primaryContainer: '#4F378B',
  onPrimaryContainer: '#EADDFF',
  secondary: '#CCC2DC',
  onSecondary: '#332D41',
  secondaryContainer: '#4A4458',
  onSecondaryContainer: '#E8DEF8',
  tertiary: '#EFB8C8',
  onTertiary: '#492532',
  tertiaryContainer: '#633B48',
  onTertiaryContainer: '#FFD8E4',
  error: '#F2B8B5',
  onError: '#601410',
  errorContainer: '#8C1D18',
  onErrorContainer: '#F9DEDC',
  background: '#1C1B1F',
  onBackground: '#E6E1E5',
  surface: '#1C1B1F',
  onSurface: '#E6E1E5',
  surfaceVariant: '#49454F',
  onSurfaceVariant: '#CAC4D0',
  outline: '#938F99',
  outlineVariant: '#49454F',
  shadow: '#000000',
  scrim: '#000000',
  inverseSurface: '#E6E1E5',
  inverseOnSurface: '#313033',
  inversePrimary: '#6750A4',
}

export const getTheme = (mode: 'light' | 'dark') => {
  const colors = mode === 'light' ? md3LightColors : md3DarkColors

  return createTheme({
    palette: {
      mode,
      primary: {
        main: colors.primary,
        light: colors.primaryContainer,
        dark: colors.onPrimaryContainer,
        contrastText: colors.onPrimary,
      },
      secondary: {
        main: colors.secondary,
        light: colors.secondaryContainer,
        dark: colors.onSecondaryContainer,
        contrastText: colors.onSecondary,
      },
      error: {
        main: colors.error,
        light: colors.errorContainer,
        dark: colors.onErrorContainer,
        contrastText: colors.onError,
      },
      background: {
        default: colors.background,
        paper: colors.surface,
      },
      text: {
        primary: colors.onSurface,
        secondary: colors.onSurfaceVariant,
      },
      divider: colors.outlineVariant,
      primaryContainer: {
        main: colors.primaryContainer,
        contrastText: colors.onPrimaryContainer,
      },
      onPrimaryContainer: {
        main: colors.onPrimaryContainer,
        contrastText: colors.primaryContainer,
      },
      secondaryContainer: {
        main: colors.secondaryContainer,
        contrastText: colors.onSecondaryContainer,
      },
      onSecondaryContainer: {
        main: colors.onSecondaryContainer,
        contrastText: colors.secondaryContainer,
      },
      tertiaryContainer: {
        main: colors.tertiaryContainer,
        contrastText: colors.onTertiaryContainer,
      },
      onTertiaryContainer: {
        main: colors.onTertiaryContainer,
        contrastText: colors.tertiaryContainer,
      },
      errorContainer: {
        main: colors.errorContainer,
        contrastText: colors.onErrorContainer,
      },
      onErrorContainer: {
        main: colors.onErrorContainer,
        contrastText: colors.errorContainer,
      },
    },
    typography: {
      fontFamily: '"Roboto", "Noto Sans SC", sans-serif',
      h1: { fontWeight: 400, letterSpacing: -0.25 },
      h2: { fontWeight: 400 },
      h3: { fontWeight: 400 },
      h4: { fontWeight: 400, letterSpacing: 0.25 },
      h5: { fontWeight: 400 },
      h6: { fontWeight: 500, letterSpacing: 0.15 },
      subtitle1: { fontWeight: 500, letterSpacing: 0.15 },
      subtitle2: { fontWeight: 500, letterSpacing: 0.1 },
      body1: { fontWeight: 400, letterSpacing: 0.5 },
      body2: { fontWeight: 400, letterSpacing: 0.25 },
      button: { fontWeight: 500, letterSpacing: 1, textTransform: 'none' },
      caption: { fontWeight: 400, letterSpacing: 0.4 },
      overline: { fontWeight: 500, letterSpacing: 1.5 },
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            scrollbarWidth: 'thin',
            '&::-webkit-scrollbar': {
              width: 8,
              height: 8,
            },
            '&::-webkit-scrollbar-track': {
              background: 'transparent',
            },
            '&::-webkit-scrollbar-thumb': {
              background: colors.outline,
              borderRadius: 4,
            },
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundColor: colors.surface,
            color: colors.onSurface,
            boxShadow: 'none',
            borderBottom: `1px solid ${colors.outlineVariant}`,
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            backgroundColor: colors.surface,
            borderRight: `1px solid ${colors.outlineVariant}`,
            borderRadius: 0,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundColor: colors.surface,
            borderRadius: 16,
            border: `1px solid ${colors.outlineVariant}`,
            boxShadow: 'none',
          },
        },
      },
      MuiCardContent: {
        styleOverrides: {
          root: {
            padding: 16,
            '&:last-child': {
              paddingBottom: 16,
            },
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 20,
            padding: '8px 24px',
            fontWeight: 500,
            textTransform: 'none',
            fontSize: '0.875rem',
          },
          contained: {
            boxShadow: 'none',
            '&:hover': {
              boxShadow: 'none',
              backgroundColor: undefined,
            },
          },
          outlined: {
            borderColor: colors.outline,
            '&:hover': {
              borderColor: colors.outline,
              backgroundColor: colors.primaryContainer,
            },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: 20,
            padding: 8,
          },
        },
      },
      MuiFab: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            boxShadow: '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24)',
            '&:hover': {
              boxShadow: '0 2px 6px rgba(0,0,0,0.15), 0 1px 3px rgba(0,0,0,0.3)',
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 8,
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 12,
              '& fieldset': {
                borderColor: colors.outline,
              },
              '&:hover fieldset': {
                borderColor: colors.onSurface,
              },
              '&.Mui-focused fieldset': {
                borderColor: colors.primary,
                borderWidth: 2,
              },
            },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderBottom: `1px solid ${colors.outlineVariant}`,
            padding: '12px 16px',
          },
          head: {
            fontWeight: 500,
            color: colors.onSurfaceVariant,
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 28,
            backgroundColor: colors.surface,
          },
        },
      },
      MuiDialogTitle: {
        styleOverrides: {
          root: {
            padding: '24px 24px 16px',
          },
        },
      },
      MuiDialogContent: {
        styleOverrides: {
          root: {
            padding: '0 24px',
          },
        },
      },
      MuiDialogActions: {
        styleOverrides: {
          root: {
            padding: '16px 24px 24px',
          },
        },
      },
      MuiAccordion: {
        styleOverrides: {
          root: {
            backgroundColor: colors.surface,
            borderRadius: 12,
            '&:before': {
              display: 'none',
            },
            '&.Mui-expanded': {
              margin: 0,
            },
            border: `1px solid ${colors.outlineVariant}`,
            marginBottom: 8,
          },
        },
      },
      MuiAccordionSummary: {
        styleOverrides: {
          root: {
            padding: '0 16px',
            minHeight: 56,
          },
        },
      },
      MuiAccordionDetails: {
        styleOverrides: {
          root: {
            padding: '0 16px 16px',
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: 28,
            marginBottom: 4,
            '&.Mui-selected': {
              backgroundColor: colors.secondaryContainer,
              color: colors.onSecondaryContainer,
              '&:hover': {
                backgroundColor: colors.secondaryContainer,
              },
              '& .MuiListItemIcon-root': {
                color: colors.onSecondaryContainer,
              },
            },
          },
        },
      },
      MuiListItemIcon: {
        styleOverrides: {
          root: {
            minWidth: 40,
            color: colors.onSurfaceVariant,
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: 12,
          },
        },
      },
      MuiCircularProgress: {
        styleOverrides: {
          root: {
            color: colors.primary,
          },
        },
      },
    },
  })
}
