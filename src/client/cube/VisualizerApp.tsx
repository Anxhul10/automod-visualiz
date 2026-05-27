import { useEffect } from 'react';
import { GraphView } from './components/GraphView';
import { Badge } from './components/ui/badge';
import { useAutomodStore } from './store/useAutomodStore';

export function VisualizerApp() {
  const {
    yamlText,
    parseError,
    nodes,
    edges,
    stats,
    selectedRuleId,
    highlightedRuleIds,
    setYamlText,
    parseYaml,
    setSelectedRuleId,
  } = useAutomodStore();

  useEffect(() => {
    parseYaml();
  }, [parseYaml]);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="grid h-screen grid-cols-12 gap-3 p-3">
        <section className="col-span-4 flex h-full flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <Badge>Total Rules: {stats.totalRules}</Badge>
            <Badge>Total Relationships: {stats.totalRelationships}</Badge>
            <Badge>Orphans: {stats.orphanRules}</Badge>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-900/70 p-3 shadow-[0_10px_40px_rgba(0,0,0,0.25)]">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold">AutoModerator YAML</h2>
              <button
                className="rounded-md border border-blue-500/40 bg-blue-500/20 px-3 py-1 text-xs font-medium text-blue-200 hover:bg-blue-500/30"
                onClick={parseYaml}
              >
                Parse
              </button>
            </div>
            <textarea
              className="h-[calc(100vh-130px)] w-full resize-none rounded-lg border border-white/10 bg-slate-950 p-3 font-mono text-xs text-slate-200 outline-none focus:border-blue-400/60"
              value={yamlText}
              onChange={(event) => setYamlText(event.target.value)}
              spellCheck={false}
            />
            {parseError ? <p className="mt-2 text-xs text-red-300">{parseError}</p> : null}
          </div>
        </section>

        <section className="col-span-8 h-full min-h-0">
          <GraphView
            nodes={nodes}
            edges={edges}
            selectedRuleId={selectedRuleId}
            highlightedRuleIds={highlightedRuleIds}
            onNodeSelect={setSelectedRuleId}
          />
        </section>
      </div>
    </main>
  );
}
