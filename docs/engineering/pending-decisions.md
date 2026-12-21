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

## Which sections of the session report should stay?

- **Effect:** a section that nobody reads makes the ones that matter easier to miss.
- **Location:** [session-report.md](../../claude/configs/rules/session-report.md).
- **What would settle it:** two weeks of use, from when the hooks are turned on. Cut or merge the sections that didn't get read or acted on.
