export interface ImageProviderParams {
  [key: string]: string
}

export interface UploadResult {
  status: boolean
  url?: string
  msg: string
  deleteConfig?: string
}

export interface DeleteResult {
  status: boolean
  msg: string
}

export abstract class BaseImageProvider {
  abstract name: string
  abstract params: { required: string[]; optional: string[] }

  constructor(protected config: ImageProviderParams) {}

  abstract upload(filePath: string, fileName: string, mimeType: string): Promise<UploadResult>
  abstract delete(fileName: string, deleteConfig: string): Promise<DeleteResult>
}
