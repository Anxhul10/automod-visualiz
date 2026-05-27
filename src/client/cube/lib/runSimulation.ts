import { evaluateRule } from './evaluateRule';
import type {
  AutomodRule,
  ExecutionTraceItem,
  ModerationResult,
  SimulationInput,
  SimulationRunResult,
  SimulationStateSnapshot,
} from '../types/automod';

const MAX_EXECUTION_DEPTH = 6;

function describeActions(rule: AutomodRule): string[] {
  const actions: string[] = [];
  const metadata = rule.metadata;

  if (typeof metadata.action === 'string') {
    const action = metadata.action.toLowerCase();
    if (action.includes('remove')) actions.push('remove');
    if (action.includes('filter')) actions.push('filter');
    if (action.includes('approve')) actions.push('approve');
  }

  if (metadata.set_flair && typeof metadata.set_flair === 'object') {
    const flairText = String((metadata.set_flair as { text?: unknown }).text ?? '').trim();
    actions.push(flairText ? `set_flair:${flairText}` : 'set_flair');
  }

  if (typeof metadata.comment === 'string' && metadata.comment.trim()) {
    actions.push('comment');
  }

  return actions;
}

function applyActions(
  actions: string[],
  state: SimulationStateSnapshot,
): { nextState: SimulationStateSnapshot; changed: boolean; moderationChanged: boolean } {
  const nextState: SimulationStateSnapshot = { ...state };
  let changed = false;
  let moderationChanged = false;

  for (const action of actions) {
    if (action === 'remove' && nextState.moderationResult !== 'removed') {
      nextState.moderationResult = 'removed';
      changed = true;
      moderationChanged = true;
    } else if (action === 'filter' && nextState.moderationResult !== 'removed' && nextState.moderationResult !== 'filtered') {
      nextState.moderationResult = 'filtered';
      changed = true;
      moderationChanged = true;
    } else if (action === 'approve' && nextState.moderationResult === 'pending') {
      nextState.moderationResult = 'approved';
      changed = true;
      moderationChanged = true;
    } else if (action.startsWith('set_flair:')) {
      const flair = action.slice('set_flair:'.length).trim();
      if (flair && flair !== nextState.flairText) {
        nextState.flairText = flair;
        changed = true;
      }
    }
  }

  return { nextState, changed, moderationChanged };
}

export function runSimulation(rules: AutomodRule[], input: SimulationInput): SimulationRunResult {
  const trace: ExecutionTraceItem[] = [];
  const warnings: string[] = [];
  const seenStates = new Map<string, number>();

  let currentState: SimulationStateSnapshot = {
    flairText: input.flairText,
    moderationResult: 'pending',
  };

  for (let depth = 0; depth < MAX_EXECUTION_DEPTH; depth += 1) {
    const signature = `${currentState.flairText}|${currentState.moderationResult}`;
    const previousDepth = seenStates.get(signature);
    if (previousDepth !== undefined) {
      warnings.push(`Potential workflow loop detected: repeated state at pass ${depth + 1}.`);
      return { trace, finalResult: currentState.moderationResult, warnings, loopDetected: true, finalState: currentState };
    }
    seenStates.set(signature, depth);

    let passChanged = false;
    let matchedThisPass = 0;

    for (const rule of rules) {
      const evaluation = evaluateRule(rule, input, currentState);
      const actions = evaluation.matched ? describeActions(rule) : [];

      trace.push({
        ruleId: rule.id,
        ruleName: rule.label,
        status: evaluation.matched ? 'matched' : 'failed',
        reasons: evaluation.reasons,
        actions,
        timestamp: Date.now() + trace.length,
      });

      if (!evaluation.matched) continue;
      matchedThisPass += 1;

      const applied = applyActions(actions, currentState);
      if (applied.changed) {
        currentState = applied.nextState;
        passChanged = true;
      }
    }

    if (!passChanged || matchedThisPass === 0) break;
  }

  const lastSignature = `${currentState.flairText}|${currentState.moderationResult}`;
  if (seenStates.size >= MAX_EXECUTION_DEPTH && seenStates.has(lastSignature)) {
    warnings.push(`Potential workflow loop detected: max execution depth (${MAX_EXECUTION_DEPTH}) reached.`);
  }

  return {
    trace,
    finalResult: currentState.moderationResult as ModerationResult,
    warnings,
    loopDetected: warnings.length > 0,
    finalState: currentState,
  };
}
