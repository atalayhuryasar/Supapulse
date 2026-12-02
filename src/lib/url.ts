/**
 * Client-safe URL helpers without Node.js built-ins.
 */

export function getSafeExternalUrl(raw: string): string | null {
  try {
    const url = new URL(raw.trim())
    if (url.protocol === 'https:' || url.protocol === 'http:') {
      return url.toString()
    }
    return null
  } catch {
    return null
  }
}

export function getDisplayHostname(raw: string): string {
  try {
    return new URL(raw.trim()).hostname || raw
  } catch {
    return raw
  }
}
