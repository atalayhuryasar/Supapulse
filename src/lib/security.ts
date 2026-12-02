import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'

/**
 * XML/SVG metin ve attribute kaçışı.
 * Badge endpoint'i kullanıcı girdisini SVG içine gömüyor; kaçış yapılmazsa
 * `?label=` üzerinden tag/attribute injection (XSS) mümkün oluyor.
 */
const XML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

export function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => XML_ESCAPES[char])
}

/**
 * Badge etiketi için beyaz liste: Unicode harf/rakam, boşluk, nokta, alt çizgi, tire.
 * 32 karakterle sınırlı; boş kalırsa varsayılana döner.
 * (Türkçe karakterler korunur; XML'i bozabilecek karakterler zaten elenir.)
 */
export function sanitizeBadgeLabel(raw: string | null | undefined): string {
  const cleaned = (raw ?? '')
    .replace(/[^\p{L}\p{N} ._-]/gu, '')
    .trim()
    .slice(0, 32)
  return cleaned || 'supabase'
}

function isPrivateIPv4(ip: string): boolean {
  const parts = ip.split('.').map(Number)
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true
  const [a, b, c] = parts
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) || // link-local + cloud metadata (169.254.169.254)
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) || // CGNAT
    (a === 192 && b === 0 && c === 0) || // IETF protocol assignments
    (a === 192 && b === 0 && c === 2) || // TEST-NET-1
    (a === 198 && (b === 18 || b === 19)) || // Benchmarking
    (a === 198 && b === 51 && c === 100) || // TEST-NET-2
    (a === 203 && b === 0 && c === 113) || // TEST-NET-3
    a >= 224 // multicast & reserved
  )
}

function parseMappedIPv4FromIPv6(ip: string): string | null {
  const dottedMatch = ip.match(/^(?:::ffff:|(?:0{1,4}:){5}ffff:)(\d+\.\d+\.\d+\.\d+)$/i)
  if (dottedMatch) {
    return dottedMatch[1]
  }

  // Node's WHATWG URL parser normalizes IPv4-mapped IPv6 literals to hex pairs (e.g. ::ffff:7f00:1)
  const hexMatch = ip.match(/^(?:::ffff:|(?:0{1,4}:){5}ffff:)([0-9a-f]{1,4}):([0-9a-f]{1,4})$/i)
  if (hexMatch) {
    const hi = parseInt(hexMatch[1], 16)
    const lo = parseInt(hexMatch[2], 16)
    return `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`
  }

  return null
}

function isPrivateIPv6(ip: string): boolean {
  const value = ip.toLowerCase().split('%')[0]
  if (value === '::' || value === '::1') return true
  if (/^(?:0{1,4}:){7}0{0,3}[01]$/.test(value)) return true
  if (/^fe[89ab][0-9a-f]:/.test(value)) return true // link-local fe80::/10
  if (/^f[cd][0-9a-f]{2}:/.test(value)) return true // unique local fc00::/7
  if (/^ff[0-9a-f]{2}:/.test(value)) return true // multicast ff00::/8
  if (/^(?:0{0,3}64:ff9b:|0{0,3}100:(?:0{1,4}:){0,3}:?)/.test(value)) return true // NAT64 / discard

  const mapped = parseMappedIPv4FromIPv6(value)
  return mapped ? isPrivateIPv4(mapped) : false
}

function isBlockedHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, '')
  return (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === 'metadata.google.internal'
  )
}

/**
 * Dışarıya yapılacak istekler (Supabase URL, webhook) için URL doğrulaması.
 * - yalnızca https
 * - kullanıcı adı/parola yok
 * - loopback / private / link-local / metadata adresleri reddedilir
 * - alan adı çözümlenip TÜM kayıtlar kontrol edilir (DNS rebinding'e karşı
 *   kısmi koruma; istek yine hostname ile atıldığı için tam koruma değil)
 */
export async function assertPublicHttpsUrl(raw: string, label = 'URL'): Promise<URL> {
  let url: URL
  try {
    url = new URL(raw.trim())
  } catch {
    throw new Error(`Invalid ${label}`)
  }

  if (url.protocol !== 'https:') {
    throw new Error(`${label} must use https://`)
  }
  if (url.username || url.password) {
    throw new Error(`${label} cannot contain credentials`)
  }

  const hostname = url.hostname.replace(/^\[|\]$/g, '')
  if (isBlockedHostname(hostname)) {
    throw new Error(`${label} cannot point to a local or private address`)
  }

  const literal = isIP(hostname)
  if (literal === 4 && isPrivateIPv4(hostname)) {
    throw new Error(`${label} cannot point to a private IP address`)
  }
  if (literal === 6 && isPrivateIPv6(hostname)) {
    throw new Error(`${label} cannot point to a private IP address`)
  }

  if (!literal) {
    let addresses: { address: string; family: number }[]
    try {
      addresses = await lookup(hostname, { all: true, verbatim: true })
    } catch {
      throw new Error(`Could not resolve ${label} hostname`)
    }
    if (!addresses.length) {
      throw new Error(`Could not resolve ${label} hostname`)
    }
    for (const { address, family } of addresses) {
      const blocked = family === 4 ? isPrivateIPv4(address) : isPrivateIPv6(address)
      if (blocked) {
        throw new Error(`${label} resolves to a private IP address`)
      }
    }
  }

  return url
}
