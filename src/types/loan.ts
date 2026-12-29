export type PaymentFrequency = 'monthly' | 'biweekly' | 'weekly';

export type CurrencyCode = 'USD' | 'GBP' | 'EUR' | 'INR' | 'PKR';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
}

export const CURRENCIES: CurrencyConfig[] = [
  { code: 'USD', symbol: '$', label: '$ USD', locale: 'en-US' },
  { code: 'GBP', symbol: '£', label: '£ GBP', locale: 'en-GB' },
  { code: 'EUR', symbol: '€', label: '€ EUR', locale: 'de-DE' },
  { code: 'INR', symbol: '₹', label: '₹ INR', locale: 'en-IN' },
  { code: 'PKR', symbol: 'Rs', label: 'Rs PKR', locale: 'en-PK' },
];

export interface LoanInput {
  amount: number;
  annualRate: number;
  termYears: number;
  termMonths: number;
  startDate: string; // YYYY-MM-DD
  extraPayment: number;
  oneOffExtra: number;
  oneOffPeriod: number;
  frequency: PaymentFrequency;
  currency: CurrencyCode;
}

export interface ScheduleRow {
  period: number;
  date: string; // YYYY-MM-DD
  displayDate: string;
  year: number;
  payment: number; // total cash outflow (scheduled + extra)
  scheduledPayment: number;
  principal: number; // total principal paid (scheduled principal + extra)
  interest: number;
  extra: number;
  endingBalance: number;
  cumulativeInterest: number;
  cumulativePrincipal: number;
}

export interface YearlyScheduleRow {
  year: number;
  periodStart: number;
  periodEnd: number;
  paymentsCount: number;
  dateRange: string;
  payment: number;
  principal: number;
  interest: number;
  extra: number;
  endingBalance: number;
}

export interface LoanCalculationResult {
  valid: boolean;
  errors: Record<string, string>;
  periodicPayment: number;
  monthlyEquivalent: number;
  periodsPerYear: number;
  originalPeriods: number;
  actualPeriods: number;
  totalInterest: number;
  baselineTotalInterest: number;
  interestSaved: number;
  totalCost: number;
  baselineTotalCost: number;
  totalExtraPaid: number;
  payoffDate: string;
  payoffDisplayDate: string;
  baselinePayoffDisplayDate: string;
  periodsSaved: number;
  schedule: ScheduleRow[];
  baselineSchedule: ScheduleRow[];
  yearlySchedule: YearlyScheduleRow[];
}

export interface LoanScenario {
  id: string;
  name: string;
  input: LoanInput;
}

export interface LoanPreset {
  id: string;
  label: string;
  description: string;
  input: Partial<LoanInput>;
}

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogSection {
  id: string;
  heading: string;
  paragraphs: string[];
  subheadings?: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
  bullets?: string[];
  table?: {
    headers: string[];
    rows: string[][];
    caption?: string;
  };
  formula?: {
    expression: string;
    notes: string;
  };
  callout?: {
    title: string;
    body: string;
  };
}

export interface BlogArticle {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  category: string;
  readTime: string;
  publishedDate: string;
  updatedDate: string;
  excerpt: string;
  keyTakeaways: string[];
  sections: BlogSection[];
  faqs: BlogFaqItem[];
  relatedSlugs: string[];
}
