import { CURRENCIES, CurrencyCode, LoanInput, LoanPreset, PaymentFrequency } from '../types/loan';

export function getCurrencyConfig(code: CurrencyCode) {
  return CURRENCIES.find((c) => c.code === code) || CURRENCIES[0];
}

export function formatMoney(
  amount: number,
  currency: CurrencyCode,
  options?: { decimals?: number; compact?: boolean }
): string {
  const config = getCurrencyConfig(currency);
  const safe = Number.isFinite(amount) ? amount : 0;
  const decimals = options?.decimals ?? 2;

  if (options?.compact && Math.abs(safe) >= 1_000_000) {
    return `${config.symbol}${(safe / 1_000_000).toFixed(2)}M`;
  }
  if (options?.compact && Math.abs(safe) >= 1_000) {
    return `${config.symbol}${(safe / 1_000).toFixed(Math.abs(safe) >= 100_000 ? 0 : 1)}k`;
  }

  const formatted = new Intl.NumberFormat(config.locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);

  // Add subtle spacing for "Rs" so figures remain legible
  if (config.symbol === 'Rs') {
    return `Rs ${formatted}`;
  }
  return `${config.symbol}${formatted}`;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DEFAULT_LOAN_INPUT: LoanInput = {
  amount: 250000,
  annualRate: 6.5,
  termYears: 30,
  termMonths: 0,
  startDate: getTodayIso(),
  extraPayment: 0,
  oneOffExtra: 0,
  oneOffPeriod: 12,
  frequency: 'monthly',
  currency: 'USD',
};

export const LOAN_PRESETS: LoanPreset[] = [
  {
    id: 'mortgage',
    label: 'Mortgage',
    description: '30-year fixed home loan',
    input: {
      amount: 320000,
      annualRate: 6.25,
      termYears: 30,
      termMonths: 0,
      extraPayment: 0,
      oneOffExtra: 0,
      frequency: 'monthly',
    },
  },
  {
    id: 'car',
    label: 'Car Loan',
    description: '5-year auto financing',
    input: {
      amount: 28000,
      annualRate: 7.2,
      termYears: 5,
      termMonths: 0,
      extraPayment: 0,
      oneOffExtra: 0,
      frequency: 'monthly',
    },
  },
  {
    id: 'personal',
    label: 'Personal Loan',
    description: '3-year unsecured loan',
    input: {
      amount: 15000,
      annualRate: 10.5,
      termYears: 3,
      termMonths: 0,
      extraPayment: 0,
      oneOffExtra: 0,
      frequency: 'monthly',
    },
  },
  {
    id: 'student',
    label: 'Student Loan',
    description: '10-year repayment plan',
    input: {
      amount: 40000,
      annualRate: 5.5,
      termYears: 10,
      termMonths: 0,
      extraPayment: 0,
      oneOffExtra: 0,
      frequency: 'monthly',
    },
  },
];

const VALID_FREQS: PaymentFrequency[] = ['monthly', 'biweekly', 'weekly'];
const VALID_CURRENCIES: CurrencyCode[] = ['USD', 'GBP', 'EUR', 'INR', 'PKR'];

export function parseLoanFromSearch(search: string, fallback: LoanInput): LoanInput {
  if (!search) return fallback;
  const params = new URLSearchParams(search);
  const next: LoanInput = { ...fallback };

  const num = (key: string) => {
    const raw = params.get(key);
    if (raw === null || raw.trim() === '') return undefined;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : undefined;
  };

  const amount = num('amount');
  if (amount !== undefined && amount > 0 && amount <= 100_000_000) next.amount = amount;

  const rate = num('rate');
  if (rate !== undefined && rate >= 0 && rate <= 100) next.annualRate = rate;

  const years = num('years');
  if (years !== undefined && years >= 0 && years <= 50) next.termYears = Math.floor(years);

  const months = num('months');
  if (months !== undefined && months >= 0 && months <= 11) next.termMonths = Math.floor(months);

  const extra = num('extra');
  if (extra !== undefined && extra >= 0) next.extraPayment = extra;

  const once = num('once');
  if (once !== undefined && once >= 0) next.oneOffExtra = once;

  const onceAt = num('onceAt');
  if (onceAt !== undefined && onceAt >= 1) next.oneOffPeriod = Math.floor(onceAt);

  const start = params.get('start');
  if (start && /^\d{4}-\d{2}-\d{2}$/.test(start)) next.startDate = start;

  const freq = params.get('freq') as PaymentFrequency | null;
  if (freq && VALID_FREQS.includes(freq)) next.frequency = freq;

  const cur = params.get('cur') as CurrencyCode | null;
  if (cur && VALID_CURRENCIES.includes(cur)) next.currency = cur;

  return next;
}

export function buildLoanSearchString(input: LoanInput): string {
  const params = new URLSearchParams();
  params.set('amount', String(input.amount));
  params.set('rate', String(input.annualRate));
  params.set('years', String(input.termYears));
  if (input.termMonths > 0) params.set('months', String(input.termMonths));
  params.set('start', input.startDate);
  if (input.extraPayment > 0) params.set('extra', String(input.extraPayment));
  if (input.oneOffExtra > 0) {
    params.set('once', String(input.oneOffExtra));
    params.set('onceAt', String(input.oneOffPeriod));
  }
  if (input.frequency !== 'monthly') params.set('freq', input.frequency);
  if (input.currency !== 'USD') params.set('cur', input.currency);
  return params.toString();
}
