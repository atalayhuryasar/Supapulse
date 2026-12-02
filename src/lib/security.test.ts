import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { assertPublicHttpsUrl, escapeXml, sanitizeBadgeLabel } from './security'

describe('escapeXml', () => {
  it('escapes XML special characters', () => {
    assert.equal(
      escapeXml(`<script attr="a" single='b'>&</script>`),
      '&lt;script attr=&quot;a&quot; single=&#39;b&#39;&gt;&amp;&lt;/script&gt;'
    )
  })

  it('leaves safe strings unchanged', () => {
    assert.equal(escapeXml('Supapulse Status 200 OK'), 'Supapulse Status 200 OK')
  })
})

describe('sanitizeBadgeLabel', () => {
  it('falls back to supabase for empty or symbol-only inputs', () => {
    assert.equal(sanitizeBadgeLabel(null), 'supabase')
    assert.equal(sanitizeBadgeLabel(undefined), 'supabase')
    assert.equal(sanitizeBadgeLabel('   '), 'supabase')
    assert.equal(sanitizeBadgeLabel('<>/"\'!@#$%'), 'supabase')
  })

  it('preserves Unicode letters and strips dangerous characters', () => {
    assert.equal(sanitizeBadgeLabel('Üretim Veritabanı <script>'), 'Üretim Veritabanı script')
    assert.equal(sanitizeBadgeLabel('prod_db-01.eu'), 'prod_db-01.eu')
  })

  it('truncates labels longer than 32 characters', () => {
    const long = 'a'.repeat(50)
    assert.equal(sanitizeBadgeLabel(long), 'a'.repeat(32))
  })
})

describe('assertPublicHttpsUrl', () => {
  it('rejects malformed, non-HTTPS, credentialed, and local URLs', async () => {
    const invalidInputs = [
      'not a url',
      'http://1.1.1.1/hook',
      'javascript:alert(1)',
      'https://user:pass@1.1.1.1/hook',
      'https://localhost/rest/v1',
      'https://api.localhost/rest/v1',
      'https://db.local/rest/v1',
      'https://service.internal/rest/v1',
      'https://metadata.google.internal/computeMetadata/v1/',
    ]

    for (const input of invalidInputs) {
      await assert.rejects(() => assertPublicHttpsUrl(input, 'Target URL'), /Target URL/)
    }
  })

  it('rejects private and reserved IPv4 literals', async () => {
    const privateIPv4s = [
      'https://127.0.0.1/',
      'https://10.0.0.1/',
      'https://172.16.0.1/',
      'https://192.168.1.1/',
      'https://169.254.169.254/latest/meta-data/',
      'https://100.64.0.1/',
      'https://0.0.0.0/',
      'https://198.18.0.1/',
      'https://224.0.0.1/',
    ]

    for (const input of privateIPv4s) {
      await assert.rejects(() => assertPublicHttpsUrl(input, 'Target URL'), /private IP/)
    }
  })

  it('rejects private, reserved, and IPv4-mapped IPv6 literals (including WHATWG hex form)', async () => {
    const privateIPv6s = [
      'https://[::1]/',
      'https://[::]/',
      'https://[fe80::1]/',
      'https://[fc00::1]/',
      'https://[fd12::1]/',
      'https://[ff02::1]/',
      'https://[::ffff:127.0.0.1]/',
      'https://[::ffff:169.254.169.254]/',
      'https://[0:0:0:0:0:ffff:7f00:1]/',
      'https://[64:ff9b::1]/',
    ]

    for (const input of privateIPv6s) {
      await assert.rejects(() => assertPublicHttpsUrl(input, 'Target URL'), /private IP/)
    }
  })

  it('allows public literal IPv4 and IPv6 HTTPS URLs', async () => {
    const v4 = await assertPublicHttpsUrl('  https://1.1.1.1/hook  ', 'Webhook URL')
    assert.equal(v4.hostname, '1.1.1.1')

    const v6 = await assertPublicHttpsUrl('https://[2606:4700:4700::1111]/hook', 'Webhook URL')
    assert.equal(v6.hostname, '[2606:4700:4700::1111]')
  })
})
