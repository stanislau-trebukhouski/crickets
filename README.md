<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/dark.png">
  <img alt="Crickets. The headline says 4 companies have gone quiet. Below it, each application has a timeline with one dot for every day without an answer." src="docs/light.png">
</picture>

# Crickets

[![CI](https://github.com/stanislau-trebukhouski/crickets/actions/workflows/ci.yml/badge.svg)](https://github.com/stanislau-trebukhouski/crickets/actions/workflows/ci.yml)

A job application tracker that shows which companies have gone quiet.

**[Try the demo](https://stanislau-trebukhouski.github.io/crickets/)**. The companies in it are made up, and anything you add stays in your browser.

Most trackers sort applications into columns. When I'm applying, my question is a different one: who hasn't answered, and is it time to write again? So every row here is a timeline. Bars show the stages, and after the last word from the company there is one dot for each day of silence. The dots change color when it's your turn to write. That takes 10 days after applying and only 3 once there's an offer.

## Run it

You need Node 22.

```bash
npm install
npm run dev
```

`npm run check` runs types, lint and unit tests. `npm run test:e2e` runs the browser tests; the first time, get the browser with `npx playwright install chromium`.

## How it's built

React 19, TypeScript, Zustand, Vite. Tests use Vitest, Testing Library and Playwright. There is no UI kit; the styles are one CSS file with tokens.

**Only events are stored.** An application is a list of things that happened: applied, moved, reply, nudge, closed. The stage, the silence and the timeline are worked out from that list in [`statusOf`](src/domain/application.ts), so they can't disagree with each other. The cost is recalculating on every render, which doesn't matter for the few hundred rows a job search can produce.

**Dates are days, not timestamps.** "9 days ago" shouldn't change with the time zone or break when the clocks go forward. [`day.ts`](src/domain/day.ts) works with `YYYY-MM-DD` only.

**Layers are checked by the linter.** The domain can't import React, and UI components can't reach into the store. [`eslint.config.js`](eslint.config.js) turns that into build errors.

**Files from outside aren't trusted.** A backup is checked event by event before it replaces anything. If one part is wrong, the whole file is refused and your list stays as it was.

**The filter and search live in the URL**, so a view survives a reload.

**Accessibility is tested.** Playwright runs axe in the light and the dark theme. Each timeline also has a text version for screen readers.

## Working with AI

I built this with Claude Code. The rules it follows are in [`AGENTS.md`](AGENTS.md), and where I could, I made them checks: layer boundaries fail the lint, and accessibility problems fail the browser tests. That caught a skipped heading level in the first version.

## What it doesn't do

There is no sync between devices, because there is no server. Use the backup file to move your data. It also can't read your email, so you log replies by hand.

## License

MIT
