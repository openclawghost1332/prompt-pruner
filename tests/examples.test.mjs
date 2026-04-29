import test from 'node:test';
import assert from 'node:assert/strict';
import { examples } from '../src/examples.js';

test('ships at least two example prompts for the demo', () => {
  assert.ok(examples.length >= 2);
  assert.ok(examples.every((item) => item.title && item.prompt));
});
