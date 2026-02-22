import type { BusinessConfig, StorageMethod } from '@/types'
import { readConfig as lsRead, writeConfig as lsWrite } from './storage/localStorage'
import { readConfigFromSupabase, writeConfigToSupabase } from './storage/supabase'

/** Reads config from whichever storage the user chose. Client-side only. */
export async function loadConfig(): Promise<BusinessConfig | null> {
  // Always read from localStorage first to determine storage method
  const local = lsRead()
  if (!local) return null

  if (local.storage.method === 'supabase' && local.storage.supabaseUrl && local.storage.supabaseKey) {
    try {
      return await readConfigFromSupabase(local.storage.supabaseUrl, local.storage.supabaseKey)
    } catch {
      // Fall back to localStorage copy
      return local
    }
  }

  return local
}

/** Saves config to chosen storage. Always mirrors to localStorage as fallback. */
export async function saveConfig(config: BusinessConfig): Promise<void> {
  const stamped = { ...config, configuredAt: new Date().toISOString() }

  // Always save to localStorage (serves as local cache + fallback)
  lsWrite(stamped)

  if (stamped.storage.method === 'supabase' && stamped.storage.supabaseUrl && stamped.storage.supabaseKey) {
    await writeConfigToSupabase(
      stamped.storage.supabaseUrl,
      stamped.storage.supabaseKey,
      stamped
    )
  }
}

export function getStorageMethodLabel(method: StorageMethod): string {
  const labels: Record<StorageMethod, string> = {
    localStorage: 'Browser Storage (localStorage)',
    json:         'JSON File (export / import)',
    supabase:     'Supabase Database',
  }
  return labels[method]
}

/** Default config for a fresh setup */
export const DEFAULT_CONFIG: BusinessConfig = {
  webhookUrl: '',
  enabledSources: ['web_form'],
  sourceWebhookUrls: {},
  fields: [
    { id: 'f1', label: 'Full Name',    name: 'name',         type: 'text',  required: true,  placeholder: 'Jane Smith' },
    { id: 'f2', label: 'Email',        name: 'email',        type: 'email', required: true,  placeholder: 'jane@company.com' },
    { id: 'f3', label: 'Phone',        name: 'phone',        type: 'phone', required: false, placeholder: '+1 555 000 0000' },
    { id: 'f4', label: 'Company',      name: 'company',      type: 'text',  required: false, placeholder: 'Acme Corp' },
    { id: 'f5', label: 'Budget ($)',   name: 'budget',       type: 'number',required: false, placeholder: '10000' },
    { id: 'f6', label: 'Company Size', name: 'company_size', type: 'number',required: false, placeholder: '50' },
    { id: 'f7', label: 'Message',      name: 'message',      type: 'textarea', required: false, placeholder: 'Tell us about your needs...' },
  ],
  scoring: {
    method: 'rule_based',
    weights:    { budget: 30, company_size: 25, website_visits: 25, phone: 20 },
    thresholds: { budget: 5000, company_size: 50, website_visits: 3, high: 80, medium: 40 },
  },
  branding: {
    businessName: 'My Business',
    primaryColor: '#6366f1',
    formTitle:    'Get in Touch',
    formSubtitle: 'Fill out the form below and we\'ll be in touch shortly.',
  },
  submission: {
    action: 'message',
    successMessage: 'Thanks! We\'ll be in touch soon.',
  },
  storage: { method: 'localStorage' },
}
