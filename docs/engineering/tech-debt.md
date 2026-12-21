# Tech debt

Shortcuts taken knowingly, and working code that could be better.

## The language rules are largely generic

Most files in `claude/configs/rules/` are adapted from awesome-copilot, and tell Claude what it does anyway, such as "Write idiomatic, concise Python".

- **Effect:** each one adds about 500 to 1,300 words to any session that touches a matching file, and hides the few lines that do change something.
- **Fix:** review each file with the `harness-review` skill, and keep only the lines that change Claude's behavior.

## `csharp.md` contradicts CLAUDE.md on comments

The rule says "Write clear and concise comments for each function". CLAUDE.md asks for comments only where the code can't speak for itself. `reactjs.md` ends with a similar line, "Add documentation and code comments".

- **Effect:** needless comments, or a different result each time.
- **Fix:** delete both lines.

## The Playwright rule loads for every unit test

`playwright-typescript.md` and `node-tests.md` both match `**/*.test.ts` and `**/*.spec.ts`.

- **Effect:** sessions that write Jest or Vitest tests also load about 780 words on browser tests, and the reverse.
- **Fix:** narrow the Playwright rule's `paths` to where end-to-end tests live, such as `**/e2e/**`.
