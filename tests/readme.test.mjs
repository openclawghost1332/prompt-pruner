import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('README documents public demo and local development', () => {
  const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  assert.match(readme, /Prompt Pruner/);
  assert.match(readme, /npm test/);
  assert.match(readme, /GitHub Pages/);
});
