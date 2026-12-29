import React, { useMemo, useState } from 'react';
import { CurrencyCode, LoanCalculationResult, ScheduleRow } from '../types/loan';
import { formatMoney } from '../lib/format';

interface LoanChartsProps {
  amount: number;
  currency: CurrencyCode;
  result: LoanCalculationResult;
}

function sampleSeries(rows: ScheduleRow[], maxPoints: number): ScheduleRow[] {
  if (rows.length <= maxPoints) return rows;
  const out: ScheduleRow[] = [rows[0]];
  const step = (rows.length - 1) / (maxPoints - 1);
  for (let i = 1; i < maxPoints - 1; i++) {
    out.push(rows[Math.round(i * step)]);
  }
  out.push(rows[rows.length - 1]);
  return out;
}

export function LoanCharts({ amount, currency, result }: LoanChartsProps) {
  const [breakdownView, setBreakdownView] = useState<'donut' | 'bar'>('donut');
  const [hoveredSegment, setHoveredSegment] = useState<'principal' | 'interest' | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const principal = Math.max(0, amount);
  const interest = Math.max(0, result.totalInterest);
  const total = Math.max(1, principal + interest);
  const principalPct = (principal / total) * 100;
  const interestPct = (interest / total) * 100;

  // Donut SVG math
  const radius = 72;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;
  const principalDash = (principalPct / 100) * circumference;
  const interestDash = (interestPct / 100) * circumference;

  const hasSavings = result.interestSaved > 1 && result.baselineSchedule.length > 0;

  const chartSeries = useMemo(() => {
    const active = sampleSeries(result.schedule, 80);
    const baseline = hasSavings ? sampleSeries(result.baselineSchedule, 80) : [];
    const maxPeriod = Math.max(
      result.schedule[result.schedule.length - 1]?.period ?? 1,
      result.baselineSchedule[result.baselineSchedule.length - 1]?.period ?? 1
    );
    return { active, baseline, maxPeriod };
  }, [result.schedule, result.baselineSchedule, hasSavings]);

  // SVG viewport for balance over time
  const vbW = 640;
  const vbH = 270;
  const padL = 68;
  const padR = 20;
  const padT = 18;
  const padB = 38;
  const plotW = vbW - padL - padR;
  const plotH = vbH - padT - padB;

  const xForPeriod = (period: number) =>
    padL + (period / Math.max(1, chartSeries.maxPeriod)) * plotW;
  const yForBalance = (balance: number) =>
    padT + (1 - Math.max(0, balance) / Math.max(1, amount)) * plotH;

  const activePoints = useMemo(() => {
    const pts: Array<{ x: number; y: number; row?: ScheduleRow; balance: number }> = [
      { x: xForPeriod(0), y: yForBalance(amount), balance: amount },
    ];
    for (const r of chartSeries.active) {
      pts.push({ x: xForPeriod(r.period), y: yForBalance(r.endingBalance), row: r, balance: r.endingBalance });
    }
    return pts;
  }, [chartSeries.active, chartSeries.maxPeriod, amount]);

  const baselinePoints = useMemo(() => {
    if (!hasSavings) return [];
    const pts: Array<{ x: number; y: number }> = [{ x: xForPeriod(0), y: yForBalance(amount) }];
    for (const r of chartSeries.baseline) {
      pts.push({ x: xForPeriod(r.period), y: yForBalance(r.endingBalance) });
    }
    return pts;
  }, [chartSeries.baseline, chartSeries.maxPeriod, amount, hasSavings]);

  const activePath = activePoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    activePoints.length > 1
      ? `${activePath} L${activePoints[activePoints.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)} L${padL.toFixed(1)},${(padT + plotH).toFixed(1)} Z`
      : '';

  const baselinePath = baselinePoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const xTickFractions = [0, 0.25, 0.5, 0.75, 1];

  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * vbW;
    if (relX < padL || relX > vbW - padR || activePoints.length === 0) {
      setHoverIndex(null);
      return;
    }
    let closest = 0;
    let minDist = Infinity;
    for (let i = 0; i < activePoints.length; i++) {
      const dist = Math.abs(activePoints[i].x - relX);
      if (dist < minDist) {
        minDist = dist;
        closest = i;
      }
    }
    setHoverIndex(closest);
  };

  const activeHover = hoverIndex !== null ? activePoints[hoverIndex] : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Principal vs Interest Card */}
      <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col print-break-inside-avoid">
        <div className="flex items-center justify-between gap-3 mb-5">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Principal vs Interest
          </h3>
          <div
            className="inline-flex items-center rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 no-print"
            role="tablist"
            aria-label="Chart display mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={breakdownView === 'donut'}
              onClick={() => setBreakdownView('donut')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                breakdownView === 'donut'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Donut
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={breakdownView === 'bar'}
              onClick={() => setBreakdownView('bar')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                breakdownView === 'bar'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Bar
            </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-center">
          {breakdownView === 'donut' ? (
            <div className="relative mx-auto w-[196px] h-[196px] flex items-center justify-center">
              <svg
                viewBox="0 0 200 200"
                className="w-full h-full -rotate-90"
                role="img"
                aria-label={`Principal ${principalPct.toFixed(1)}% vs Interest ${interestPct.toFixed(1)}%`}
              >
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={strokeWidth}
                  className="text-slate-100 dark:text-slate-800"
                />
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  strokeWidth={hoveredSegment === 'principal' ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={`${principalDash} ${circumference}`}
                  strokeDashoffset={0}
                  className="stroke-emerald-600 dark:stroke-emerald-500 transition-all duration-200 cursor-pointer"
                  onMouseEnter={() => setHoveredSegment('principal')}
                  onMouseLeave={() => setHoveredSegment(null)}
                />
                {interest > 0 && (
                  <circle
                    cx="100"
                    cy="100"
                    r={radius}
                    fill="none"
                    strokeWidth={hoveredSegment === 'interest' ? strokeWidth + 4 : strokeWidth}
                    strokeDasharray={`${interestDash} ${circumference}`}
                    strokeDashoffset={-principalDash}
                    className="stroke-blue-600 dark:stroke-blue-500 transition-all duration-200 cursor-pointer"
                    onMouseEnter={() => setHoveredSegment('interest')}
                    onMouseLeave={() => setHoveredSegment(null)}
                  />
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-6">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {hoveredSegment === 'principal'
                    ? 'Principal'
                    : hoveredSegment === 'interest'
                    ? 'Total Interest'
                    : 'Total Cost'}
                </span>
                <span className="mt-0.5 text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {formatMoney(
                    hoveredSegment === 'principal'
                      ? principal
                      : hoveredSegment === 'interest'
                      ? interest
                      : result.totalCost,
                    currency,
                    { compact: result.totalCost >= 1_000_000, decimals: result.totalCost >= 1000 ? 0 : 2 }
                  )}
                </span>
                <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {hoveredSegment === 'principal'
                    ? `${principalPct.toFixed(1)}%`
                    : hoveredSegment === 'interest'
                    ? `${interestPct.toFixed(1)}%`
                    : '100%'}
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-5 py-6">
              <div>
                <div className="flex items-baseline justify-between text-sm mb-1.5">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Principal</span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatMoney(principal, currency)} ({principalPct.toFixed(1)}%)
                  </span>
                </div>
                <div className="h-8 w-full rounded-md bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-300"
                    style={{ width: `${Math.max(2, principalPct)}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-baseline justify-between text-sm mb-1.5">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Total Interest</span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatMoney(interest, currency)} ({interestPct.toFixed(1)}%)
                  </span>
                </div>
                <div className="h-8 w-full rounded-md bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-300"
                    style={{ width: `${interest > 0 ? Math.max(2, interestPct) : 0}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Legend */}
          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-4 text-sm">
            <div
              className="cursor-default"
              onMouseEnter={() => setHoveredSegment('principal')}
              onMouseLeave={() => setHoveredSegment(null)}
            >
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 text-xs">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 dark:bg-emerald-500 shrink-0" />
                <span>Principal</span>
              </div>
              <p className="mt-1 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {formatMoney(principal, currency)}
              </p>
              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {principalPct.toFixed(1)}% of total
              </p>
            </div>
            <div
              className="cursor-default"
              onMouseEnter={() => setHoveredSegment('interest')}
              onMouseLeave={() => setHoveredSegment(null)}
            >
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 text-xs">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-600 dark:bg-blue-500 shrink-0" />
                <span>Interest</span>
              </div>
              <p className="mt-1 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {formatMoney(interest, currency)}
              </p>
              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {interestPct.toFixed(1)}% of total
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Balance Over Time Chart */}
      <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col print-break-inside-avoid">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Remaining Balance Over Time
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Hover or tap across the chart to inspect balance and cumulative interest.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-emerald-600 dark:bg-emerald-500 inline-block" />
              {hasSavings ? 'With Extra Payments' : 'Remaining Balance'}
            </span>
            {hasSavings && (
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 border-t-2 border-dashed border-slate-400 dark:border-slate-500 inline-block" />
                Baseline
              </span>
            )}
          </div>
        </div>

        <div className="relative flex-1 flex flex-col justify-center">
          <svg
            viewBox={`0 0 ${vbW} ${vbH}`}
            className="w-full h-auto overflow-visible select-none"
            onMouseMove={handleSvgMouseMove}
            onMouseLeave={() => setHoverIndex(null)}
            role="img"
            aria-label="Chart showing remaining loan balance decreasing over the repayment term"
          >
            <defs>
              <linearGradient id="balanceAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#059669" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#059669" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Horizontal grid lines & Y axis labels */}
            {yTicks.map((t) => {
              const val = amount * t;
              const y = yForBalance(val);
              return (
                <g key={t}>
                  <line
                    x1={padL}
                    x2={vbW - padR}
                    y1={y}
                    y2={y}
                    stroke="currentColor"
                    strokeWidth="1"
                    className="text-slate-200 dark:text-slate-800"
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono tabular-nums"
                  >
                    {formatMoney(val, currency, { compact: true, decimals: 0 })}
                  </text>
                </g>
              );
            })}

            {/* X axis labels */}
            {xTickFractions.map((f) => {
              const periodNum = Math.round(chartSeries.maxPeriod * f);
              const x = xForPeriod(periodNum);
              const label =
                periodNum === 0
                  ? 'Start'
                  : `P${periodNum}`;
              return (
                <text
                  key={f}
                  x={x}
                  y={vbH - 12}
                  textAnchor={f === 0 ? 'start' : f === 1 ? 'end' : 'middle'}
                  className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono tabular-nums"
                >
                  {label}
                </text>
              );
            })}

            {/* Baseline dashed line when extras exist */}
            {hasSavings && baselinePath && (
              <path
                d={baselinePath}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray="5 5"
                className="text-slate-400 dark:text-slate-500"
              />
            )}

            {/* Area & Line */}
            {areaPath && <path d={areaPath} fill="url(#balanceAreaGrad)" />}
            {activePath && (
              <path
                d={activePath}
                fill="none"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="stroke-emerald-600 dark:stroke-emerald-500"
              />
            )}

            {/* Hover Crosshair */}
            {activeHover && (
              <g>
                <line
                  x1={activeHover.x}
                  x2={activeHover.x}
                  y1={padT}
                  y2={padT + plotH}
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  className="text-slate-400 dark:text-slate-500"
                />
                <circle
                  cx={activeHover.x}
                  cy={activeHover.y}
                  r="5"
                  className="fill-emerald-600 dark:fill-emerald-400 stroke-white dark:stroke-slate-900"
                  strokeWidth="2"
                />
              </g>
            )}
          </svg>

          {/* Compact Readout Bar (Zero layout jump!) */}
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400">Point</span>
              <p className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                {activeHover?.row ? `#${activeHover.row.period} · ${activeHover.row.displayDate}` : 'Start · Loan Originated'}
              </p>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Balance</span>
              <p className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                {formatMoney(activeHover ? activeHover.balance : amount, currency)}
              </p>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Principal Paid</span>
              <p className="font-mono font-medium tabular-nums text-emerald-700 dark:text-emerald-400 mt-0.5">
                {formatMoney(activeHover?.row ? activeHover.row.cumulativePrincipal : 0, currency)}
              </p>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Interest Paid</span>
              <p className="font-mono font-medium tabular-nums text-blue-700 dark:text-blue-400 mt-0.5">
                {formatMoney(activeHover?.row ? activeHover.row.cumulativeInterest : 0, currency)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
