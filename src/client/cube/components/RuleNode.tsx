import { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { CheckCircle2, MessageSquareText, ShieldAlert, Sparkles, Trash2 } from 'lucide-react';
import { Badge } from './ui/badge';
import type { RuleNodeData } from '../types/automod';

const iconMap = {
  approve: CheckCircle2,
  remove: Trash2,
  filter: ShieldAlert,
  report: ShieldAlert,
  flair: Sparkles,
  comment: MessageSquareText,
  passive: Sparkles,
} as const;

const colorMap = {
  approve: 'text-green-300 border-green-400/40',
  remove: 'text-red-300 border-red-400/40',
  filter: 'text-amber-300 border-amber-400/40',
  report: 'text-rose-300 border-rose-400/40',
  flair: 'text-blue-300 border-blue-400/40',
  comment: 'text-cyan-300 border-cyan-400/40',
  passive: 'text-slate-300 border-slate-500/40',
} as const;

function RuleNode({ data, selected }: NodeProps<RuleNodeData>) {
  const mainAction = data.rule.actions[0] ?? 'passive';
  const Icon = iconMap[mainAction];

  return (
    <div
      className={`w-[300px] rounded-xl border bg-slate-900/90 p-3 shadow-xl transition-all ${
        selected ? 'scale-[1.01] border-blue-400/60' : 'border-white/10'
      } ${data.orphan ? 'opacity-70' : 'opacity-100'}`}
    >
      <Handle type="target" position={Position.Top} className="!h-2 !w-2 !bg-slate-500" />
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <p className="text-xs tracking-wide text-slate-400">{data.rule.id.toUpperCase()}</p>
          <h3 className="text-sm font-semibold text-slate-100">{data.rule.label}</h3>
        </div>
        <Badge className={colorMap[mainAction]}>
          <Icon className="mr-1 h-3.5 w-3.5" />
          {mainAction.toUpperCase()}
        </Badge>
      </div>
      <div className="space-y-1 text-xs text-slate-300">
        <p>type: {data.rule.type}</p>
        {data.rule.conditions.authorFlair ? <p>flair: {data.rule.conditions.authorFlair}</p> : null}
        {data.rule.conditions.keywords[0] ? <p>contains: {data.rule.conditions.keywords.slice(0, 2).join(', ')}</p> : null}
        {data.rule.conditions.accountAge ? <p>account_age: {data.rule.conditions.accountAge}</p> : null}
      </div>
      <Handle type="source" position={Position.Bottom} className="!h-2 !w-2 !bg-slate-500" />
    </div>
  );
}

export default memo(RuleNode);
