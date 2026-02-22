'use client'
import type { BusinessConfig, StorageMethod } from '@/types'
import { exportConfigAsJson } from '@/lib/storage/json'

interface Props {
  config: BusinessConfig
  onChange: (updates: Partial<BusinessConfig>) => void
}

const OPTIONS: { value: StorageMethod; label: string; description: string; icon: string; pros: string[] }[] = [
  {
    value: 'localStorage',
    icon: '🖥️',
    label: 'Browser Storage',
    description: 'Config is saved in your browser. Zero setup — works immediately.',
    pros: ['No setup required', 'Instant save', 'Works offline'],
  },
  {
    value: 'json',
    icon: '📁',
    label: 'JSON File',
    description: 'Export your config as a JSON file to back it up or share between devices.',
    pros: ['Portable', 'Easy backup', 'Version controllable'],
  },
  {
    value: 'supabase',
    icon: '🗄️',
    label: 'Supabase',
    description: 'Store config in a Supabase database. Perfect for teams or multiple admins.',
    pros: ['Multi-device', 'Team-friendly', 'Persistent across browsers'],
  },
]

export function StepStorage({ config, onChange }: Props) {
  const s = config.storage

  function update(updates: Partial<typeof s>) {
    onChange({ storage: { ...s, ...updates } })
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Choose how to store your config</h2>
        <p className="mt-1 text-sm text-gray-500">
          Where should your setup be saved? You can always change this later and migrate your config.
        </p>
      </div>

      <div className="space-y-3">
        {OPTIONS.map(opt => (
          <div
            key={opt.value}
            onClick={() => update({ method: opt.value })}
            className={`cursor-pointer rounded-lg border p-4 transition-all ${
              s.method === opt.value ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl">{opt.icon}</span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">{opt.label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{opt.description}</p>
                <div className="flex gap-2 mt-2 flex-wrap">
                  {opt.pros.map(p => (
                    <span key={p} className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                      ✓ {p}
                    </span>
                  ))}
                </div>
              </div>
              <div className={`mt-0.5 h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                s.method === opt.value ? 'border-indigo-500 bg-indigo-500' : 'border-gray-300'
              }`}>
                {s.method === opt.value && <div className="h-2 w-2 rounded-full bg-white" />}
              </div>
            </div>
          </div>
        ))}
      </div>

      {s.method === 'supabase' && (
        <div className="space-y-3 rounded-lg border border-gray-200 p-4">
          <p className="text-sm font-medium text-gray-700">Supabase credentials</p>
          <div>
            <label className="block text-xs text-gray-600 mb-1">Project URL</label>
            <input
              type="url"
              value={s.supabaseUrl ?? ''}
              onChange={e => update({ supabaseUrl: e.target.value })}
              placeholder="https://xxxx.supabase.co"
              className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm focus:border-indigo-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">Anon / Public key</label>
            <input
              type="password"
              value={s.supabaseKey ?? ''}
              onChange={e => update({ supabaseKey: e.target.value })}
              placeholder="eyJhbGci..."
              className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm font-mono focus:border-indigo-400 focus:outline-none"
            />
          </div>
          <p className="text-xs text-gray-400">
            You need a table named <code className="bg-gray-100 px-1 rounded">lead_crm_config</code> with columns <code className="bg-gray-100 px-1 rounded">id</code> (int, PK) and <code className="bg-gray-100 px-1 rounded">config</code> (jsonb).
          </p>
        </div>
      )}

      {s.method === 'json' && (
        <button
          onClick={() => exportConfigAsJson(config)}
          className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 3a.75.75 0 01.75.75v10.638l3.96-4.158a.75.75 0 111.08 1.04l-5.25 5.5a.75.75 0 01-1.08 0l-5.25-5.5a.75.75 0 111.08-1.04l3.96 4.158V3.75A.75.75 0 0110 3z" clipRule="evenodd" />
          </svg>
          Download config.json
        </button>
      )}
    </div>
  )
}
