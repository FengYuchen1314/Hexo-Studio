import * as fs from 'fs'
import * as path from 'path'
import { exec } from 'child_process'
import { promisify } from 'util'
import { getSetting } from './cache'
import { sendProgress } from '../main'

const execAsync = promisify(exec)
const archiver = require('archiver')
const extractZip = require('extract-zip')

interface SourceRepoConfig {
  repo: string
  token: string
  branch: string
  gitUser: string
  gitEmail: string
  proxy: string
}

const ARCHIVE_NAME = 'source.zip'

const ZIP_EXCLUDES = [
  '.git',
  'node_modules',
  'public',
  'db.json',
  'db.json.bak',
  '.deploy_git',
  '.DS_Store',
  'Thumbs.db',
  '*.log',
]

const EXTRACT_EXCLUDES = ['.git', 'node_modules', '.DS_Store', 'Thumbs.db', 'db.json', 'db.json.bak']

export class SyncService {
  private localPath: string = ''
  private githubRepo: string = ''
  private githubToken: string = ''
  private githubBranch: string = 'main'
  private gitUser: string = 'Qexo Desktop'
  private gitEmail: string = 'qexo@desktop.local'
  private proxy: string = ''

  private sourceRepo: string = ''
  private sourceToken: string = ''
  private sourceBranch: string = 'main'
  private sourceGitUser: string = 'Qexo Desktop'
  private sourceGitEmail: string = 'qexo@desktop.local'
  private sourceProxy: string = ''

  private loadConfig() {
    try {
      this.localPath = getSetting('LOCAL_PATH') || ''
      const githubConfigStr = getSetting('GITHUB_CONFIG')
      if (githubConfigStr && githubConfigStr.trim()) {
        const config = JSON.parse(githubConfigStr)
        this.githubRepo = config.repo || ''
        this.githubToken = config.token || ''
        this.githubBranch = config.branch || 'main'
        this.gitUser = config.gitUser || 'Qexo Desktop'
        this.gitEmail = config.gitEmail || 'qexo@desktop.local'
        this.proxy = config.proxy || ''
      }
      const sourceConfigStr = getSetting('SOURCE_GITHUB_CONFIG')
      if (sourceConfigStr && sourceConfigStr.trim()) {
        const config = JSON.parse(sourceConfigStr) as SourceRepoConfig
        this.sourceRepo = config.repo || ''
        this.sourceToken = config.token || ''
        this.sourceBranch = config.branch || 'main'
        this.sourceGitUser = config.gitUser || 'Qexo Desktop'
        this.sourceGitEmail = config.gitEmail || 'qexo@desktop.local'
        this.sourceProxy = config.proxy || ''
      }
    } catch (e) {
      console.error('加载配置失败:', e)
    }
  }

  isConfigured(): boolean {
    this.loadConfig()
    return !!(this.localPath && this.githubRepo && this.githubToken)
  }

  sourceRepoIsConfigured(): boolean {
    this.loadConfig()
    return !!(this.localPath && this.sourceRepo && this.sourceToken)
  }

  private getDeployRemoteUrl(): string {
    return `https://x-access-token:${this.githubToken}@github.com/${this.githubRepo}.git`
  }

  private getSourceRemoteUrl(): string {
    return `https://x-access-token:${this.sourceToken}@github.com/${this.sourceRepo}.git`
  }

  private async setProxy(cwd: string, proxy: string) {
    if (proxy) {
      await execAsync(`git config http.proxy "${proxy}"`, { cwd })
      await execAsync(`git config https.proxy "${proxy}"`, { cwd })
    }
  }

  private createArchive(srcDir: string, destArchive: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const output = fs.createWriteStream(destArchive)
      const archive = archiver('zip', { zlib: { level: 6 } })

      output.on('close', () => resolve())
      archive.on('error', (err: any) => reject(err))

      archive.pipe(output)

      const excludes = new Set(ZIP_EXCLUDES)
      archive.directory(srcDir, false, (entry: any) => {
        const entryName = entry.name.split('/').pop() || entry.name
        for (const pattern of excludes) {
          if (pattern.startsWith('*')) {
            const ext = pattern.slice(1)
            if (entryName.endsWith(ext)) return false
          } else {
            if (entryName === pattern) return false
          }
        }
        return entry
      })

      archive.finalize()
    })
  }

  private async extractArchive(archivePath: string, destDir: string): Promise<void> {
    if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true })
    const tempExtract = destDir + '.__qexo_extract__'
    fs.mkdirSync(tempExtract, { recursive: true })
    await extractZip(archivePath, { dir: tempExtract })
    this.copyDirFiltered(tempExtract, destDir, EXTRACT_EXCLUDES)
    fs.rmSync(tempExtract, { recursive: true, force: true })
  }

  private copyDirFiltered(src: string, dest: string, excludes: string[]) {
    if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true })
    const entries = fs.readdirSync(src, { withFileTypes: true })
    for (const entry of entries) {
      if (excludes.includes(entry.name)) continue
      const srcPath = path.join(src, entry.name)
      const destPath = path.join(dest, entry.name)
      if (entry.isDirectory()) {
        this.copyDirFiltered(srcPath, destPath, excludes)
      } else {
        fs.copyFileSync(srcPath, destPath)
      }
    }
  }

  private cleanup(tempDir: string) {
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true })
    }
  }

  private clearDir(dir: string) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
      return
    }
    const entries = fs.readdirSync(dir)
    for (const entry of entries) {
      const fullPath = path.join(dir, entry)
      fs.rmSync(fullPath, { recursive: true, force: true })
    }
  }

  async pushToSource(): Promise<{ status: boolean; msg: string }> {
    this.loadConfig()
    if (!this.sourceRepoIsConfigured()) {
      return { status: false, msg: '源文件仓库未配置' }
    }

    const remoteUrl = this.getSourceRemoteUrl()
    const tempDir = path.join(path.dirname(this.localPath), `.qexo-source-push-${Date.now()}`)
    sendProgress({ step: 'push', message: '正在打包源文件...', progress: 5 })

    try {
      fs.mkdirSync(tempDir, { recursive: true })
      const archivePath = path.join(tempDir, ARCHIVE_NAME)

      sendProgress({ step: 'push', message: '正在压缩源文件...', progress: 15 })
      await this.createArchive(this.localPath, archivePath)

      const archiveSize = fs.statSync(archivePath).size
      const sizeMB = (archiveSize / 1024 / 1024).toFixed(1)
      sendProgress({ step: 'push', message: `已压缩 (${sizeMB} MB)，正在初始化仓库...`, progress: 30 })

      await execAsync('git init', { cwd: tempDir })
      await execAsync(`git config user.email "${this.sourceGitEmail}"`, { cwd: tempDir })
      await execAsync(`git config user.name "${this.sourceGitUser}"`, { cwd: tempDir })
      await execAsync('git config http.postBuffer 524288000', { cwd: tempDir })
      await this.setProxy(tempDir, this.sourceProxy)

      sendProgress({ step: 'push', message: '正在提交压缩包...', progress: 45 })
      await execAsync('git add -A', { cwd: tempDir })
      await execAsync('git commit -m "Upload source archive"', { cwd: tempDir })

      sendProgress({ step: 'push', message: '正在推送到源文件仓库...', progress: 60 })
      await execAsync(`git push -f "${remoteUrl}" HEAD:${this.sourceBranch}`, { cwd: tempDir, timeout: 180000 })

      sendProgress({ step: 'push', message: '正在清理临时文件...', progress: 90 })
      this.cleanup(tempDir)

      sendProgress({ step: 'push', message: `源文件推送完成 (${sizeMB} MB)`, progress: 100 })
      return { status: true, msg: '源文件推送成功' }
    } catch (e: any) {
      this.cleanup(tempDir)
      sendProgress({ step: 'push', message: `推送失败: ${e.stderr || e.message}`, progress: -1 })
      return { status: false, msg: `推送失败: ${e.stderr || e.message}` }
    }
  }

  async pullFromSource(): Promise<{ status: boolean; msg: string }> {
    this.loadConfig()
    if (!this.sourceRepoIsConfigured()) {
      return { status: false, msg: '源文件仓库未配置' }
    }

    const remoteUrl = this.getSourceRemoteUrl()
    const tempDir = path.join(path.dirname(this.localPath), `.qexo-source-pull-${Date.now()}`)
    sendProgress({ step: 'pull', message: '正在克隆源文件仓库...', progress: 10 })

    try {
      await execAsync(`git clone --depth 1 -b ${this.sourceBranch} "${remoteUrl}" "${tempDir}"`, { timeout: 120000 })

      const archivePath = path.join(tempDir, ARCHIVE_NAME)
      if (!fs.existsSync(archivePath)) {
        this.cleanup(tempDir)
        sendProgress({ step: 'pull', message: '仓库中未找到 source.tar.gz 压缩包', progress: -1 })
        return { status: false, msg: '仓库中未找到压缩包，请先推送源文件' }
      }

      const archiveSize = fs.statSync(archivePath).size
      const sizeMB = (archiveSize / 1024 / 1024).toFixed(1)
      sendProgress({ step: 'pull', message: `已下载 (${sizeMB} MB)，正在清空本地目录...`, progress: 45 })

      this.clearDir(this.localPath)

      sendProgress({ step: 'pull', message: '正在解压...', progress: 55 })

      await this.extractArchive(archivePath, this.localPath)

      sendProgress({ step: 'pull', message: '正在清理临时文件...', progress: 85 })
      this.cleanup(tempDir)

      sendProgress({ step: 'pull', message: `源文件拉取完成 (${sizeMB} MB)`, progress: 100 })
      return { status: true, msg: '源文件拉取成功' }
    } catch (e: any) {
      this.cleanup(tempDir)
      sendProgress({ step: 'pull', message: `拉取失败: ${e.stderr || e.message}`, progress: -1 })
      return { status: false, msg: `拉取失败: ${e.stderr || e.message}` }
    }
  }

  async cloneSourceRepo(): Promise<{ status: boolean; msg: string }> {
    return this.pullFromSource()
  }

  async pullFromCloud(): Promise<{ status: boolean; msg: string }> {
    if (this.sourceRepoIsConfigured()) {
      return this.pullFromSource()
    }
    this.loadConfig()
    if (!this.isConfigured()) {
      return { status: false, msg: '未配置 GitHub 仓库' }
    }

    const remoteUrl = this.getDeployRemoteUrl()
    const tempDir = path.join(path.dirname(this.localPath), `.qexo-deploy-pull-${Date.now()}`)
    sendProgress({ step: 'pull', message: '正在从部署仓库拉取...', progress: 10 })
    try {
      await execAsync(`git clone --depth 1 -b ${this.githubBranch} "${remoteUrl}" "${tempDir}"`, { timeout: 120000 })

      const archivePath = path.join(tempDir, ARCHIVE_NAME)
      if (fs.existsSync(archivePath)) {
        sendProgress({ step: 'pull', message: '检测到压缩包，正在解压...', progress: 50 })
        await this.extractArchive(archivePath, this.localPath)
      } else {
        sendProgress({ step: 'pull', message: '正在复制文件...', progress: 50 })
        this.copyDirFiltered(tempDir, this.localPath, ['.git', 'node_modules', '.DS_Store', 'Thumbs.db'])
      }

      sendProgress({ step: 'pull', message: '正在清理...', progress: 85 })
      this.cleanup(tempDir)

      sendProgress({ step: 'pull', message: '拉取完成', progress: 100 })
      return { status: true, msg: '拉取成功' }
    } catch (e: any) {
      this.cleanup(tempDir)
      sendProgress({ step: 'pull', message: `拉取失败: ${e.stderr || e.message}`, progress: -1 })
      return { status: false, msg: `拉取失败: ${e.stderr || e.message}` }
    }
  }

  async pushToCloud(): Promise<{ status: boolean; msg: string }> {
    if (this.sourceRepoIsConfigured()) {
      return this.pushToSource()
    }
    this.loadConfig()
    if (!this.isConfigured()) {
      return { status: false, msg: '未配置 GitHub 仓库' }
    }

    const remoteUrl = this.getDeployRemoteUrl()
    const tempDir = path.join(path.dirname(this.localPath), `.qexo-deploy-push-${Date.now()}`)
    sendProgress({ step: 'push', message: '正在推送到部署仓库...', progress: 5 })
    try {
      fs.mkdirSync(tempDir, { recursive: true })
      const archivePath = path.join(tempDir, ARCHIVE_NAME)

      sendProgress({ step: 'push', message: '正在压缩文件...', progress: 15 })
      await this.createArchive(this.localPath, archivePath)

      const archiveSize = fs.statSync(archivePath).size
      const sizeMB = (archiveSize / 1024 / 1024).toFixed(1)
      sendProgress({ step: 'push', message: `已压缩 (${sizeMB} MB)，正在初始化仓库...`, progress: 30 })

      await execAsync('git init', { cwd: tempDir })
      await execAsync(`git config user.email "${this.gitEmail}"`, { cwd: tempDir })
      await execAsync(`git config user.name "${this.gitUser}"`, { cwd: tempDir })
      await execAsync('git config http.postBuffer 524288000', { cwd: tempDir })
      await this.setProxy(tempDir, this.proxy)

      sendProgress({ step: 'push', message: '正在提交...', progress: 45 })
      await execAsync('git add -A', { cwd: tempDir })
      await execAsync('git commit -m "Upload source archive"', { cwd: tempDir })

      sendProgress({ step: 'push', message: '正在推送...', progress: 60 })
      await execAsync(`git push -f "${remoteUrl}" HEAD:${this.githubBranch}`, { cwd: tempDir, timeout: 180000 })

      this.cleanup(tempDir)
      sendProgress({ step: 'push', message: `推送完成 (${sizeMB} MB)`, progress: 100 })
      return { status: true, msg: '推送成功' }
    } catch (e: any) {
      this.cleanup(tempDir)
      sendProgress({ step: 'push', message: `推送失败: ${e.stderr || e.message}`, progress: -1 })
      return { status: false, msg: `推送失败: ${e.stderr || e.message}` }
    }
  }

  async syncBidirectional(): Promise<{ status: boolean; msg: string }> {
    sendProgress({ step: 'sync', message: '正在拉取远程内容...', progress: 10 })
    const pullResult = await this.pullFromSource()
    if (!pullResult.status) {
      return pullResult
    }

    sendProgress({ step: 'sync', message: '正在推送本地更改...', progress: 50 })
    const pushResult = await this.pushToSource()
    if (!pushResult.status) {
      return pushResult
    }

    sendProgress({ step: 'sync', message: '同步完成', progress: 100 })
    return { status: true, msg: '同步成功' }
  }

  async getSyncStatus(): Promise<{ localHash: string; remoteHash: string; isSync: boolean }> {
    this.loadConfig()
    const useSource = this.sourceRepoIsConfigured()
    const repo = useSource ? this.sourceRepo : this.githubRepo
    const token = useSource ? this.sourceToken : this.githubToken
    const branch = useSource ? this.sourceBranch : this.githubBranch
    if (!this.localPath || !repo || !token) {
      return { localHash: '', remoteHash: '', isSync: false }
    }

    try {
      const apiUrl = `https://api.github.com/repos/${repo}/contents/${ARCHIVE_NAME}?ref=${branch}`
      const proxyOpt = useSource && this.sourceProxy ? `--proxy "${this.sourceProxy}"` : (!useSource && this.proxy ? `--proxy "${this.proxy}"` : '')
      const { stdout } = await execAsync(`curl -s -H "Authorization: token ${token}" -H "Accept: application/vnd.github.v3+json" ${apiUrl} ${proxyOpt}`, { timeout: 30000 })
      const data = JSON.parse(stdout)
      return {
        localHash: '',
        remoteHash: data.sha || '',
        isSync: false
      }
    } catch {
      return { localHash: '', remoteHash: '', isSync: false }
    }
  }
}

export const syncService = new SyncService()
