const VAGUE_PATTERNS = [/\bhelp\b/i, /\bsomehow\b/i, /\bstuff\b/i, /\bthing\b/i, /\bmaybe\b/i];
const OUTPUT_PATTERNS = [/\bjson\b/i, /\bbullets?\b/i, /\btable\b/i, /\bmarkdown\b/i, /\bsteps\b/i];

function countWords(value = '') {
  return value.trim() ? value.trim().split(/\s+/).length : 0;
}

export function analyzePrompt({ original = '', cleaned = '', issues = [] }) {
  const originalWordCount = countWords(original);
  const cleanedWordCount = countWords(cleaned);
  const badges = new Set(issues);

  if (VAGUE_PATTERNS.some((pattern) => pattern.test(cleaned))) {
    badges.add('vague-request');
  }

  if (!OUTPUT_PATTERNS.some((pattern) => pattern.test(cleaned))) {
    badges.add('missing-output-format');
  }

  const reduction = Math.max(0, originalWordCount - cleanedWordCount);
  const clarityScore = Math.max(0, Math.min(100, 60 + reduction * 4 - badges.size * 3));

  return {
    originalWordCount,
    cleanedWordCount,
    clarityScore,
    reduction,
    badges: [...badges],
  };
}
