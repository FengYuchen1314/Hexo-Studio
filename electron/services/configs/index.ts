import hexoConfig from './hexo'

export const allConfigs: Record<string, any> = {
  hexo: hexoConfig
}

export function getConfig(name: string): any {
  return allConfigs[name]
}

export function allConfigNames(): string[] {
  return Object.keys(allConfigs)
}

export default allConfigs
