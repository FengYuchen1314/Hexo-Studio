import { Octokit } from '@octokit/rest'
import { BaseProvider, ProviderParams, FileItem } from './base'

export class GitHubProvider extends BaseProvider {
  private octokit: Octokit
  private owner: string
  private repo: string
  private branch: string

  constructor(params: ProviderParams) {
    const configName = params.config || 'hexo'
    super(configName, params)
    this.octokit = new Octokit({ auth: params.token })
    this.owner = params.repo?.split('/')[0] || ''
    this.repo = params.repo?.split('/')[1] || ''
    this.branch = params.branch || 'main'
  }

  async getContent(path: string): Promise<string> {
    try {
      const response = await this.octokit.repos.getContent({
        owner: this.owner,
        repo: this.repo,
        path,
        ref: this.branch
      })
      const data = response.data as any
      if (data.type === 'file') {
        return Buffer.from(data.content, 'base64').toString('utf-8')
      }
      throw new Error('Not a file')
    } catch (e: any) {
      throw new Error(`获取文件失败: ${e.message}`)
    }
  }

  async save(path: string, content: string, commitMsg: string = 'Update by Qexo', autobuild: boolean = true): Promise<any> {
    try {
      let sha: string | undefined
      try {
        const existing = await this.octokit.repos.getContent({
          owner: this.owner, repo: this.repo, path, ref: this.branch
        })
        sha = (existing.data as any).sha
      } catch {}

      const response = await this.octokit.repos.createOrUpdateFileContents({
        owner: this.owner,
        repo: this.repo,
        path,
        message: commitMsg,
        content: Buffer.from(content).toString('base64'),
        branch: this.branch,
        sha
      })
      return response.data
    } catch (e: any) {
      throw new Error(`保存文件失败: ${e.message}`)
    }
  }

  async delete(path: string, commitMsg: string = 'Delete by Qexo', autobuild: boolean = true): Promise<any> {
    try {
      const existing = await this.octokit.repos.getContent({
        owner: this.owner, repo: this.repo, path, ref: this.branch
      })
      const sha = (existing.data as any).sha
      const response = await this.octokit.repos.deleteFile({
        owner: this.owner,
        repo: this.repo,
        path,
        message: commitMsg,
        sha,
        branch: this.branch
      })
      return response.data
    } catch (e: any) {
      throw new Error(`删除文件失败: ${e.message}`)
    }
  }

  async getPath(path: string): Promise<{ data: FileItem[] }> {
    try {
      const response = await this.octokit.repos.getContent({
        owner: this.owner,
        repo: this.repo,
        path,
        ref: this.branch
      })
      const data = response.data as any[]
      const items: FileItem[] = data.map((item: any) => ({
        name: item.name,
        path: item.path,
        type: item.type as 'file' | 'dir',
        size: item.size || 0
      }))
      return { data: items }
    } catch (e: any) {
      return { data: [] }
    }
  }

  async build(): Promise<boolean> {
    try {
      const response = await this.octokit.actions.createWorkflowDispatch({
        owner: this.owner,
        repo: this.repo,
        workflow_id: 'deploy.yml',
        ref: this.branch
      })
      return true
    } catch {
      return false
    }
  }

  async createHook(config: any): Promise<any> {
    try {
      const response = await this.octokit.repos.createWebhook({
        owner: this.owner,
        repo: this.repo,
        config: {
          url: config.url,
          content_type: 'json',
          secret: config.secret || ''
        },
        events: ['push']
      })
      return response.data
    } catch (e: any) {
      throw new Error(`创建 Webhook 失败: ${e.message}`)
    }
  }

  async deleteHooks(): Promise<boolean> {
    try {
      const hooks = await this.octokit.repos.listWebhooks({
        owner: this.owner, repo: this.repo
      })
      for (const hook of hooks.data) {
        await this.octokit.repos.deleteWebhook({
          owner: this.owner, repo: this.repo, hook_id: hook.id
        })
      }
      return true
    } catch {
      return false
    }
  }
}
