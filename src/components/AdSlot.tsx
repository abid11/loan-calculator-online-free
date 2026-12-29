interface AdSlotProps {
  format?: 'horizontal' | 'rectangle';
  label?: string;
  className?: string;
}

export function AdSlot({
  format = 'horizontal',
  label = 'Advertisement',
  className = '',
}: AdSlotProps) {
  const heightClass =
    format === 'rectangle' ? 'min-h-[250px]' : 'min-h-[96px]';

  return (
    <aside
      aria-label={label}
      className={`ad-slot no-print w-full rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-100/70 dark:bg-slate-900/50 flex flex-col items-center justify-center text-center px-4 py-4 ${heightClass} ${className}`}
    >
      <span className="text-[11px] font-medium tracking-wider uppercase text-slate-500 dark:text-slate-400">
        {label}
      </span>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-md">
        Reserved AdSense-ready placement. No ads or tracking scripts load before cookie consent.
      </p>
    </aside>
  );
}
