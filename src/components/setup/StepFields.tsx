'use client'
import { useState } from 'react'
import type { BusinessConfig, FormField, FieldType } from '@/types'

const FIELD_TYPES: { value: FieldType; label: string }[] = [
  { value: 'text',     label: 'Text' },
  { value: 'email',    label: 'Email' },
  { value: 'phone',    label: 'Phone' },
  { value: 'number',   label: 'Number' },
  { value: 'textarea', label: 'Long text' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'url',      label: 'URL' },
]

interface Props {
  config: BusinessConfig
  onChange: (updates: Partial<BusinessConfig>) => void
}

function generateId() {
  return `f${Date.now()}`
}

export function StepFields({ config, onChange }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)

  function updateField(id: string, updates: Partial<FormField>) {
    onChange({
      fields: config.fields.map(f => f.id === id ? { ...f, ...updates } : f),
    })
  }

  function removeField(id: string) {
    onChange({ fields: config.fields.filter(f => f.id !== id) })
  }

  function addField() {
    const id = generateId()
    onChange({
      fields: [
        ...config.fields,
        { id, label: 'New Field', name: `field_${id}`, type: 'text', required: false },
      ],
    })
    setEditingId(id)
  }

  function moveField(index: number, direction: 'up' | 'down') {
    const newFields = [...config.fields]
    const swapIndex = direction === 'up' ? index - 1 : index + 1
    if (swapIndex < 0 || swapIndex >= newFields.length) return;
    [newFields[index], newFields[swapIndex]] = [newFields[swapIndex], newFields[index]]
    onChange({ fields: newFields })
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Configure your form fields</h2>
        <p className="mt-1 text-sm text-gray-500">
          Add, remove, and reorder fields. These will appear on your lead capture form.
        </p>
      </div>

      <div className="space-y-2">
        {config.fields.map((field, idx) => (
          <div key={field.id} className="rounded-lg border border-gray-200 bg-white">
            <div
              className="flex items-center gap-3 px-4 py-3 cursor-pointer"
              onClick={() => setEditingId(editingId === field.id ? null : field.id)}
            >
              <div className="flex flex-col gap-0.5">
                <button onClick={(e) => { e.stopPropagation(); moveField(idx, 'up') }} disabled={idx === 0} className="text-gray-300 hover:text-gray-500 disabled:opacity-20 leading-none text-xs">▲</button>
                <button onClick={(e) => { e.stopPropagation(); moveField(idx, 'down') }} disabled={idx === config.fields.length - 1} className="text-gray-300 hover:text-gray-500 disabled:opacity-20 leading-none text-xs">▼</button>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{field.label}</p>
                <p className="text-xs text-gray-400">{FIELD_TYPES.find(t => t.value === field.type)?.label} · {field.required ? 'Required' : 'Optional'}</p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); removeField(field.id) }}
                className="text-gray-300 hover:text-red-400 text-sm p-1"
              >✕</button>
            </div>

            {editingId === field.id && (
              <div className="border-t border-gray-100 px-4 py-4 space-y-3 bg-gray-50">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Label</label>
                    <input
                      value={field.label}
                      onChange={e => updateField(field.id, { label: e.target.value })}
                      className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm focus:border-indigo-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Field name (key)</label>
                    <input
                      value={field.name}
                      onChange={e => updateField(field.id, { name: e.target.value.replace(/\s/g, '_').toLowerCase() })}
                      className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm font-mono focus:border-indigo-400 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Type</label>
                    <select
                      value={field.type}
                      onChange={e => updateField(field.id, { type: e.target.value as FieldType })}
                      className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm focus:border-indigo-400 focus:outline-none"
                    >
                      {FIELD_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Placeholder</label>
                    <input
                      value={field.placeholder ?? ''}
                      onChange={e => updateField(field.id, { placeholder: e.target.value })}
                      className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm focus:border-indigo-400 focus:outline-none"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={field.required}
                    onChange={e => updateField(field.id, { required: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  Required field
                </label>
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={addField}
        className="flex items-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-3 text-sm text-gray-500 hover:border-indigo-400 hover:text-indigo-600 w-full justify-center transition-colors"
      >
        <span className="text-lg leading-none">+</span> Add field
      </button>
    </div>
  )
}
