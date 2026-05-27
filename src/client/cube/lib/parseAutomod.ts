import { dump, loadAll } from 'js-yaml';
import type { AutomodRule, RuleAction, RuleConditionSummary } from '../types/automod';

function parseKeywords(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((v) => String(v).toLowerCase().trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(/[|,]/)
      .map((v) => v.toLowerCase().trim())
      .filter(Boolean);
  }
  return [];
}

function extractConditions(doc: Record<string, unknown>): RuleConditionSummary {
  const author = (doc.author ?? {}) as Record<string, unknown>;
  const keys = Object.keys(doc);
  const keywordBuckets = keys
    .filter((key) => key.includes('includes-word') || key.includes('includes') || key.includes('body+title'))
    .flatMap((key) => parseKeywords(doc[key]));

  const regexBuckets = keys
    .filter((key) => key.toLowerCase().includes('regex'))
    .flatMap((key) => parseKeywords(doc[key]));

  return {
    accountAge: typeof author.account_age === 'string' ? author.account_age : undefined,
    karma:
      typeof author.combined_karma === 'string'
        ? author.combined_karma
        : typeof author.comment_karma === 'string'
          ? author.comment_karma
          : undefined,
    authorFlair: typeof author.flair_text === 'string' ? author.flair_text : undefined,
    keywords: [...new Set(keywordBuckets)],
    regex: [...new Set(regexBuckets)],
    type: typeof doc.type === 'string' ? doc.type : undefined,
  };
}

function extractActions(doc: Record<string, unknown>): RuleAction[] {
  const actions: RuleAction[] = [];
  const actionField = typeof doc.action === 'string' ? doc.action.toLowerCase() : '';

  if (actionField.includes('remove')) actions.push('remove');
  if (actionField.includes('filter')) actions.push('filter');
  if (actionField.includes('report')) actions.push('report');
  if (actionField.includes('approve')) actions.push('approve');
  if (doc.set_flair) actions.push('flair');
  if (doc.comment) actions.push('comment');

  return actions.length ? actions : ['passive'];
}

export function parseAutomodYaml(input: string): { rules: AutomodRule[]; error?: string } {
  try {
    const docs = loadAll(input);
    const rules = docs
      .map((doc, index) => {
        if (!doc || typeof doc !== 'object') return null;
        const record = doc as Record<string, unknown>;
        const conditions = extractConditions(record);
        const actions = extractActions(record);

        return {
          id: `rule-${index + 1}`,
          index,
          label: `RULE ${index + 1}`,
          type: typeof record.type === 'string' ? record.type : 'any',
          conditions,
          actions,
          metadata: record,
          relationships: [] as string[],
          yaml: dump(record, { lineWidth: 120 }),
        } satisfies AutomodRule;
      })
      .filter((rule): rule is AutomodRule => rule !== null);

    if (!rules.length) {
      return { rules: [], error: 'No valid AutoModerator rules found in YAML.' };
    }

    return { rules };
  } catch (error) {
    return {
      rules: [],
      error: error instanceof Error ? error.message : 'Invalid YAML input',
    };
  }
}
