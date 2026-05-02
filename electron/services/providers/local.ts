import * as fs from 'fs'
import * as path from 'path'
import { exec } from 'child_process'
import { promisify } from 'util'
import { BaseProvider, ProviderParams, FileItem } from './base'

const execAsync = promisify(exec)

export class LocalProvider extends BaseProvider {
  private basePath: string

  constructor(params: ProviderParams) {
    const configName = params.config || 'hexo'
    super(configName, params)
    this.basePath = params.path || process.cwd()
    while (this.basePath.endsWith('/') || this.basePath.endsWith('\\')) {
      this.basePath = this.basePath.slice(0, -1)
    }
  }

  private resolvePath(filePath: string): string {
    const resolved = path.resolve(this.basePath, filePath)
    if (!resolved.startsWith(this.basePath)) {
      throw new Error('路径越权访问')
    }
    return resolved
  }

  async isHexoInitialized(): Promise<boolean> {
    const packageJsonPath = path.join(this.basePath, 'package.json')
    if (!fs.existsSync(packageJsonPath)) {
      return false
    }
    try {
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'))
      return !!(packageJson.dependencies?.hexo || packageJson.devDependencies?.hexo)
    } catch {
      return false
    }
  }

  async checkNodeModules(): Promise<boolean> {
    const nodeModulesPath = path.join(this.basePath, 'node_modules')
    return fs.existsSync(nodeModulesPath)
  }

  async initHexo(): Promise<{ success: boolean; message: string }> {
    try {
      const packageJsonPath = path.join(this.basePath, 'package.json')
      const hasPackageJson = fs.existsSync(packageJsonPath)

      if (!hasPackageJson) {
        await execAsync('npx hexo init', { cwd: this.basePath })
        return { success: true, message: 'Hexo 项目初始化成功' }
      }

      const hasNodeModules = await this.checkNodeModules()
      if (!hasNodeModules) {
        await execAsync('npm install', { cwd: this.basePath })
        return { success: true, message: '依赖安装成功' }
      }

      return { success: true, message: 'Hexo 已初始化' }
    } catch (e: any) {
      return { success: false, message: `初始化失败: ${e.message}` }
    }
  }

  async ensureHexoReady(): Promise<void> {
    const isInit = await this.isHexoInitialized()
    if (!isInit) {
      throw new Error('博客未初始化，请先在设置中初始化 Hexo 项目')
    }

    const hasNodeModules = await this.checkNodeModules()
    if (!hasNodeModules) {
      try {
        await execAsync('npm install', { cwd: this.basePath })
      } catch (e: any) {
        throw new Error(`依赖安装失败: ${e.message}`)
      }
    }
  }

  async getContent(filePath: string): Promise<string> {
    const fullPath = this.resolvePath(filePath)
    return fs.readFileSync(fullPath, 'utf-8')
  }

  async save(filePath: string, content: string, _commitMsg?: string, _autobuild?: boolean): Promise<any> {
    const fullPath = this.resolvePath(filePath)
    const dir = path.dirname(fullPath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    fs.writeFileSync(fullPath, content, 'utf-8')
    return { status: true }
  }

  async delete(filePath: string, _commitMsg?: string, _autobuild?: boolean): Promise<any> {
    const fullPath = this.resolvePath(filePath)
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath)
    }
    return { status: true }
  }

  async getPath(dirPath: string): Promise<{ data: FileItem[] }> {
    const fullPath = this.resolvePath(dirPath || '.')
    try {
      const entries = fs.readdirSync(fullPath, { withFileTypes: true })
      const items: FileItem[] = entries
        .filter(e => e.name !== '.git')
        .map(e => {
          const relativePath = dirPath ? path.posix.join(dirPath, e.name) : e.name
          const fullItemPath = path.join(fullPath, e.name)
          let size = 0
          if (e.isFile()) {
            try { size = fs.statSync(fullItemPath).size } catch {}
          }
          return {
            name: e.name,
            path: relativePath.replace(/\\/g, '/'),
            type: e.isDirectory() ? 'dir' : 'file',
            size
          }
        })
      return { data: items }
    } catch {
      return { data: [] }
    }
  }

  async build(): Promise<boolean> {
    try {
      await this.ensureHexoReady()
      await execAsync('npx hexo generate', { cwd: this.basePath })
      return true
    } catch (e: any) {
      console.error('构建失败:', e.message)
      return false
    }
  }

  async clean(): Promise<boolean> {
    try {
      await execAsync('npx hexo clean', { cwd: this.basePath })
      return true
    } catch {
      return false
    }
  }

  async deploy(): Promise<boolean> {
    try {
      await this.ensureHexoReady()
      await execAsync('npx hexo deploy', { cwd: this.basePath })
      return true
    } catch (e: any) {
      console.error('部署失败:', e.message)
      return false
    }
  }

  async createHook(_config: any): Promise<any> {
    return false
  }

  async getThemes(): Promise<string[]> {
    const themesPath = path.join(this.basePath, 'themes')
    if (!fs.existsSync(themesPath)) {
      return []
    }
    try {
      const entries = fs.readdirSync(themesPath, { withFileTypes: true })
      return entries.filter(e => e.isDirectory()).map(e => e.name)
    } catch {
      return []
    }
  }

  async getCurrentTheme(): Promise<string> {
    try {
      const configPath = path.join(this.basePath, '_config.yml')
      if (!fs.existsSync(configPath)) {
        return 'landscape'
      }
      const content = fs.readFileSync(configPath, 'utf-8')
      const match = content.match(/^theme:\s*(\S+)/m)
      return match ? match[1] : 'landscape'
    } catch {
      return 'landscape'
    }
  }

  async setTheme(themeName: string): Promise<boolean> {
    try {
      const configPath = path.join(this.basePath, '_config.yml')
      if (!fs.existsSync(configPath)) {
        return false
      }
      let content = fs.readFileSync(configPath, 'utf-8')
      content = content.replace(/^theme:\s*\S+/m, `theme: ${themeName}`)
      fs.writeFileSync(configPath, content, 'utf-8')
      return true
    } catch {
      return false
    }
  }

  async installTheme(name: string, repo: string): Promise<boolean> {
    try {
      const themesPath = path.join(this.basePath, 'themes')
      if (!fs.existsSync(themesPath)) {
        fs.mkdirSync(themesPath, { recursive: true })
      }
      await execAsync(`git clone ${repo} ${name}`, { cwd: themesPath })
      return true
    } catch (e: any) {
      console.error('主题安装失败:', e.message)
      return false
    }
  }

  async deleteTheme(name: string): Promise<boolean> {
    try {
      const themePath = path.join(this.basePath, 'themes', name)
      if (fs.existsSync(themePath)) {
        fs.rmSync(themePath, { recursive: true, force: true })
      }
      return true
    } catch {
      return false
    }
  }
}
