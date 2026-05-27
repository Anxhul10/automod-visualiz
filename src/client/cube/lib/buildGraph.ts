import { MarkerType } from 'reactflow';
import { layoutGraph } from './graphLayout';
import type { AutomodRule, GraphStats, RuleEdge, RuleNode, RuleRelationship } from '../types/automod';

const actionColors: Record<string, string> = {
  approve: '#22c55e',
  remove: '#ef4444',
  filter: '#f59e0b',
  report: '#fb7185',
  flair: '#3b82f6',
  comment: '#38bdf8',
  passive: '#64748b',
};

function nodeAction(rule: AutomodRule): AutomodRule['actions'][number] {
  return rule.actions[0] ?? 'passive';
}

export function buildGraph(rules: AutomodRule[], relationships: RuleRelationship[]) {
  const touched = new Set<string>();

  const edges: RuleEdge[] = relationships.map((relationship) => {
    touched.add(relationship.source);
    touched.add(relationship.target);
    return {
      id: relationship.id,
      source: relationship.source,
      target: relationship.target,
      label: relationship.label,
      animated: relationship.strength === 'hard',
      type: 'smoothstep',
      style: {
        stroke: relationship.strength === 'hard' ? '#60a5fa' : '#64748b',
        strokeWidth: relationship.strength === 'hard' ? 2.2 : 1.4,
      },
      labelStyle: { fill: 'rgba(255,255,255,0.75)', fontSize: 11, fontWeight: 500 },
      labelBgPadding: [8, 4],
      labelBgBorderRadius: 8,
      labelBgStyle: {
        fill: 'rgba(15, 23, 42, 0.55)',
        stroke: 'rgba(255,255,255,0.08)',
        strokeWidth: 1,
        filter: 'drop-shadow(0 6px 18px rgba(0,0,0,0.35))',
      },
      markerEnd: { type: MarkerType.ArrowClosed, color: relationship.strength === 'hard' ? '#60a5fa' : '#64748b' },
      data: { relationshipType: relationship.type },
    };
  });

  const nodes: RuleNode[] = rules.map((rule) => {
    const action = nodeAction(rule);
    return {
      id: rule.id,
      type: 'rule',
      data: {
        rule,
        orphan: !touched.has(rule.id),
      },
      position: { x: 0, y: 0 },
      style: {
        border: `1px solid ${actionColors[action] ?? actionColors.passive}`,
      },
    };
  });

  const positionedNodes = layoutGraph(nodes, edges);
  const stats: GraphStats = {
    totalRules: rules.length,
    totalRelationships: relationships.length,
    orphanRules: rules.filter((rule) => !touched.has(rule.id)).length,
    actionCounts: rules.reduce<GraphStats['actionCounts']>((acc, rule) => {
      const action = nodeAction(rule);
      acc[action] = (acc[action] ?? 0) + 1;
      return acc;
    }, {}),
  };

  return { nodes: positionedNodes, edges, stats };
}
