import type { Metadata } from 'next'
import Link from 'next/link'
import { Activity, ArrowLeft, FileText } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Terms of Service | Supapulse',
  description:
    'Terms of Service for Supapulse — open-source Supabase heartbeat monitoring service.',
}

export default function TermsPage() {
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
            <Link href="/privacy" className="text-neutral-400 hover:text-white transition-colors">
              Privacy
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
              <FileText className="w-3.5 h-3.5" />
              Legal &amp; Terms
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Terms of Service
            </h1>
            <p className="text-xs text-neutral-400 mt-2 font-mono">
              Effective Date: December 2, 2026
            </p>
          </div>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-white">1. Acceptance of Terms</h2>
            <p className="text-sm text-neutral-300 leading-relaxed">
              By accessing or using Supapulse at{' '}
              <a
                href="https://supapulse.huryasar.com"
                className="text-[#3ecf8e] hover:underline"
              >
                https://supapulse.huryasar.com
              </a>
              , you agree to be bound by these Terms of Service and our{' '}
              <Link href="/privacy" className="text-[#3ecf8e] hover:underline">
                Privacy Policy
              </Link>
              . If you do not agree, please do not use the service.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-white">2. Description of Service</h2>
            <p className="text-sm text-neutral-300 leading-relaxed">
              Supapulse is a free, open-source heartbeat monitoring service (licensed under the MIT
              License) designed to send periodic queries to registered Supabase projects so they
              remain active and avoid inactivity pausing. You may use the hosted service or self-host
              the source code from our{' '}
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

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-white">3. User Responsibilities</h2>
            <ul className="list-disc pl-5 space-y-2 text-sm text-neutral-300 leading-relaxed">
              <li>
                You may only register and monitor Supabase projects and webhook endpoints that you
                own or are explicitly authorized to monitor.
              </li>
              <li>
                You must only provide your public <code className="text-[#3ecf8e]">anon</code> /
                publishable key and never submit private{' '}
                <code className="text-[#3ecf8e]">service_role</code> secrets.
              </li>
              <li>
                You are responsible for maintaining the security of your account credentials and
                configured webhook destinations.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-white">4. Acceptable Use</h2>
            <p className="text-sm text-neutral-300 leading-relaxed">
              You agree not to abuse, disrupt, or attempt to bypass security controls of the
              service—including submitting internal/private network URLs, attempting denial-of-service
              attacks, or using Supapulse to probe third-party infrastructure without authorization.
              We reserve the right to suspend accounts or remove projects that violate these terms.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-white">
              5. Disclaimer &amp; No Uptime Guarantee
            </h2>
            <p className="text-sm text-neutral-300 leading-relaxed">
              Supapulse is provided &quot;AS IS&quot; and &quot;AS AVAILABLE&quot; without
              warranties of any kind, express or implied. While we strive for reliable daily cron
              execution, we do not guarantee uninterrupted operation or guarantee that third-party
              hosting platforms (such as Supabase or Vercel) will not pause or suspend your
              projects.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-white">6. Limitation of Liability</h2>
            <p className="text-sm text-neutral-300 leading-relaxed">
              To the maximum extent permitted by law, the maintainers and contributors of Supapulse
              shall not be liable for any indirect, incidental, special, consequential, or punitive
              damages, or any loss of data, uptime, or profits arising from your use of the service.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-white">7. Changes &amp; Termination</h2>
            <p className="text-sm text-neutral-300 leading-relaxed">
              We may modify or discontinue the hosted service or update these Terms from time to
              time. Continued use of Supapulse after updates constitutes acceptance of the revised
              Terms.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-white">8. Contact</h2>
            <p className="text-sm text-neutral-300 leading-relaxed">
              For questions or account requests, contact{' '}
              <a
                href="mailto:adematalayhuryasar@gmail.com"
                className="text-[#3ecf8e] hover:underline"
              >
                adematalayhuryasar@gmail.com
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
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="text-neutral-300 hover:text-white transition-colors">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
