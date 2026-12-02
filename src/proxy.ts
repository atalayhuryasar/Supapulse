import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function proxy(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - api/cron (cron endpoint handles its own secret verification)
     * - api/projects/<id>/badge (public status badge endpoint)
     */
    '/((?!_next/static|_next/image|favicon.ico|api/cron|api/projects/[^/]+/badge|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
