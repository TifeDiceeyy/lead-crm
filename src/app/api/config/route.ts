import { NextRequest, NextResponse } from 'next/server'
import type { BusinessConfig } from '@/types'

/**
 * Server-side config API — used when storage method is 'supabase'.
 * For localStorage and JSON storage, config is managed entirely client-side.
 */

export async function GET() {
  const supabaseUrl = process.env.SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_KEY

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ error: 'Supabase not configured on server' }, { status: 404 })
  }

  const res = await fetch(`${supabaseUrl}/rest/v1/lead_crm_config?id=eq.1&select=config`, {
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
    },
  })

  if (!res.ok) return NextResponse.json({ error: 'Failed to read config' }, { status: 500 })

  const rows = await res.json()
  if (!Array.isArray(rows) || rows.length === 0) {
    return NextResponse.json({ config: null })
  }

  return NextResponse.json({ config: rows[0].config })
}

export async function POST(req: NextRequest) {
  const supabaseUrl = process.env.SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_KEY

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ error: 'Supabase not configured on server' }, { status: 500 })
  }

  const { config } = await req.json() as { config: BusinessConfig }
  if (!config) return NextResponse.json({ error: 'config is required' }, { status: 400 })

  const res = await fetch(`${supabaseUrl}/rest/v1/lead_crm_config`, {
    method: 'POST',
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates',
    },
    body: JSON.stringify({ id: 1, config }),
  })

  if (!res.ok) return NextResponse.json({ error: 'Failed to save config' }, { status: 500 })
  return NextResponse.json({ success: true })
}
