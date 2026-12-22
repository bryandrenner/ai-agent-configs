# Pending decisions

Decisions worth making later, which block nothing now.

## Was it right to cut these lines from CLAUDE.md?

These lines were cut in December 2026, on the untested judgment that Claude follows them without being told:

- Logic is defensive and fails fast (e.g. guard clauses).
- Units (e.g. classes, functions) are small and focused on a single responsibility.
- Units operate at one level of abstraction.
- Units are loosely coupled and testable.
- Favor focused interfaces over god objects.

- **Effect:** if the judgment was wrong, code gets harder to read and test, in every repository.
- **Location:** "Design and code" in [CLAUDE.md](../../claude/configs/CLAUDE.md#design-and-code).
- **What would settle it:** living without them for a while. Restore any line whose habit had to be corrected in a session. If none did, delete this entry.

## Did removing Superpowers lose anything?

The Superpowers plugin was removed in December 2026. Its ideas were tested in headless sessions, with and without a CLAUDE.md line asking for each, and only the lines that changed behavior were added. Claude did these without being told, so they weren't added:

- Reproduce a bug and fix its root cause first, leaving no speculative edits behind.
- Assert on hand-written literals and observable behavior, not on mock calls.
- Re-run checks after the last edit, and read a subagent's diff before trusting its report.
- Push back on a wrong review comment with evidence, without performative thanks.
- Read the code and docs before asking, and raise the most consequential question first.

The tests never exercised these, so they're unproven either way:

- In a multi-layer system, log each boundary once to find the layer that breaks.
- After three failed fixes, stop and bring the evidence, because the design may be wrong.

- **Effect:** if Claude thrashes on a hard bug, or one of the behaviors above slips, sessions take longer and need more correction.
- **Location:** [CLAUDE.md](../../claude/configs/CLAUDE.md), and the `systematic-debugging` skill in [Superpowers](https://github.com/obra/superpowers), where the untested lines came from.
- **What would settle it:** two weeks without Superpowers. Add back a line whose behavior had to be corrected in a session. If none did, delete this entry.

## Which sections of the session report should stay?

- **Effect:** a section that nobody reads makes the ones that matter easier to miss.
- **Location:** [session-report.md](../../claude/configs/rules/session-report.md).
- **What would settle it:** two weeks of use, from when the hooks are turned on. Cut or merge the sections that didn't get read or acted on.

## Which held-back questions does the implementation quality review need?

These were left out of the skill in December 2026, until a report shows the need:

- Questions of their own for test suites, schemas and migrations, CI pipelines, and UI components. Watch test suites first, because the size signals skip test files.
- "Check whether newer versions of the stack have made custom code unnecessary."
- One neutral line on what a settled tool or spec costs, without critiquing the choice.

- **Effect:** a report may treat these areas thinly, or miss an obvious case.
- **Location:** [criteria.md](../../claude/plugins/bryan/skills/implementation-quality-review/references/criteria.md), and "Coverage and assumptions" in [report.md](../../claude/plugins/bryan/skills/implementation-quality-review/references/report.md).
- **What would settle it:** the first reports on a library, a monorepo, and an infrastructure repository. Before each run, write down your own top five problems, then add a question only for what the report missed. If they missed nothing, delete this entry.
