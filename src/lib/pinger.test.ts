import { afterEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { pingSupabaseProject } from './pinger'

const originalFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = originalFetch
})

describe('pingSupabaseProject', () => {
  it('blocks private or non-HTTPS URLs before making any fetch request', async () => {
    let calls = 0
    globalThis.fetch = (async () => {
      calls += 1
      return new Response(null, { status: 200 })
    }) as typeof globalThis.fetch

    const privateRes = await pingSupabaseProject('https://127.0.0.1', 'anon-key')
    assert.equal(privateRes.success, false)
    assert.equal(privateRes.statusCode, 0)
    assert.match(privateRes.message, /private IP/)

    const httpRes = await pingSupabaseProject('http://1.1.1.1', 'anon-key')
    assert.equal(httpRes.success, false)
    assert.match(httpRes.message, /https:\/\//)

    assert.equal(calls, 0)
  })

  it('returns skipped immediately when deadline is already exhausted', async () => {
    let calls = 0
    globalThis.fetch = (async () => {
      calls += 1
      return new Response(null, { status: 200 })
    }) as typeof globalThis.fetch

    const res = await pingSupabaseProject('https://1.1.1.1', 'anon-key', null, Date.now() - 10)
    assert.equal(res.success, false)
    assert.equal(res.skipped, true)
    assert.equal(calls, 0)
  })

  it('succeeds on Stage 0 heartbeat RPC with redirect error and auth headers', async () => {
    let seenUrl = ''
    let seenInit: RequestInit | undefined

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      seenUrl = String(input)
      seenInit = init
      return new Response('"pulse_ok"', { status: 200 })
    }) as typeof globalThis.fetch

    const res = await pingSupabaseProject('https://1.1.1.1', 'my-anon-key')
    assert.equal(res.success, true)
    assert.equal(res.statusCode, 200)
    assert.equal(res.endpointTested, '/rest/v1/rpc/supapulse_heartbeat')
    assert.equal(seenUrl, 'https://1.1.1.1/rest/v1/rpc/supapulse_heartbeat')
    assert.equal(seenInit?.redirect, 'error')
    assert.deepEqual(seenInit?.headers, {
      apikey: 'my-anon-key',
      Authorization: 'Bearer my-anon-key',
      'Content-Type': 'application/json',
    })
  })

  it('sanitizes targetTable in Stage 1 and aborts sibling probes once one succeeds', async () => {
    const requestedUrls: string[] = []
    const siblingSignals: AbortSignal[] = []

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      requestedUrls.push(url)

      if (url.endsWith('/rest/v1/rpc/supapulse_heartbeat')) {
        return new Response(null, { status: 404 })
      }
      if (url.includes('/rest/v1/custom_tblx1?select=*&limit=1')) {
        return new Response('[]', { status: 200 })
      }
      if (init?.signal) {
        siblingSignals.push(init.signal)
      }
      return new Response(null, { status: 404 })
    }) as typeof globalThis.fetch

    const res = await pingSupabaseProject('https://1.1.1.1', 'anon-key', '../custom_tbl?x=1')
    assert.equal(res.success, true)
    assert.equal(res.statusCode, 200)
    assert.equal(res.endpointTested, '/rest/v1/custom_tblx1')
    assert.ok(requestedUrls.some((u) => u.endsWith('/rest/v1/custom_tblx1?select=*&limit=1')))
    assert.ok(siblingSignals.length > 0)
    assert.ok(siblingSignals.every((sig) => sig.aborted))
  })

  it('falls back to Stage 2 gateway probes when RPC and table probes fail', async () => {
    const fallbackInits: RequestInit[] = []

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.endsWith('/rest/v1/') && init?.method === 'OPTIONS') {
        fallbackInits.push(init)
        return new Response(null, { status: 200 })
      }
      return new Response(null, { status: 404 })
    }) as typeof globalThis.fetch

    const res = await pingSupabaseProject('https://1.1.1.1', 'anon-key')
    assert.equal(res.success, true)
    assert.equal(res.statusCode, 200)
    assert.equal(res.endpointTested, '/rest/v1/')
    assert.equal(fallbackInits[0]?.redirect, 'error')
  })

  it('returns failure when all ping strategies fail', async () => {
    globalThis.fetch = (async () => new Response(null, { status: 503 })) as typeof globalThis.fetch

    const res = await pingSupabaseProject('https://1.1.1.1', 'anon-key')
    assert.equal(res.success, false)
    assert.equal(res.statusCode, 0)
    assert.match(res.message, /Could not connect/)
  })
})
