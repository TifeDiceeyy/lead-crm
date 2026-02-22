'use client'
import type { BusinessConfig, LeadSource } from '@/types'
import { LEAD_SOURCE_LABELS, LEAD_SOURCE_DESCRIPTIONS } from '@/types'

const ALL_SOURCES: LeadSource[] = [
  'web_form','typeform','jotform','formstack','tally',
  'calendly','facebook_lead_ads','gmail','google_ads',
  'chatbot','phone','referral','webinar','linkedin','csv_import',
]

const SOURCE_ICONS: Record<LeadSource, string> = {
  web_form: '🌐', typeform: '📋', jotform: '📝', formstack: '📄', tally: '✅',
  calendly: '📅', facebook_lead_ads: '👥', gmail: '✉️', google_ads: '🔍',
  chatbot: '💬', phone: '📞', referral: '🤝', webinar: '🎥', linkedin: '💼', csv_import: '📊',
}

interface Props {
  config: BusinessConfig
  onChange: (updates: Partial<BusinessConfig>) => void
}

export function StepSources({ config, onChange }: Props) {
  function toggleSource(source: LeadSource) {
    const enabled = config.enabledSources.includes(source)
    onChange({
      enabledSources: enabled
        ? config.enabledSources.filter(s => s !== source)
        : [...config.enabledSources, source],
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Choose your lead sources</h2>
        <p className="mt-1 text-sm text-gray-500">
          Enable the channels where your leads come from. Each active source gets its own webhook URL to plug into your tools.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ALL_SOURCES.map(source => {
          const isEnabled = config.enabledSources.includes(source)
          const webhookUrl = config.sourceWebhookUrls[source]
          return (
            <div
              key={source}
              onClick={() => toggleSource(source)}
              className={`cursor-pointer rounded-lg border p-4 transition-all ${
                isEnabled
                  ? 'border-indigo-400 bg-indigo-50 shadow-sm'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{SOURCE_ICONS[source]}</span>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{LEAD_SOURCE_LABELS[source]}</p>
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{LEAD_SOURCE_DESCRIPTIONS[source]}</p>
                  </div>
                </div>
                <div className={`mt-0.5 h-5 w-5 shrink-0 rounded-full border-2 flex items-center justify-center ${
                  isEnabled ? 'border-indigo-500 bg-indigo-500' : 'border-gray-300'
                }`}>
                  {isEnabled && (
                    <svg className="h-3 w-3 text-white" viewBox="0 0 12 12" fill="currentColor">
                      <path d="M3.72 7.79 1.5 5.57.43 6.64 3.72 9.93l7.85-7.85-1.07-1.07z" />
                    </svg>
                  )}
                </div>
              </div>

              {isEnabled && webhookUrl && (
                <div className="mt-3 rounded bg-gray-100 px-2 py-1.5 text-xs font-mono text-gray-600 break-all">
                  {webhookUrl}
                </div>
              )}

              {isEnabled && !webhookUrl && source !== 'web_form' && (
                <div className="mt-3">
                  <input
                    type="url"
                    placeholder={`Paste your n8n webhook URL for ${LEAD_SOURCE_LABELS[source]}`}
                    onClick={e => e.stopPropagation()}
                    onChange={e => onChange({
                      sourceWebhookUrls: {
                        ...config.sourceWebhookUrls,
                        [source]: e.target.value,
                      },
                    })}
                    className="w-full rounded border border-gray-300 px-2 py-1 text-xs focus:border-indigo-400 focus:outline-none"
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>

      <p className="text-xs text-gray-400">
        {config.enabledSources.length} source{config.enabledSources.length !== 1 ? 's' : ''} enabled.
        Each source requires its own n8n workflow node that normalises the incoming data to a standard format.
      </p>
    </div>
  )
}
