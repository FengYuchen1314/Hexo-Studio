import { getAllSettings, saveSetting, deleteSetting } from './cache'
import { getDb } from './database'

const ALL_SETTINGS: [string, string, boolean, string][] = [
  ['QEXO_NAME', 'Qexo 控制台', false, '站点名称'],
  ['QEXO_SPLIT', ' - ', false, '标题分隔符'],
  ['QEXO_LOGO', '', false, 'Logo 地址'],
  ['QEXO_LOGO_DARK', '', false, '暗色 Logo'],
  ['QEXO_ICON', '', false, '图标地址'],
  ['CDN_PREV', 'https://registry.npmmirror.com/qexo-static/{version}/files/qexo', false, 'CDN 地址'],
  ['ABBRLINK_ALG', 'crc16', false, '链接算法'],
  ['ABBRLINK_REP', 'dec', false, '链接格式'],
  ['LANGUAGE', 'zh_CN', false, '语言'],
  ['PROVIDER', '', false, '提供者'],
  ['IMG_HOST', '', false, '图片托管'],
  ['ONEPUSH', '', false, '推送通知'],
  ['STATISTIC_ALLOW', '否', false, '允许统计'],
  ['STATISTIC_DOMAINS', '', false, '统计域名'],
  ['ALLOW_FRIEND', '否', false, '允许友链'],
  ['FRIEND_RECAPTCHA', '否', false, '友链验证码'],
  ['RECAPTCHA_TOKEN', '', false, 'reCAPTCHA Token'],
  ['LOGIN_RECAPTCHA_SITE_TOKEN', '', false, '登录验证码 Site Token'],
  ['LOGIN_RECAPTCHA_SERVER_TOKEN', '', false, '登录验证码 Server Token'],
  ['LOGIN_RECAPTCHAV2_SITE_TOKEN', '', false, '登录验证码 v2 Site Token'],
  ['LOGIN_RECAPTCHAV2_SERVER_TOKEN', '', false, '登录验证码 v2 Server Token'],
  ['INIT', '1', false, '初始化状态'],
  ['AUTO_EXCERPT_CONFIG', '{}', false, '自动摘要配置'],
  ['VDITOR_EMOJI', '', false, '编辑器表情'],
  ['POST_SIDEBAR', '', false, '文章侧边栏'],
  ['PAGE_SIDEBAR', '', false, '页面侧边栏'],
  ['TALK_SIDEBAR', '', false, '说说侧边栏'],
  ['ALL_CDN_PREV', '[]', false, 'CDN 列表'],
  ['ALL_UPDATES', '[]', false, '更新通道'],
  ['WEBHOOK_APIKEY', '', false, 'Webhook API Key'],
  ['COVER_FIELD', 'cover', false, '封面字段名'],
  ['POST_AUTHOR', '', false, '默认作者'],
]

export async function fixAll(): Promise<number> {
  let counter = 0
  const already: string[] = []
  const db = getDb()

  const existing = db.prepare('SELECT name FROM settings').all() as { name: string }[]
  for (const row of existing) {
    if (already.includes(row.name)) {
      db.prepare('DELETE FROM settings WHERE name = ?').run(row.name)
      counter++
    } else {
      already.push(row.name)
    }
  }

  for (const setting of ALL_SETTINGS) {
    if (!already.includes(setting[0]) || setting[2]) {
      saveSetting(setting[0], setting[1])
      counter++
    }
  }

  return counter
}
