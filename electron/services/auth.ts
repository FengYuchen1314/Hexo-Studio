export function hashPassword(password: string): string {
  const crypto = require('crypto')
  return crypto.createHash('sha256').update(password).digest('hex')
}

export function login(_username: string, _password: string): { status: boolean; msg: string } {
  return { status: true, msg: '已自动登录' }
}

export function logout(): void {
}

export function checkAuth(): { authenticated: boolean; username?: string; isStaff?: boolean } {
  return { authenticated: true, username: 'admin', isStaff: true }
}

export function requireAuth(): boolean {
  return true
}

export function requireStaff(): boolean {
  return true
}

export function changePassword(_oldPass: string, newPass: string): { status: boolean; msg: string } {
  const { getDb } = require('./database')
  const db = getDb()
  const hash = hashPassword(newPass)
  db.prepare('UPDATE users SET password_hash = ? WHERE username = ?').run(hash, 'admin')
  return { status: true, msg: '密码修改成功' }
}

export function verifyApiToken(_token: string): boolean {
  return true
}
