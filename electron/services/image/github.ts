import { Octokit } from '@octokit/rest'
import { BaseImageProvider, ImageProviderParams, UploadResult, DeleteResult } from './base'
import * as fs from 'fs'

export class GitHubImageProvider extends BaseImageProvider {
  name = 'github'
  params = { required: ['token', 'repo'], optional: ['branch', 'path'] }

  private octokit: Octokit
  private owner: string
  private repo: string
  private branch: string
  private savePath: string

  constructor(config: ImageProviderParams) {
    super(config)
    this.octokit = new Octokit({ auth: config.token })
    this.owner = config.repo?.split('/')[0] || ''
    this.repo = config.repo?.split('/')[1] || ''
    this.branch = config.branch || 'main'
    this.savePath = (config.path || 'images').replace(/^\/+|\/+$/g, '')
  }

  async upload(filePath: string, fileName: string, _mimeType: string): Promise<UploadResult> {
    try {
      const content = fs.readFileSync(filePath)
      const remotePath = `${this.savePath}/${fileName}`
      const response = await this.octokit.repos.createOrUpdateFileContents({
        owner: this.owner,
        repo: this.repo,
        path: remotePath,
        message: `Upload image ${fileName} by Qexo`,
        content: content.toString('base64'),
        branch: this.branch
      })
      const rawUrl = `https://raw.githubusercontent.com/${this.owner}/${this.repo}/${this.branch}/${remotePath}`
      const deleteConfig = JSON.stringify({
        owner: this.owner,
        repo: this.repo,
        path: remotePath,
        branch: this.branch,
        sha: (response.data.content as any)?.sha || ''
      })
      return { status: true, url: rawUrl, msg: '上传成功', deleteConfig }
    } catch (e: any) {
      return { status: false, msg: `上传失败: ${e.message}` }
    }
  }

  async delete(_fileName: string, deleteConfig: string): Promise<DeleteResult> {
    try {
      const config = JSON.parse(deleteConfig)
      await this.octokit.repos.deleteFile({
        owner: config.owner,
        repo: config.repo,
        path: config.path,
        message: 'Delete image by Qexo',
        sha: config.sha,
        branch: config.branch
      })
      return { status: true, msg: '删除成功' }
    } catch (e: any) {
      return { status: false, msg: `删除失败: ${e.message}` }
    }
  }
}
