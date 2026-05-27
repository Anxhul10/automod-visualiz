import type { AutomodRule, RuleRelationship } from '../types/automod';

function normalize(value: string | undefined): string {
  return (value ?? '').trim().toLowerCase();
}

export function detectRelationships(rules: AutomodRule[]): RuleRelationship[] {
  const relationships: RuleRelationship[] = [];

  for (let i = 0; i < rules.length; i += 1) {
    for (let j = i + 1; j < rules.length; j += 1) {
      const source = rules[i]!;
      const target = rules[j]!;

      const sourceFlair = normalize((source.metadata.set_flair as { text?: string } | undefined)?.text);
      const targetFlair = normalize(target.conditions.authorFlair);

      if (sourceFlair && targetFlair && sourceFlair === targetFlair) {
        relationships.push({
          id: `${source.id}-${target.id}-flair`,
          source: source.id,
          target: target.id,
          type: 'flair-propagation',
          label: `sets flair ${targetFlair}`,
          strength: 'hard',
        });
      }

      const sourceModerationAction = source.actions.find((action) =>
        ['remove', 'filter', 'report', 'approve'].includes(action),
      );
      const targetHasSignals = target.conditions.keywords.length > 0 || target.conditions.regex.length > 0;
      if (sourceModerationAction && targetHasSignals && source.type === target.type) {
        relationships.push({
          id: `${source.id}-${target.id}-action`,
          source: source.id,
          target: target.id,
          type: 'action-chain',
          label: `${sourceModerationAction} -> downstream checks`,
          strength: 'soft',
        });
      }

      const sharedUserCondition =
        (source.conditions.accountAge && target.conditions.accountAge) || (source.conditions.karma && target.conditions.karma);
      if (sharedUserCondition) {
        relationships.push({
          id: `${source.id}-${target.id}-user`,
          source: source.id,
          target: target.id,
          type: 'shared-user-condition',
          label: 'shared trust heuristics',
          strength: 'soft',
        });
      }

      const overlap = source.conditions.keywords.filter((word) => target.conditions.keywords.includes(word));
      if (overlap.length > 0) {
        relationships.push({
          id: `${source.id}-${target.id}-keywords`,
          source: source.id,
          target: target.id,
          type: 'keyword-similarity',
          label: `keyword overlap: ${overlap.slice(0, 2).join(', ')}`,
          strength: 'soft',
        });
      }
    }
  }

  return relationships;
}
