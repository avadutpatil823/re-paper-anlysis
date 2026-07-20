import { ArrowUpRight } from 'lucide-react';

export function MetricCard({ label, value, detail, tone = 'teal' }) {
  const tones = {
    teal: 'border-teal-600/20 bg-teal-600/10 text-teal-700 dark:text-teal-300',
    amber: 'border-amber-600/20 bg-amber-600/10 text-amber-700 dark:text-amber-300',
    rose: 'border-rose-600/20 bg-rose-600/10 text-rose-700 dark:text-rose-300',
    blue: 'border-sky-600/20 bg-sky-600/10 text-sky-700 dark:text-sky-300',
  };

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-normal text-slate-950 dark:text-white">{value}</p>
        </div>
        <span className={`rounded-md border p-2 ${tones[tone]}`}>
          <ArrowUpRight size={18} />
        </span>
      </div>
      {detail && <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{detail}</p>}
    </section>
  );
}

