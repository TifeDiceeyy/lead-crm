'use client'
import type { BusinessConfig } from '@/types'

interface Props {
  config: BusinessConfig
  onChange: (updates: Partial<BusinessConfig>) => void
}

const PRESET_COLORS = ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444','#14b8a6']

export function StepBranding({ config, onChange }: Props) {
  const b = config.branding

  function update(updates: Partial<typeof b>) {
    onChange({ branding: { ...b, ...updates } })
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Brand your form</h2>
        <p className="mt-1 text-sm text-gray-500">
          Customise how your lead form looks. These settings apply globally across your deployment.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Business name</label>
          <input
            value={b.businessName}
            onChange={e => update({ businessName: e.target.value })}
            placeholder="Acme Corp"
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Form title</label>
          <input
            value={b.formTitle}
            onChange={e => update({ formTitle: e.target.value })}
            placeholder="Get in Touch"
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Form subtitle <span className="text-gray-400 font-normal">(optional)</span></label>
          <input
            value={b.formSubtitle ?? ''}
            onChange={e => update({ formSubtitle: e.target.value })}
            placeholder="Fill out the form and we'll be in touch."
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Logo URL <span className="text-gray-400 font-normal">(optional)</span></label>
          <input
            type="url"
            value={b.logoUrl ?? ''}
            onChange={e => update({ logoUrl: e.target.value })}
            placeholder="https://yoursite.com/logo.png"
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Primary colour</label>
          <div className="flex items-center gap-3">
            <div className="flex gap-2 flex-wrap">
              {PRESET_COLORS.map(color => (
                <button
                  key={color}
                  onClick={() => update({ primaryColor: color })}
                  style={{ backgroundColor: color }}
                  className={`h-8 w-8 rounded-full transition-transform hover:scale-110 ${
                    b.primaryColor === color ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : ''
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2 ml-2">
              <input
                type="color"
                value={b.primaryColor}
                onChange={e => update({ primaryColor: e.target.value })}
                className="h-8 w-8 cursor-pointer rounded border border-gray-300 p-0.5"
              />
              <span className="text-xs font-mono text-gray-500">{b.primaryColor}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Live mini preview */}
      <div className="rounded-xl border border-gray-200 p-5 bg-white">
        <p className="text-xs text-gray-400 mb-3">Preview</p>
        <div className="flex items-center gap-3 mb-3">
          {b.logoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={b.logoUrl} alt="logo" className="h-8 w-auto object-contain" />
          )}
          <div>
            <p className="text-sm font-bold text-gray-900">{b.businessName || 'Your Business'}</p>
          </div>
        </div>
        <p className="text-base font-semibold mb-1" style={{ color: b.primaryColor }}>
          {b.formTitle || 'Get in Touch'}
        </p>
        {b.formSubtitle && <p className="text-xs text-gray-500">{b.formSubtitle}</p>}
        <button
          style={{ backgroundColor: b.primaryColor }}
          className="mt-4 rounded-lg px-4 py-2 text-xs font-semibold text-white"
        >
          Submit
        </button>
      </div>
    </div>
  )
}
