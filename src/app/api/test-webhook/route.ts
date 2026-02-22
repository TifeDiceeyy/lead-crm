import { NextRequest, NextResponse } from 'next/server'
import { testWebhook } from '@/lib/n8n'

export async function POST(req: NextRequest) {
  try {
    const { webhookUrl } = await req.json() as { webhookUrl?: string }

    if (!webhookUrl || typeof webhookUrl !== 'string') {
      return NextResponse.json({ error: 'webhookUrl is required' }, { status: 400 })
    }

    // Basic URL validation
    try {
      new URL(webhookUrl)
    } catch {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 })
    }

    const result = await testWebhook(webhookUrl)
    return NextResponse.json(result)
  } catch (err) {
    return NextResponse.json(
      { success: false, latency_ms: 0, error: (err as Error).message },
      { status: 200 } // still 200 — client checks success field
    )
  }
}
