import { Link } from '../components/Router';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

interface PrivacyPageProps {
  onOpenCookiePreferences: () => void;
}

export function PrivacyPage({ onOpenCookiePreferences }: PrivacyPageProps) {
  useDocumentMeta({
    title: 'Privacy Policy — Loan Calculator Online Free',
    description:
      'Read how Loan Calculator handles privacy, local browser storage, cookie consent preferences, shareable URL parameters, and future Google AdSense advertising.',
    path: '/privacy',
    ogType: 'website',
  });

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <header className="space-y-3 pb-6 border-b border-slate-200 dark:border-slate-800">
        <nav aria-label="Breadcrumb" className="text-xs text-slate-500 dark:text-slate-400">
          <Link to="/" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">
            Home
          </Link>
          <span className="mx-1.5" aria-hidden="true">/</span>
          <span className="text-slate-700 dark:text-slate-300">Privacy Policy</span>
        </nav>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
          Privacy Policy
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Effective date: December 29, 2026
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          1. Client-Side Calculation &amp; No Account Required
        </h2>
        <p className="text-[15px] leading-[1.72] text-slate-700 dark:text-slate-300">
          Loan Calculator — Monthly Payment, Interest &amp; Amortisation Online Free operates entirely within your web browser. We do not require registration, and we do not operate a backend server database that collects, stores, or transmits your loan amounts, interest rates, income, dates, or amortisation schedules.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          2. Local Browser Storage
        </h2>
        <p className="text-[15px] leading-[1.72] text-slate-700 dark:text-slate-300">
          To make the tool convenient across visits, we store strictly functional preferences in your browser’s <code className="font-mono text-sm">localStorage</code>:
        </p>
        <ul className="space-y-1.5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 list-disc pl-5">
          <li><strong>Theme preference</strong> (<code className="font-mono text-xs">lc_theme</code>) — remembers light or dark mode.</li>
          <li><strong>Cookie consent choice</strong> (<code className="font-mono text-xs">lc_cookie_consent</code>) — remembers whether you accepted or declined optional cookies.</li>
          <li><strong>Saved comparison scenarios</strong> (<code className="font-mono text-xs">lc_saved_scenarios_v1</code>) — stores up to three loan scenarios locally on your device when you click “Save to Compare.”</li>
        </ul>
        <p className="text-[15px] leading-[1.72] text-slate-700 dark:text-slate-300">
          You can clear these entries at any time through your browser settings or via the “Clear All” button inside the comparison panel.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          3. Cookies &amp; Consent Before Tracking
        </h2>
        <p className="text-[15px] leading-[1.72] text-slate-700 dark:text-slate-300">
          We respect your consent choice. No non-essential analytics, advertising cookies, or third-party tracking scripts load before you explicitly accept them via the cookie consent banner. You may update your preference at any time:
        </p>
        <div>
          <button
            type="button"
            onClick={onOpenCookiePreferences}
            className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Manage Cookie Preferences
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          4. Future Advertising &amp; Google AdSense
        </h2>
        <p className="text-[15px] leading-[1.72] text-slate-700 dark:text-slate-300">
          This site currently displays labelled placeholder containers only and serves no active third-party ads. If Google AdSense or similar advertising partners are enabled in the future, they will only activate after appropriate consent where required by law. Third-party vendors, including Google, may use cookies to serve ads based on a user’s prior visits to this website or other websites. Users may opt out of personalised advertising by visiting Google Ads Settings.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          5. Shareable URL Parameters
        </h2>
        <p className="text-[15px] leading-[1.72] text-slate-700 dark:text-slate-300">
          When you click “Share Link,” your selected loan parameters (amount, rate, term, frequency, currency, start date, and extra payments) are encoded directly in the URL query string. Do not include personally identifiable information inside shared links, and keep in mind anyone holding that link can view those calculator inputs.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          6. Contact &amp; Updates
        </h2>
        <p className="text-[15px] leading-[1.72] text-slate-700 dark:text-slate-300">
          If you have any questions about this privacy policy or wish to report an issue, please reach out via our{' '}
          <Link to="/contact" className="text-emerald-700 dark:text-emerald-400 font-medium underline underline-offset-4">
            contact page
          </Link>
          . We may revise this policy occasionally to reflect feature updates or legal requirements, posting the updated effective date at the top of this page.
        </p>
      </section>
    </div>
  );
}
