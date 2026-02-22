'use client'
import type { BusinessConfig, SubmissionAction } from '@/types'

interface Props {
  config: BusinessConfig
  onChange: (updates: Partial<BusinessConfig>) => void
}

const OPTIONS: { value: SubmissionAction; label: string; description: string; icon: string }[] = [
  { value: 'message',    icon: '💬', label: 'Show a success message', description: 'Display a custom thank-you message on the same page after submission.' },
  { value: 'redirect',   icon: '↗️', label: 'Redirect to a URL',      description: 'Send the lead to a thank-you page, calendar link, or any URL you choose.' },
  { value: 'show_score', icon: '📊', label: 'Show their lead score',   description: 'Display the score and quality tier returned by your n8n workflow.' },
]

export function StepSubmission({ config, onChange }: Props) {
  const s = config.submission

  function update(updates: Partial<typeof s>) {
    onChange({ submission: { ...s, ...updates } })
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">After submission</h2>
        <p className="mt-1 text-sm text-gray-500">
          What happens when a lead submits your form? Choose the action that fits your workflow.
        </p>
      </div>

      <div className="space-y-3">
        {OPTIONS.map(opt => (
          <div
            key={opt.value}
            onClick={() => update({ action: opt.value })}
            className={`cursor-pointer rounded-lg border p-4 transition-all ${
              s.action === opt.value ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl">{opt.icon}</span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">{opt.label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{opt.description}</p>
              </div>
              <div className={`mt-0.5 h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                s.action === opt.value ? 'border-indigo-500 bg-indigo-500' : 'border-gray-300'
              }`}>
                {s.action === opt.value && <div className="h-2 w-2 rounded-full bg-white" />}
              </div>
            </div>
          </div>
        ))}
      </div>

      {s.action === 'message' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Success message</label>
          <textarea
            rows={3}
            value={s.successMessage ?? ''}
            onChange={e => update({ successMessage: e.target.value })}
            placeholder="Thanks! We'll be in touch within 24 hours."
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      )}

      {s.action === 'redirect' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Redirect URL</label>
          <input
            type="url"
            value={s.redirectUrl ?? ''}
            onChange={e => update({ redirectUrl: e.target.value })}
            placeholder="https://yoursite.com/thank-you"
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      )}

      {s.action === 'show_score' && (
        <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-800">
          The lead score and quality tier (HIGH / MEDIUM / LOW) returned by your n8n workflow will be displayed to the submitter.
          Make sure your n8n workflow includes a Respond to Webhook node.
        </div>
      )}
    </div>
  )
}
