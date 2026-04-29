import test from 'node:test';
import assert from 'node:assert/strict';
import { prunePrompt } from '../src/pruner.js';

test('removes duplicate instruction lines and filler', () => {
  const input = `Please carefully make sure you really follow every instruction carefully.
Please carefully make sure you really follow every instruction carefully.
You are an expert assistant.
Please note that I would like a concise answer.`;

  const result = prunePrompt(input);

  assert.equal(result.cleaned.includes('Please note that'), false);
  assert.equal(result.cleaned.includes('You are an expert assistant.'), true);
  assert.equal(result.cleaned.split('\n').filter(Boolean).length, 2);
  assert.equal(result.removedDuplicates, 1);
  assert.ok(result.issues.includes('filler-language'));
});

test('groups goal, constraints, and output sections when bullets are present', () => {
  const input = `Goal: explain the codebase\n- be concise\n- include risks\nOutput as bullets`;
  const result = prunePrompt(input);

  assert.match(result.cleaned, /## Goal/);
  assert.match(result.cleaned, /## Constraints/);
  assert.match(result.cleaned, /## Output/);
});
