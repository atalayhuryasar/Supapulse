import { afterEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { sendFailureAlert, sendRecoveryAlert, sendTestWebhook } from './webhook'

const originalFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = originalFetch
})

describe('sendFailureAlert', () => {
  it('blocks private or non-HTTPS webhook URLs without calling fetch', async () => {
    let calls = 0
    globalThis.fetch = (async () => {
      calls += 1
      return new Response(null, { status: 204 })
    }) as typeof globalThis.fetch

    const privateRes = await sendFailureAlert({
      webhookUrl: 'https://127.0.0.1/hook',
      projectName: 'Demo',
    })
    assert.equal(privateRes.success, false)
    assert.match(privateRes.error || '', /private IP/)

    const httpRes = await sendFailureAlert({
      webhookUrl: 'http://1.1.1.1/hook',
      projectName: 'Demo',
    })
    assert.equal(httpRes.success, false)
    assert.match(httpRes.error || '', /https:\/\//)
    assert.equal(calls, 0)
  })

  it('sends generic JSON failure payload with redirect error', async () => {
    let seenInit: RequestInit | undefined
    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      seenInit = init
      return new Response(null, { status: 200 })
    }) as typeof globalThis.fetch

    const res = await sendFailureAlert({
      webhookUrl: 'https://1.1.1.1/webhook',
      projectName: 'Booking Layer',
      projectUrl: 'https://example.supabase.co',
      statusCode: 503,
      message: 'Service Unavailable',
    })

    assert.equal(res.success, true)
    assert.equal(seenInit?.redirect, 'error')
    const body = JSON.parse(String(seenInit?.body))
    assert.equal(body.event, 'ping_failed')
    assert.equal(body.project.name, 'Booking Layer')
    assert.equal(body.error.statusCode, 503)
  })

  it('returns error on non-2xx webhook response', async () => {
    globalThis.fetch = (async () => new Response(null, { status: 500 })) as typeof globalThis.fetch

    const res = await sendFailureAlert({
      webhookUrl: 'https://1.1.1.1/webhook',
      projectName: 'Demo',
    })
    assert.equal(res.success, false)
    assert.match(res.error || '', /HTTP 500/)
  })
})

describe('sendRecoveryAlert', () => {
  it('blocks private webhook URLs before calling fetch', async () => {
    let calls = 0
    globalThis.fetch = (async () => {
      calls += 1
      return new Response(null, { status: 200 })
    }) as typeof globalThis.fetch

    const res = await sendRecoveryAlert({
      webhookUrl: 'https://169.254.169.254/latest/meta-data/',
      projectName: 'Demo',
    })
    assert.equal(res.success, false)
    assert.equal(calls, 0)
  })

  it('sends generic JSON recovery payload with redirect error', async () => {
    let seenInit: RequestInit | undefined
    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      seenInit = init
      return new Response(null, { status: 200 })
    }) as typeof globalThis.fetch

    const res = await sendRecoveryAlert({
      webhookUrl: 'https://1.1.1.1/webhook',
      projectName: 'Booking Layer',
      projectUrl: 'https://example.supabase.co',
      statusCode: 200,
      responseTimeMs: 420,
      message: 'Pulse successful (Dedicated Heartbeat RPC: 200 OK)',
    })

    assert.equal(res.success, true)
    assert.equal(seenInit?.redirect, 'error')
    const body = JSON.parse(String(seenInit?.body))
    assert.equal(body.event, 'ping_recovered')
    assert.equal(body.project.name, 'Booking Layer')
    assert.equal(body.recovery.statusCode, 200)
    assert.equal(body.recovery.responseTimeMs, 420)
  })

  it('formats Discord recovery embed with PNG avatar', async () => {
    let seenInit: RequestInit | undefined
    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      seenInit = init
      return new Response(null, { status: 204 })
    }) as typeof globalThis.fetch

    // Use public literal IP with path matching discord.com/api/webhooks to avoid DNS lookup
    const res = await sendRecoveryAlert({
      webhookUrl: 'https://1.1.1.1/discord.com/api/webhooks/123/abc',
      projectName: 'Booking Layer',
      statusCode: 200,
      responseTimeMs: 310,
    })

    assert.equal(res.success, true)
    assert.equal(seenInit?.redirect, 'error')
    const body = JSON.parse(String(seenInit?.body))
    assert.match(body.avatar_url, /logo\.png$/)
    assert.equal(body.embeds[0].color, 4116366)
    assert.match(body.embeds[0].title, /Recovered/)
  })
})

describe('sendTestWebhook', () => {
  it('sends test_webhook payload with redirect error', async () => {
    let seenInit: RequestInit | undefined
    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      seenInit = init
      return new Response(null, { status: 200 })
    }) as typeof globalThis.fetch

    const res = await sendTestWebhook('https://1.1.1.1/webhook', 'Booking Layer')
    assert.equal(res.success, true)
    assert.equal(seenInit?.redirect, 'error')
    const body = JSON.parse(String(seenInit?.body))
    assert.equal(body.event, 'test_webhook')
    assert.equal(body.status, 'connected')
  })
})
