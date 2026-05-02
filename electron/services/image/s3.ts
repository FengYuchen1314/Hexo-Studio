import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'
import { BaseImageProvider, ImageProviderParams, UploadResult, DeleteResult } from './base'
import * as fs from 'fs'
import * as path from 'path'

export class S3ImageProvider extends BaseImageProvider {
  name = 's3'
  params = { required: ['endpoint', 'bucket', 'region', 'accessKey', 'secretKey'], optional: ['path', 'url'] }

  private client: S3Client
  private bucket: string
  private savePath: string
  private publicUrl: string

  constructor(config: ImageProviderParams) {
    super(config)
    this.client = new S3Client({
      endpoint: config.endpoint,
      region: config.region,
      credentials: { accessKeyId: config.accessKey, secretAccessKey: config.secretKey },
      forcePathStyle: true
    })
    this.bucket = config.bucket
    this.savePath = (config.path || 'images').replace(/^\/+|\/+$/g, '')
    this.publicUrl = (config.url || `${config.endpoint}/${config.bucket}`).replace(/\/+$/, '')
  }

  async upload(filePath: string, fileName: string, _mimeType: string): Promise<UploadResult> {
    try {
      const content = fs.readFileSync(filePath)
      const key = this.savePath ? `${this.savePath}/${fileName}` : fileName
      await this.client.send(new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: content,
        ContentType: _mimeType || 'image/png'
      }))
      const url = `${this.publicUrl}/${key}`
      return { status: true, url, msg: '上传成功', deleteConfig: JSON.stringify({ key }) }
    } catch (e: any) {
      return { status: false, msg: `上传失败: ${e.message}` }
    }
  }

  async delete(_fileName: string, deleteConfig: string): Promise<DeleteResult> {
    try {
      const config = JSON.parse(deleteConfig)
      await this.client.send(new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: config.key
      }))
      return { status: true, msg: '删除成功' }
    } catch (e: any) {
      return { status: false, msg: `删除失败: ${e.message}` }
    }
  }
}
