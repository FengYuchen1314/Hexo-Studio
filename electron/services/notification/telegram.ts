import axios from 'axios'
import { BaseNotifier, NotifyResult } from './base'

export class TelegramNotifier extends BaseNotifier {
  name = 'telegram'
  params = { required: ['token', 'chat_id'], optional: [] }

  async send(title: string, content: string): Promise<NotifyResult> {
    try {
      const text = `${title}\n${content}`
      await axios.post(`https://api.telegram.org/bot${this.config.token}/sendMessage`, {
        chat_id: this.config.chat_id,
        text,
        parse_mode: 'Markdown'
      })
      return { status: true, msg: '发送成功' }
    } catch (e: any) {
      return { status: false, msg: `发送失败: ${e.message}` }
    }
  }
}
