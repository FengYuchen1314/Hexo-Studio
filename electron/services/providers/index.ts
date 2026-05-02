import { BaseProvider, ProviderParams } from './base'
import { GitHubProvider } from './github'
import { LocalProvider } from './local'
import { getSetting, saveSetting } from '../cache'

const providerRegistry: Record<string, new (params: ProviderParams) => BaseProvider> = {
  github: GitHubProvider,
  local: LocalProvider
}

let currentProvider: BaseProvider | null = null

export function allProviderNames(): string[] {
  return Object.keys(providerRegistry)
}

export function getProviderParams(name: string): any {
  const providers: Record<string, any> = {
    github: {
      required: ['token', 'repo'],
      optional: ['branch', 'config', 'path']
    },
    local: {
      required: ['path'],
      optional: ['config']
    }
  }
  return providers[name] || { required: [], optional: [] }
}

export function getProviderInstance(name: string, params: ProviderParams): BaseProvider {
  const ProviderClass = providerRegistry[name]
  if (!ProviderClass) {
    throw new Error(`不支持的提供者: ${name}`)
  }
  return new ProviderClass(params)
}

export function setCurrentProvider(providerConfig: { provider: string; params: ProviderParams }): void {
  currentProvider = getProviderInstance(providerConfig.provider, providerConfig.params)
  saveSetting('PROVIDER', JSON.stringify(providerConfig))
}

export function getCurrentProvider(): BaseProvider {
  if (currentProvider) return currentProvider
  const saved = getSetting('PROVIDER')
  if (saved) {
    const config = JSON.parse(saved)
    currentProvider = getProviderInstance(config.provider, config.params)
    return currentProvider
  }
  throw new Error('未配置提供者')
}

export function clearProvider(): void {
  currentProvider = null
}

export { BaseProvider }
