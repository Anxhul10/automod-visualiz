import { ArrowDownToLine, ArrowUpFromLine, GitBranch, Info } from 'lucide-react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import type { AutomodRule, RuleEdge } from '../types/automod';

interface InspectorPanelProps {
  rule: AutomodRule | undefined;
  edges: RuleEdge[];
}

export function InspectorPanel({ rule, edges }: InspectorPanelProps) {
  if (!rule) {
    return (
      <Card className="h-full p-4">
        <p className="text-sm text-slate-400">Select a rule node to inspect YAML, dependencies, and actions.</p>
      </Card>
    );
  }

  const incoming = edges.filter((edge) => edge.target === rule.id);
  const outgoing = edges.filter((edge) => edge.source === rule.id);

  return (
    <Card className="h-full p-4">
      <div className="mb-3 flex items-center gap-2">
        <Info className="h-4 w-4 text-blue-300" />
        <h2 className="text-sm font-semibold">{rule.label} Inspector</h2>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {rule.actions.map((action) => (
          <Badge key={action}>{action}</Badge>
        ))}
        <Badge className="text-blue-200">type: {rule.type}</Badge>
      </div>

      <div className="h-[calc(100vh-160px)] overflow-auto pr-2 text-xs text-slate-300">
        <div className="space-y-4">
          <section>
            <p className="mb-1 text-slate-400">Conditions</p>
            <pre className="rounded-md bg-slate-950 p-2">{JSON.stringify(rule.conditions, null, 2)}</pre>
          </section>
          <section>
            <p className="mb-1 text-slate-400">Incoming Dependencies</p>
            {incoming.length ? (
              incoming.map((edge) => (
                <p key={edge.id} className="flex items-center gap-1 py-0.5">
                  <ArrowDownToLine className="h-3.5 w-3.5 text-blue-300" /> {edge.label}
                </p>
              ))
            ) : (
              <p className="text-slate-500">No incoming edges</p>
            )}
          </section>
          <section>
            <p className="mb-1 text-slate-400">Outgoing Dependencies</p>
            {outgoing.length ? (
              outgoing.map((edge) => (
                <p key={edge.id} className="flex items-center gap-1 py-0.5">
                  <ArrowUpFromLine className="h-3.5 w-3.5 text-cyan-300" /> {edge.label}
                </p>
              ))
            ) : (
              <p className="text-slate-500">No outgoing edges</p>
            )}
          </section>
          <section>
            <p className="mb-1 flex items-center gap-1 text-slate-400">
              <GitBranch className="h-3.5 w-3.5" /> Full YAML
            </p>
            <pre className="overflow-auto rounded-md bg-slate-950 p-2">{rule.yaml}</pre>
          </section>
        </div>
      </div>
    </Card>
  );
}
