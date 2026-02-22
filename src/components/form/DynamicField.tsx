import type { FormField } from '@/types'

interface Props {
  field: FormField
  value: string
  onChange: (value: string) => void
  error?: string
}

const inputClass = 'w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500'

export function DynamicField({ field, value, onChange, error }: Props) {
  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">
        {field.label}
        {field.required && <span className="text-red-500 ml-0.5">*</span>}
      </label>

      {field.type === 'textarea' ? (
        <textarea
          rows={4}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={field.placeholder}
          required={field.required}
          className={`${inputClass} resize-none`}
        />
      ) : field.type === 'dropdown' && field.options ? (
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          required={field.required}
          className={inputClass}
        >
          <option value="">Select an option…</option>
          {field.options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      ) : (
        <input
          type={field.type === 'phone' ? 'tel' : field.type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={field.placeholder}
          required={field.required}
          className={inputClass}
        />
      )}

      {field.helpText && !error && (
        <p className="text-xs text-gray-400">{field.helpText}</p>
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
}
