import type { Metadata } from 'next'
import Link from 'next/link'
import { Activity, ArrowLeft, Shield } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Privacy Policy | Supapulse',
  description:
    'Privacy Policy for Supapulse — how authentication data, Supabase project configurations, and heartbeat telemetry are collected, used, and protected.',
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#090d11] text-[#f0f6fc] flex flex-col justify-between selection:bg-[#3ecf8e]/30 selection:text-white">
      {/* Header */}
      <header className="border-b border-[#30363d]/50 bg-[#161b22]/30 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="p-2 rounded-xl bg-[#3ecf8e]/10 border border-[#3ecf8e]/30 text-[#3ecf8e] group-hover:bg-[#3ecf8e]/20 transition-colors">
              <Activity className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white to-[#3ecf8e] bg-clip-text text-transparent">
              Supapulse
            </span>
          </Link>

          <nav className="flex items-center gap-4 text-xs sm:text-sm">
            <Link href="/terms" className="text-neutral-400 hover:text-white transition-colors">
              Terms
            </Link>
            <Link
              href="/login"
              className="px-3.5 py-1.5 rounded-xl font-medium bg-[#3ecf8e] hover:bg-[#33b37a] text-black transition-colors"
            >
              Dashboard
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl w-full mx-auto px-4 py-12 flex-1">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-[#3ecf8e] transition-colors mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Home
        </Link>

        <article className="p-6 sm:p-10 rounded-2xl bg-[#161b22] border border-[#30363d] shadow-xl space-y-8">
          <div className="border-b border-[#30363d] pb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#3ecf8e]/10 border border-[#3ecf8e]/20 text-xs text-[#3ecf8e] mb-4">
              <Shield className="w-3.5 h-3.5" />
              Legal &amp; Privacy
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Privacy Policy
            </h1>
            <p className="text-xs text-neutral-400 mt-2 font-mono">
              Effective Date: December 2, 2026
            </p>
          </div>

          <section className="space-y-3 text-sm text-neutral-300 leading-relaxed">
            <p>
              Supapulse (&quot;we&quot;, &quot;our&quot;, or &quot;the Service&quot;) is an
              open-source keep-alive monitoring tool available at{' '}
              <a
                href="https://supapulse.huryasar.com"
                className="text-[#3ecf8e] hover:underline"
              >
                https://supapulse.huryasar.com
              </a>
              . This Privacy Policy explains what information we collect, how we use it, and your
              rights regarding your data.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-white">1. Information We Collect</h2>
            <ul className="list-disc pl-5 space-y-2 text-sm text-neutral-300 leading-relaxed">
              <li>
                <strong className="text-white">Account &amp; OAuth Profile Data:</strong> When you
                sign in with Google, GitHub, or Email Magic Link, we receive basic profile
                information provided by your authentication provider—specifically your email
                address, display name or username, and avatar URL—solely to authenticate your
                session and display your profile in the dashboard.
              </li>
              <li>
                <strong className="text-white">Monitored Project Configuration:</strong> Project
                names, public Supabase project URLs, public <code className="text-[#3ecf8e]">anon</code>{' '}
                keys, optional target table names, and optional alert webhook URLs that you
                explicitly configure. Supapulse <strong>never requests or stores</strong> your
                private Supabase <code className="text-[#3ecf8e]">service_role</code> key.
              </li>
              <li>
                <strong className="text-white">Heartbeat Telemetry Logs:</strong> Ping timestamps,
                HTTP status codes, response latency (ms), and status messages generated when
                checking your monitored projects.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-white">2. How We Use Information</h2>
            <ul className="list-disc pl-5 space-y-2 text-sm text-neutral-300 leading-relaxed">
              <li>Authenticate and maintain your user session securely.</li>
              <li>Execute automated daily and manual heartbeat checks on your registered projects.</li>
              <li>Display uptime status, latency history, and optional SVG status badges.</li>
              <li>Send failure alerts to webhook URLs you explicitly configure.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-white">
              3. Google User Data &amp; Limited Use
            </h2>
            <p className="text-sm text-neutral-300 leading-relaxed">
              Supapulse requests only basic Google Sign-In identity scopes (email and basic profile
              information). Supapulse&apos;s use and transfer of information received from Google
              APIs adheres to the{' '}
              <a
                href="https://developers.google.com/terms/api-services-user-data-policy"
                target="_blank"
                rel="noreferrer"
                className="text-[#3ecf8e] hover:underline"
              >
                Google API Services User Data Policy
              </a>
              , including the Limited Use requirements. We do not sell, rent, or share Google user
              data with third parties for advertising or profiling.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-white">
              4. Data Storage, Security &amp; Retention
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-sm text-neutral-300 leading-relaxed">
              <li>
                All user project records and ping logs are isolated per account using PostgreSQL Row
                Level Security (RLS) so only you can view or manage your projects.
              </li>
              <li>
                Outbound project and webhook URLs are strictly validated to require HTTPS and block
                private or local network destinations.
              </li>
              <li>
                Detailed ping history logs (<code className="text-[#3ecf8e]">ping_logs</code>) are
                automatically pruned after 90 days.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-white">5. Third-Party Infrastructure</h2>
            <p className="text-sm text-neutral-300 leading-relaxed">
              The hosted service operates on Vercel (application hosting and scheduled cron
              execution) and Supabase (authentication and PostgreSQL database storage). If you
              configure a webhook URL (such as Discord or Slack), failure payloads are sent to that
              destination upon ping failures.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-white">
              6. Data Deletion &amp; Your Rights
            </h2>
            <p className="text-sm text-neutral-300 leading-relaxed">
              You can edit or permanently delete any monitored project and its associated ping logs
              at any time directly from your dashboard. To request complete deletion of your user
              account and all associated records, contact{' '}
              <a
                href="mailto:adematalayhuryasar@gmail.com"
                className="text-[#3ecf8e] hover:underline"
              >
                adematalayhuryasar@gmail.com
              </a>
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-white">7. Contact</h2>
            <p className="text-sm text-neutral-300 leading-relaxed">
              Questions about this Privacy Policy can be directed to{' '}
              <a
                href="mailto:adematalayhuryasar@gmail.com"
                className="text-[#3ecf8e] hover:underline"
              >
                adematalayhuryasar@gmail.com
              </a>{' '}
              or via our{' '}
              <a
                href="https://github.com/atalayhuryasar/Supapulse"
                target="_blank"
                rel="noreferrer"
                className="text-[#3ecf8e] hover:underline"
              >
                GitHub Repository
              </a>
              .
            </p>
          </section>
        </article>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#30363d]/50 py-6 px-4">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <span>Supapulse — Open Source (MIT License)</span>
          <div className="flex items-center gap-5">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <Link href="/privacy" className="text-neutral-300 hover:text-white transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
