import { ButtonHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost' };

const variants = {
  primary: 'bg-[var(--primary)] text-white hover:bg-[var(--primary-dark)] border-transparent shadow-sm shadow-emerald-900/10 hover:shadow-md hover:shadow-emerald-900/15',
  secondary: 'bg-white text-slate-700 border-[var(--border)] hover:bg-slate-50 hover:border-slate-300',
  danger: 'bg-red-600 text-white hover:bg-red-700 border-transparent shadow-sm',
  ghost: 'bg-transparent text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900',
};

export function Button({ className, variant = 'primary', ...props }: Props) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]',
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
