import { BaseImageProvider, ImageProviderParams } from './base'
import { GitHubImageProvider } from './github'
import { S3ImageProvider } from './s3'
import { getSetting, saveSetting } from '../cache'

const imageProviderRegistry: Record<string, new (config: ImageProviderParams) => BaseImageProvider> = {
  github: GitHubImageProvider,
  s3: S3ImageProvider
}

let currentImageProvider: BaseImageProvider | null = null

export function allImageProviderNames(): string[] {
  return Object.keys(imageProviderRegistry)
}

export function getImageProviderParams(name: string): any {
  try {
    const instance = new imageProviderRegistry[name]({})
    return instance.params
  } catch {
    return { required: [], optional: [] }
  }
}

export function setImageProvider(config: { type: string; params: ImageProviderParams }): void {
  const ProviderClass = imageProviderRegistry[config.type]
  if (!ProviderClass) throw new Error(`不支持的图片托管: ${config.type}`)
  currentImageProvider = new ProviderClass(config.params)
  saveSetting('IMG_HOST', JSON.stringify(config))
}

export function getImageProvider(): BaseImageProvider | null {
  if (currentImageProvider) return currentImageProvider
  const saved = getSetting('IMG_HOST')
  if (saved) {
    try {
      const config = JSON.parse(saved)
      const ProviderClass = imageProviderRegistry[config.type]
      if (ProviderClass) {
        currentImageProvider = new ProviderClass(config.params)
        return currentImageProvider
      }
    } catch {}
  }
  return null
}

export { BaseImageProvider }
