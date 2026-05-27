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

export type ContentType = 'submission' | 'comment';
export type ModerationResult = 'pending' | 'approved' | 'removed' | 'filtered';

export interface SimulationInput {
  subreddit: string;
  username: string;
  accountAgeDays: number;
  karma: number;
  flairText: string;
  isModerator: boolean;
  contentType: ContentType;
  title: string;
  body: string;
}

export interface SimulationStateSnapshot {
  flairText: string;
  moderationResult: ModerationResult;
}

export interface RuleEvaluationResult {
  matched: boolean;
  reasons: string[];
}

export interface ExecutionTraceItem {
  ruleId: string;
  ruleName: string;
  status: 'matched' | 'failed' | 'executing';
  reasons: string[];
  actions: string[];
  timestamp: number;
}

export interface SimulationRunResult {
  trace: ExecutionTraceItem[];
  finalResult: ModerationResult;
  warnings: string[];
  loopDetected: boolean;
  finalState: SimulationStateSnapshot;
}

export type PlaybackStatus = 'idle' | 'playing' | 'paused' | 'completed';
export type NodePlaybackState = 'idle' | 'executing' | 'matched' | 'failed' | 'completed';
export type EdgePlaybackState = 'idle' | 'active' | 'traversed' | 'cycle';
