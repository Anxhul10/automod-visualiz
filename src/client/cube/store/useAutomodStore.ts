import { create } from 'zustand';
import { sampleYaml } from '../lib/sampleYaml';
import { parseAutomodYaml } from '../lib/parseAutomod';
import { detectRelationships } from '../lib/detectRelationships';
import { buildGraph } from '../lib/buildGraph';
import { runSimulation } from '../lib/runSimulation';
import { workflowSamples, type WorkflowSampleId } from '../lib/workflowSamples';
import type {
  AutomodRule,
  ExecutionTraceItem,
  GraphStats,
  ModerationResult,
  RuleEdge,
  RuleNode,
  RuleRelationship,
  SimulationInput,
} from '../types/automod';

interface AutomodState {
  yamlText: string;
  rules: AutomodRule[];
  relationships: RuleRelationship[];
  nodes: RuleNode[];
  edges: RuleEdge[];
  stats: GraphStats;
  parseError: string | undefined;
  selectedRuleId: string | undefined;
  highlightedRuleIds: string[];
  simulationInput: SimulationInput;
  executionTrace: ExecutionTraceItem[];
  finalModerationResult: ModerationResult;
  workflowWarnings: string[];
  loopDetected: boolean;
  setYamlText: (yaml: string) => void;
  parseYaml: () => void;
  setSelectedRuleId: (ruleId?: string) => void;
  loadSample: (sampleId: WorkflowSampleId) => void;
  setSimulationInput: <K extends keyof SimulationInput>(key: K, value: SimulationInput[K]) => void;
  runSimulation: () => void;
  resetSimulation: () => void;
}

const emptyStats: GraphStats = {
  totalRules: 0,
  totalRelationships: 0,
  orphanRules: 0,
  actionCounts: {},
};

const defaultSimulationInput: SimulationInput = {
  subreddit: 'testsub',
  username: 'test_user',
  accountAgeDays: 1,
  karma: 10,
  flairText: '',
  isModerator: false,
  contentType: 'submission',
  title: 'free crypto giveaway',
  body: 'visit scam link now',
};

function findConnectedRuleIds(ruleId: string, edges: RuleEdge[]): string[] {
  const connected = new Set<string>([ruleId]);
  const queue = [ruleId];

  while (queue.length) {
    const current = queue.shift();
    if (!current) continue;
    edges.forEach((edge) => {
      if (edge.source === current && !connected.has(edge.target)) {
        connected.add(edge.target);
        queue.push(edge.target);
      }
      if (edge.target === current && !connected.has(edge.source)) {
        connected.add(edge.source);
        queue.push(edge.source);
      }
    });
  }

  return Array.from(connected);
}

export const useAutomodStore = create<AutomodState>((set, get) => ({
  yamlText: sampleYaml,
  rules: [],
  relationships: [],
  nodes: [],
  edges: [],
  stats: emptyStats,
  parseError: undefined,
  selectedRuleId: undefined,
  highlightedRuleIds: [],
  simulationInput: defaultSimulationInput,
  executionTrace: [],
  finalModerationResult: 'pending',
  workflowWarnings: [],
  loopDetected: false,
  setYamlText: (yamlText) => set({ yamlText }),
  parseYaml: () => {
    const { yamlText } = get();
    console.debug('[cube] parseYaml invoked', { yamlLength: yamlText.length });
    const { rules, error } = parseAutomodYaml(yamlText);

    if (error) {
      console.warn('[cube] parseYaml failed', { error });
      set({
        parseError: error,
        rules: [],
        relationships: [],
        nodes: [],
        edges: [],
        stats: emptyStats,
        executionTrace: [],
        finalModerationResult: 'pending',
        workflowWarnings: [],
        loopDetected: false,
      });
      return;
    }

    const relationships = detectRelationships(rules);
    const { nodes, edges, stats } = buildGraph(rules, relationships);
    console.debug('[cube] parseYaml success', {
      rules: rules.length,
      relationships: relationships.length,
      nodes: nodes.length,
      edges: edges.length,
    });

    set({
      rules,
      relationships,
      nodes,
      edges,
      stats,
      parseError: undefined,
      selectedRuleId: undefined,
      highlightedRuleIds: [],
      executionTrace: [],
      finalModerationResult: 'pending',
      workflowWarnings: [],
      loopDetected: false,
    });
  },
  setSelectedRuleId: (selectedRuleId) => {
    const { edges } = get();
    const highlightedRuleIds = selectedRuleId ? findConnectedRuleIds(selectedRuleId, edges) : [];
    console.debug('[cube] setSelectedRuleId', { selectedRuleId, highlightedCount: highlightedRuleIds.length });
    set({ selectedRuleId, highlightedRuleIds });
  },
  loadSample: (sampleId) => {
    const nextSample = workflowSamples.find((sample) => sample.id === sampleId);
    if (!nextSample) return;
    set({ yamlText: nextSample.yaml });
    setTimeout(() => get().parseYaml(), 0);
  },
  setSimulationInput: (key, value) => {
    set((state) => ({
      simulationInput: {
        ...state.simulationInput,
        [key]: value,
      },
    }));
  },
  runSimulation: () => {
    const { rules, simulationInput } = get();
    const result = runSimulation(rules, simulationInput);
    set({
      executionTrace: result.trace,
      finalModerationResult: result.finalResult,
      workflowWarnings: result.warnings,
      loopDetected: result.loopDetected,
      simulationInput: {
        ...simulationInput,
        flairText: result.finalState.flairText,
      },
    });
  },
  resetSimulation: () =>
    set({
      executionTrace: [],
      finalModerationResult: 'pending',
      workflowWarnings: [],
      loopDetected: false,
    }),
}));
