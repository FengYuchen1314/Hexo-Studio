import { getDb } from './database'
import { saveSetting } from './cache'
import { hashPassword } from './auth'
import { v4 as uuidv4 } from 'uuid'

export class InitService {
  handleStep(data: any): { status: boolean; msg: string; next_step?: string } {
    const step = data.step

    if (step === '1') {
      saveSetting('LANGUAGE', data.language || 'zh_CN')
      return { status: true, msg: '语言设置成功', next_step: '2' }
    }

    if (step === '2') {
      if (data.password !== data.repassword) {
        return { status: false, msg: '两次密码不一致' }
      }
      const db = getDb()
      const hash = hashPassword(data.password)
      db.prepare('DELETE FROM users').run()
      db.prepare('INSERT INTO users (id, username, password_hash, is_staff) VALUES (?, ?, ?, ?)').run(
        uuidv4(), data.username, hash, 1
      )
      if (data.apikey) {
        const crypto = require('crypto')
        const apiHash = crypto.createHash('sha256').update(data.apikey).digest('hex')
        db.prepare('UPDATE users SET api_key_hash = ?').run(apiHash)
      }
      return { status: true, msg: '管理员创建成功', next_step: '3' }
    }

    if (step === '3') {
      saveSetting('PROVIDER', JSON.stringify({ provider: data.provider || 'local', params: { path: data.path || '', config: data.config || 'hexo' } }))
      return { status: true, msg: '提供者配置成功', next_step: '6' }
    }

    if (step === '4') {
      saveSetting('VERCEL_TOKEN', data.token || '')
      saveSetting('PROJECT_ID', data.id || '')
      return { status: true, msg: 'Vercel 配置成功', next_step: '6' }
    }

    return { status: false, msg: '未知步骤' }
  }
}
