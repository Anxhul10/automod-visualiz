import { useEffect, useState } from 'react';
import { FlaskConical, Network, Sparkles } from 'lucide-react';
import { GraphView } from './components/GraphView';
import { YamlEditor } from './components/YamlEditor';
import { InspectorPanel } from './components/InspectorPanel';
import { SimulationSandbox } from './components/SimulationSandbox';
import { Badge } from './components/ui/badge';
import { workflowSamples } from './lib/workflowSamples';
import { useAutomodStore } from './store/useAutomodStore';

export function VisualizerApp() {
  const [mode, setMode] = useState<'visualizer' | 'sandbox'>('visualizer');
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
    rules,
    loadSample,
  } = useAutomodStore();

  useEffect(() => {
    console.debug('[cube] VisualizerApp mounted');
    parseYaml();
  }, [parseYaml]);

  useEffect(() => {
    console.debug('[cube] Parsed rules/graph state', {
      rules: rules.length,
      nodes: nodes.length,
      edges: edges.length,
      parseError,
    });
  }, [rules.length, nodes.length, edges.length, parseError]);

  useEffect(() => {
    console.debug('[cube] Selected node changed', { selectedRuleId });
  }, [selectedRuleId]);

  if (mode === 'sandbox') {
    return (
      <main className="min-h-screen bg-slate-950 p-3 text-slate-100">
        <div className="mb-3 flex items-center gap-2">
          <button className="inline-flex items-center rounded-md border border-white/20 px-3 py-1.5 text-xs text-slate-200" onClick={() => setMode('visualizer')}>
            <Network className="mr-1.5 h-3.5 w-3.5" />
            Visualizer
          </button>
          <button className="inline-flex items-center rounded-md border border-blue-500/40 bg-blue-500/20 px-3 py-1.5 text-xs text-blue-100" onClick={() => setMode('sandbox')}>
            <FlaskConical className="mr-1.5 h-3.5 w-3.5" />
            Sandbox
          </button>
        </div>
        <SimulationSandbox />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="px-3 pt-3">
        <div className="mb-3 flex items-center gap-2">
          <button className="inline-flex items-center rounded-md border border-blue-500/40 bg-blue-500/20 px-3 py-1.5 text-xs text-blue-100" onClick={() => setMode('visualizer')}>
            <Network className="mr-1.5 h-3.5 w-3.5" />
            Visualizer
          </button>
          <button className="inline-flex items-center rounded-md border border-white/20 px-3 py-1.5 text-xs text-slate-200" onClick={() => setMode('sandbox')}>
            <FlaskConical className="mr-1.5 h-3.5 w-3.5" />
            Sandbox
          </button>
        </div>
      </div>
      <div className="grid h-screen grid-cols-12 gap-3 p-3">
        <section className="col-span-4 flex h-full min-h-0 flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <Badge>Total Rules: {stats.totalRules}</Badge>
            <Badge>Total Relationships: {stats.totalRelationships}</Badge>
            <Badge>Orphans: {stats.orphanRules}</Badge>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-900/70 p-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Workflow Samples</p>
            <div className="flex flex-wrap gap-2">
              {workflowSamples.map((sample) => (
                <button
                  key={sample.id}
                  className="inline-flex items-center rounded-md border border-white/15 bg-slate-800 px-2.5 py-1 text-xs text-slate-200 transition-colors hover:border-blue-400/50 hover:text-blue-200"
                  onClick={() => loadSample(sample.id)}
                >
                  <Sparkles className="mr-1 h-3.5 w-3.5" />
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
          <div className="min-h-0 flex-1">
            <YamlEditor value={yamlText} onChange={setYamlText} onParse={parseYaml} parseError={parseError} />
          </div>
        </section>

        <section className="col-span-5 h-full min-h-0">
          <GraphView
            nodes={nodes}
            edges={edges}
            selectedRuleId={selectedRuleId}
            highlightedRuleIds={highlightedRuleIds}
            onNodeSelect={setSelectedRuleId}
            playback={undefined}
          />
        </section>

        <section className="col-span-3 h-full min-h-0">
          <InspectorPanel rule={rules.find((rule) => rule.id === selectedRuleId)} edges={edges} />
        </section>
      </div>
    </main>
  );
}
