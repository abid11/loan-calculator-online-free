import { Link } from './Router';

export type CookieConsentValue = 'accepted' | 'declined' | null;

interface CookieBannerProps {
  visible: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

export function CookieBanner({ visible, onAccept, onDecline }: CookieBannerProps) {
  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="no-print fixed bottom-0 inset-x-0 z-50 border-t border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm shadow-lg"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-snug">
          We use local storage for theme and saved loan scenarios. Optional analytics and advertising cookies stay disabled unless you accept.{' '}
          <Link
            to="/privacy"
            className="text-emerald-700 dark:text-emerald-400 font-medium underline underline-offset-2 whitespace-nowrap"
          >
            Privacy Policy
          </Link>
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDecline}
            className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={onAccept}
            className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-700 dark:bg-emerald-600 text-white hover:bg-emerald-800 dark:hover:bg-emerald-500 transition-colors whitespace-nowrap"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
