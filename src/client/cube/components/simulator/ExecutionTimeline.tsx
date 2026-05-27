import { useEffect, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';
import { RuleTraceCard } from './RuleTraceCard';
import type { ExecutionTraceItem, ModerationResult } from '../../types/automod';

interface ExecutionTimelineProps {
  trace: ExecutionTraceItem[];
  finalResult: ModerationResult;
  warnings: string[];
  activeStep: number;
}

function resultLabel(result: ModerationResult): string {
  if (result === 'removed') return 'REMOVED';
  if (result === 'filtered') return 'FILTERED';
  if (result === 'approved') return 'APPROVED';
  return 'PENDING';
}

export function ExecutionTimeline({ trace, finalResult, warnings, activeStep }: ExecutionTimelineProps) {
  const activeCardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (activeStep < 0) return;
    activeCardRefs.current[activeStep]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [activeStep]);

  return (
    <section className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
      <div className="mb-4">
        <p className="text-sm font-medium text-slate-100">Execution Timeline</p>
        <p className="text-xs text-slate-400">Sequential rule evaluation with explainable outcomes.</p>
      </div>

      {warnings.length > 0 ? (
        <div className="mb-3 rounded-lg border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-200">
          <div className="mb-1 flex items-center gap-2 font-medium">
            <AlertTriangle className="h-3.5 w-3.5" />
            Workflow Warning
          </div>
          {warnings.map((warning) => (
            <p key={warning}>{warning}</p>
          ))}
        </div>
      ) : null}

      <div className="flex-1 space-y-3 overflow-auto pr-1">
        {trace.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-white/15 bg-slate-900/50 p-6 text-center text-sm text-slate-400">
            Run a simulation to see rule-by-rule execution details.
          </div>
        ) : (
          trace.map((item, index) => (
            <div
              key={`${item.ruleId}-${item.timestamp}`}
              ref={(element) => {
                activeCardRefs.current[index] = element;
              }}
            >
              <RuleTraceCard item={item} isActive={index === activeStep} />
            </div>
          ))
        )}
      </div>

      <div className="mt-4 rounded-xl border border-white/10 bg-slate-900/70 p-3">
        <p className="text-[11px] uppercase tracking-wide text-slate-400">Final Result</p>
        <p className="mt-1 text-sm font-semibold text-slate-100">{resultLabel(finalResult)}</p>
      </div>
    </section>
  );
}
