import { ipcMain } from 'electron'
import { getCurrentProvider, setCurrentProvider } from '../services/providers'
import { LocalProvider } from '../services/providers/local'
import { requireAuth } from '../services/auth'
import { verifyProvider, getPostDetails } from '../services/helpers'
import { getSetting, saveSetting } from '../services/cache'
import { getDb } from '../services/database'
import { syncService } from '../services/sync'
import { sendProgress } from '../main'
import * as path from 'path'
import * as fs from 'fs'
import * as yaml from 'js-yaml'
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

async function installMathPlugin(hexoPath: string): Promise<void> {
  try {
    const packageJsonPath = path.join(hexoPath, 'package.json')
    if (!fs.existsSync(packageJsonPath)) return

    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'))
    const deps = { ...packageJson.dependencies, ...packageJson.devDependencies }

    const hasPlus = deps['hexo-renderer-markdown-it-plus']
    const hasMarkdownIt = deps['hexo-renderer-markdown-it']
    const hasPandoc = deps['hexo-renderer-pandoc']
    const hasMathjax = deps['hexo-renderer-mathjax']
    const hasMarked = deps['hexo-renderer-marked']

    if (hasPlus) return

    const toUninstall: string[] = []
    if (hasMarkdownIt) toUninstall.push('hexo-renderer-markdown-it')
    if (hasPandoc) toUninstall.push('hexo-renderer-pandoc')
    if (hasMathjax) toUninstall.push('hexo-renderer-mathjax')
    if (hasMarked) toUninstall.push('hexo-renderer-marked')

    if (toUninstall.length > 0) {
      await execAsync(`npm uninstall ${toUninstall.join(' ')} --save`, { cwd: hexoPath })
    }

    await execAsync('npm install hexo-renderer-markdown-it-plus --save', { cwd: hexoPath })

    const configPath = path.join(hexoPath, '_config.yml')
    if (fs.existsSync(configPath)) {
      let config = fs.readFileSync(configPath, 'utf-8')
      if (!config.includes('markdown_it_plus')) {
        config += `

markdown_it_plus:
  highlight: true
  html: true
  xhtmlOut: true
  breaks: true
  langPrefix:
  linkify: true
  typographer:
  quotes:
  plugins:
    - plugin:
        name: "@iktakahiro/markdown-it-katex"
        enable: true
    - plugin:
        name: markdown-it-mark
        enable: false
    - plugin:
        name: markdown-it-emoji
        enable: false
    - plugin:
        name: markdown-it-sub
        enable: false
    - plugin:
        name: markdown-it-sup
        enable: false
    - plugin:
        name: markdown-it-deflist
        enable: false
    - plugin:
        name: markdown-it-abbr
        enable: false
    - plugin:
        name: markdown-it-footnote
        enable: false
    - plugin:
        name: markdown-it-ins
        enable: false
`
        fs.writeFileSync(configPath, config, 'utf-8')
      }
    }
  } catch (e) {
    console.error('安装公式插件失败:', e)
  }
}

async function ensureMathSupport(hexoPath: string): Promise<void> {
  const blocked = ['hexo-renderer-marked', 'hexo-renderer-pandoc', 'hexo-renderer-mathjax', 'hexo-renderer-markdown-it']
  for (const pkg of blocked) {
    const pkgPath = path.join(hexoPath, 'node_modules', pkg)
    if (fs.existsSync(pkgPath)) {
      fs.rmSync(pkgPath, { recursive: true, force: true })
    }
  }

  const plusPath = path.join(hexoPath, 'node_modules', 'hexo-renderer-markdown-it-plus')
  if (fs.existsSync(plusPath)) return

  await installMathPlugin(hexoPath)
}

function prepareKatexAssets(localPath: string): void {
  const sourceKatexDir = path.join(localPath, 'source', 'katex')
  if (fs.existsSync(path.join(sourceKatexDir, 'katex.min.css'))) return

  if (!fs.existsSync(sourceKatexDir)) {
    fs.mkdirSync(sourceKatexDir, { recursive: true })
  }

  const fontsDir = path.join(sourceKatexDir, 'fonts')
  if (!fs.existsSync(fontsDir)) {
    fs.mkdirSync(fontsDir, { recursive: true })
  }

  const possibleKatexPaths = [
    path.join(localPath, 'node_modules', 'katex', 'dist'),
    path.join(path.dirname(process.execPath), 'resources', 'app', 'node_modules', 'katex', 'dist'),
    path.join(process.cwd(), 'node_modules', 'katex', 'dist'),
  ]

  let katexDistPath = ''
  for (const p of possibleKatexPaths) {
    if (fs.existsSync(path.join(p, 'katex.min.css'))) {
      katexDistPath = p
      break
    }
  }

  if (katexDistPath) {
    fs.copyFileSync(path.join(katexDistPath, 'katex.min.css'), path.join(sourceKatexDir, 'katex.min.css'))
    const srcFonts = path.join(katexDistPath, 'fonts')
    if (fs.existsSync(srcFonts)) {
      for (const f of fs.readdirSync(srcFonts)) {
        fs.copyFileSync(path.join(srcFonts, f), path.join(fontsDir, f))
      }
    }
  } else {
    const fallbackCss = `@import url("https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css");`
    fs.writeFileSync(path.join(sourceKatexDir, 'katex.min.css'), fallbackCss, 'utf-8')
  }

  const cssLink = '<link rel="stylesheet" href="/katex/katex.min.css">'
  const headPartial = path.join(localPath, 'themes', 'landscape', 'layout', '_partial', 'head.ejs')

  function patchHead(filePath: string) {
    if (!fs.existsSync(filePath)) return
    let content = fs.readFileSync(filePath, 'utf-8')
    if (content.includes('katex.min.css')) return
    content = content.replace('</head>', cssLink + '\n</head>')
    fs.writeFileSync(filePath, content, 'utf-8')
  }

  if (fs.existsSync(path.join(localPath, 'themes'))) {
    const themeDir = path.join(localPath, 'themes')
    for (const theme of fs.readdirSync(themeDir)) {
      const headFile = path.join(themeDir, theme, 'layout', '_partial', 'head.ejs')
      patchHead(headFile)
      const layoutHead = path.join(themeDir, theme, 'layout', 'head.ejs')
      patchHead(layoutHead)
      const headNjk = path.join(themeDir, theme, 'layout', '_partial', 'head.njk')
      patchHead(headNjk)
      const layoutHeadNjk = path.join(themeDir, theme, 'layout', 'head.njk')
      patchHead(layoutHeadNjk)
      const headPug = path.join(themeDir, theme, 'layout', '_partial', 'head.pug')
      patchHead(headPug)
    }
  }
}

export function registerProviderHandlers(): void {
  ipcMain.handle('provider:get', async () => {
    if (!requireAuth()) return null
    try {
      const localPath = getSetting('LOCAL_PATH')
      return {
        provider: 'local',
        params: { path: localPath, config: 'hexo' }
      }
    } catch {
      return null
    }
  })

  ipcMain.handle('provider:set', async (_event, config: any) => {
    try {
      setCurrentProvider(config)
      if (config.params?.path) {
        saveSetting('LOCAL_PATH', config.params.path)
      }
      return { status: true, msg: '保存成功' }
    } catch (e: any) {
      return { status: false, msg: `保存失败: ${e.message}` }
    }
  })

  ipcMain.handle('provider:verify', async (_event, config: any) => {
    return verifyProvider(config)
  })

  ipcMain.handle('provider:getContent', async (_event, filePath: string) => {
    if (!requireAuth()) return ''
    try {
      const provider = getCurrentProvider()
      return await provider.getContent(filePath)
    } catch (e: any) {
      return ''
    }
  })

  ipcMain.handle('provider:getPostDetails', async (_event, filePath: string) => {
    if (!requireAuth()) return { front_matter: {}, content: '' }
    try {
      const provider = getCurrentProvider()
      const content = await provider.getContent(filePath)
      return getPostDetails(content)
    } catch {
      return { front_matter: {}, content: '' }
    }
  })

  ipcMain.handle('provider:getPosts', async () => {
    if (!requireAuth()) return []
    try {
      const provider = getCurrentProvider()
      const posts = await provider.getPosts()
      const db = getDb()
      const dbRows = db.prepare('SELECT path, title, front_matter FROM posts').all() as { path: string; title: string; front_matter: string }[]
      const dbMap = new Map(dbRows.map(r => [r.path, r]))
      for (const post of posts) {
        const row = dbMap.get(post.path)
        if (row) {
          post.title = row.title
          try {
            const fm = JSON.parse(row.front_matter)
            post.cover = fm.cover || fm.cover_image || ''
          } catch {}
        } else {
          try {
            const content = await provider.getContent(post.path)
            const { front_matter } = getPostDetails(content)
            post.title = front_matter?.title || post.name
            post.cover = front_matter?.cover || front_matter?.cover_image || ''
          } catch {
            post.title = post.name
          }
        }
      }
      return posts
    } catch {
      return []
    }
  })

  ipcMain.handle('provider:getPages', async () => {
    if (!requireAuth()) return []
    try {
      const provider = getCurrentProvider()
      return await provider.getPages()
    } catch {
      return []
    }
  })

  ipcMain.handle('provider:getConfigs', async () => {
    if (!requireAuth()) return []
    try {
      const provider = getCurrentProvider()
      return await provider.getConfigs()
    } catch {
      return []
    }
  })

  ipcMain.handle('provider:getSiteConfig', async () => {
    if (!requireAuth()) return {}
    try {
      const localPath = getSetting('LOCAL_PATH')
      if (!localPath) return {}
      const configPath = path.join(localPath, '_config.yml')
      if (!fs.existsSync(configPath)) return {}
      const content = fs.readFileSync(configPath, 'utf-8')
      const config: any = yaml.load(content) || {}

      const themeMatch = content.match(/^theme:\s*(\S+)/m)
      const themeName = themeMatch ? themeMatch[1] : null
      if (themeName) {
        const themeOverridePath = path.join(localPath, `_config.${themeName}.yml`)
        const themeDirPath = path.join(localPath, 'themes', themeName, '_config.yml')
        const themeTarget = fs.existsSync(themeOverridePath) ? themeOverridePath : (fs.existsSync(themeDirPath) ? themeDirPath : null)
        if (themeTarget) {
          try {
            const themeContent = fs.readFileSync(themeTarget, 'utf-8')
            const themeConfig: any = yaml.load(themeContent) || {}
            if (themeConfig.beian) {
              if (typeof themeConfig.beian === 'object') {
                if (themeConfig.beian.icp && !config.beian) config.beian = themeConfig.beian.icp
                if (themeConfig.beian.gongan_num && !config.police_bei_an) config.police_bei_an = themeConfig.beian.gongan_num
              }
            }
            if (themeConfig.ICP && !config.beian) config.beian = themeConfig.ICP
            if (themeConfig.police_bei_an && !config.police_bei_an) config.police_bei_an = themeConfig.police_bei_an
          } catch {}
        }
      }

      return config
    } catch {
      return {}
    }
  })

  function yamlReplaceInFile(filePath: string, updates: Record<string, any>): void {
    if (!fs.existsSync(filePath)) return
    let content = fs.readFileSync(filePath, 'utf-8')
    for (const [key, value] of Object.entries(updates)) {
      if (value === '' || value === undefined || value === null) {
        content = content.replace(new RegExp(`^${key}:.*\\n?`, 'm'), '')
      } else {
        const yamlVal = typeof value === 'string' && /[:#\{\}\[\],&\*\?|\-<>=!%@`]/.test(value) ? `"${value.replace(/"/g, '\\"')}"` : value
        const newLine = `${key}: ${yamlVal}\n`
        const re = new RegExp(`^${key}:.*$`, 'm')
        if (re.test(content)) {
          content = content.replace(re, newLine.trimEnd())
        } else {
          content = content.trimEnd() + '\n' + newLine
        }
      }
    }
    fs.writeFileSync(filePath, content, 'utf-8')
  }

  ipcMain.handle('provider:setSiteConfig', async (_event, updates: Record<string, any>) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const localPath = getSetting('LOCAL_PATH')
      if (!localPath) return { status: false, msg: '未配置本地路径' }
      const configPath = path.join(localPath, '_config.yml')
      if (!fs.existsSync(configPath)) return { status: false, msg: '未找到配置文件' }

      const rootUpdates: Record<string, any> = {}
      const themeUpdates: Record<string, any> = {}

      const themeSensitiveKeys = ['beian', 'police_bei_an', 'ICP']
      for (const [key, value] of Object.entries(updates)) {
        rootUpdates[key] = value
        if (themeSensitiveKeys.includes(key)) {
          themeUpdates[key] = value
        }
      }

      yamlReplaceInFile(configPath, rootUpdates)

      if (Object.keys(themeUpdates).length > 0) {
        try {
          const rootContent = fs.readFileSync(configPath, 'utf-8')
          const themeMatch = rootContent.match(/^theme:\s*(\S+)/m)
          const themeName = themeMatch ? themeMatch[1] : null

          if (themeName) {
            const themeOverridePath = path.join(localPath, `_config.${themeName}.yml`)
            const themeDirPath = path.join(localPath, 'themes', themeName, '_config.yml')
            const themeTarget = fs.existsSync(themeOverridePath) ? themeOverridePath : (fs.existsSync(themeDirPath) ? themeDirPath : null)

            if (themeTarget) {
              const icpVal = themeUpdates.beian || themeUpdates.ICP || ''
              const policeVal = themeUpdates.police_bei_an || ''

              const themeContent = fs.readFileSync(themeTarget, 'utf-8')

              if (themeContent.includes('beian:')) {
                if (themeContent.match(/^  enable:/m) && themeContent.includes('beian:')) {
                  const nestedUpdates: Record<string, any> = {}
                  if (themeContent.match(/^  enable:/m)) {
                    const enableRe = /beian:\s*\n(\s+enable:\s*)(.*)/
                    if (enableRe.test(themeContent)) {
                      let c = fs.readFileSync(themeTarget, 'utf-8')
                      c = c.replace(/(beian:\s*\n\s+enable:\s*).*$/m, `$1${icpVal || policeVal ? 'true' : 'false'}`)
                      if (icpVal) c = c.replace(/(icp:\s*).*$/m, `$1${icpVal}`)
                      if (policeVal) c = c.replace(/(gongan_num:\s*).*$/m, `$1${policeVal}`)
                      fs.writeFileSync(themeTarget, c, 'utf-8')
                    }
                  }
                } else {
                  const flatUpdates: Record<string, any> = {}
                  if (icpVal) flatUpdates.beian = icpVal
                  if (policeVal) flatUpdates.police_bei_an = policeVal
                  if (icpVal || policeVal) flatUpdates.ICP = icpVal
                  yamlReplaceInFile(themeTarget, flatUpdates)
                }
              } else {
                const appendLines: string[] = []
                if (icpVal || policeVal) {
                  appendLines.push('beian:')
                  appendLines.push(`  enable: true`)
                  if (icpVal) appendLines.push(`  icp: ${icpVal}`)
                  if (policeVal) appendLines.push(`  gongan_num: ${policeVal}`)
                }
                let c = fs.readFileSync(themeTarget, 'utf-8').trimEnd()
                c += '\n' + appendLines.join('\n') + '\n'
                fs.writeFileSync(themeTarget, c, 'utf-8')
              }
            }
          }
        } catch (e: any) {
          console.error('更新主题备案配置失败:', e.message)
        }
      }

      return { status: true, msg: '保存成功' }
    } catch (e: any) {
      return { status: false, msg: `保存失败: ${e.message}` }
    }
  })

  ipcMain.handle('provider:save', async (_event, file: string, content: string) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const provider = getCurrentProvider()
      await provider.save(file, content)
      return { status: true, msg: '保存成功' }
    } catch (e: any) {
      return { status: false, msg: `保存失败: ${e.message}` }
    }
  })

  ipcMain.handle('provider:delete', async (_event, file: string) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const provider = getCurrentProvider()
      await provider.delete(file)
      return { status: true, msg: '删除成功' }
    } catch (e: any) {
      return { status: false, msg: `删除失败: ${e.message}` }
    }
  })

  ipcMain.handle('provider:rename', async (_event, oldPath: string, newPath: string) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const provider = getCurrentProvider()
      await provider.rename(oldPath, newPath)
      return { status: true, msg: '重命名成功' }
    } catch (e: any) {
      return { status: false, msg: `重命名失败: ${e.message}` }
    }
  })

  ipcMain.handle('provider:build', async () => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const localPath = getSetting('LOCAL_PATH')
      if (!localPath) return { status: false, msg: '未配置本地路径' }
      
      sendProgress({ step: 'build', message: '正在检查 Hexo 项目...', progress: 10 })
      const packageJsonPath = path.join(localPath, 'package.json')
      if (!fs.existsSync(packageJsonPath)) {
        return { status: false, msg: '未找到Hexo项目，请先初始化' }
      }

      const nodeModulesPath = path.join(localPath, 'node_modules')
      if (!fs.existsSync(nodeModulesPath)) {
        sendProgress({ step: 'build', message: '正在安装依赖...', progress: 20 })
        await execAsync('npm install', { cwd: localPath })
      }

      sendProgress({ step: 'build', message: '正在确保公式渲染支持...', progress: 35 })
      await ensureMathSupport(localPath)

      sendProgress({ step: 'build', message: '正在准备公式样式资源...', progress: 45 })
      prepareKatexAssets(localPath)

      sendProgress({ step: 'build', message: '正在生成静态文件 (hexo generate)...', progress: 55 })
      await execAsync('npx hexo generate', { cwd: localPath })

      sendProgress({ step: 'build', message: '构建完成', progress: 100 })
      return { status: true, msg: '构建成功' }
    } catch (e: any) {
      sendProgress({ step: 'build', message: `构建失败: ${e.message}`, progress: -1 })
      return { status: false, msg: `构建失败: ${e.message}` }
    }
  })

  ipcMain.handle('provider:deploy', async () => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const localPath = getSetting('LOCAL_PATH')
      const githubConfigStr = getSetting('GITHUB_CONFIG')
      
      if (!localPath) return { status: false, msg: '未配置本地路径' }
      if (!githubConfigStr || !githubConfigStr.trim()) return { status: false, msg: '未配置GitHub' }

      let githubConfig
      try {
        githubConfig = JSON.parse(githubConfigStr)
      } catch {
        return { status: false, msg: 'GitHub配置格式错误' }
      }

      if (!githubConfig.repo || !githubConfig.token) {
        return { status: false, msg: 'GitHub配置不完整' }
      }

      sendProgress({ step: 'deploy', message: '正在检查构建产物...', progress: 5 })
      const publicDir = path.join(localPath, 'public')
      if (!fs.existsSync(publicDir)) {
        return { status: false, msg: '请先构建站点' }
      }

      const publicFiles = fs.readdirSync(publicDir)
      if (publicFiles.length === 0) {
        return { status: false, msg: 'public目录为空，请先构建' }
      }

      const branch = githubConfig.branch || 'main'
      const gitUser = githubConfig.gitUser || 'Qexo Desktop'
      const gitEmail = githubConfig.gitEmail || 'qexo@desktop.local'
      const proxy = githubConfig.proxy || ''
      const remoteUrl = `https://x-access-token:${githubConfig.token}@github.com/${githubConfig.repo}.git`

      sendProgress({ step: 'deploy', message: '正在准备部署目录...', progress: 15 })
      const gitDir = path.join(publicDir, '.git')
      if (fs.existsSync(gitDir)) {
        fs.rmSync(gitDir, { recursive: true, force: true })
      }

      sendProgress({ step: 'deploy', message: '正在初始化 Git 仓库...', progress: 25 })
      await execAsync('git init', { cwd: publicDir })
      await execAsync(`git config user.email "${gitEmail}"`, { cwd: publicDir })
      await execAsync(`git config user.name "${gitUser}"`, { cwd: publicDir })
      await execAsync('git config http.postBuffer 524288000', { cwd: publicDir })
      
      if (proxy) {
        await execAsync(`git config http.proxy "${proxy}"`, { cwd: publicDir })
        await execAsync(`git config https.proxy "${proxy}"`, { cwd: publicDir })
      }
      
      sendProgress({ step: 'deploy', message: '正在提交静态文件...', progress: 40 })
      await execAsync('git add -A', { cwd: publicDir })
      await execAsync('git commit -m "Deploy"', { cwd: publicDir })
      
      sendProgress({ step: 'deploy', message: '正在推送到部署仓库...', progress: 55 })
      await execAsync(`git push -f "${remoteUrl}" HEAD:${branch}`, { cwd: publicDir, timeout: 120000 })

      sendProgress({ step: 'deploy', message: '部署仓库推送完成', progress: 75 })

      if (syncService.sourceRepoIsConfigured()) {
        sendProgress({ step: 'deploy', message: '正在推送源文件到备份仓库...', progress: 80 })
        const pushResult = await syncService.pushToSource()
        if (!pushResult.status) {
          sendProgress({ step: 'deploy', message: `源文件推送失败: ${pushResult.msg}`, progress: -1 })
          return { status: true, msg: '部署成功，但源文件推送失败: ' + pushResult.msg }
        }
        sendProgress({ step: 'deploy', message: '部署和源文件备份均完成', progress: 100 })
        return { status: true, msg: '部署成功，源文件已同步' }
      }

      sendProgress({ step: 'deploy', message: '部署完成', progress: 100 })
      return { status: true, msg: '部署成功' }
    } catch (e: any) {
      sendProgress({ step: 'deploy', message: `部署失败: ${e.stderr || e.message}`, progress: -1 })
      return { status: false, msg: `部署失败: ${e.stderr || e.message}` }
    }
  })

  ipcMain.handle('provider:clean', async () => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const localPath = getSetting('LOCAL_PATH')
      if (!localPath) return { status: false, msg: '未配置本地路径' }
      await execAsync('npx hexo clean', { cwd: localPath })
      return { status: true, msg: '清理成功' }
    } catch (e: any) {
      return { status: false, msg: `清理失败: ${e.message}` }
    }
  })

  ipcMain.handle('provider:initHexo', async () => {
    if (!requireAuth()) return { success: false, message: '未登录' }
    try {
      let localPath = getSetting('LOCAL_PATH')
      if (!localPath) return { success: false, message: '请先在设置中配置本地路径' }

      sendProgress({ step: 'init', message: '正在检查项目状态...', progress: 10 })

      if (syncService.sourceRepoIsConfigured()) {
        sendProgress({ step: 'init', message: '检测到源文件仓库配置，正在克隆...', progress: 30 })
        const cloneResult = await syncService.cloneSourceRepo()
        if (cloneResult.status) {
          const packageJsonPath = path.join(localPath, 'package.json')
          if (fs.existsSync(packageJsonPath)) {
            const nodeModulesPath = path.join(localPath, 'node_modules')
            if (!fs.existsSync(nodeModulesPath)) {
              sendProgress({ step: 'init', message: '正在安装依赖...', progress: 70 })
              await execAsync('npm install', { cwd: localPath })
            }
            await installMathPlugin(localPath)
            sendProgress({ step: 'init', message: '从源文件仓库初始化完成', progress: 100 })
            return { success: true, message: '从源文件仓库初始化成功' }
          }
        }
        sendProgress({ step: 'init', message: '源文件仓库克隆失败，回退到本地初始化...', progress: 40 })
      }

      sendProgress({ step: 'init', message: '正在清空目录...', progress: 50 })
      if (!fs.existsSync(localPath)) {
        fs.mkdirSync(localPath, { recursive: true })
      } else {
        const entries = fs.readdirSync(localPath)
        for (const entry of entries) {
          fs.rmSync(path.join(localPath, entry), { recursive: true, force: true })
        }
      }

      sendProgress({ step: 'init', message: '正在初始化 Hexo 项目...', progress: 60 })
      await execAsync('npx hexo init', { cwd: localPath })
      sendProgress({ step: 'init', message: '正在安装依赖...', progress: 80 })
      await execAsync('npm install', { cwd: localPath })
      await installMathPlugin(localPath)
      sendProgress({ step: 'init', message: '初始化完成', progress: 100 })
      return { success: true, message: 'Hexo初始化成功' }
    } catch (e: any) {
      sendProgress({ step: 'init', message: `初始化失败: ${e.message}`, progress: -1 })
      return { success: false, message: `初始化失败: ${e.message}` }
    }
  })

  ipcMain.handle('provider:isHexoInitialized', async () => {
    if (!requireAuth()) return false
    try {
      const localPath = getSetting('LOCAL_PATH')
      if (!localPath) return false
      const packageJsonPath = path.join(localPath, 'package.json')
      return fs.existsSync(packageJsonPath)
    } catch {
      return false
    }
  })

  ipcMain.handle('provider:getThemes', async () => {
    if (!requireAuth()) return []
    try {
      const localPath = getSetting('LOCAL_PATH')
      if (!localPath) return []
      const themesPath = path.join(localPath, 'themes')
      if (!fs.existsSync(themesPath)) return []
      const entries = fs.readdirSync(themesPath, { withFileTypes: true })
      return entries.filter(e => e.isDirectory()).map(e => e.name)
    } catch {
      return []
    }
  })

  ipcMain.handle('provider:getCurrentTheme', async () => {
    if (!requireAuth()) return ''
    try {
      const localPath = getSetting('LOCAL_PATH')
      if (!localPath) return ''
      const configPath = path.join(localPath, '_config.yml')
      if (!fs.existsSync(configPath)) return 'landscape'
      const content = fs.readFileSync(configPath, 'utf-8')
      const match = content.match(/^theme:\s*(\S+)/m)
      return match ? match[1] : 'landscape'
    } catch {
      return 'landscape'
    }
  })

  ipcMain.handle('provider:setTheme', async (_event, themeName: string) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const localPath = getSetting('LOCAL_PATH')
      if (!localPath) return { status: false, msg: '未配置本地路径' }
      const configPath = path.join(localPath, '_config.yml')
      if (!fs.existsSync(configPath)) return { status: false, msg: '未找到配置文件' }
      let content = fs.readFileSync(configPath, 'utf-8')
      content = content.replace(/^theme:\s*\S+/m, `theme: ${themeName}`)
      fs.writeFileSync(configPath, content, 'utf-8')
      return { status: true, msg: '主题切换成功' }
    } catch (e: any) {
      return { status: false, msg: `主题切换失败: ${e.message}` }
    }
  })

  ipcMain.handle('provider:installTheme', async (_event, name: string, repo: string) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const localPath = getSetting('LOCAL_PATH')
      if (!localPath) return { status: false, msg: '未配置本地路径' }
      const themesPath = path.join(localPath, 'themes')
      if (!fs.existsSync(themesPath)) {
        fs.mkdirSync(themesPath, { recursive: true })
      }
      await execAsync(`git clone ${repo} ${name}`, { cwd: themesPath })
      return { status: true, msg: '主题安装成功' }
    } catch (e: any) {
      return { status: false, msg: `主题安装失败: ${e.message}` }
    }
  })

  ipcMain.handle('provider:deleteTheme', async (_event, name: string) => {
    if (!requireAuth()) return { status: false, msg: '未登录' }
    try {
      const localPath = getSetting('LOCAL_PATH')
      if (!localPath) return { status: false, msg: '未配置本地路径' }
      const themePath = path.join(localPath, 'themes', name)
      if (fs.existsSync(themePath)) {
        fs.rmSync(themePath, { recursive: true, force: true })
      }
      return { status: true, msg: '主题删除成功' }
    } catch (e: any) {
      return { status: false, msg: `主题删除失败: ${e.message}` }
    }
  })
}
