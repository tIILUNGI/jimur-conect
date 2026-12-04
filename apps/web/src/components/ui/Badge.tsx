import { cn } from '../../lib/cn';

const tones = {
  default: 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200/60',
  green: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/15',
  amber: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/15',
  red: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/15',
  blue: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/15',
};

export type BadgeTone = keyof typeof tones;

export function Badge({ children, tone = 'default' }: { children: React.ReactNode; tone?: BadgeTone }) {
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide', tones[tone])}>{children}</span>;
}
