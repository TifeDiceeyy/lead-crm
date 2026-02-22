import type { BusinessConfig } from '@/types'

const KEY = 'lead_crm_config'

export function readConfig(): BusinessConfig | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as BusinessConfig) : null
  } catch {
    return null
  }
}

export function writeConfig(config: BusinessConfig): void {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(KEY, JSON.stringify(config))
}

export function clearConfig(): void {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(KEY)
}
