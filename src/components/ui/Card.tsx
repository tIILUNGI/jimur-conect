import { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('rounded-2xl border border-[var(--border)] bg-white/90 backdrop-blur-sm shadow-[var(--shadow-sm)] transition-shadow duration-200', className)} {...props} />;
}
