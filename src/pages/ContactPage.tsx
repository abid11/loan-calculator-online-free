import React, { useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import { Link } from '../components/Router';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const CONTACT_EMAIL = 'support@loan-calculator-online-free.vercel.app';

export function ContactPage() {
  useDocumentMeta({
    title: 'Contact — Loan Calculator Online Free',
    description:
      'Have a question, feature suggestion, or spotted a rounding discrepancy? Reach out to the Loan Calculator team via our mailto contact form.',
    path: '/contact',
    ogType: 'website',
  });

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General Question');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [preparedMailto, setPreparedMailto] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) {
      setError('Please enter your name and message before preparing your email.');
      return;
    }
    setError('');
    const subject = encodeURIComponent(`[Loan Calculator] ${topic} — ${name.trim()}`);
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nReply-To: ${email.trim() || 'Not provided'}\nTopic: ${topic}\n\n${message.trim()}`
    );
    const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setPreparedMailto(mailtoHref);

    // Trigger mailto via anchor click (avoids window.open issues in sandboxed frames)
    const link = document.createElement('a');
    link.href = mailtoHref;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Ignore clipboard failure silently
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <header className="space-y-3 pb-6 border-b border-slate-200 dark:border-slate-800">
        <nav aria-label="Breadcrumb" className="text-xs text-slate-500 dark:text-slate-400">
          <Link to="/" className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">
            Home
          </Link>
          <span className="mx-1.5" aria-hidden="true">/</span>
          <span className="text-slate-700 dark:text-slate-300">Contact</span>
        </nav>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
          Contact Us
        </h1>
        <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Questions about a calculation, feedback on a blog guide, or suggestions for a new feature? Send us a message using your preferred email app below.
        </p>
      </header>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
              >
                Your Name *
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
              />
            </div>
            <div>
              <label
                htmlFor="contact-email"
                className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
              >
                Email Address (optional)
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-topic"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
            >
              Topic
            </label>
            <select
              id="contact-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
            >
              <option value="General Question">General Question</option>
              <option value="Calculation Feedback">Calculation Feedback</option>
              <option value="Feature Suggestion">Feature Suggestion</option>
              <option value="Blog Correction">Blog Correction</option>
              <option value="Privacy Inquiry">Privacy Inquiry</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
            >
              Message *
            </label>
            <textarea
              id="contact-message"
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your question or feedback here..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-emerald-700 dark:bg-emerald-600 text-white hover:bg-emerald-800 dark:hover:bg-emerald-500 transition-colors"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              Open Email Draft
            </button>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              {copiedEmail ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  Email Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Copy Email Address
                </>
              )}
            </button>
          </div>

          {preparedMailto && (
            <div className="mt-4 rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/40 p-4 text-sm text-emerald-900 dark:text-emerald-200">
              <p>
                Your email draft is ready. If your email app did not open automatically,{' '}
                <a href={preparedMailto} className="font-semibold underline underline-offset-4">
                  click here to open the mailto link
                </a>{' '}
                or write directly to{' '}
                <span className="font-mono text-xs">{CONTACT_EMAIL}</span>.
              </p>
            </div>
          )}
        </form>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Direct email: <span className="font-mono">{CONTACT_EMAIL}</span>. Because this site has no backend server, messages are sent directly from your own email client—never stored on third-party form servers.
      </p>
    </div>
  );
}
