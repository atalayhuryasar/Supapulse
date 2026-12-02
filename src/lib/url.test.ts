import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { getDisplayHostname, getSafeExternalUrl } from './url'

describe('getSafeExternalUrl', () => {
  it('allows trimmed http and https URLs', () => {
    assert.equal(getSafeExternalUrl('  https://abc.supabase.co  '), 'https://abc.supabase.co/')
    assert.equal(getSafeExternalUrl('http://example.com/status'), 'http://example.com/status')
  })

  it('rejects unsafe schemes and invalid URLs', () => {
    assert.equal(getSafeExternalUrl('javascript:alert(1)'), null)
    assert.equal(getSafeExternalUrl('data:text/html,<script>alert(1)</script>'), null)
    assert.equal(getSafeExternalUrl('ftp://example.com/file'), null)
    assert.equal(getSafeExternalUrl('not a valid url'), null)
  })
})

describe('getDisplayHostname', () => {
  it('extracts hostname for valid URLs', () => {
    assert.equal(getDisplayHostname('https://xyz.supabase.co/rest/v1'), 'xyz.supabase.co')
  })

  it('falls back to raw value for malformed strings', () => {
    assert.equal(getDisplayHostname('invalid-host'), 'invalid-host')
  })
})
