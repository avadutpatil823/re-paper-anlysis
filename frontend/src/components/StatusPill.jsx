export function StatusPill({ children, tone = 'neutral' }) {
  const tones = {
    neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
    ready: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
    warning: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
    error: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
  };

  return <span className={`rounded-md px-2 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

