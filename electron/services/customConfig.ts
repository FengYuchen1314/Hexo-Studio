import { getSettingCached } from './cache'

export function getCustomConfig(): Record<string, string> {
  return {
    QEXO_NAME: getSettingCached('QEXO_NAME') || 'Qexo 控制台',
    QEXO_SPLIT: getSettingCached('QEXO_SPLIT') || ' - ',
    QEXO_LOGO: getSettingCached('QEXO_LOGO') || 'https://unpkg.com/qexo-static@4.0.1/qexo/images/qexo.png',
    QEXO_LOGO_DARK: getSettingCached('QEXO_LOGO_DARK') || 'https://unpkg.com/qexo-static@4.0.1/qexo/images/qexo-dark.png',
    QEXO_ICON: getSettingCached('QEXO_ICON') || 'https://unpkg.com/qexo-static@4.0.1/qexo/images/icon.png',
    cdn_prev: getSettingCached('CDN_PREV') || 'https://registry.npmmirror.com/qexo-static/{version}/files/qexo'
  }
}
