import { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/cn';

const tones = {
  emerald: { icon: 'bg-emerald-50 text-emerald-700', value: 'text-slate-900', accent: 'bg-emerald-500' },
  amber: { icon: 'bg-amber-50 text-amber-700', value: 'text-slate-900', accent: 'bg-amber-500' },
  sky: { icon: 'bg-sky-50 text-sky-700', value: 'text-slate-900', accent: 'bg-sky-500' },
  violet: { icon: 'bg-violet-50 text-violet-700', value: 'text-slate-900', accent: 'bg-violet-500' },
  rose: { icon: 'bg-rose-50 text-rose-700', value: 'text-slate-900', accent: 'bg-rose-500' },
  slate: { icon: 'bg-slate-100 text-slate-600', value: 'text-slate-900', accent: 'bg-slate-400' },
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'emerald',
  loading,
  to,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon: LucideIcon;
  tone?: keyof typeof tones;
  loading?: boolean;
  to?: string;
}) {
  const t = tones[tone];
  const content = (
    <>
      <span className={cn('absolute inset-x-0 top-0 h-[3px] opacity-70', t.accent)} />
      <div className="flex items-start justify-between gap-3">
        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-slate-500">{label}</p>
        <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', t.icon)}>
          <Icon size={18} strokeWidth={1.9} />
        </span>
      </div>
      <p className={cn('mt-3 text-[30px] font-bold leading-none tracking-tight', t.value)}>
        {loading ? <span className="inline-block h-8 w-16 animate-pulse rounded bg-slate-100" /> : value}
      </p>
      {hint && <p className="mt-2 text-xs leading-relaxed text-slate-500">{hint}</p>}
      {to && <span className="mt-3 inline-flex text-[10.5px] font-semibold text-[var(--primary)] opacity-0 transition-opacity group-hover:opacity-100">Abrir detalhe →</span>}
    </>
  );
  const className = "group relative block overflow-hidden rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[var(--shadow-sm)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]";
  return to ? <Link to={to} className={className} aria-label={`Abrir ${label}`}>{content}</Link> : <div className={className}>{content}</div>;
}
