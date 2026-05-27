import { CheckCircle2, CircleX } from 'lucide-react';
import type { ExecutionTraceItem } from '../../types/automod';

interface RuleTraceCardProps {
  item: ExecutionTraceItem;
  isActive: boolean | undefined;
}

export function RuleTraceCard({ item, isActive }: RuleTraceCardProps) {
  const matched = item.status === 'matched';
  return (
    <article className={`rounded-xl border bg-slate-900/60 p-4 transition-all ${isActive ? 'border-blue-400/60 ring-1 ring-blue-400/50' : 'border-white/10'}`}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-100">{item.ruleName}</p>
        <p className={`inline-flex items-center gap-1.5 text-xs font-medium ${matched ? 'text-emerald-300' : 'text-rose-300'}`}>
          {matched ? <CheckCircle2 className="h-3.5 w-3.5" /> : <CircleX className="h-3.5 w-3.5" />}
          {matched ? 'MATCHED' : 'FAILED'}
        </p>
      </div>
      <div className="mt-3 space-y-2">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-slate-400">Reasons</p>
          <ul className="mt-1 space-y-1 text-xs text-slate-300">
            {item.reasons.map((reason) => (
              <li key={reason}>- {reason}</li>
            ))}
          </ul>
        </div>
        {item.actions.length > 0 ? (
          <div>
            <p className="text-[11px] uppercase tracking-wide text-slate-400">Actions</p>
            <ul className="mt-1 space-y-1 text-xs text-slate-300">
              {item.actions.map((action) => (
                <li key={action}>- {action}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </article>
  );
}
