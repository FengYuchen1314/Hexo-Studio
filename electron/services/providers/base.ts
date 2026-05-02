import { getConfig } from '../configs'

export interface ProviderParams {
  [key: string]: string
}

export interface FileItem {
  name: string
  path: string
  type: 'file' | 'dir'
  size: number
}

export interface PostItem {
  name: string
  fullname: string
  path: string
  size: number
  status: boolean
  title?: string
  cover?: string
}

export interface PageItem {
  name: string
  path: string
  size: number
}

export abstract class BaseProvider {
  public config: any
  public params: ProviderParams = {}

  constructor(configName: string, params: ProviderParams) {
    this.config = getConfig(configName)
    this.params = params
  }

  abstract getContent(path: string): Promise<string>
  abstract save(path: string, content: string, commitMsg?: string, autobuild?: boolean): Promise<any>
  abstract delete(path: string, commitMsg?: string, autobuild?: boolean): Promise<any>
  abstract getPath(path: string): Promise<{ data: FileItem[] }>
  abstract build(): Promise<boolean>
  abstract createHook(hookConfig: any): Promise<any>

  deleteHooks(): Promise<boolean> {
    return Promise.resolve(false)
  }

  async getTree(path: string, depth: number, exclude: string[] = []): Promise<FileItem[]> {
    if (!depth) return []
    path = path.replace(/\\/g, '/')
    const result = await this.getPath(path)
    const tree: FileItem[] = [...result.data]

    for (const item of result.data) {
      if (exclude.includes(item.name)) continue
      if (item.type === 'dir') {
        const children = await this.getTree(item.path, depth - 1, exclude)
        tree.push(...children)
      }
    }

    return tree
  }

  async getPosts(): Promise<PostItem[]> {
    const posts: PostItem[] = []
    const drafts: PostItem[] = []
    const names: string[] = []

    for (let pi = 0; pi < this.config.posts.path.length; pi++) {
      try {
        const items = await this.getTree(
          this.config.posts.path[pi],
          this.config.posts.depth[pi],
          this.config.posts.excludes || []
        )
        for (const item of items) {
          if (item.type !== 'file') continue
          const matchedExt = this.config.posts.type.find((ext: string) => item.path.endsWith(ext))
          if (!matchedExt) continue
          const prefix = this.config.posts.path[pi]
          const prefixSlash = prefix ? (prefix.endsWith('/') ? prefix : prefix + '/') : ''
          let name = prefixSlash ? item.path.substring(item.path.startsWith(prefixSlash) ? prefixSlash.length : 0) : item.path
          name = name.replace(/\/$/, '')
          const nameNoExt = name.substring(0, name.length - matchedExt.length)
          if (!names.includes(nameNoExt + matchedExt)) {
            posts.push({ name: nameNoExt, fullname: nameNoExt + matchedExt, path: item.path, size: item.size, status: true })
            names.push(nameNoExt + matchedExt)
          }
        }
      } catch (e: any) {
        console.error(`读取发布目录错误: ${e.message}`)
      }
    }

    for (let pi = 0; pi < (this.config.drafts?.path?.length || 0); pi++) {
      try {
        const items = await this.getTree(
          this.config.drafts.path[pi],
          this.config.drafts.depth[pi],
          this.config.drafts.excludes || []
        )
        for (const item of items) {
          if (item.type !== 'file') continue
          const matchedExt = (this.config.drafts.type || []).find((ext: string) => item.path.endsWith(ext))
          if (!matchedExt) continue
          const prefix = this.config.drafts.path[pi]
          const prefixSlash = prefix ? (prefix.endsWith('/') ? prefix : prefix + '/') : ''
          let name = prefixSlash ? item.path.substring(item.path.startsWith(prefixSlash) ? prefixSlash.length : 0) : item.path
          name = name.replace(/\/$/, '')
          const nameNoExt = name.substring(0, name.length - matchedExt.length)
          if (!names.includes(nameNoExt + matchedExt)) {
            drafts.push({ name: nameNoExt, fullname: nameNoExt + matchedExt, path: item.path, size: item.size, status: false })
            names.push(nameNoExt + matchedExt)
          }
        }
      } catch (e: any) {
        console.error(`读取草稿目录错误: ${e.message}`)
      }
    }

    return [...posts, ...drafts]
  }

  async getPages(): Promise<PageItem[]> {
    const results: PageItem[] = []
    for (let pi = 0; pi < this.config.pages.path.length; pi++) {
      try {
        const items = await this.getTree(this.config.pages.path[pi], this.config.pages.depth[pi], this.config.pages.excludes || [])
        for (const item of items) {
          if (item.type !== 'file') continue
          const matchedExt = this.config.pages.type.find((ext: string) => item.path.endsWith(ext))
          if (!matchedExt) continue
          const prefix = this.config.pages.path[pi]
          const prefixSlash = prefix ? (prefix.endsWith('/') ? prefix : prefix + '/') : ''
          let name = prefixSlash && item.path.startsWith(prefixSlash) ? item.path.substring(prefixSlash.length) : item.path
          name = name.replace(/\/$/, '').substring(0, name.length - matchedExt.length)
          results.push({ name, path: item.path, size: item.size })
        }
      } catch (e: any) {
        console.error(`读取页面目录错误: ${e.message}`)
      }
    }
    return results
  }

  async getConfigs(): Promise<PageItem[]> {
    const results: PageItem[] = []
    for (let pi = 0; pi < this.config.configs.path.length; pi++) {
      try {
        const items = await this.getTree(this.config.configs.path[pi], this.config.configs.depth[pi], this.config.configs.excludes || [])
        for (const item of items) {
          if (item.type !== 'file') continue
          const matchedExt = this.config.configs.type.find((ext: string) => item.path.endsWith(ext))
          if (!matchedExt) continue
          const prefix = this.config.configs.path[pi]
          const prefixSlash = prefix ? (prefix.endsWith('/') ? prefix : prefix + '/') : ''
          let name = prefixSlash && item.path.startsWith(prefixSlash) ? item.path.substring(prefixSlash.length) : item.path
          name = name.replace(/\/$/, '')
          if (matchedExt.length < name.length) {
            const nameNoExt = name.substring(0, name.length - matchedExt.length)
            results.push({ name: nameNoExt, path: item.path, size: item.size })
          }
        }
      } catch (e: any) {
        console.error(`读取配置目录错误: ${e.message}`)
      }
    }
    return results
  }

  async getScaffold(scaffoldType: string): Promise<string> {
    if (this.config[scaffoldType]?.scaffold) {
      return this.getContent(this.config[scaffoldType].scaffold)
    }
    return ''
  }

  async savePost(name: string, content: string, path?: string, status: boolean = false, autobuild: boolean = true): Promise<[any, string, string | false]> {
    const draftFile = this.config.drafts?.save_path?.replace('${filename}', name) || null
    const saveFile = this.config.posts.save_path.replace('${filename}', name)

    if (path && path !== draftFile && path !== saveFile) {
      return [await this.save(path, content, `Save Post ${name} by Qexo`, autobuild), path, false]
    }

    if (status) {
      try { if (draftFile) await this.delete(draftFile, `Delete Post Draft ${draftFile} by Qexo`, false) } catch {}
      return [await this.save(saveFile, content, `Publish Post ${saveFile} by Qexo`, autobuild), saveFile, draftFile || false]
    } else {
      if (!draftFile) throw new Error('当前配置不支持草稿')
      return [await this.save(draftFile, content, `Save Post Draft ${draftFile} by Qexo`, autobuild), draftFile, false]
    }
  }

  async unpublishPost(name: string, path?: string, autobuild: boolean = true): Promise<[any, string, string | boolean]> {
    if (!this.config.drafts?.save_path) throw new Error('当前配置不支持草稿')
    const postFile = this.config.posts.save_path.replace('${filename}', name)
    if (path && path !== postFile) {
      const draft = await this.savePost(name, await this.getContent(path), undefined, false, false)
      await this.delete(path, `Unpublish Post ${name} by Qexo`, autobuild)
      return draft
    } else {
      const draft = await this.savePost(name, await this.getContent(postFile), undefined, false, false)
      await this.delete(postFile, `Unpublish Post ${name} by Qexo`, autobuild)
      return draft
    }
  }

  async publishPost(name: string, path?: string, autobuild: boolean = true): Promise<[any, string, string | false]> {
    if (!this.config.drafts?.save_path) throw new Error('当前配置不支持草稿')
    let draftFile = this.config.drafts.save_path.replace('${filename}', name)
    if (path && path !== draftFile) draftFile = path
    return this.savePost(name, await this.getContent(draftFile), undefined, true, autobuild)
  }

  async savePage(name: string, content: string, autobuild: boolean = true): Promise<[any, string]> {
    const filePath = this.config.pages.save_path.replace('${filename}', name)
    return [await this.save(filePath, content, `Update Page ${name} by Qexo`, autobuild), filePath]
  }

  async rename(oldPath: string, newPath: string, autobuild: boolean = true): Promise<boolean> {
    if (oldPath === newPath) return false
    const content = await this.getContent(oldPath)
    await this.save(newPath, content, `Rename ${oldPath} to ${newPath} by Qexo`, false)
    await this.delete(oldPath, `Rename ${oldPath} to ${newPath} by Qexo`, autobuild)
    return true
  }
}
