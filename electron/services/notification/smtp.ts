import nodemailer from 'nodemailer'
import { BaseNotifier, NotifyResult } from './base'

export class SMTPNotifier extends BaseNotifier {
  name = 'smtp'
  params = { required: ['host', 'port', 'user', 'pass', 'to'], optional: [] }

  async send(title: string, content: string): Promise<NotifyResult> {
    try {
      const transporter = nodemailer.createTransport({
        host: this.config.host,
        port: parseInt(this.config.port),
        secure: parseInt(this.config.port) === 465,
        auth: { user: this.config.user, pass: this.config.pass }
      })
      await transporter.sendMail({
        from: this.config.user,
        to: this.config.to,
        subject: title,
        html: content
      })
      return { status: true, msg: '发送成功' }
    } catch (e: any) {
      return { status: false, msg: `发送失败: ${e.message}` }
    }
  }
}
