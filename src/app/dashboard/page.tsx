'use client'
import { useEffect, useState } from 'react'
import type { NormalizedLead, LeadQuality, LeadSource } from '@/types'
import { LeadTable } from '@/components/dashboard/LeadTable'
import { LEAD_SOURCE_LABELS } from '@/types'

const QUALITY_FILTERS: { value: LeadQuality | 'ALL'; label: string }[] = [
  { value: 'ALL',    label: 'All' },
  { value: 'HIGH',   label: 'HIGH' },
  { value: 'MEDIUM', label: 'MEDIUM' },
  { value: 'LOW',    label: 'LOW' },
]

export default function DashboardPage() {
  const [leads, setLeads]           = useState<NormalizedLead[]>([])
  const [loading, setLoading]       = useState(true)
  const [quality, setQuality]       = useState<LeadQuality | 'ALL'>('ALL')
  const [source, setSource]         = useState<LeadSource | 'ALL'>('ALL')
  const [search, setSearch]         = useState('')

  useEffect(() => {
    // Fetch leads from the n8n webhook (which reads from Google Sheets)
    const webhookUrl = process.env.NEXT_PUBLIC_N8N_DASHBOARD_WEBHOOK_URL
    if (!webhookUrl) { setLoading(false); return }

    fetch(webhookUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'get_leads' }) })
      .then(r => r.json())
      .then(data => {
        const rows = Array.isArray(data) ? data : [data]
        setLeads(rows as NormalizedLead[])
      })
      .catch(() => setLeads([]))
      .finally(() => setLoading(false))
  }, [])

  const filtered = leads.filter(l => {
    if (quality !== 'ALL' && l.lead_quality !== quality) return false
    if (source !== 'ALL' && l.source !== source) return false
    if (search) {
      const q = search.toLowerCase()
      const name = `${l.name ?? ''} ${l.first_name ?? ''} ${l.last_name ?? ''}`.toLowerCase()
      if (!name.includes(q) && !l.email?.toLowerCase().includes(q) && !l.company?.toLowerCase().includes(q)) return false
    }
    return true
  })

  const sources = [...new Set(leads.map(l => l.source))].filter(Boolean) as LeadSource[]

  const stats = {
    total: leads.length,
    high:   leads.filter(l => l.lead_quality === 'HIGH').length,
    medium: leads.filter(l => l.lead_quality === 'MEDIUM').length,
    low:    leads.filter(l => l.lead_quality === 'LOW').length,
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="mx-auto max-w-7xl flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">Lead Dashboard</h1>
            <p className="text-xs text-gray-500">{stats.total} leads total</p>
          </div>
          <a href="/setup" className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50">
            ⚙️ Setup
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: 'Total', value: stats.total, color: 'text-gray-800' },
            { label: 'HIGH',   value: stats.high,   color: 'text-green-600' },
            { label: 'MEDIUM', value: stats.medium, color: 'text-yellow-600' },
            { label: 'LOW',    value: stats.low,    color: 'text-gray-400' },
          ].map(s => (
            <div key={s.label} className="rounded-xl border border-gray-200 bg-white p-4 text-center">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, email, company…"
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-64"
          />

          <select value={quality} onChange={e => setQuality(e.target.value as LeadQuality | 'ALL')} className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
            {QUALITY_FILTERS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>

          {sources.length > 0 && (
            <select value={source} onChange={e => setSource(e.target.value as LeadSource | 'ALL')} className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
              <option value="ALL">All sources</option>
              {sources.map(s => <option key={s} value={s}>{LEAD_SOURCE_LABELS[s]}</option>)}
            </select>
          )}

          {filtered.length !== leads.length && (
            <span className="text-xs text-gray-500">{filtered.length} of {leads.length} shown</span>
          )}
        </div>

        {/* Table */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <LeadTable leads={filtered} loading={loading} />
        </div>
      </div>
    </div>
  )
}
