const FILLER_PATTERNS = [
  /\bplease note that\b/gi,
  /\breally\b/gi,
  /\bcarefully\b/gi,
  /\bmake sure\b/gi,
];

function normalizeWhitespace(value) {
  return value.replace(/\s+/g, ' ').trim();
}

function cleanLine(line, issues) {
  let current = line;
  for (const pattern of FILLER_PATTERNS) {
    if (pattern.test(current)) {
      issues.add('filler-language');
    }
    current = current.replace(pattern, ' ');
  }

  current = current
    .replace(/\s+([.,!?;:])/g, '$1')
    .replace(/\bI would like\b/gi, '')
    .replace(/\bPlease\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (/^(you\s+)?follow every instruction\.?$/i.test(current)) {
    issues.add('filler-language');
    return '';
  }

  return current;
}

function classifyLine(line) {
  const lower = line.toLowerCase();
  if (lower.startsWith('goal:')) return 'goal';
  if (lower.startsWith('output')) return 'output';
  if (line.startsWith('-')) return 'constraint';
  return 'instruction';
}

function stripPrefix(line, type) {
  if (type === 'goal') return normalizeWhitespace(line.replace(/^goal:\s*/i, ''));
  if (type === 'output') return normalizeWhitespace(line.replace(/^output(?:\s+as)?[:\s]*/i, ''));
  if (type === 'constraint') return normalizeWhitespace(line.replace(/^-\s*/, '- '));
  return line;
}

export function prunePrompt(input = '') {
  const issues = new Set();
  const lines = input.split(/\r?\n/).map(normalizeWhitespace).filter(Boolean);
  const seen = new Set();
  const kept = [];
  let removedDuplicates = 0;

  for (const line of lines) {
    const key = line.toLowerCase();
    if (seen.has(key)) {
      removedDuplicates += 1;
      issues.add('duplicate-lines');
      continue;
    }
    seen.add(key);

    const cleaned = cleanLine(line, issues);
    if (cleaned) kept.push(cleaned);
  }

  const hasStructuredHints = kept.some((line) => /^goal:/i.test(line) || /^output/i.test(line) || line.startsWith('-'));

  if (!hasStructuredHints) {
    return {
      cleaned: kept.join('\n'),
      issues: [...issues],
      removedDuplicates,
      originalLines: lines.length,
      prunedLines: kept.length,
    };
  }

  const groups = {
    goal: [],
    constraint: [],
    output: [],
    instruction: [],
  };

  for (const line of kept) {
    const type = classifyLine(line);
    const stripped = stripPrefix(line, type);
    if (stripped) groups[type].push(stripped);
  }

  const sections = [];
  if (groups.goal.length) sections.push(`## Goal\n${groups.goal.join('\n')}`);
  if (groups.constraint.length) sections.push(`## Constraints\n${groups.constraint.join('\n')}`);
  if (groups.output.length) sections.push(`## Output\n${groups.output.join('\n')}`);
  if (groups.instruction.length) sections.push(`## Instructions\n${groups.instruction.join('\n')}`);

  return {
    cleaned: sections.join('\n\n'),
    issues: [...issues],
    removedDuplicates,
    originalLines: lines.length,
    prunedLines: kept.length,
  };
}
