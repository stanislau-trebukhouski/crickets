# Rules for coding agents

Run `npm run check` before saying a change is done. Run `npm run test:e2e` too if it touches the screen.

## Layers
`features` may import `ui`, `store` and `domain`. `store` may import `domain`. `ui` and `domain` import neither of the others. ESLint fails the build if a file breaks this, so fix the import and leave the rule alone.

- `src/domain`: plain functions and types. No React, storage or `Date.now()`; today is always passed in.
- `src/store`: the only place that writes to localStorage. Every change goes through `change()`, which is what makes undo work.
- `src/ui`: components that know nothing about job applications. They take props.
- `src/features`: puts the rest together.

## Data
- Store events, never results. If a value can be worked out from `history`, add it to `statusOf`.
- Anything read from a file or from localStorage goes through `parse` in `src/domain/backup.ts`. A new event kind needs a case there and a test with broken input.

## Screen
- Start with a native element (`dialog`, `fieldset`, `input type="radio"`) before writing ARIA.
- Colors come from the tokens at the top of `src/styles.css`, with a light and a dark value.
- Text says what happens when you press the button, and the undo message uses the same words.
