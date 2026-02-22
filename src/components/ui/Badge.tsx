import type { LeadQuality } from '@/types'

const styles: Record<LeadQuality, string> = {
  HIGH:   'bg-green-100 text-green-800 border border-green-200',
  MEDIUM: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
  LOW:    'bg-gray-100 text-gray-600 border border-gray-200',
  NONE:   'bg-red-100 text-red-700 border border-red-200',
}

export function QualityBadge({ quality }: { quality: LeadQuality }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${styles[quality]}`}>
      {quality}
    </span>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    'Sent to Sales':    'bg-green-100 text-green-800 border border-green-200',
    'Auto-reply Sent':  'bg-blue-100 text-blue-800 border border-blue-200',
    'Low Priority':     'bg-gray-100 text-gray-600 border border-gray-200',
    'Dropped No Email': 'bg-red-100 text-red-700 border border-red-200',
  }
  const cls = map[status] ?? 'bg-gray-100 text-gray-600 border border-gray-200'
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      {status}
    </span>
  )
}
