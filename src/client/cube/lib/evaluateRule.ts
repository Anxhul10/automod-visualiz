import type { AutomodRule, RuleEvaluationResult, SimulationInput, SimulationStateSnapshot } from '../types/automod';

function parseKeywords(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).toLowerCase().trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(/[|,]/)
      .map((item) => item.toLowerCase().trim())
      .filter(Boolean);
  }
  return [];
}

function parseNumericComparator(raw: string): { operator: '<' | '<=' | '>' | '>=' | '='; value: number } | null {
  const match = raw.trim().match(/^(<=|>=|<|>|=)?\s*(\d+)/);
  if (!match) return null;
  return {
    operator: (match[1] as '<' | '<=' | '>' | '>=' | '=' | undefined) ?? '=',
    value: Number(match[2]),
  };
}

function compare(operator: '<' | '<=' | '>' | '>=' | '=', actual: number, expected: number): boolean {
  if (operator === '<') return actual < expected;
  if (operator === '<=') return actual <= expected;
  if (operator === '>') return actual > expected;
  if (operator === '>=') return actual >= expected;
  return actual === expected;
}

function evaluateAccountAge(raw: unknown, input: SimulationInput): RuleEvaluationResult {
  if (typeof raw !== 'string') return { matched: true, reasons: [] };
  const parsed = parseNumericComparator(raw);
  if (!parsed) return { matched: false, reasons: [`Account age condition is invalid: ${raw}`] };
  const pass = compare(parsed.operator, input.accountAgeDays, parsed.value);
  return {
    matched: pass,
    reasons: [pass ? `account_age ${parsed.operator} ${parsed.value} days` : `account_age did not satisfy ${raw}`],
  };
}

function evaluateKarma(raw: unknown, input: SimulationInput): RuleEvaluationResult {
  if (typeof raw !== 'string') return { matched: true, reasons: [] };
  const parsed = parseNumericComparator(raw);
  if (!parsed) return { matched: false, reasons: [`Karma condition is invalid: ${raw}`] };
  const pass = compare(parsed.operator, input.karma, parsed.value);
  return {
    matched: pass,
    reasons: [pass ? `karma ${parsed.operator} ${parsed.value}` : `karma did not satisfy ${raw}`],
  };
}

export function evaluateRule(rule: AutomodRule, input: SimulationInput, runtimeState: SimulationStateSnapshot): RuleEvaluationResult {
  const reasons: string[] = [];

  if (input.isModerator && rule.metadata.moderators_exempt !== false) {
    return { matched: false, reasons: ['Moderators are exempt for this rule.'] };
  }

  const expectedType = typeof rule.metadata.type === 'string' ? String(rule.metadata.type).toLowerCase() : 'any';
  if (expectedType !== 'any' && expectedType !== input.contentType) {
    return { matched: false, reasons: [`type mismatch: expected ${expectedType}, got ${input.contentType}`] };
  }

  const author = (rule.metadata.author ?? {}) as Record<string, unknown>;
  const flairCondition = typeof author.flair_text === 'string' ? author.flair_text.toLowerCase().trim() : undefined;
  if (flairCondition) {
    const currentFlair = runtimeState.flairText.toLowerCase().trim();
    if (currentFlair !== flairCondition) return { matched: false, reasons: [`flair_text mismatch: expected "${flairCondition}"`] };
    reasons.push(`flair_text == ${flairCondition}`);
  }

  const accountAgeResult = evaluateAccountAge(author.account_age, input);
  if (!accountAgeResult.matched) return accountAgeResult;
  reasons.push(...accountAgeResult.reasons);

  const karmaRaw = author.combined_karma ?? author.comment_karma;
  const karmaResult = evaluateKarma(karmaRaw, input);
  if (!karmaResult.matched) return karmaResult;
  reasons.push(...karmaResult.reasons);

  const lowerTitle = input.title.toLowerCase();
  const lowerBody = input.body.toLowerCase();
  const combinedText = `${lowerTitle} ${lowerBody}`.trim();

  for (const [key, value] of Object.entries(rule.metadata)) {
    const normalizedKey = key.toLowerCase();
    if (normalizedKey.includes('includes-word')) {
      const keywords = parseKeywords(value);
      const scope = normalizedKey.includes('title') && !normalizedKey.includes('body+title') ? lowerTitle : combinedText;
      const matchedKeyword = keywords.find((keyword) => scope.includes(keyword));
      if (!matchedKeyword) return { matched: false, reasons: [`No includes-word match for ${key}`] };
      reasons.push(`${key} matched "${matchedKeyword}"`);
    }

    if (normalizedKey.includes('(regex)')) {
      const patterns = parseKeywords(value);
      const scope =
        normalizedKey.includes('title') && !normalizedKey.includes('body+title')
          ? input.title
          : normalizedKey.includes('body') && !normalizedKey.includes('body+title')
            ? input.body
            : `${input.title}\n${input.body}`;

      const regexMatched = patterns.some((pattern) => {
        try {
          return new RegExp(pattern, 'i').test(scope);
        } catch {
          return false;
        }
      });
      if (!regexMatched) return { matched: false, reasons: [`No regex matched for ${key}`] };
      reasons.push(`${key} regex matched`);
    }
  }

  return { matched: true, reasons: reasons.length ? reasons : ['No conditions failed.'] };
}
