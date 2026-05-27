import type { HTMLAttributes } from 'react';

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-xl border border-white/10 bg-slate-900/70 shadow-[0_10px_40px_rgba(0,0,0,0.25)] backdrop-blur-sm ${className ?? ''}`}
      {...props}
    />
  );
}
