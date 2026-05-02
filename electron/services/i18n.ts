const languages: Record<string, { name: string; data: Record<string, string> }> = {}

export function registerLanguage(code: string, name: string, data: Record<string, string>): void {
  languages[code] = { name, data }
}

export function getLanguage(code: string): { name: string; data: Record<string, string> } {
  return languages[code] || languages['zh_CN'] || { name: 'zh_CN', data: {} }
}

export function allLanguages(): { code: string; name: string }[] {
  return Object.entries(languages).map(([code, lang]) => ({ code, name: lang.name }))
}

export function t(key: string, lang?: string): string {
  const langCode = lang || 'zh_CN'
  const langData = languages[langCode]
  if (langData && langData.data[key]) {
    return langData.data[key]
  }
  return key
}
