'use client'
import type { BusinessConfig, ScoringMethod } from '@/types'

interface Props {
  config: BusinessConfig
  onChange: (updates: Partial<BusinessConfig>) => void
}

const METHODS: { value: ScoringMethod; label: string; description: string; icon: string }[] = [
  {
    value: 'rule_based',
    label: 'Rule-Based',
    icon: '⚖️',
    description: 'Assign point weights to specific fields. Simple, transparent, and easy to adjust.',
  },
  {
    value: 'bant',
    label: 'BANT',
    icon: '🎯',
    description: 'Score based on Budget, Authority, Need, and Timeline — the classic sales qualification framework.',
  },
  {
    value: 'ai',
    label: 'AI Scoring',
    icon: '🤖',
    description: 'An AI agent reads all lead fields and assigns a score with reasoning. Works for any business out of the box.',
  },
]

export function StepScoring({ config, onChange }: Props) {
  const method = config.scoring.method
  const weights = config.scoring.weights ?? { budget: 30, company_size: 25, website_visits: 25, phone: 20 }
  const thresholds = config.scoring.thresholds ?? { budget: 5000, company_size: 50, website_visits: 3, high: 80, medium: 40 }
  const bantFields = config.scoring.bant_fields ?? {
    budget_field: 'budget', budget_threshold: 5000,
    authority_field: 'job_title', need_field: 'message', timeline_field: 'timeline',
  }

  function setMethod(m: ScoringMethod) {
    onChange({ scoring: { ...config.scoring, method: m } })
  }

  function setWeight(key: string, val: number) {
    onChange({ scoring: { ...config.scoring, weights: { ...weights, [key]: val } } })
  }

  function setThreshold(key: string, val: number) {
    onChange({ scoring: { ...config.scoring, thresholds: { ...thresholds, [key]: val } } })
  }

  function setBantField(key: string, val: string | number) {
    onChange({ scoring: { ...config.scoring, bant_fields: { ...bantFields, [key]: val } } })
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Choose a scoring method</h2>
        <p className="mt-1 text-sm text-gray-500">
          How should leads be scored? Your n8n workflow uses this to route HIGH, MEDIUM, and LOW leads differently.
        </p>
      </div>

      <div className="space-y-3">
        {METHODS.map(m => (
          <div
            key={m.value}
            onClick={() => setMethod(m.value)}
            className={`cursor-pointer rounded-lg border p-4 transition-all ${
              method === m.value ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl">{m.icon}</span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">{m.label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{m.description}</p>
              </div>
              <div className={`mt-0.5 h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                method === m.value ? 'border-indigo-500 bg-indigo-500' : 'border-gray-300'
              }`}>
                {method === m.value && <div className="h-2 w-2 rounded-full bg-white" />}
              </div>
            </div>
          </div>
        ))}
      </div>

      {method === 'rule_based' && (
        <div className="rounded-lg border border-gray-200 p-4 space-y-4">
          <p className="text-sm font-medium text-gray-700">Point weights (must total ≤ 100)</p>
          {[
            { key: 'budget',         label: 'Budget above threshold' },
            { key: 'company_size',   label: 'Company size above threshold' },
            { key: 'website_visits', label: 'Website visits above threshold' },
            { key: 'phone',          label: 'Has phone number' },
          ].map(({ key, label }) => (
            <div key={key} className="flex items-center gap-4">
              <label className="flex-1 text-xs text-gray-600">{label}</label>
              <input
                type="number" min={0} max={100}
                value={weights[key as keyof typeof weights]}
                onChange={e => setWeight(key, Number(e.target.value))}
                className="w-16 rounded border border-gray-300 px-2 py-1 text-sm text-center focus:border-indigo-400 focus:outline-none"
              />
              <span className="text-xs text-gray-400">pts</span>
            </div>
          ))}

          <div className="border-t border-gray-100 pt-4 space-y-3">
            <p className="text-sm font-medium text-gray-700">Thresholds</p>
            <div className="grid grid-cols-2 gap-3 text-xs text-gray-600">
              {[
                { key: 'budget',         label: 'Min budget ($)' },
                { key: 'company_size',   label: 'Min company size' },
                { key: 'website_visits', label: 'Min website visits' },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label className="block mb-1">{label}</label>
                  <input
                    type="number" min={0}
                    value={thresholds[key as keyof typeof thresholds]}
                    onChange={e => setThreshold(key, Number(e.target.value))}
                    className="w-full rounded border border-gray-300 px-2 py-1 text-sm focus:border-indigo-400 focus:outline-none"
                  />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs text-gray-600">
              <div>
                <label className="block mb-1">HIGH tier starts at (pts)</label>
                <input type="number" min={0} max={100} value={thresholds.high} onChange={e => setThreshold('high', Number(e.target.value))} className="w-full rounded border border-gray-300 px-2 py-1 text-sm focus:border-indigo-400 focus:outline-none" />
              </div>
              <div>
                <label className="block mb-1">MEDIUM tier starts at (pts)</label>
                <input type="number" min={0} max={100} value={thresholds.medium} onChange={e => setThreshold('medium', Number(e.target.value))} className="w-full rounded border border-gray-300 px-2 py-1 text-sm focus:border-indigo-400 focus:outline-none" />
              </div>
            </div>
          </div>
        </div>
      )}

      {method === 'bant' && (
        <div className="rounded-lg border border-gray-200 p-4 space-y-4">
          <p className="text-sm font-medium text-gray-700">Map your form fields to BANT dimensions</p>
          {[
            { key: 'budget_field',    label: 'Budget field name',    placeholder: 'budget' },
            { key: 'authority_field', label: 'Authority field name', placeholder: 'job_title' },
            { key: 'need_field',      label: 'Need field name',      placeholder: 'message' },
            { key: 'timeline_field',  label: 'Timeline field name',  placeholder: 'timeline' },
          ].map(({ key, label, placeholder }) => (
            <div key={key} className="grid grid-cols-2 gap-2 items-center">
              <label className="text-xs text-gray-600">{label}</label>
              <input
                value={String(bantFields[key as keyof typeof bantFields])}
                onChange={e => setBantField(key, e.target.value)}
                placeholder={placeholder}
                className="rounded border border-gray-300 px-2 py-1 text-xs font-mono focus:border-indigo-400 focus:outline-none"
              />
            </div>
          ))}
          <div>
            <label className="block text-xs text-gray-600 mb-1">Budget threshold ($) — full points above this</label>
            <input
              type="number" min={0}
              value={bantFields.budget_threshold}
              onChange={e => setBantField('budget_threshold', Number(e.target.value))}
              className="rounded border border-gray-300 px-2 py-1 text-sm focus:border-indigo-400 focus:outline-none"
            />
          </div>
        </div>
      )}

      {method === 'ai' && (
        <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-4">
          <p className="text-sm text-indigo-800">
            <strong>No configuration needed.</strong> The AI agent in your n8n workflow will read all submitted form fields
            and score the lead on a 0–100 scale with reasoning. Make sure your n8n workflow has an AI Agent node connected
            after the scoring step.
          </p>
        </div>
      )}
    </div>
  )
}
