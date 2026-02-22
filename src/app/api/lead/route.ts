import { NextRequest, NextResponse } from 'next/server'
import { callWebhook } from '@/lib/n8n'
import type { LeadSubmitPayload, WebhookResponse, ScoringConfig } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as LeadSubmitPayload

    // Webhook URL comes from server-side env var (never exposed to client)
    const webhookUrl = process.env.N8N_WEBHOOK_URL_LEAD_CRM
    if (!webhookUrl) {
      return NextResponse.json(
        { error: 'Webhook not configured. Set N8N_WEBHOOK_URL_LEAD_CRM in environment.' },
        { status: 500 }
      )
    }

    // Email is required
    if (!body.email || typeof body.email !== 'string') {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    // Attach scoring config from env if not provided by client
    const scoringConfig: ScoringConfig = (body.scoring_config as ScoringConfig) ?? {
      method: (process.env.SCORING_METHOD as ScoringConfig['method']) ?? 'rule_based',
    }

    const payload: LeadSubmitPayload = { ...body, scoring_config: scoringConfig }

    const result = await callWebhook<WebhookResponse>(webhookUrl, payload)
    return NextResponse.json(result)
  } catch (err) {
    const message = (err as Error).message
    const isTimeout = message.includes('timed out')
    return NextResponse.json(
      { error: isTimeout ? 'The workflow took too long to respond. Your lead was still captured.' : message },
      { status: isTimeout ? 202 : 500 }
    )
  }
}
