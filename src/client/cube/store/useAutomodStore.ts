import { create } from 'zustand';
import { sampleYaml } from '../lib/sampleYaml';
import { parseAutomodYaml } from '../lib/parseAutomod';
import { detectRelationships } from '../lib/detectRelationships';
import { buildGraph } from '../lib/buildGraph';
import type { AutomodRule, GraphStats, RuleEdge, RuleNode, RuleRelationship } from '../types/automod';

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
  setYamlText: (yaml: string) => void;
  parseYaml: () => void;
  setSelectedRuleId: (ruleId?: string) => void;
}

const emptyStats: GraphStats = {
  totalRules: 0,
  totalRelationships: 0,
  orphanRules: 0,
  actionCounts: {},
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
  setYamlText: (yamlText) => set({ yamlText }),
  parseYaml: () => {
    const { yamlText } = get();
    const { rules, error } = parseAutomodYaml(yamlText);

    if (error) {
      set({
        parseError: error,
        rules: [],
        relationships: [],
        nodes: [],
        edges: [],
        stats: emptyStats,
      });
      return;
    }

    const relationships = detectRelationships(rules);
    const { nodes, edges, stats } = buildGraph(rules, relationships);

    set({
      rules,
      relationships,
      nodes,
      edges,
      stats,
      parseError: undefined,
      selectedRuleId: undefined,
      highlightedRuleIds: [],
    });
  },
  setSelectedRuleId: (selectedRuleId) => {
    const { edges } = get();
    const highlightedRuleIds = selectedRuleId ? findConnectedRuleIds(selectedRuleId, edges) : [];
    set({ selectedRuleId, highlightedRuleIds });
  },
}));
