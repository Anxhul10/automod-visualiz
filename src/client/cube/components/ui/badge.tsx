import type { HTMLAttributes } from 'react';

export function Badge({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`inline-flex items-center rounded-md border border-white/15 bg-slate-800 px-2 py-0.5 text-xs text-slate-200 ${className ?? ''}`}
      {...props}
    />
  );
}
