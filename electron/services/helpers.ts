import * as yaml from 'js-yaml'
import * as crypto from 'crypto'
import { getSetting, saveSetting as _saveSetting, deleteAllCaches, getSettingCached } from './cache'
export { _saveSetting as saveSetting }

export function getCustomConfig(): Record<string, string> {
  return {
    QEXO_NAME: getSettingCached('QEXO_NAME') || 'Qexo 控制台',
    QEXO_SPLIT: getSettingCached('QEXO_SPLIT') || ' - ',
    QEXO_LOGO: getSettingCached('QEXO_LOGO') || 'https://unpkg.com/qexo-static@4.0.1/qexo/images/qexo.png',
    QEXO_LOGO_DARK: getSettingCached('QEXO_LOGO_DARK') || 'https://unpkg.com/qexo-static@4.0.1/qexo/images/qexo-dark.png',
    QEXO_ICON: getSettingCached('QEXO_ICON') || 'https://unpkg.com/qexo-static@4.0.1/qexo/images/icon.png'
  }
}

export function getPostDetails(article: string, safe: boolean = false): { front_matter: any; content: string } {
  let flag = false
  if (!article.startsWith('---') && !article.startsWith(';;;')) {
    flag = true
    if (article.includes(';;;')) article = ';;;\n' + article
    else if (article.includes('---')) article = '---\n' + article
    else flag = false
  }

  const abbrlink = getCrcByTime(String(Date.now() / 1000), getSetting('ABBRLINK_ALG'), getSetting('ABBRLINK_REP'))
  const dateformat = new Date().toISOString()

  try {
    let front_matter: any = {}
    if (article.startsWith('---')) {
      const match = article.match(/---([\s\S]*?)---/)
      if (!match) return { front_matter: {}, content: repr(article, safe) }
      let fmStr = match[1]
      fmStr = fmStr.replace(/\{\{ date \}\}/g, dateformat).replace(/\{\{ abbrlink \}\}/g, abbrlink).replace(/\{\{ slug \}\}/g, abbrlink).replace(/\{/g, '').replace(/\}/g, '')
      front_matter = yaml.load(fmStr) || {}
    } else if (article.startsWith(';;;')) {
      const match = article.match(/;;;([\s\S]*?);;;/)
      if (!match) return { front_matter: {}, content: repr(article, safe) }
      let fmStr = match[1]
      fmStr = fmStr.replace(/\{\{ date \}\}/g, dateformat).replace(/\{\{ abbrlink \}\}/g, abbrlink).replace(/\{\{ slug \}\}/g, abbrlink)
      front_matter = JSON.parse(`{${fmStr}}`)
    }

    if (typeof front_matter !== 'object' || !front_matter) front_matter = {}
    let passage: string
    if (safe) {
      const match = article.slice(3).match(/[;-][;-][;-]([\s\S]*)/)
      passage = match ? repr(match[1], safe) : repr(article.slice(3), safe)
    } else {
      const match = article.slice(3).match(/[;-][;-][;-]([\s\S]*)/)
      passage = match ? match[1] : article.slice(3)
    }

    if (flag) passage = article
    return { front_matter, content: passage }
  } catch {
    if (flag) article = article.slice(3)
    return { front_matter: {}, content: repr(article, safe) }
  }
}

function repr(str: string, safe: boolean): string {
  if (safe) {
    return str.replace(/</g, '\\<').replace(/>/g, '\\>').replace(/!/g, '\\!')
  }
  return str
}

export function getCrc16(x: string, useHex: boolean = false): string {
  let a = 0xFFFF
  const b = 0xA001
  for (let i = 0; i < x.length; i++) {
    a ^= x.charCodeAt(i)
    for (let j = 0; j < 8; j++) {
      const last = a % 2
      a >>= 1
      if (last === 1) a ^= b
    }
  }
  const s = a.toString(16).padStart(4, '0')
  if (useHex) return s.slice(2, 4) + s.slice(0, 2)
  return String(parseInt(s.slice(2, 4) + s.slice(0, 2), 16))
}

export function getCrc32(x: string, useHex: boolean = false): string {
  const hash = crypto.createHash('crc32').update(x).digest()
  const value = hash.readUInt32BE(0)
  if (useHex) return value.toString(16)
  return String(value)
}

export function getCrcByTime(strtime: string, alg: string, rep: string): string {
  const useHex = rep === 'hex'
  if (alg === 'crc16') return getCrc16(strtime.replace(/\./g, '0'), useHex)
  if (alg === 'crc32') return getCrc32(strtime.replace(/\./g, '0'), useHex)
  return ''
}

export function verifyProvider(config: any): any {
  try {
    const { getProviderInstance } = require('./providers')
    const provider = getProviderInstance(config.provider, config.params)
    return { status: 1, msg: '验证成功' }
  } catch (e: any) {
    return { status: -1, msg: e.message }
  }
}

export function convertToKbMbGb(sizeInBytes: number): string {
  const kb = sizeInBytes / 1024
  const mb = kb / 1024
  const gb = mb / 1024
  if (gb >= 1) return `${gb.toFixed(2)} GB`
  if (mb >= 1) return `${mb.toFixed(2)} MB`
  if (kb >= 1) return `${kb.toFixed(2)} KB`
  return `${sizeInBytes} B`
}
