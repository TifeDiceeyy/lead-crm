'use client'
import { useState } from 'react'
import type { BusinessConfig } from '@/types'
import { DEFAULT_CONFIG, saveConfig } from '@/lib/config'
import { StepConnect }    from './StepConnect'
import { StepSources }    from './StepSources'
import { StepFields }     from './StepFields'
import { StepScoring }    from './StepScoring'
import { StepBranding }   from './StepBranding'
import { StepSubmission } from './StepSubmission'
import { StepStorage }    from './StepStorage'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorMessage }   from '@/components/ui/ErrorMessage'

const STEPS = [
  { label: 'Connect',    short: '1' },
  { label: 'Sources',    short: '2' },
  { label: 'Fields',     short: '3' },
  { label: 'Scoring',    short: '4' },
  { label: 'Branding',   short: '5' },
  { label: 'Submission', short: '6' },
  { label: 'Storage',    short: '7' },
]

interface Props {
  initialConfig?: BusinessConfig
}

export function SetupWizard({ initialConfig }: Props) {
  const [step, setStep]         = useState(0)
  const [config, setConfig]     = useState<BusinessConfig>(initialConfig ?? DEFAULT_CONFIG)
  const [saving, setSaving]     = useState(false)
  const [saved, setSaved]       = useState(false)
  const [error, setError]       = useState<string | null>(null)

  function updateConfig(updates: Partial<BusinessConfig>) {
    setConfig(prev => ({ ...prev, ...updates }))
    setSaved(false)
  }

  async function handleSave() {
    setSaving(true)
    setError(null)
    try {
      await saveConfig(config)
      setSaved(true)
      // Redirect to the live form
      window.location.href = '/form'
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const isLast = step === STEPS.length - 1

  const stepComponents = [
    <StepConnect    key="connect"    config={config} onChange={updateConfig} />,
    <StepSources    key="sources"    config={config} onChange={updateConfig} />,
    <StepFields     key="fields"     config={config} onChange={updateConfig} />,
    <StepScoring    key="scoring"    config={config} onChange={updateConfig} />,
    <StepBranding   key="branding"   config={config} onChange={updateConfig} />,
    <StepSubmission key="submission" config={config} onChange={updateConfig} />,
    <StepStorage    key="storage"    config={config} onChange={updateConfig} />,
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">Lead CRM Setup</h1>
            <p className="text-xs text-gray-500">Configure your lead capture platform</p>
          </div>
          {saved && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
              <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
              </svg>
              Saved
            </span>
          )}
        </div>
      </div>

      {/* Step progress */}
      <div className="border-b border-gray-200 bg-white px-6 py-3">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-center gap-1">
            {STEPS.map((s, i) => (
              <div key={s.label} className="flex items-center">
                <button
                  onClick={() => setStep(i)}
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                    i === step   ? 'bg-indigo-600 text-white'
                    : i < step  ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                                : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                  }`}
                >
                  {i < step ? '✓' : s.short}
                </button>
                <span className={`ml-1 hidden text-xs sm:inline ${i === step ? 'font-medium text-gray-900' : 'text-gray-400'}`}>
                  {s.label}
                </span>
                {i < STEPS.length - 1 && <div className="mx-2 h-px w-6 bg-gray-200" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Step content */}
      <div className="mx-auto max-w-3xl px-6 py-8">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          {stepComponents[step]}
        </div>

        {error && (
          <div className="mt-4">
            <ErrorMessage message={error} onRetry={handleSave} />
          </div>
        )}

        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={() => setStep(s => Math.max(0, s - 1))}
            disabled={step === 0}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ← Back
          </button>

          {isLast ? (
            <button
              onClick={handleSave}
              disabled={saving || !config.webhookUrl}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? <><LoadingSpinner size={16} /> Saving...</> : 'Save & Launch →'}
            </button>
          ) : (
            <button
              onClick={() => setStep(s => Math.min(STEPS.length - 1, s + 1))}
              className="rounded-lg bg-indigo-600 px-6 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Next →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
