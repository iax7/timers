# AGENTS.md

This file provides guidance to AI coding agents when working with code in this repository.

## Commands

```bash
pnpm dev          # dev server with HMR (Vite)
pnpm build        # type-check + production build
pnpm type-check   # vue-tsc only, no emit — fastest correctness check
pnpm lint         # oxlint + eslint with auto-fix
pnpm lint:check   # same, no auto-fix (CI)
pnpm format       # prettier --write over the repo
pnpm format:check # prettier --check (CI)
pnpm test:unit    # Vitest (jsdom)
```

`@` is aliased to `src/` throughout the codebase.

Node version is pinned via `mise.toml` (Node 26) and `package.json` `engines`, not nvm/Volta.

### Code style

- Prettier: no semicolons, single quotes, `printWidth: 100`.
- `pnpm lint` runs oxlint then eslint. `.oxlintrc.json` only treats the `correctness` category as an error (not oxlint's full recommended set). `eslint.config.ts` calls `buildFromOxlintConfigFile('.oxlintrc.json')` to disable ESLint rules oxlint already covers, and ends with `skipFormatting` so ESLint never fights Prettier.
- Tests live in `src/**/__tests__/*.spec.ts`.

## Architecture

### Data model (`src/types/protocol.ts`)

A **Protocol** has metadata (name, description, sets, prepTime, restBetweenSets) plus an ordered array of **Intervals** (label + duration in seconds). No IDs on intervals — only Protocols have `id: string` (generated with `crypto.randomUUID()`).

Total workout duration formula:

```text
prepTime + sets × Σ(interval.duration) + (sets − 1) × restBetweenSets
```

### State (`src/stores/`)

Pinia **setup stores** (not Options API):

- `protocols.ts` — `protocols` is a `ref<Protocol[]>` that is:
  - Initialized from `localStorage` on first load (key: `interval-timer-data`), falling back to `defaultProtocols`
  - Persisted automatically via `watch(..., { deep: true })` with try/catch for quota errors
  - `parseProtocols(json)` is exported for schema validation before writing to storage — used by SettingsView and ImportView
  - Store actions: `addProtocol`, `removeProtocol`, `updateProtocol`, `resetToDefaults`, `loadFromStorage`
- `audioTheme.ts` — selected sound theme (`themeId`, `currentTheme`, `setTheme`), persisted under `interval-timer-audio-theme`

### Routing

Hash history (`createWebHashHistory`).

| Path           | View           | Purpose                                   |
| -------------- | -------------- | ----------------------------------------- |
| `/`            | `HomeView`     | Protocol grid + create/edit form          |
| `/timer/:id`   | `TimerView`    | Active timer for a protocol               |
| `/settings`    | `SettingsView` | Data sync, sound theme, build info        |
| `/import?id=X` | `ImportView`   | Preview-and-confirm restore from paste ID |

`TimerView`, `SettingsView`, and `ImportView` are lazy-loaded. Back navigation uses `router.push('/')` (or `router.replace` in `TimerView`/`ImportView`) instead of `router.back()` so direct URL access always returns home.

### Timer engine (`src/views/TimerView.vue`)

Uses **`requestAnimationFrame`** (not `setInterval`) for the countdown ring. Key variables:

- `phase`: `'prep' | 'interval' | 'rest' | 'complete'`
- `currentSet` (1-indexed), `currentIntervalIndex`, `elapsed` (ms)
- `phaseStart` (rAF timestamp when current phase began), `pausedAt` (ms elapsed when paused)

`tick()` computes `elapsed = pausedAt + (now − phaseStart)` and calls `advance()` when `elapsed >= currentPhaseDurationMs`. `advance()` transitions the phase state machine and queues the next rAF frame. `phaseStart = null` is the reset signal for a new phase.

**Audio** is a Web Audio API synth (no audio library) in `src/audio/useAudio.ts`, with sound definitions in `src/audio/themes.ts`. `audio.init()` must run inside a user gesture (the START button) to unlock `AudioContext`; it is closed on unmount. Sounds: countdown beep (last 3s of each phase), phase-change double-tone, workout-complete arpeggio — all per selected theme.

**Confetti** uses the `canvas-confetti` dependency (`launchConfetti()`), fired on completion. Haptics use `navigator.vibrate` where available.

**Wake lock** (`navigator.wakeLock`) is acquired on start/resume and released on pause/complete/unmount. Re-acquired on visibility change if the timer is still running.

### Form (`src/components/ProtocolForm.vue`)

Supports create and edit modes via an optional `protocol?: Protocol` prop. When provided, form fields are pre-populated and `handleSave` preserves the existing `id`. A `watch(() => props.protocol, ...)` resets the form when switching between protocols in edit mode. The local `FormInterval` interface adds a `_uid` field (generated, never stored) to give each dynamic interval row a stable `v-for` key.

### Data sync (`src/views/SettingsView.vue`, `src/views/ImportView.vue`)

- **Upload**: POSTs `interval-timer-data` to `https://dpaste.com/api/v2/` (365-day expiry), saves the returned URL to `interval-timer-data-url` as JSON (`{ url, date }`)
- **Restore** (SettingsView): fetches `{url}.txt`, runs `parseProtocols()` for validation, writes to storage, calls `loadFromStorage()`
- **Clipboard import** (SettingsView): accepts a dpaste URL or a share link, then applies it the same way
- **Share link**: copy button generates `{origin}#/import?id={pasteId}`
- **Import via link** (`ImportView`): opening the link fetches and validates the paste, then shows a preview (`status: 'preview'`) listing incoming protocols against the current count. It only writes to `localStorage` and calls `loadFromStorage()` after the user explicitly clicks "Import" (`confirmImport()`) — it does not auto-restore on load. "Cancel" routes back to `/` without changing stored data.

### PWA (`vite.config.ts`)

Configured via `vite-plugin-pwa` (Workbox, `generateSW` mode). `base` is `/timers/` when `GITHUB_ACTIONS` is set, else `/`; the manifest `start_url` and `scope` reuse it so GitHub Pages deployment is correctly scoped. Build date and commit SHA are injected at compile time via `define` as `__BUILD_DATE__` and `__BUILD_SHA__` (declared in `env.d.ts`).

### Design system (`src/assets/`)

- `base.css` — minimal reset, removes number input spinners, global `button:active:not(:disabled) { transform: scale(0.96) }`
- `main.css` — CSS custom properties (`--bg`, `--accent`, `--text`, etc.), dark theme, scrollbar styling
- Fonts loaded in `index.html`: **Barlow Condensed** (headings) + **IBM Plex Mono** (numbers/data)
- The interval accent palette (`['#1aff7a', '#ff7a1a', '#ff3a5c', '#00c8ff', '#c084fc', '#ffd700']`) is duplicated in `ProtocolCard` and `TimerView`; keep them in sync
- Button transitions use `0.18s ease-out` with `transform` included; primary buttons add a `box-shadow` glow on hover
