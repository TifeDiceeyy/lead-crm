import type { BusinessConfig } from '@/types'

const TABLE = 'lead_crm_config'
const ROW_ID = 1

/**
 * Reads config from Supabase via the REST API.
 * Requires NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY env vars.
 */
export async function readConfigFromSupabase(
  supabaseUrl: string,
  supabaseKey: string
): Promise<BusinessConfig | null> {
  const res = await fetch(
    `${supabaseUrl}/rest/v1/${TABLE}?id=eq.${ROW_ID}&select=config`,
    {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    }
  )
  if (!res.ok) return null
  const rows = await res.json()
  if (!Array.isArray(rows) || rows.length === 0) return null
  return rows[0].config as BusinessConfig
}

/**
 * Upserts config to Supabase via the REST API.
 */
export async function writeConfigToSupabase(
  supabaseUrl: string,
  supabaseKey: string,
  config: BusinessConfig
): Promise<void> {
  const res = await fetch(`${supabaseUrl}/rest/v1/${TABLE}`, {
    method: 'POST',
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates',
    },
    body: JSON.stringify({ id: ROW_ID, config }),
  })
  if (!res.ok) {
    throw new Error(`Supabase write failed: ${res.status}`)
  }
}
