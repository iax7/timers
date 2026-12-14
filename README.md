<h1 align="center">
  <a href="https://github.com/iax7/timers"><img src="public/pwa-512.png" alt="Interval Timer" width="72" valign="middle" /></a> Interval Timer
</h1>

<p align="center">
  <a href="https://github.com/iax7/timers"><img src="https://img.shields.io/github/stars/iax7/timers?style=flat&amp;label=%E2%98%85&amp;color=08C" alt="GitHub stars" /></a>
  <img src="https://img.shields.io/badge/license-MIT-08C?style=flat" alt="License: MIT" />
  <img src="https://img.shields.io/badge/node-26-5FA04E?style=flat&amp;logo=node.js&amp;logoColor=white" alt="Node 26" />
  <img src="https://img.shields.io/badge/Vue-3-42B883?style=flat&amp;logo=vue.js&amp;logoColor=white" alt="Vue 3" />
  <img src="https://img.shields.io/badge/offline--first-PWA-5A0FC8?style=flat" alt="Offline-first PWA" />
</p>

<h2 align="center">Build the protocol. Press start. Stop looking at your phone.</h2>

<p align="center">
  A workout interval timer for Tabata, HIIT and Japanese walking: prep time,
  sets, rest between sets, sound cues and a countdown ring you can read from
  across the room. Installable, offline, no account.
</p>

<h3 align="center"><a href="#getting-started"><ins>Get started</ins></a> &nbsp;·&nbsp; <a href="https://iax7.github.io/timers/"><ins>Try it →</ins></a></h3>

<p align="center">
  <img src="docs/img/1-home.png" alt="Timer list with three built-in protocols, each showing total duration, interval palette, sets, prep and rest" width="960" />
</p>

## Features

<table>
<tr>
<td width="50%" valign="middle">

### A ring you can read from a metre away

One countdown ring, one phase label, one colour per phase: prep, work, rest. Sets are dots above the elapsed and remaining totals, so you always know where you are without reading numbers.

[Try the Tabata timer →](https://iax7.github.io/timers/#/timer/tabata)

</td>
<td width="50%">
  <a href="docs/img/3-timer-running.png"><img src="docs/img/3-timer-running.png" alt="Running Tabata timer with a green countdown ring, WORK HARD! phase label, set dots and total times" width="100%" /></a>
</td>
</tr>
<tr>
<td width="50%" valign="middle">

### Protocols, not one-off timers

Name it, describe it, set the sets, prep and rest, then stack as many intervals as the workout needs. Each row is labelled and timed separately, and the card tells you the real total before you start.

</td>
<td width="50%">
  <a href="docs/img/2-new-timer.png"><img src="docs/img/2-new-timer.png" alt="New timer form with name, description, sets, prep and rest fields and a list of labelled intervals" width="100%" /></a>
</td>
</tr>
<tr>
<td width="50%" valign="middle">

### Sound, haptics and a wake lock

Four sound themes — Default, Gym, Zen, Retro 8-bit — with countdown beeps on the last three seconds and a double tone on phase change. Vibration where the device supports it, and the screen is kept awake while the clock runs.

</td>
<td width="50%">
  <a href="docs/img/4-settings.png"><img src="docs/img/4-settings.png" alt="Settings with cloud backup, restore, clipboard import, sound theme picker and build info" width="100%" /></a>
</td>
</tr>
</table>

**Also in the box:**

- **Installable PWA**: add it to the home screen on Android, iOS or macOS and it works offline.
- **Built-in protocols**: Japanese Walking, Tabata and Basic HIIT are there on first run, removable like any other.
- **Your data stays put**: timers live in `localStorage`; there is no server and no account.
- **Backups you can move**: upload to [dpaste.com](https://dpaste.com) and restore from the saved link, a pasted URL, or a share link (`#/import?id=…`) that previews before it overwrites anything.
- **Confetti on finish**: because the last set deserves it.
- **Small stack**: Vue 3 + TypeScript + Pinia + Vue Router, no UI framework, no audio library.

<p align="center">
  <img src="docs/img/5-mobile.png" alt="The same timer list on a phone, one protocol per row" width="320" />
</p>

---

## Requirements

**Node 26**, pinned in `mise.toml` and `package.json` `engines`. Package manager: `pnpm`.

## Getting started

```sh
pnpm install
pnpm dev
```

App at <http://localhost:5173>.

## Build

```sh
pnpm build        # type-check + production build into dist/
pnpm preview      # serve the build locally
```

Pushing to `master` deploys `dist/` to GitHub Pages with `base: '/timers/'`; locally the base is `/`. Build date and commit SHA are baked in and shown in Settings.

## Test and lint

```sh
pnpm test:unit     # Vitest (jsdom)
pnpm type-check    # vue-tsc
pnpm lint          # oxlint --fix
pnpm format        # oxfmt
```

## Docs

- [AGENTS.md](AGENTS.md): data model, state stores, timer engine and design system notes.

---

<p align="center">
  <sub>Interval Timer is open source under the <a href="LICENSE">MIT License</a>.</sub>
</p>
