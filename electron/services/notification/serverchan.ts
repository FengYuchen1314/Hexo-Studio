import axios from 'axios'
import { BaseNotifier, NotifyResult } from './base'

export class ServerChanNotifier extends BaseNotifier {
  name = 'serverchan'
  params = { required: ['token'], optional: [] }

  async send(title: string, content: string): Promise<NotifyResult> {
    try {
      await axios.post(`https://sctapi.ftqq.com/${this.config.token}.send`, {
        title,
        desp: content
      })
      return { status: true, msg: '发送成功' }
    } catch (e: any) {
      return { status: false, msg: `发送失败: ${e.message}` }
    }
  }
}
