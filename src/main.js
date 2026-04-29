import { prunePrompt } from './pruner.js';
import { analyzePrompt } from './metrics.js';
import { examples } from './examples.js';

const input = document.querySelector('#prompt-input');
const output = document.querySelector('#output');
const scoreCard = document.querySelector('#score-card');
const badgeList = document.querySelector('#badge-list');
const copyStatus = document.querySelector('#copy-status');
const pruneButton = document.querySelector('#prune-button');
const exampleButton = document.querySelector('#example-button');
const copyButton = document.querySelector('#copy-button');

let exampleIndex = 0;

function formatBadge(badge) {
  return badge.replace(/-/g, ' ');
}

function render(prompt) {
  const pruned = prunePrompt(prompt);
  const report = analyzePrompt({
    original: prompt,
    cleaned: pruned.cleaned,
    issues: pruned.issues,
  });

  output.textContent = pruned.cleaned || 'Add a prompt to see the cleaned version.';
  scoreCard.textContent = `${report.clarityScore}/100`;
  copyStatus.textContent = `${report.originalWordCount} → ${report.cleanedWordCount} words · removed ${pruned.removedDuplicates} duplicates`;

  badgeList.innerHTML = '';
  const badges = report.badges.length ? report.badges : ['ready-to-copy'];
  for (const badge of badges) {
    const element = document.createElement('span');
    element.className = 'badge';
    element.textContent = formatBadge(badge);
    badgeList.append(element);
  }
}

async function copyOutput() {
  try {
    await navigator.clipboard.writeText(output.textContent);
    copyStatus.textContent = 'Copied pruned prompt to clipboard.';
  } catch {
    copyStatus.textContent = 'Clipboard access failed. Select and copy manually.';
  }
}

pruneButton.addEventListener('click', () => render(input.value));
exampleButton.addEventListener('click', () => {
  exampleIndex = (exampleIndex + 1) % examples.length;
  input.value = examples[exampleIndex].prompt;
  render(input.value);
});
copyButton.addEventListener('click', () => copyOutput());

input.value = examples[0].prompt;
render(input.value);
