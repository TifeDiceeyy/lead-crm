'use client'
import { useEffect, useState } from 'react'
import type { BusinessConfig } from '@/types'
import { loadConfig } from '@/lib/config'
import { LeadForm } from '@/components/form/LeadForm'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

export default function FormPage() {
  const [config, setConfig] = useState<BusinessConfig | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadConfig().then(c => {
      setConfig(c)
      setLoading(false)
    })
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingSpinner size={32} label="Loading form…" />
      </div>
    )
  }

  if (!config) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-lg font-semibold text-gray-800">Form not configured yet</p>
        <p className="text-sm text-gray-500">Complete the setup wizard to launch your lead form.</p>
        <a href="/setup" className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
          Go to Setup →
        </a>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-start justify-center py-12 px-4">
      <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <LeadForm config={config} />
      </div>
    </div>
  )
}
