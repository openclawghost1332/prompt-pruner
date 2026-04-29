import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzePrompt } from '../src/metrics.js';

test('scores prompts higher after pruning and surfaces issue labels', () => {
  const report = analyzePrompt({
    original: 'Please really really be concise and please note that output as bullets.',
    cleaned: '## Output\n- Be concise\n- Use bullets',
    issues: ['filler-language']
  });

  assert.ok(report.originalWordCount > report.cleanedWordCount);
  assert.ok(report.clarityScore >= 70);
  assert.deepEqual(report.badges, ['filler-language']);
});

test('detects vague verbs and missing output directives', () => {
  const report = analyzePrompt({
    original: 'Help with this thing somehow',
    cleaned: 'Help with this thing somehow',
    issues: []
  });

  assert.ok(report.badges.includes('vague-request'));
  assert.ok(report.badges.includes('missing-output-format'));
});
