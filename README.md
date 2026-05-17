# Kokoro TTS Obsidian Plugin

Personal Obsidian plugin for text-to-speech using Kokoro via the DeepInfra API.

## Features

- Text-to-speech powered by Kokoro (hexgrad/Kokoro-82M) via DeepInfra.
- Settings for API key, model ID, and voice ID.
- Configurable voice selection (e.g. af_bella, am_adam, bf_emma).

## Development

```bash
corepack enable
pnpm install
pnpm run test
pnpm run lint
pnpm run typecheck
pnpm run build
```

## Local Installation

1. Build the plugin with `pnpm run build`.
2. Create the plugin folder `.obsidian/plugins/kokoro-tts/` in your vault.
3. Copy `main.js`, `manifest.json`, and `styles.css` into that folder.
4. Reload Obsidian and enable `Kokoro TTS` in Community Plugins.

## GitHub Release Assets

For a GitHub-hosted personal plugin repo, publish these build artifacts in your release:

- `main.js`
- `manifest.json`
- `styles.css`