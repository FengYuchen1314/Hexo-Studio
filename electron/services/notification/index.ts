import { BaseNotifier } from './base'
import { BarkNotifier } from './bark'
import { TelegramNotifier } from './telegram'
import { ServerChanNotifier } from './serverchan'
import { SMTPNotifier } from './smtp'

const notifierRegistry: Record<string, new (config: Record<string, string>) => BaseNotifier> = {
  bark: BarkNotifier,
  telegram: TelegramNotifier,
  serverchan: ServerChanNotifier,
  smtp: SMTPNotifier
}

export function allNotifierNames(): string[] {
  return Object.keys(notifierRegistry)
}

export function getNotifierParams(name: string): { required: string[]; optional: string[] } {
  try {
    const instance = new notifierRegistry[name]({})
    return instance.params
  } catch {
    return { required: [], optional: [] }
  }
}

export function getNotifier(name: string, config: Record<string, string>): BaseNotifier {
  const NotifierClass = notifierRegistry[name]
  if (!NotifierClass) throw new Error(`不支持的推送方式: ${name}`)
  return new NotifierClass(config)
}

export async function notify(name: string, config: Record<string, string>, title: string, content: string) {
  const notifier = getNotifier(name, config)
  return notifier.send(title, content)
}
