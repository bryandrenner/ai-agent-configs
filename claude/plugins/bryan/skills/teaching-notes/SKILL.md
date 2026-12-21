---
name: teaching-notes
description: Adds `[101]` comments that teach general background on a technology or practice to readers at an intermediate level or below. Use when writing or editing files in a repo whose AGENTS.md or CLAUDE.md has a `101 topics:` line that covers the technology at hand, or when asked to add, trim, or strip 101 notes.
---

# Teaching notes

A `[101]` note explains something general about a technology or practice, for a contributor who is still learning it. The tag lets experienced readers hide or strip the notes.

## When to add one

- Only for topics in the repo's `101 topics:` line in AGENTS.md or CLAUDE.md, or ones that the user asks for. Without either, add none.
- Only where a reader at an intermediate level or below would likely get stuck on the code at hand.
- Only general knowledge. Anything specific to the repo, such as why the code is the way it is, goes in an ordinary comment without the tag, so that it survives stripping.

## Syntax

Put each note on its own line: the comment leader, a space, `[101]`, a space, then the text. Tag every line of a longer note, because notes are stripped line by line. Never put one at the end of a line of code.

```ts
// [101] Nx caches a target's output by hashing its declared inputs.
// [101] A file missing from `inputs` means stale cache hits.
const inputs = ['default', '^production']
```

In Markdown, use a blockquote: `> [101] <text>`.

## Long or repeated notes

When a note would run past three lines, or repeat across files, leave one line that links to a tutorial instead: `// [101] How Nx caching works: <url>`.

1. Link to an existing tutorial, trying the official docs first. Open the page to confirm that it covers the point.
2. As a last resort, when no satisfactory tutorial exists, write one in `docs/engineering/101/<topic>.md` and link to that. Say at the top what the existing ones lacked, so that it can be retired when a better one appears.

## Stripping

When the user no longer needs a topic, remove its notes and take it off the `101 topics:` line. To remove every note, commit or stash other work first, then run this from the repo's root:

```sh
git grep -lzF '[101]' | xargs -0 perl -ni -e 'print unless m{^\s*(//|#|--|;|>) \[101\] }'
```

Then review the diff, and look for notes in other comment styles, which the pattern doesn't match: `git grep -nF '[101]'`.
