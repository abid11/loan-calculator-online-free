import React, { useEffect, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Copy,
  Link2,
  Printer,
  RotateCcw,
} from 'lucide-react';
import {
  CURRENCIES,
  CurrencyCode,
  LoanInput,
  LoanScenario,
  PaymentFrequency,
} from '../types/loan';
import {
  buildLoanSearchString,
  DEFAULT_LOAN_INPUT,
  formatMoney,
  getCurrencyConfig,
  LOAN_PRESETS,
  parseLoanFromSearch,
} from '../lib/format';
import {
  calculateLoan,
  formatDurationFromPeriods,
  getFrequencyLabel,
  getPaymentNoun,
} from '../lib/loanMath';
import { LoanCharts } from '../components/LoanCharts';
import { AmortisationTable } from '../components/AmortisationTable';
import { ScenarioComparison } from '../components/ScenarioComparison';
import { FaqAccordion } from '../components/FaqAccordion';
import { AdSlot } from '../components/AdSlot';
import { Link, useRouter } from '../components/Router';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const SCENARIOS_STORAGE_KEY = 'lc_saved_scenarios_v1';

const HOME_FAQS = [
  {
    question: 'How is a monthly loan payment calculated?',
    answer:
      'Fixed-rate loans use the standard amortisation formula: P = L × [r(1 + r)^n] / [(1 + r)^n − 1], where L is the loan principal, r is the periodic interest rate (annual rate divided by payments per year), and n is the total number of payments. When the interest rate is 0%, the payment is simply L divided by n.',
  },
  {
    question: 'How do extra payments reduce total loan interest?',
    answer:
      'Every extra dollar paid goes directly toward your remaining principal balance rather than interest. Because next period’s interest is calculated on the lower balance, extra payments trigger compounding interest savings and shorten your payoff timeline.',
  },
  {
    question: 'What is the difference between monthly, biweekly, and weekly payments?',
    answer:
      'Monthly schedules make 12 payments per year, biweekly schedules make 26 payments per year, and weekly schedules make 52 payments per year. More frequent payments lower the balance slightly sooner each month, trimming total interest slightly over the life of the loan.',
  },
  {
    question: 'Does this loan calculator store or send my financial data?',
    answer:
      'No. Every calculation runs completely inside your web browser with no backend server, no API key, and no account required. Your numbers are only saved locally if you choose to save scenarios or preferences, or encoded in the URL if you create a shareable link.',
  },
  {
    question: 'Why might my lender’s payment differ slightly from this calculator?',
    answer:
      'Lenders may use daily simple interest accrual based on actual calendar days, round each periodic payment differently, include origination or monthly servicing fees, or add escrow items such as property taxes and homeowners insurance on mortgages.',
  },
  {
    question: 'What is the difference between interest rate and APR?',
    answer:
      'The interest rate is the yearly cost of borrowing the principal alone. The Annual Percentage Rate (APR) includes both the interest rate and most mandatory lender fees (such as origination fees or discount points), giving a more complete picture when comparing offers.',
  },
];

function SliderTrackBackground(value: number, min: number, max: number): React.CSSProperties {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  return {
    background: `linear-gradient(to right, #047857 ${pct}%, #cbd5e1 ${pct}%)`,
  };
}

export function HomePage() {
  useDocumentMeta({
    title: 'Loan Calculator — Monthly Payment, Interest & Amortisation Online Free',
    description:
      'Free online loan calculator to estimate monthly, biweekly, or weekly payments, total interest, payoff date, extra payment savings, and full amortisation schedules with CSV export.',
    path: '/',
    ogType: 'website',
  });

  const { search } = useRouter();
  const [input, setInput] = useState<LoanInput>(() =>
    parseLoanFromSearch(search, DEFAULT_LOAN_INPUT)
  );
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [scenarios, setScenarios] = useState<LoanScenario[]>(() => {
    try {
      const raw = localStorage.getItem(SCENARIOS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(0, 3) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SCENARIOS_STORAGE_KEY, JSON.stringify(scenarios));
    } catch {
      // Ignore storage quota errors
    }
  }, [scenarios]);

  // Keep synced when navigating to a shared URL while already mounted
  useEffect(() => {
    if (search) {
      setInput((prev) => parseLoanFromSearch(search, prev));
    }
  }, [search]);

  const result = useMemo(() => calculateLoan(input), [input]);
  const currencyCfg = getCurrencyConfig(input.currency);
  const totalTermMonths = input.termYears * 12 + input.termMonths;
  const maxSliderAmount =
    input.currency === 'INR' || input.currency === 'PKR'
      ? 20_000_000
      : 1_000_000;
  const amountSliderStep =
    input.currency === 'INR' || input.currency === 'PKR' ? 50_000 : 1_000;

  const updateField = <K extends keyof LoanInput>(field: K, value: LoanInput[K]) => {
    setActivePreset(null);
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  const applyPreset = (presetId: string) => {
    const preset = LOAN_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePreset(presetId);
    setInput((prev) => ({
      ...prev,
      ...preset.input,
    }));
  };

  const handleReset = () => {
    setActivePreset(null);
    setInput(DEFAULT_LOAN_INPUT);
    window.history.replaceState({}, '', '/');
  };

  const handleTermSliderChange = (monthsTotal: number) => {
    setActivePreset(null);
    const years = Math.floor(monthsTotal / 12);
    const months = monthsTotal % 12;
    setInput((prev) => ({ ...prev, termYears: years, termMonths: months }));
  };

  const handleCopySummary = async () => {
    if (!result.valid) return;
    const summaryLines = [
      'Loan Calculator Summary',
      `Loan Amount: ${formatMoney(input.amount, input.currency)}`,
      `Annual Interest Rate: ${input.annualRate}%`,
      `Term: ${input.termYears} years ${input.termMonths} months`,
      `Frequency: ${getFrequencyLabel(input.frequency)}`,
      `${getFrequencyLabel(input.frequency)} Payment: ${formatMoney(result.periodicPayment, input.currency)}`,
      `Total Interest: ${formatMoney(result.totalInterest, input.currency)}`,
      `Total Cost: ${formatMoney(result.totalCost, input.currency)}`,
      `Payoff Date: ${result.payoffDisplayDate}`,
    ];
    if (result.interestSaved > 0.5) {
      summaryLines.push(
        `Interest Saved (Extra Payments): ${formatMoney(result.interestSaved, input.currency)}`
      );
      summaryLines.push(
        `Time Saved: ${formatDurationFromPeriods(result.periodsSaved, input.frequency)}`
      );
    }
    try {
      await navigator.clipboard.writeText(summaryLines.join('\n'));
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      // Clipboard API fallback ignored silently
    }
  };

  const handleShareLink = async () => {
    const qs = buildLoanSearchString(input);
    const shareUrl = `${window.location.origin}/?${qs}`;
    window.history.replaceState({}, '', `/?${qs}`);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    }
  };

  const handleSaveScenario = () => {
    if (!result.valid || scenarios.length >= 3) return;
    const label = activePreset
      ? `${LOAN_PRESETS.find((p) => p.id === activePreset)?.label ?? 'Loan'} (${input.annualRate}%)`
      : `Scenario ${scenarios.length + 1} (${input.termYears}y · ${input.annualRate}%)`;
    const newScenario: LoanScenario = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: label,
      input: { ...input },
    };
    setScenarios((prev) => [...prev, newScenario]);
    const el = document.getElementById('compare');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12">
      {/* Hero Header */}
      <section aria-labelledby="hero-heading" className="space-y-4">
        <div className="max-w-3xl">
          <h1
            id="hero-heading"
            className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-slate-900 dark:text-slate-100 leading-[1.12]"
          >
            Free Online Loan Calculator
          </h1>
          <p className="mt-3 text-base sm:text-[17px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            Calculate your exact monthly, biweekly, or weekly payment, total interest cost, payoff date, extra payment savings, and full amortisation schedule instantly—100% private in your browser.
          </p>
        </div>

        {/* Presets & Currency Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 no-print">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Loan presets">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
              Presets:
            </span>
            {LOAN_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  activePreset === preset.id
                    ? 'border-emerald-700 bg-emerald-700 text-white dark:border-emerald-500 dark:bg-emerald-600'
                    : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-emerald-600 dark:hover:border-emerald-500'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="currency-select"
              className="text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              Currency:
            </label>
            <select
              id="currency-select"
              value={input.currency}
              onChange={(e) => updateField('currency', e.target.value as CurrencyCode)}
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Main Calculator Grid */}
      <section aria-label="Loan calculation workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Inputs */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
          {/* Loan Amount */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="loan-amount"
                className="text-sm font-semibold text-slate-800 dark:text-slate-200"
              >
                Loan Amount
              </label>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {currencyCfg.code}
              </span>
            </div>
            <div className="relative">
              <span
                aria-hidden="true"
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-mono font-medium text-slate-500 dark:text-slate-400 pointer-events-none"
              >
                {currencyCfg.symbol}
              </span>
              <input
                id="loan-amount"
                type="number"
                min={1}
                max={100000000}
                step={amountSliderStep}
                value={input.amount === 0 ? '' : input.amount}
                onChange={(e) => updateField('amount', e.target.value === '' ? 0 : Number(e.target.value))}
                aria-invalid={Boolean(result.errors.amount)}
                aria-describedby={result.errors.amount ? 'amount-error' : undefined}
                className={`w-full ${currencyCfg.symbol.length > 1 ? 'pl-11' : 'pl-8'} pr-3.5 py-2.5 text-base font-mono font-semibold tabular-nums rounded-lg border bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500 ${
                  result.errors.amount
                    ? 'border-red-500 dark:border-red-400'
                    : 'border-slate-300 dark:border-slate-700'
                }`}
              />
            </div>
            <input
              type="range"
              min={1000}
              max={maxSliderAmount}
              step={amountSliderStep}
              value={Math.min(Math.max(input.amount, 1000), maxSliderAmount)}
              onChange={(e) => updateField('amount', Number(e.target.value))}
              aria-label="Loan amount slider"
              className="loan-slider mt-3 no-print"
              style={SliderTrackBackground(
                Math.min(Math.max(input.amount, 1000), maxSliderAmount),
                1000,
                maxSliderAmount
              )}
            />
            {result.errors.amount && (
              <p id="amount-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                {result.errors.amount}
              </p>
            )}
          </div>

          {/* Annual Interest Rate */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="annual-rate"
                className="text-sm font-semibold text-slate-800 dark:text-slate-200"
              >
                Annual Interest Rate (%)
              </label>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                APR / Fixed nominal
              </span>
            </div>
            <div className="relative">
              <input
                id="annual-rate"
                type="number"
                min={0}
                max={100}
                step={0.05}
                value={input.annualRate}
                onChange={(e) =>
                  updateField('annualRate', e.target.value === '' ? 0 : Number(e.target.value))
                }
                aria-invalid={Boolean(result.errors.annualRate)}
                aria-describedby={result.errors.annualRate ? 'rate-error' : undefined}
                className={`w-full pl-3.5 pr-9 py-2.5 text-base font-mono font-semibold tabular-nums rounded-lg border bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500 ${
                  result.errors.annualRate
                    ? 'border-red-500 dark:border-red-400'
                    : 'border-slate-300 dark:border-slate-700'
                }`}
              />
              <span
                aria-hidden="true"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-mono font-medium text-slate-500 dark:text-slate-400 pointer-events-none"
              >
                %
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={25}
              step={0.05}
              value={Math.min(Math.max(input.annualRate, 0), 25)}
              onChange={(e) => updateField('annualRate', Number(e.target.value))}
              aria-label="Annual interest rate slider"
              className="loan-slider mt-3 no-print"
              style={SliderTrackBackground(
                Math.min(Math.max(input.annualRate, 0), 25),
                0,
                25
              )}
            />
            {result.errors.annualRate && (
              <p id="rate-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                {result.errors.annualRate}
              </p>
            )}
          </div>

          {/* Term Years + Months */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Loan Term
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {totalTermMonths} total months
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="term-years" className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Years
                </label>
                <input
                  id="term-years"
                  type="number"
                  min={0}
                  max={50}
                  step={1}
                  value={input.termYears}
                  onChange={(e) =>
                    updateField('termYears', Math.max(0, Math.floor(Number(e.target.value) || 0)))
                  }
                  className="w-full px-3 py-2 text-base font-mono font-semibold tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
                />
              </div>
              <div>
                <label htmlFor="term-months" className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Months
                </label>
                <input
                  id="term-months"
                  type="number"
                  min={0}
                  max={11}
                  step={1}
                  value={input.termMonths}
                  onChange={(e) =>
                    updateField(
                      'termMonths',
                      Math.min(11, Math.max(0, Math.floor(Number(e.target.value) || 0)))
                    )
                  }
                  className="w-full px-3 py-2 text-base font-mono font-semibold tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
                />
              </div>
            </div>
            <input
              type="range"
              min={6}
              max={480}
              step={6}
              value={Math.min(Math.max(totalTermMonths, 6), 480)}
              onChange={(e) => handleTermSliderChange(Number(e.target.value))}
              aria-label="Loan term slider in months"
              className="loan-slider mt-3 no-print"
              style={SliderTrackBackground(
                Math.min(Math.max(totalTermMonths, 6), 480),
                6,
                480
              )}
            />
            {result.errors.term && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                {result.errors.term}
              </p>
            )}
          </div>

          {/* Frequency & Start Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                Payment Frequency
              </span>
              <div
                className="grid grid-cols-3 rounded-lg bg-slate-100 dark:bg-slate-800 p-1"
                role="tablist"
                aria-label="Payment frequency"
              >
                {(['monthly', 'biweekly', 'weekly'] as PaymentFrequency[]).map((freq) => (
                  <button
                    key={freq}
                    type="button"
                    role="tab"
                    aria-selected={input.frequency === freq}
                    onClick={() => updateField('frequency', freq)}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      input.frequency === freq
                        ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {getFrequencyLabel(freq)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label
                htmlFor="start-date"
                className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
              >
                Start Date
              </label>
              <input
                id="start-date"
                type="date"
                value={input.startDate}
                onChange={(e) => updateField('startDate', e.target.value)}
                className="w-full px-3 py-1.5 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
              />
              {result.errors.startDate && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                  {result.errors.startDate}
                </p>
              )}
            </div>
          </div>

          {/* Extra Payments Section */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Extra Payments (Optional)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-1">
                <label
                  htmlFor="extra-payment"
                  className="block text-xs text-slate-600 dark:text-slate-400 mb-1"
                >
                  Extra per period
                </label>
                <input
                  id="extra-payment"
                  type="number"
                  min={0}
                  step={50}
                  value={input.extraPayment}
                  onChange={(e) =>
                    updateField('extraPayment', Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
                />
              </div>
              <div>
                <label
                  htmlFor="oneoff-extra"
                  className="block text-xs text-slate-600 dark:text-slate-400 mb-1"
                >
                  One-off extra
                </label>
                <input
                  id="oneoff-extra"
                  type="number"
                  min={0}
                  step={500}
                  value={input.oneOffExtra}
                  onChange={(e) =>
                    updateField('oneOffExtra', Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
                />
              </div>
              <div>
                <label
                  htmlFor="oneoff-period"
                  className="block text-xs text-slate-600 dark:text-slate-400 mb-1"
                >
                  At payment #
                </label>
                <input
                  id="oneoff-period"
                  type="number"
                  min={1}
                  max={Math.max(1, result.originalPeriods || 600)}
                  step={1}
                  value={input.oneOffPeriod}
                  onChange={(e) =>
                    updateField('oneOffPeriod', Math.max(1, Math.floor(Number(e.target.value) || 1)))
                  }
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
                />
              </div>
            </div>
            {(result.errors.extraPayment || result.errors.oneOffExtra || result.errors.oneOffPeriod) && (
              <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                {result.errors.extraPayment || result.errors.oneOffExtra || result.errors.oneOffPeriod}
              </p>
            )}
          </div>
        </div>

        {/* Right: Results Summary */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="pb-6 border-b border-slate-200 dark:border-slate-800">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Estimated {getPaymentNoun(input.frequency)}
              </p>
              <p className="mt-2 text-4xl sm:text-5xl font-extrabold font-mono tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
                {result.valid ? formatMoney(result.periodicPayment, input.currency) : '—'}
              </p>
              {result.valid && input.frequency !== 'monthly' && (
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  Monthly equivalent: {formatMoney(result.monthlyEquivalent, input.currency)} / mo
                </p>
              )}
              {result.valid && (input.extraPayment > 0 || input.oneOffExtra > 0) && (
                <p className="mt-2 text-sm text-emerald-700 dark:text-emerald-400 font-medium">
                  Includes {formatMoney(input.extraPayment, input.currency, { decimals: 0 })} extra per period
                  {input.oneOffExtra > 0
                    ? ` + ${formatMoney(input.oneOffExtra, input.currency, { decimals: 0 })} one-off at payment #${input.oneOffPeriod}`
                    : ''}
                </p>
              )}
            </div>

            {/* Secondary Metrics Grid */}
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 py-6 border-b border-slate-200 dark:border-slate-800">
              <div>
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Principal
                </dt>
                <dd className="mt-1 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {result.valid ? formatMoney(input.amount, input.currency) : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Interest
                </dt>
                <dd className="mt-1 text-lg font-bold font-mono tabular-nums text-blue-700 dark:text-blue-400">
                  {result.valid ? formatMoney(result.totalInterest, input.currency) : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Cost of Loan
                </dt>
                <dd className="mt-1 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {result.valid ? formatMoney(result.totalCost, input.currency) : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Estimated Payoff Date
                </dt>
                <dd className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
                  {result.valid ? result.payoffDisplayDate : '—'}
                </dd>
                {result.valid && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {result.actualPeriods} payments ({formatDurationFromPeriods(result.actualPeriods, input.frequency)})
                  </p>
                )}
              </div>
            </dl>

            {/* Extra Payment Savings Banner */}
            <div className="py-5 border-b border-slate-200 dark:border-slate-800">
              {result.valid && result.interestSaved > 1 ? (
                <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                      Interest saved by extra payments
                    </p>
                    <p className="mt-0.5 text-2xl font-extrabold font-mono tabular-nums text-emerald-800 dark:text-emerald-300">
                      {formatMoney(result.interestSaved, input.currency)}
                    </p>
                  </div>
                  <div className="sm:text-right text-xs text-emerald-800 dark:text-emerald-300">
                    <p className="font-semibold">
                      Pay off {formatDurationFromPeriods(result.periodsSaved, input.frequency)} earlier
                    </p>
                    <p className="mt-0.5 opacity-90">
                      vs {result.baselinePayoffDisplayDate} baseline
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <span>
                    Want to see how fast you can clear this debt? Add an extra payment on the left to calculate exact interest and time savings.
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Utility Action Buttons */}
          <div className="pt-5 flex flex-wrap items-center gap-2.5 no-print">
            <button
              type="button"
              disabled={!result.valid}
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white disabled:opacity-45 transition-colors whitespace-nowrap"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Copy Summary
                </>
              )}
            </button>

            <button
              type="button"
              disabled={!result.valid}
              onClick={handleShareLink}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 transition-colors whitespace-nowrap"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  Link Copied
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Share Link
                </>
              )}
            </button>

            <button
              type="button"
              disabled={!result.valid || scenarios.length >= 3}
              onClick={handleSaveScenario}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-emerald-700/40 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 disabled:opacity-45 transition-colors whitespace-nowrap"
            >
              <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
              Save to Compare
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              Print
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap ml-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>
      </section>

      {/* AdSense-ready slot */}
      <AdSlot format="horizontal" label="Advertisement" />

      {/* Charts */}
      {result.valid && (
        <section aria-label="Loan breakdown and balance charts">
          <LoanCharts amount={input.amount} currency={input.currency} result={result} />
        </section>
      )}

      {/* Scenario Comparison */}
      <ScenarioComparison
        scenarios={scenarios}
        currentInput={input}
        onSaveCurrent={handleSaveScenario}
        onRemoveScenario={(id) => setScenarios((prev) => prev.filter((s) => s.id !== id))}
        onRenameScenario={(id, name) =>
          setScenarios((prev) => prev.map((s) => (s.id === id ? { ...s, name } : s)))
        }
        onLoadScenario={(loaded) => {
          setActivePreset(null);
          setInput({ ...loaded });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onClearAll={() => setScenarios([])}
      />

      {/* Full Amortisation Schedule */}
      {result.valid && (
        <AmortisationTable
          result={result}
          currency={input.currency}
          frequency={input.frequency}
          onPrint={handlePrint}
        />
      )}

      {/* How It Works & Formula Worked Example */}
      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4 border-t border-slate-200 dark:border-slate-800"
      >
        <div className="lg:col-span-6 space-y-4">
          <h2
            id="how-it-works-heading"
            className="text-2xl font-bold text-slate-900 dark:text-slate-100"
          >
            How This Loan Calculator Works
          </h2>
          <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
            This free loan calculator uses the standard fixed-rate amortisation formula trusted by banks, mortgage lenders, and credit unions worldwide. Each scheduled payment covers the interest accrued on your remaining balance for that period, with the rest reducing your loan principal.
          </p>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900 p-4 font-mono text-sm sm:text-base text-slate-900 dark:text-slate-100 overflow-x-auto">
            P = L × [ r(1 + r)<sup>n</sup> ] ÷ [ (1 + r)<sup>n</sup> − 1 ]
          </div>
          <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
            <li>
              <strong className="text-slate-900 dark:text-slate-100 font-mono">P</strong> — fixed periodic payment (monthly, biweekly, or weekly)
            </li>
            <li>
              <strong className="text-slate-900 dark:text-slate-100 font-mono">L</strong> — total principal borrowed
            </li>
            <li>
              <strong className="text-slate-900 dark:text-slate-100 font-mono">r</strong> — periodic interest rate (annual rate ÷ 12, 26, or 52)
            </li>
            <li>
              <strong className="text-slate-900 dark:text-slate-100 font-mono">n</strong> — total number of payments over the loan term
            </li>
          </ul>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            For 0% promotional loans, the formula simplifies to{' '}
            <span className="font-mono text-slate-900 dark:text-slate-100">P = L ÷ n</span>.
            Need the step-by-step math behind each term? Read our guide on{' '}
            <Link
              to="/blog/how-to-calculate-monthly-loan-payment"
              className="text-emerald-700 dark:text-emerald-400 font-medium underline underline-offset-4 hover:text-emerald-800 dark:hover:text-emerald-300"
            >
              how to calculate monthly loan payments
            </Link>
            .
          </p>
        </div>

        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-3">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Worked Example: $250,000 Fixed Loan
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Suppose you borrow <strong>$250,000</strong> at <strong>6.5%</strong> annual interest for <strong>30 years</strong> with monthly payments:
          </p>
          <ol className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-decimal pl-5 font-mono tabular-nums">
            <li>r = 0.065 ÷ 12 = 0.0054167 per month</li>
            <li>n = 30 × 12 = 360 monthly payments</li>
            <li>(1 + r)<sup>360</sup> ≈ 6.9918</li>
            <li>P = $250,000 × (0.0054167 × 6.9918) ÷ (6.9918 − 1)</li>
            <li className="font-bold text-emerald-700 dark:text-emerald-400">
              P = $1,580.17 / month
            </li>
          </ol>
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-300 space-y-1">
            <p>
              <strong>Month 1 interest:</strong> $250,000 × 0.0054167 = <span className="font-mono tabular-nums">$1,354.17</span> (leaving <span className="font-mono tabular-nums">$226.00</span> for principal).
            </p>
            <p>
              <strong>Total over 30 years:</strong> <span className="font-mono tabular-nums">$568,861.22</span> (<span className="font-mono tabular-nums">$318,861.22</span> in total interest).
            </p>
            <p>
              Adding just <strong>$200 extra per month</strong> saves <strong>$97,618 in interest</strong> and cuts <strong>7 years and 11 months</strong> off the loan.
            </p>
          </div>
        </div>
      </section>

      {/* SEO-rich Educational Overview */}
      <section aria-labelledby="seo-guide-heading" className="max-w-4xl space-y-4">
        <h2
          id="seo-guide-heading"
          className="text-2xl font-bold text-slate-900 dark:text-slate-100"
        >
          Plan Smarter Borrowing With an Amortising Loan Calculator
        </h2>
        <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
          Before signing a mortgage, car finance agreement, personal loan, or student loan consolidation, running the numbers with an independent loan calculator reveals the real cost behind the headline monthly payment. A lower monthly payment stretched across more years often hides tens of thousands of dollars in additional interest—and small extra principal contributions early in the loan can dramatically shorten your repayment schedule.
        </p>
        <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
          Use the scenario comparison tool above to test competing lender quotes side by side, switch between monthly, biweekly, and weekly payment cadences, and export your complete amortisation table to CSV for spreadsheets or budget planning. To go deeper on interest mechanics, APR comparisons, and debt-payoff strategies, explore our{' '}
          <Link
            to="/blog"
            className="text-emerald-700 dark:text-emerald-400 font-medium underline underline-offset-4 hover:text-emerald-800 dark:hover:text-emerald-300"
          >
            complete library of 10 in-depth loan guides
          </Link>
          —including{' '}
          <Link
            to="/blog/amortisation-schedule-explained"
            className="text-emerald-700 dark:text-emerald-400 font-medium underline underline-offset-4"
          >
            amortisation schedules explained
          </Link>
          ,{' '}
          <Link
            to="/blog/how-extra-payments-save-interest"
            className="text-emerald-700 dark:text-emerald-400 font-medium underline underline-offset-4"
          >
            how extra payments save interest
          </Link>
          , and{' '}
          <Link
            to="/blog/common-loan-calculator-mistakes"
            className="text-emerald-700 dark:text-emerald-400 font-medium underline underline-offset-4"
          >
            common loan calculator mistakes
          </Link>
          .
        </p>
      </section>

      {/* FAQ Section */}
      <section aria-label="Frequently Asked Questions" className="max-w-4xl">
        <FaqAccordion items={HOME_FAQS} heading="Frequently Asked Questions" />
      </section>
    </div>
  );
}
