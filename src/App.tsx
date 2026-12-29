/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { RouterProvider, Link, useRouter } from './components/Router';
import { Layout } from './components/Layout';
import { CookieBanner, CookieConsentValue } from './components/CookieBanner';
import { HomePage } from './pages/HomePage';
import { BlogIndexPage } from './pages/BlogIndexPage';
import { BlogArticlePage } from './pages/BlogArticlePage';
import { AboutPage } from './pages/AboutPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { ContactPage } from './pages/ContactPage';

const THEME_STORAGE_KEY = 'lc_theme';
const COOKIE_STORAGE_KEY = 'lc_cookie_consent';

function NotFoundPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100">
        Page Not Found
      </h1>
      <p className="text-slate-600 dark:text-slate-300">
        The page you requested does not exist. Return to the loan calculator or browse our borrowing guides.
      </p>
      <div className="flex items-center justify-center gap-3 pt-2">
        <Link
          to="/"
          className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 transition-colors"
        >
          Go to Loan Calculator
        </Link>
        <Link
          to="/blog"
          className="px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          Read Loan Guides
        </Link>
      </div>
    </div>
  );
}

function AppShell() {
  const { pathname } = useRouter();

  const [darkMode, setDarkMode] = useState<boolean>(() =>
    document.documentElement.classList.contains('dark')
  );

  const [cookieConsent, setCookieConsent] = useState<CookieConsentValue>(() => {
    try {
      const saved = localStorage.getItem(COOKIE_STORAGE_KEY);
      if (saved === 'accepted' || saved === 'declined') return saved;
      return null;
    } catch {
      return null;
    }
  });

  const [showBanner, setShowBanner] = useState<boolean>(() => cookieConsent === null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  const handleConsent = (choice: 'accepted' | 'declined') => {
    setCookieConsent(choice);
    setShowBanner(false);
    try {
      localStorage.setItem(COOKIE_STORAGE_KEY, choice);
    } catch {
      // Ignore storage errors
    }
  };

  let content: React.ReactNode;
  if (pathname === '/') {
    content = <HomePage />;
  } else if (pathname === '/blog') {
    content = <BlogIndexPage />;
  } else if (pathname.startsWith('/blog/')) {
    const slug = pathname.replace('/blog/', '').split('/')[0];
    content = <BlogArticlePage slug={slug} />;
  } else if (pathname === '/about') {
    content = <AboutPage />;
  } else if (pathname === '/privacy') {
    content = <PrivacyPage onOpenCookiePreferences={() => setShowBanner(true)} />;
  } else if (pathname === '/contact') {
    content = <ContactPage />;
  } else {
    content = <NotFoundPage />;
  }

  return (
    <Layout
      darkMode={darkMode}
      onToggleTheme={() => setDarkMode((prev) => !prev)}
      onOpenCookiePreferences={() => setShowBanner(true)}
    >
      {content}
      <CookieBanner
        visible={showBanner}
        onAccept={() => handleConsent('accepted')}
        onDecline={() => handleConsent('declined')}
      />
    </Layout>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AppShell />
    </RouterProvider>
  );
}
