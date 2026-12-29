import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Printer, Search } from 'lucide-react';
import { CurrencyCode, LoanCalculationResult, PaymentFrequency } from '../types/loan';
import { formatMoney, getCurrencyConfig } from '../lib/format';
import { generateScheduleCsv, getFrequencyLabel } from '../lib/loanMath';

interface AmortisationTableProps {
  result: LoanCalculationResult;
  currency: CurrencyCode;
  frequency: PaymentFrequency;
  onPrint: () => void;
}

const PAGE_SIZE = 24;

export function AmortisationTable({
  result,
  currency,
  frequency,
  onPrint,
}: AmortisationTableProps) {
  const [groupByYear, setGroupByYear] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);

  const currencySymbol = getCurrencyConfig(currency).symbol;

  const filteredPeriodic = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return result.schedule;
    return result.schedule.filter(
      (r) =>
        String(r.period) === q ||
        r.displayDate.toLowerCase().includes(q) ||
        r.date.includes(q) ||
        String(r.year).includes(q)
    );
  }, [result.schedule, searchQuery]);

  const filteredYearly = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return result.yearlySchedule;
    return result.yearlySchedule.filter(
      (r) =>
        String(r.year).includes(q) ||
        r.dateRange.toLowerCase().includes(q)
    );
  }, [result.yearlySchedule, searchQuery]);

  const totalItems = groupByYear ? filteredYearly.length : filteredPeriodic.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const visiblePeriodic = showAll
    ? filteredPeriodic
    : filteredPeriodic.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const visibleYearly = showAll
    ? filteredYearly
    : filteredYearly.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleDownloadCsv = () => {
    const csv = generateScheduleCsv(result.schedule, currencySymbol);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `amortisation-schedule-${frequency}-${result.payoffDate}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="schedule"
      aria-labelledby="schedule-heading"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
    >
      {/* Toolbar */}
      <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2
            id="schedule-heading"
            className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100"
          >
            Amortisation Schedule
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            {result.actualPeriods} {getFrequencyLabel(frequency).toLowerCase()} payments across{' '}
            {result.yearlySchedule.length} calendar{' '}
            {result.yearlySchedule.length === 1 ? 'year' : 'years'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 no-print">
          {/* Group Toggle */}
          <div
            className="inline-flex items-center rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5"
            role="tablist"
            aria-label="Schedule grouping"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!groupByYear}
              onClick={() => {
                setGroupByYear(false);
                setPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                !groupByYear
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {getFrequencyLabel(frequency)}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={groupByYear}
              onClick={() => {
                setGroupByYear(true);
                setPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                groupByYear
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Yearly
            </button>
          </div>

          {/* Search input */}
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Filter year or #..."
              aria-label="Filter amortisation schedule by year or period"
              className="w-36 sm:w-40 pl-8 pr-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
            />
          </div>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Download CSV
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            Print
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto max-h-[540px] print:max-h-none">
        <table className="w-full text-left border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-800/95 text-xs font-semibold text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th scope="col" className="py-3 px-4 whitespace-nowrap">
                {groupByYear ? 'Year' : 'Period'}
              </th>
              <th scope="col" className="py-3 px-4 whitespace-nowrap">
                {groupByYear ? 'Months' : 'Date'}
              </th>
              <th scope="col" className="py-3 px-4 text-right whitespace-nowrap">
                Payment
              </th>
              <th scope="col" className="py-3 px-4 text-right whitespace-nowrap">
                Principal
              </th>
              <th scope="col" className="py-3 px-4 text-right whitespace-nowrap">
                Interest
              </th>
              <th scope="col" className="py-3 px-4 text-right whitespace-nowrap">
                Extra
              </th>
              <th scope="col" className="py-3 px-4 text-right whitespace-nowrap">
                Balance
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono tabular-nums text-[13px]">
            {groupByYear ? (
              visibleYearly.length > 0 ? (
                visibleYearly.map((row) => (
                  <tr
                    key={row.year}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.year}
                      <span className="ml-2 text-[11px] font-sans font-normal text-slate-500 dark:text-slate-400">
                        ({row.paymentsCount} pmts)
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-sans text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {row.dateRange}
                    </td>
                    <td className="py-2.5 px-4 text-right text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {formatMoney(row.payment, currency)}
                    </td>
                    <td className="py-2.5 px-4 text-right text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                      {formatMoney(row.principal, currency)}
                    </td>
                    <td className="py-2.5 px-4 text-right text-blue-700 dark:text-blue-400 whitespace-nowrap">
                      {formatMoney(row.interest, currency)}
                    </td>
                    <td className="py-2.5 px-4 text-right text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {row.extra > 0 ? formatMoney(row.extra, currency) : '—'}
                    </td>
                    <td className="py-2.5 px-4 text-right font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {formatMoney(row.endingBalance, currency)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 px-4 text-center font-sans text-slate-500 dark:text-slate-400">
                    No yearly rows match "{searchQuery}".
                  </td>
                </tr>
              )
            ) : visiblePeriodic.length > 0 ? (
              visiblePeriodic.map((row) => (
                <tr
                  key={row.period}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {row.period}
                  </td>
                  <td className="py-2.5 px-4 font-sans text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {row.displayDate}
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {formatMoney(row.payment, currency)}
                  </td>
                  <td className="py-2.5 px-4 text-right text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                    {formatMoney(row.principal, currency)}
                  </td>
                  <td className="py-2.5 px-4 text-right text-blue-700 dark:text-blue-400 whitespace-nowrap">
                    {formatMoney(row.interest, currency)}
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {row.extra > 0 ? formatMoney(row.extra, currency) : '—'}
                  </td>
                  <td className="py-2.5 px-4 text-right font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {formatMoney(row.endingBalance, currency)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="py-8 px-4 text-center font-sans text-slate-500 dark:text-slate-400">
                  No schedule rows match "{searchQuery}".
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalItems > PAGE_SIZE && (
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3 text-xs no-print">
          <div className="text-slate-600 dark:text-slate-400 tabular-nums">
            {showAll
              ? `Showing all ${totalItems} rows`
              : `Showing ${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(
                  safePage * PAGE_SIZE,
                  totalItems
                )} of ${totalItems} rows`}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {showAll ? 'Paginate' : 'Show All'}
            </button>
            {!showAll && (
              <>
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous page"
                  className="p-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Next page"
                  className="p-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
