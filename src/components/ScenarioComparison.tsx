import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import { LoanInput, LoanScenario } from '../types/loan';
import { calculateLoan, getFrequencyLabel } from '../lib/loanMath';
import { formatMoney } from '../lib/format';

interface ScenarioComparisonProps {
  scenarios: LoanScenario[];
  currentInput: LoanInput;
  onSaveCurrent: () => void;
  onRemoveScenario: (id: string) => void;
  onRenameScenario: (id: string, name: string) => void;
  onLoadScenario: (input: LoanInput) => void;
  onClearAll: () => void;
}

export function ScenarioComparison({
  scenarios,
  currentInput,
  onSaveCurrent,
  onRemoveScenario,
  onRenameScenario,
  onLoadScenario,
  onClearAll,
}: ScenarioComparisonProps) {
  const canAddMore = scenarios.length < 3;

  const computed = scenarios.map((s) => ({
    scenario: s,
    result: calculateLoan(s.input),
  }));

  const validTotals = computed
    .filter((item) => item.result.valid)
    .map((item) => item.result.totalCost);
  const minTotalCost = validTotals.length > 0 ? Math.min(...validTotals) : null;

  return (
    <section
      id="compare"
      aria-labelledby="compare-heading"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2
            id="compare-heading"
            className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100"
          >
            Compare Up to 3 Loan Scenarios
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Save different rates, terms, or extra payment plans side by side to see total cost differences.
          </p>
        </div>

        <div className="flex items-center gap-2 no-print shrink-0">
          {scenarios.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              Clear All
            </button>
          )}
          <button
            type="button"
            disabled={!canAddMore}
            onClick={onSaveCurrent}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-700 dark:bg-emerald-600 text-white hover:bg-emerald-800 dark:hover:bg-emerald-500 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            {canAddMore
              ? `Save Current (${scenarios.length}/3)`
              : 'Max 3 Scenarios'}
          </button>
        </div>
      </div>

      {scenarios.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No saved scenarios yet
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
            Adjust the calculator above—for example a 30-year vs 15-year term—and click{' '}
            <strong className="font-semibold text-slate-700 dark:text-slate-200">
              Save Current
            </strong>{' '}
            to compare up to three loan offers side by side.
          </p>
          <p className="mt-3 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            Active input: {formatMoney(currentInput.amount, currentInput.currency, { decimals: 0 })} at {currentInput.annualRate}% for {currentInput.termYears}y {currentInput.termMonths > 0 ? `${currentInput.termMonths}m` : ''}
          </p>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th scope="col" className="py-3 pr-4 text-xs font-semibold text-slate-500 dark:text-slate-400 w-44">
                  Metric
                </th>
                {computed.map(({ scenario, result }) => {
                  const isLowest =
                    scenarios.length > 1 &&
                    minTotalCost !== null &&
                    result.valid &&
                    Math.abs(result.totalCost - minTotalCost) < 0.01;
                  return (
                    <th
                      key={scenario.id}
                      scope="col"
                      className="py-3 px-4 min-w-[200px] align-top"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <input
                            type="text"
                            value={scenario.name}
                            onChange={(e) =>
                              onRenameScenario(scenario.id, e.target.value)
                            }
                            aria-label={`Rename ${scenario.name}`}
                            className="w-full font-display font-bold text-sm text-slate-900 dark:text-slate-100 bg-transparent border-b border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-emerald-600 focus:outline-none pb-0.5 truncate"
                          />
                          {isLowest && (
                            <span className="block mt-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                              Lowest total cost
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 no-print shrink-0">
                          <button
                            type="button"
                            onClick={() => onLoadScenario(scenario.input)}
                            title="Load into calculator"
                            aria-label={`Load ${scenario.name} into calculator`}
                            className="p-1 text-slate-500 hover:text-emerald-700 dark:text-slate-400 dark:hover:text-emerald-400 transition-colors"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveScenario(scenario.id)}
                            title="Remove scenario"
                            aria-label={`Remove ${scenario.name}`}
                            className="p-1 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[13px]">
              <tr>
                <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">Loan Amount</td>
                {computed.map(({ scenario }) => (
                  <td key={scenario.id} className="py-2.5 px-4 font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatMoney(scenario.input.amount, scenario.input.currency, { decimals: 0 })}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">Interest Rate</td>
                {computed.map(({ scenario }) => (
                  <td key={scenario.id} className="py-2.5 px-4 font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {scenario.input.annualRate.toFixed(2)}%
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">Term &amp; Frequency</td>
                {computed.map(({ scenario }) => (
                  <td key={scenario.id} className="py-2.5 px-4 text-slate-900 dark:text-slate-100">
                    {scenario.input.termYears}y {scenario.input.termMonths > 0 ? `${scenario.input.termMonths}m` : ''} · {getFrequencyLabel(scenario.input.frequency)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">Extra / One-off</td>
                {computed.map(({ scenario }) => (
                  <td key={scenario.id} className="py-2.5 px-4 font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatMoney(scenario.input.extraPayment, scenario.input.currency, { decimals: 0 })} / {formatMoney(scenario.input.oneOffExtra, scenario.input.currency, { decimals: 0 })}
                  </td>
                ))}
              </tr>
              <tr className="bg-slate-50/70 dark:bg-slate-800/40 font-semibold">
                <td className="py-3 pr-4 text-slate-900 dark:text-slate-100">Periodic Payment</td>
                {computed.map(({ scenario, result }) => (
                  <td key={scenario.id} className="py-3 px-4 font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatMoney(result.periodicPayment, scenario.input.currency)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">Total Interest</td>
                {computed.map(({ scenario, result }) => (
                  <td key={scenario.id} className="py-2.5 px-4 font-mono tabular-nums text-blue-700 dark:text-blue-400">
                    {formatMoney(result.totalInterest, scenario.input.currency)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">Total Cost</td>
                {computed.map(({ scenario, result }) => {
                  const delta =
                    minTotalCost !== null && result.valid
                      ? result.totalCost - minTotalCost
                      : 0;
                  return (
                    <td key={scenario.id} className="py-2.5 px-4 font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      <span className="font-semibold">
                        {formatMoney(result.totalCost, scenario.input.currency)}
                      </span>
                      {scenarios.length > 1 && delta > 1 && (
                        <span className="block text-[11px] font-sans text-slate-500 dark:text-slate-400">
                          +{formatMoney(delta, scenario.input.currency, { decimals: 0 })} vs lowest
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">Payoff Date</td>
                {computed.map(({ scenario, result }) => (
                  <td key={scenario.id} className="py-2.5 px-4 text-slate-900 dark:text-slate-100">
                    {result.payoffDisplayDate}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
