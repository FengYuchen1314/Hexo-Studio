import axios from 'axios'
import { BaseNotifier, NotifyResult } from './base'

export class BarkNotifier extends BaseNotifier {
  name = 'bark'
  params = { required: ['server'], optional: [] }

  async send(title: string, content: string): Promise<NotifyResult> {
    try {
      const server = this.config.server.replace(/\/+$/, '')
      await axios.get(`${server}/${encodeURIComponent(title)}/${encodeURIComponent(content)}`)
      return { status: true, msg: '发送成功' }
    } catch (e: any) {
      return { status: false, msg: `发送失败: ${e.message}` }
    }
  }
}
