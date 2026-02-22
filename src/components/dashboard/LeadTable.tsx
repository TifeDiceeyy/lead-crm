'use client'
import type { NormalizedLead } from '@/types'
import { QualityBadge, StatusBadge } from '@/components/ui/Badge'
import { LEAD_SOURCE_LABELS } from '@/types'

interface Props {
  leads: NormalizedLead[]
  loading: boolean
}

export function LeadTable({ leads, loading }: Props) {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-16 text-gray-400 text-sm">
        Loading leads…
      </div>
    )
  }

  if (leads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <svg className="h-12 w-12 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <p className="text-gray-500 font-medium">No leads yet</p>
        <p className="text-gray-400 text-sm mt-1">Leads will appear here once your form receives submissions.</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {['Name / Email', 'Company', 'Source', 'Score', 'Quality', 'Status', 'Date'].map(h => (
              <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {leads.map((lead, i) => (
            <tr key={i} className="hover:bg-gray-50 transition-colors">
              <td className="px-4 py-3">
                <p className="text-sm font-medium text-gray-900">{(lead.name ?? `${lead.first_name ?? ''} ${lead.last_name ?? ''}`.trim()) || '—'}</p>
                <p className="text-xs text-gray-400">{lead.email ?? '—'}</p>
              </td>
              <td className="px-4 py-3 text-sm text-gray-600">{lead.company ?? '—'}</td>
              <td className="px-4 py-3 text-xs text-gray-500">
                {lead.source ? (LEAD_SOURCE_LABELS[lead.source] || lead.source) : '—'}
              </td>
              <td className="px-4 py-3">
                <span className="text-sm font-bold text-gray-800">{lead.lead_score}</span>
                <span className="text-xs text-gray-400">/100</span>
              </td>
              <td className="px-4 py-3">
                <QualityBadge quality={lead.lead_quality} />
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={lead.status} />
              </td>
              <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                {lead.captured_at ? new Date(lead.captured_at).toLocaleDateString() : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
