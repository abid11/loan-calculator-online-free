import { ArrowRight } from 'lucide-react';
import { Link } from '../components/Router';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function AboutPage() {
  useDocumentMeta({
    title: 'About — Loan Calculator Online Free',
    description:
      'Learn how our free client-side loan calculator works, our amortisation calculation methodology, privacy philosophy, and editorial standards.',
    path: '/about',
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
          <span className="text-slate-700 dark:text-slate-300">About</span>
        </nav>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
          About Loan Calculator
        </h1>
        <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
          Transparent, fast, and private financial math—built so anyone can check a loan quote in seconds before signing a contract.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Our Mission
        </h2>
        <p className="text-[16px] leading-[1.72] text-slate-700 dark:text-slate-300">
          Borrowing money for a home, vehicle, education, or personal expense is one of the largest financial commitments most households ever make. Yet many online calculators hide the real total interest cost, lock amortisation schedules behind email sign-ups, or push invasive lead-generation forms.
        </p>
        <p className="text-[16px] leading-[1.72] text-slate-700 dark:text-slate-300">
          We built <strong>Loan Calculator — Monthly Payment, Interest &amp; Amortisation Online Free</strong> to give borrowers clear, reliable answers with zero sign-up walls, zero backend data collection, and complete mathematical transparency.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Calculation Methodology
        </h2>
        <p className="text-[16px] leading-[1.72] text-slate-700 dark:text-slate-300">
          Every figure on this site runs locally in your browser using the standard fixed-rate declining-balance amortisation formula:
        </p>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 font-mono text-sm sm:text-base text-slate-900 dark:text-slate-100">
          P = L × [ r(1 + r)<sup>n</sup> ] ÷ [ (1 + r)<sup>n</sup> − 1 ]
        </div>
        <ul className="space-y-2 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 list-disc pl-5">
          <li>Monthly schedules calculate 12 equal periods per year; biweekly uses 26 periods per year; weekly uses 52 periods per year.</li>
          <li>Recurring extra payments and one-off lump sums apply strictly to remaining principal reduction, immediately reducing interest charged in subsequent cycles.</li>
          <li>Zero-interest (0%) loans divide principal evenly across the total number of scheduled periods.</li>
          <li>The final scheduled payment clears any sub-cent rounding remainder so the ending balance terminates at exactly 0.00.</li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Privacy &amp; Independent Guides
        </h2>
        <p className="text-[16px] leading-[1.72] text-slate-700 dark:text-slate-300">
          There is no server database behind this calculator. Your loan amounts, interest rates, start dates, and saved scenarios stay strictly inside your browser’s local memory. Our accompanying library of{' '}
          <Link to="/blog" className="text-emerald-700 dark:text-emerald-400 font-medium underline underline-offset-4">
            10 borrowing guides
          </Link>{' '}
          explains interest formulas, APR comparisons, and debt-payoff strategies in plain English with verified numerical examples.
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400 pt-2">
          Disclaimer: This website provides educational estimates only and does not constitute financial, tax, or legal advice. Always confirm final figures, fees, and repayment terms directly with your lender before entering any credit agreement.
        </p>
      </section>

      <div className="pt-4 flex flex-wrap items-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold rounded-lg bg-emerald-700 dark:bg-emerald-600 text-white hover:bg-emerald-800 dark:hover:bg-emerald-500 transition-colors"
        >
          Use the Calculator
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
        <Link
          to="/contact"
          className="px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          Contact Us
        </Link>
      </div>
    </div>
  );
}
