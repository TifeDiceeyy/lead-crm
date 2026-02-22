import type { WebhookResponse } from '@/types'

/**
 * Posts a payload to an n8n webhook with a 30s timeout.
 * Unwraps n8n array responses automatically.
 */
export async function callWebhook<T = WebhookResponse>(
  webhookUrl: string,
  payload: object
): Promise<T> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 30_000)

  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })

    if (!res.ok) {
      throw new Error(`Webhook error: ${res.status} ${res.statusText}`)
    }

    const data = await res.json()
    // n8n often wraps responses in an array — unwrap if needed
    return Array.isArray(data) ? (data[0] as T) : (data as T)
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      throw new Error('Webhook timed out after 30 seconds')
    }
    throw err
  } finally {
    clearTimeout(timeout)
  }
}

/**
 * Tests connectivity to a webhook URL with a minimal payload.
 * Returns latency and whether it succeeded.
 */
export async function testWebhook(webhookUrl: string): Promise<{
  success: boolean
  latency_ms: number
  response?: unknown
  error?: string
}> {
  const start = Date.now()
  try {
    const response = await callWebhook(webhookUrl, {
      _test: true,
      name: 'Test Lead',
      email: 'test@leadcrm.dev',
      company: 'Test Company',
      scoring_config: { method: 'rule_based' },
    })
    return { success: true, latency_ms: Date.now() - start, response }
  } catch (err) {
    return {
      success: false,
      latency_ms: Date.now() - start,
      error: (err as Error).message,
    }
  }
}
