import {
  LoanCalculationResult,
  LoanInput,
  PaymentFrequency,
  ScheduleRow,
  YearlyScheduleRow,
} from '../types/loan';

export const PERIODS_PER_YEAR: Record<PaymentFrequency, number> = {
  monthly: 12,
  biweekly: 26,
  weekly: 52,
};

export function getFrequencyLabel(freq: PaymentFrequency): string {
  switch (freq) {
    case 'biweekly':
      return 'Biweekly';
    case 'weekly':
      return 'Weekly';
    default:
      return 'Monthly';
  }
}

export function getPaymentNoun(freq: PaymentFrequency): string {
  switch (freq) {
    case 'biweekly':
      return 'biweekly payment';
    case 'weekly':
      return 'weekly payment';
    default:
      return 'monthly payment';
  }
}

function parseIsoDate(iso: string): Date {
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  }
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatShortDate(d: Date): string {
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatMonthYear(d: Date): string {
  return d.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

function addPeriods(base: Date, index: number, frequency: PaymentFrequency): Date {
  if (frequency === 'monthly') {
    const targetMonth = base.getMonth() + index;
    const targetYear = base.getFullYear() + Math.floor(targetMonth / 12);
    const normalizedMonth = ((targetMonth % 12) + 12) % 12;
    const lastDay = new Date(targetYear, normalizedMonth + 1, 0).getDate();
    const day = Math.min(base.getDate(), lastDay);
    return new Date(targetYear, normalizedMonth, day);
  }
  const days = frequency === 'biweekly' ? index * 14 : index * 7;
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

export function validateLoanInput(input: LoanInput): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    errors.amount = 'Enter a loan amount greater than 0.';
  } else if (input.amount > 100_000_000) {
    errors.amount = 'Loan amount cannot exceed 100,000,000.';
  }

  if (!Number.isFinite(input.annualRate) || input.annualRate < 0) {
    errors.annualRate = 'Interest rate cannot be negative.';
  } else if (input.annualRate > 100) {
    errors.annualRate = 'Interest rate must be 100% or lower.';
  }

  const totalMonths = (input.termYears || 0) * 12 + (input.termMonths || 0);
  if (
    !Number.isFinite(input.termYears) ||
    !Number.isFinite(input.termMonths) ||
    input.termYears < 0 ||
    input.termMonths < 0
  ) {
    errors.term = 'Loan term years and months cannot be negative.';
  } else if (totalMonths <= 0) {
    errors.term = 'Loan term must be at least 1 month.';
  } else if (totalMonths > 600) {
    errors.term = 'Loan term cannot exceed 50 years (600 months).';
  }

  if (!Number.isFinite(input.extraPayment) || input.extraPayment < 0) {
    errors.extraPayment = 'Extra payment cannot be negative.';
  }

  if (!Number.isFinite(input.oneOffExtra) || input.oneOffExtra < 0) {
    errors.oneOffExtra = 'One-off extra payment cannot be negative.';
  }

  if (!Number.isFinite(input.oneOffPeriod) || input.oneOffPeriod < 1) {
    errors.oneOffPeriod = 'One-off payment period must be 1 or greater.';
  }

  if (!input.startDate || Number.isNaN(parseIsoDate(input.startDate).getTime())) {
    errors.startDate = 'Please select a valid start date.';
  }

  return errors;
}

export function computePeriodicPayment(
  principal: number,
  annualRatePercent: number,
  totalPeriods: number,
  periodsPerYear: number
): number {
  if (principal <= 0 || totalPeriods <= 0) return 0;
  const r = annualRatePercent / 100 / periodsPerYear;
  if (r === 0) return principal / totalPeriods;
  const factor = Math.pow(1 + r, totalPeriods);
  return (principal * (r * factor)) / (factor - 1);
}

function buildSchedule(
  input: LoanInput,
  scheduledPayment: number,
  originalPeriods: number,
  periodsPerYear: number,
  includeExtras: boolean
): {
  schedule: ScheduleRow[];
  totalInterest: number;
  totalExtra: number;
} {
  const start = parseIsoDate(input.startDate);
  const r = input.annualRate / 100 / periodsPerYear;
  let balance = input.amount;
  let cumulativeInterest = 0;
  let cumulativePrincipal = 0;
  let totalExtra = 0;
  const schedule: ScheduleRow[] = [];

  // Safety ceiling prevents infinite loop for unexpected inputs
  const maxPeriods = originalPeriods + 12;

  for (let period = 1; period <= maxPeriods && balance > 0.005; period++) {
    const paymentDate = addPeriods(start, period, input.frequency);
    const interest = balance * r;
    const basePrincipal = Math.min(balance, Math.max(0, scheduledPayment - interest));
    const remainingAfterBase = Math.max(0, balance - basePrincipal);

    let extra = 0;
    if (includeExtras && remainingAfterBase > 0) {
      const recurring = Math.max(0, input.extraPayment);
      const oneOff = period === Math.round(input.oneOffPeriod) ? Math.max(0, input.oneOffExtra) : 0;
      extra = Math.min(remainingAfterBase, recurring + oneOff);
    }

    let principal = basePrincipal + extra;
    // Clear sub-cent residual on final scheduled period
    if (balance - principal < 0.01) {
      principal = balance;
      extra = Math.max(0, principal - basePrincipal);
    }

    const totalOutflow = principal + interest;
    balance = Math.max(0, balance - principal);
    cumulativeInterest += interest;
    cumulativePrincipal += principal;
    totalExtra += extra;

    schedule.push({
      period,
      date: toIsoDate(paymentDate),
      displayDate: formatShortDate(paymentDate),
      year: paymentDate.getFullYear(),
      payment: totalOutflow,
      scheduledPayment: Math.min(scheduledPayment, basePrincipal + interest),
      principal,
      interest,
      extra,
      endingBalance: balance,
      cumulativeInterest,
      cumulativePrincipal,
    });
  }

  return {
    schedule,
    totalInterest: cumulativeInterest,
    totalExtra,
  };
}

function groupByYear(schedule: ScheduleRow[]): YearlyScheduleRow[] {
  const map = new Map<number, YearlyScheduleRow>();
  const dateRanges = new Map<number, { first: string; last: string }>();

  for (const row of schedule) {
    const existing = map.get(row.year);
    const monthLabel = row.displayDate.split(' ')[0];
    if (!existing) {
      map.set(row.year, {
        year: row.year,
        periodStart: row.period,
        periodEnd: row.period,
        paymentsCount: 1,
        dateRange: monthLabel,
        payment: row.payment,
        principal: row.principal,
        interest: row.interest,
        extra: row.extra,
        endingBalance: row.endingBalance,
      });
      dateRanges.set(row.year, { first: monthLabel, last: monthLabel });
    } else {
      existing.periodEnd = row.period;
      existing.paymentsCount += 1;
      existing.payment += row.payment;
      existing.principal += row.principal;
      existing.interest += row.interest;
      existing.extra += row.extra;
      existing.endingBalance = row.endingBalance;
      const range = dateRanges.get(row.year)!;
      range.last = monthLabel;
      existing.dateRange =
        range.first === range.last ? range.first : `${range.first}–${range.last}`;
    }
  }

  return Array.from(map.values());
}

export function calculateLoan(input: LoanInput): LoanCalculationResult {
  const errors = validateLoanInput(input);
  const periodsPerYear = PERIODS_PER_YEAR[input.frequency];

  if (Object.keys(errors).length > 0) {
    return {
      valid: false,
      errors,
      periodicPayment: 0,
      monthlyEquivalent: 0,
      periodsPerYear,
      originalPeriods: 0,
      actualPeriods: 0,
      totalInterest: 0,
      baselineTotalInterest: 0,
      interestSaved: 0,
      totalCost: 0,
      baselineTotalCost: 0,
      totalExtraPaid: 0,
      payoffDate: input.startDate,
      payoffDisplayDate: '—',
      baselinePayoffDisplayDate: '—',
      periodsSaved: 0,
      schedule: [],
      baselineSchedule: [],
      yearlySchedule: [],
    };
  }

  const totalMonths = input.termYears * 12 + input.termMonths;
  const originalPeriods = Math.max(
    1,
    Math.round((totalMonths / 12) * periodsPerYear)
  );

  const periodicPayment = computePeriodicPayment(
    input.amount,
    input.annualRate,
    originalPeriods,
    periodsPerYear
  );

  const baseline = buildSchedule(
    input,
    periodicPayment,
    originalPeriods,
    periodsPerYear,
    false
  );
  const hasExtras = input.extraPayment > 0 || input.oneOffExtra > 0;
  const withExtras = hasExtras
    ? buildSchedule(input, periodicPayment, originalPeriods, periodsPerYear, true)
    : baseline;

  const actualPeriods = withExtras.schedule.length;
  const periodsSaved = Math.max(0, baseline.schedule.length - actualPeriods);
  const interestSaved = Math.max(0, baseline.totalInterest - withExtras.totalInterest);

  const lastRow = withExtras.schedule[withExtras.schedule.length - 1];
  const lastBaselineRow = baseline.schedule[baseline.schedule.length - 1];
  const payoffDate = lastRow ? lastRow.date : input.startDate;
  const payoffDisplayDate = lastRow
    ? formatMonthYear(parseIsoDate(lastRow.date))
    : '—';
  const baselinePayoffDisplayDate = lastBaselineRow
    ? formatMonthYear(parseIsoDate(lastBaselineRow.date))
    : '—';

  return {
    valid: true,
    errors: {},
    periodicPayment,
    monthlyEquivalent: (periodicPayment * periodsPerYear) / 12,
    periodsPerYear,
    originalPeriods: baseline.schedule.length,
    actualPeriods,
    totalInterest: withExtras.totalInterest,
    baselineTotalInterest: baseline.totalInterest,
    interestSaved,
    totalCost: input.amount + withExtras.totalInterest,
    baselineTotalCost: input.amount + baseline.totalInterest,
    totalExtraPaid: withExtras.totalExtra,
    payoffDate,
    payoffDisplayDate,
    baselinePayoffDisplayDate,
    periodsSaved,
    schedule: withExtras.schedule,
    baselineSchedule: baseline.schedule,
    yearlySchedule: groupByYear(withExtras.schedule),
  };
}

export function formatDurationFromPeriods(
  periods: number,
  frequency: PaymentFrequency
): string {
  if (periods <= 0) return '0 months';
  const perYear = PERIODS_PER_YEAR[frequency];
  const totalMonths = Math.round((periods / perYear) * 12);
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  if (frequency === 'monthly' || totalMonths >= 12) {
    const parts: string[] = [];
    if (years > 0) parts.push(`${years} ${years === 1 ? 'yr' : 'yrs'}`);
    if (months > 0) parts.push(`${months} ${months === 1 ? 'mo' : 'mos'}`);
    return parts.join(' ') || `${periods} payments`;
  }

  return `${periods} ${frequency === 'biweekly' ? 'biweekly' : 'weekly'} ${
    periods === 1 ? 'payment' : 'payments'
  }`;
}

export function generateScheduleCsv(
  schedule: ScheduleRow[],
  currencySymbol: string
): string {
  const header = [
    'Period',
    'Date',
    `Payment (${currencySymbol})`,
    `Principal (${currencySymbol})`,
    `Interest (${currencySymbol})`,
    `Extra (${currencySymbol})`,
    `Ending Balance (${currencySymbol})`,
  ];

  const rows = schedule.map((row) =>
    [
      row.period,
      row.date,
      row.payment.toFixed(2),
      row.principal.toFixed(2),
      row.interest.toFixed(2),
      row.extra.toFixed(2),
      row.endingBalance.toFixed(2),
    ].join(',')
  );

  return [header.join(','), ...rows].join('\n');
}
