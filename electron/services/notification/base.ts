export interface NotifierParams {
  required: string[]
  optional: string[]
}

export interface NotifyResult {
  status: boolean
  text?: string
  msg: string
}

export abstract class BaseNotifier {
  abstract name: string
  abstract params: NotifierParams

  constructor(protected config: Record<string, string>) {}

  abstract send(title: string, content: string): Promise<NotifyResult>
}
