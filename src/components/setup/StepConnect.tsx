'use client'
import { useState } from 'react'
import type { BusinessConfig } from '@/types'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

interface Props {
  config: BusinessConfig
  onChange: (updates: Partial<BusinessConfig>) => void
}

export function StepConnect({ config, onChange }: Props) {
  const [testing, setTesting] = useState(false)
  const [result, setResult] = useState<{ success: boolean; latency_ms: number; error?: string } | null>(null)

  async function handleTest() {
    if (!config.webhookUrl) return
    setTesting(true)
    setResult(null)
    try {
      const res = await fetch('/api/test-webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhookUrl: config.webhookUrl }),
      })
      const data = await res.json()
      setResult(data)
    } catch {
      setResult({ success: false, latency_ms: 0, error: 'Request failed' })
    } finally {
      setTesting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Connect your n8n workflow</h2>
        <p className="mt-1 text-sm text-gray-500">
          Paste your webhook URL from any n8n instance — your account, a client&apos;s account, doesn&apos;t matter.
        </p>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          n8n Webhook URL <span className="text-red-500">*</span>
        </label>
        <input
          type="url"
          value={config.webhookUrl}
          onChange={(e) => onChange({ webhookUrl: e.target.value })}
          placeholder="https://your-n8n-instance/webhook/lead-crm"
          className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
        <p className="text-xs text-gray-400">
          Find this in n8n → your workflow → Webhook node → copy the Production URL
        </p>
      </div>

      <button
        onClick={handleTest}
        disabled={!config.webhookUrl || testing}
        className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {testing ? <LoadingSpinner size={16} /> : (
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
          </svg>
        )}
        {testing ? 'Testing...' : 'Test connection'}
      </button>

      {result && (
        <div className={`rounded-lg border p-4 ${result.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
          <div className="flex items-center gap-2">
            {result.success ? (
              <svg className="h-5 w-5 text-green-600" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
              </svg>
            ) : (
              <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
              </svg>
            )}
            <p className={`text-sm font-medium ${result.success ? 'text-green-800' : 'text-red-800'}`}>
              {result.success
                ? `Connected! Response in ${result.latency_ms}ms`
                : `Failed: ${result.error}`}
            </p>
          </div>
        </div>
      )}

      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <p className="text-xs font-medium text-gray-600 mb-2">How to find your webhook URL in n8n:</p>
        <ol className="text-xs text-gray-500 space-y-1 list-decimal list-inside">
          <li>Open your n8n workflow</li>
          <li>Click the Webhook trigger node</li>
          <li>Switch to <strong>Production URL</strong> tab</li>
          <li>Copy and paste it above</li>
          <li>Make sure your workflow is <strong>Active</strong></li>
        </ol>
      </div>
    </div>
  )
}
