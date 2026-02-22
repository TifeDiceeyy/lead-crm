'use client'
import { useState } from 'react'
import type { BusinessConfig, WebhookResponse } from '@/types'
import { DynamicField } from './DynamicField'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorMessage } from '@/components/ui/ErrorMessage'
import { QualityBadge } from '@/components/ui/Badge'

interface Props {
  config: BusinessConfig
}

type FormState = 'idle' | 'loading' | 'success' | 'error'

export function LeadForm({ config }: Props) {
  const [values, setValues]   = useState<Record<string, string>>({})
  const [errors, setErrors]   = useState<Record<string, string>>({})
  const [state, setState]     = useState<FormState>('idle')
  const [errMsg, setErrMsg]   = useState('')
  const [result, setResult]   = useState<WebhookResponse | null>(null)

  function setValue(name: string, value: string) {
    setValues(v => ({ ...v, [name]: value }))
    setErrors(e => ({ ...e, [name]: '' }))
  }

  function validate(): boolean {
    const newErrors: Record<string, string> = {}
    for (const field of config.fields) {
      if (field.required && !values[field.name]?.trim()) {
        newErrors[field.name] = `${field.label} is required`
      }
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return

    setState('loading')
    setErrMsg('')

    try {
      const payload = {
        ...values,
        scoring_config: config.scoring,
        _source: 'web_form',
      }

      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!res.ok && res.status !== 202) {
        throw new Error(data.error ?? 'Something went wrong')
      }

      setResult(data as WebhookResponse)
      setState('success')

      if (config.submission.action === 'redirect' && config.submission.redirectUrl) {
        setTimeout(() => { window.location.href = config.submission.redirectUrl! }, 800)
      }
    } catch (err) {
      setErrMsg((err as Error).message)
      setState('error')
    }
  }

  const { primaryColor, formTitle, formSubtitle, businessName, logoUrl } = config.branding

  // Success screen
  if (state === 'success') {
    if (config.submission.action === 'show_score' && result) {
      return (
        <div className="text-center space-y-4 py-6">
          <div className="flex justify-center">
            <QualityBadge quality={result.lead_quality} />
          </div>
          <p className="text-3xl font-bold" style={{ color: primaryColor }}>{result.lead_score}<span className="text-lg text-gray-400">/100</span></p>
          <p className="text-sm text-gray-600">Your lead score. Status: <strong>{result.status}</strong></p>
        </div>
      )
    }
    return (
      <div className="text-center space-y-3 py-6">
        <div className="flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full" style={{ backgroundColor: `${primaryColor}20` }}>
            <svg className="h-8 w-8" style={{ color: primaryColor }} viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
            </svg>
          </div>
        </div>
        <p className="text-base font-semibold text-gray-900">
          {config.submission.successMessage ?? "Thanks! We'll be in touch."}
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Header */}
      <div className="mb-6">
        {logoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt={businessName} className="h-10 w-auto object-contain mb-4" />
        )}
        <h1 className="text-2xl font-bold" style={{ color: primaryColor }}>{formTitle}</h1>
        {formSubtitle && <p className="mt-1 text-sm text-gray-500">{formSubtitle}</p>}
      </div>

      {/* Dynamic fields */}
      {config.fields.map(field => (
        <DynamicField
          key={field.id}
          field={field}
          value={values[field.name] ?? ''}
          onChange={val => setValue(field.name, val)}
          error={errors[field.name]}
        />
      ))}

      {/* Error */}
      {state === 'error' && (
        <ErrorMessage message={errMsg} onRetry={() => setState('idle')} />
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={state === 'loading'}
        style={{ backgroundColor: primaryColor }}
        className="flex w-full items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed transition-opacity"
      >
        {state === 'loading'
          ? <><LoadingSpinner size={18} /> Submitting…</>
          : 'Submit'}
      </button>
    </form>
  )
}
