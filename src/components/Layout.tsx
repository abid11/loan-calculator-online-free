import React, { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { Link, useRouter } from './Router';
import { ALL_BLOG_ARTICLES } from '../data/blogIndex';

interface LayoutProps {
  children: React.ReactNode;
  darkMode: boolean;
  onToggleTheme: () => void;
  onOpenCookiePreferences: () => void;
}

export function Layout({
  children,
  darkMode,
  onToggleTheme,
  onOpenCookiePreferences,
}: LayoutProps) {
  const { pathname } = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Calculator', to: '/' },
    { label: 'Compare', to: '/', scrollToId: 'compare' },
    { label: 'Blog', to: '/blog' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ];

  const isActive = (to: string, scrollToId?: string) => {
    if (scrollToId) return false;
    if (to === '/') return pathname === '/';
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Skip link for keyboard accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-emerald-700 focus:text-white focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Strict 3-zone top bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            Loan Calculator
          </Link>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navLinks.map((item) => {
              const active = isActive(item.to, item.scrollToId);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  scrollToId={item.scrollToId}
                  className={`whitespace-nowrap shrink-0 transition-colors underline-offset-4 ${
                    active
                      ? 'text-emerald-700 dark:text-emerald-400 underline'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:underline'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Theme switch (and mobile menu button on small viewports) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              {darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  Light
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  Dark
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 space-y-1"
          >
            {navLinks.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                scrollToId={item.scrollToId}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 text-sm font-medium rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      {/* Main content */}
      <main id="main-content" className="flex-1">
        {children}
      </main>

      {/* Footer with complete links to all 15 routes */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-200 dark:border-slate-800">
            <div className="md:col-span-4 space-y-3">
              <Link
                to="/"
                className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-100"
              >
                Loan Calculator
              </Link>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400 max-w-sm">
                Monthly payment, interest, extra-payment savings, scenario comparison, and full amortisation schedules online free—computed privately inside your browser.
              </p>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Pages
              </h2>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <Link to="/" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">
                    Loan Calculator
                  </Link>
                </li>
                <li>
                  <Link to="/blog" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">
                    All Guides (Blog)
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">
                    About
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-6 space-y-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Loan Guides
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
                {ALL_BLOG_ARTICLES.map((article) => (
                  <li key={article.slug} className="truncate">
                    <Link
                      to={`/blog/${article.slug}`}
                      className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                    >
                      {article.title.split(':')[0]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <p>
              © {new Date().getFullYear()} Loan Calculator — Monthly Payment, Interest &amp; Amortisation Online Free. Educational estimates only.
            </p>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={onOpenCookiePreferences}
                className="hover:text-emerald-700 dark:hover:text-emerald-400 underline underline-offset-2 transition-colors whitespace-nowrap"
              >
                Cookie Preferences
              </button>
              <Link to="/privacy" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors whitespace-nowrap">
                Privacy
              </Link>
              <Link to="/contact" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors whitespace-nowrap">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
