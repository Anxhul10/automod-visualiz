import type { Edge, Node } from 'reactflow';

export type RuleAction = 'approve' | 'remove' | 'filter' | 'report' | 'flair' | 'comment' | 'passive';

export type RelationshipType =
  | 'flair-propagation'
  | 'action-chain'
  | 'shared-user-condition'
  | 'keyword-similarity';

export interface RuleConditionSummary {
  accountAge: string | undefined;
  karma: string | undefined;
  authorFlair: string | undefined;
  keywords: string[];
  regex: string[];
  type: string | undefined;
}

export interface AutomodRule {
  id: string;
  index: number;
  label: string;
  type: string;
  conditions: RuleConditionSummary;
  actions: RuleAction[];
  metadata: Record<string, unknown>;
  relationships: string[];
  yaml: string;
}

export interface RuleRelationship {
  id: string;
  source: string;
  target: string;
  type: RelationshipType;
  label: string;
  strength: 'hard' | 'soft';
}

export interface GraphStats {
  totalRules: number;
  totalRelationships: number;
  orphanRules: number;
  actionCounts: Partial<Record<RuleAction, number>>;
}

export interface RuleNodeData {
  rule: AutomodRule;
  orphan: boolean;
}

export type RuleNode = Node<RuleNodeData>;
export type RuleEdge = Edge;
