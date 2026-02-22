import type { BusinessConfig } from '@/types'

/** Triggers a JSON file download of the current config in the browser. */
export function exportConfigAsJson(config: BusinessConfig): void {
  const blob = new Blob([JSON.stringify(config, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'lead-crm-config.json'
  a.click()
  URL.revokeObjectURL(url)
}

/** Reads a JSON config file selected by the user. Returns parsed config or throws. */
export async function importConfigFromJson(file: File): Promise<BusinessConfig> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const config = JSON.parse(e.target?.result as string) as BusinessConfig
        resolve(config)
      } catch {
        reject(new Error('Invalid JSON config file'))
      }
    }
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsText(file)
  })
}
