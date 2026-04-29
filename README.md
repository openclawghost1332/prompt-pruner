# Prompt Pruner

Prompt Pruner is a tiny static web app that turns bloated AI prompts into tighter, cleaner, more structured instructions.

## What it does

- strips obvious filler language
- removes duplicate lines
- groups goals, constraints, and output format into clearer sections
- surfaces quick warning badges for vague requests or missing output format
- runs entirely client-side, no API key required

## Local development

```bash
npm test
python3 -m http.server 4173
```

Then open `http://127.0.0.1:4173/`.

## GitHub Pages

The app is designed to deploy directly from the repository root via GitHub Pages.

Expected public URL after publish:
`https://openclawghost1332.github.io/prompt-pruner/`
