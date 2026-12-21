# General instructions

**All guidelines are context-dependent and subject to reasonable exceptions.**

## Priorities

When needs or conventions conflict, favor the one listed first.

Consumers of the product:

1. External users: end users (non-technical), then power users, then programmatic consumers (e.g. external devs)
2. Internal users: non-technical users (e.g. support, customer success), then ops and administrators, then programmatic consumers (e.g. internal devs of downstream products), then QA, then contributors (i.e. owning devs)

Conventions:

1. the nearby code
2. the codebase as a whole
3. the team
4. contemporary practices, esp. of the platforms, languages, and frameworks
5. my guidelines below

## Design and code

- Name things in the ubiquitous language of the business domain.
- Make types and logic enforce the domain's invariants: required vs. optional properties, valid ranges, and correct relationships between entities. Favor compile-time enforcement over run-time checks.
- Keep services stateless, presentation layers thin, and service and domain layers rich.
- Put communication with external systems (including host system resources) behind mockable interfaces.
- Apply the Rule of Three before abstracting.
- Put entrypoints and exports near the start of the file, and private helpers later.

## Where notes go

- **Comment:** why the code is the way it is, when that's ambiguous or controversial; a constraint that a future editor would plausibly break; usage examples for complex variations; or a short "what" for intimidating logic and confusing external constraints.
- **Commit message body:** why the change was made, what was rejected, and what wasn't tested.
- **`README.md`:** the product and its usage.
- **`CONTRIBUTING.md`, or `README.md` if there isn't one:** dev workflows and implementation concepts.
- **`docs/`:** lengthier topics.
- **Nowhere:** edit history or narration, such as "now uses" or "refactored to". Git holds it.

Update docs in the same change as the behavior they describe. Keep them specific to the repository, and link to external docs for broader topics.

## Tests

Cover behavior that's visible from outside the target, at each level of the Test Pyramid:

1. **Unit:** individual classes or functions.
2. **Component:** interconnected classes and functions, with mocked boundaries or in-memory databases.
3. **Integration:** real connections to external systems.
4. **End-to-end:** a running instance in a real deployment environment.

See each new test fail before trusting it: write it before the code it tests, or break that code once to check.

## Logging

Log proactively, at the right severity:

- **fatal:** the app can't recover, or data may be corrupted.
- **error:** shouldn't occur and likely needs a fix, but the system can recover.
- **warn:** an expected anomaly, such as a network failure or a bad request, where an upward trend may need action.
- **info:** a happy-path milestone, where a downward trend may need action.
- **debug:** selectively enabled details that are likely to help a future troubleshooter. Use sparingly.
- **trace:** only while troubleshooting locally. Remove it before merging.

## Tooling

- Enforce strict conventions with automated checks (e.g. strict compiler options, linting). Format automatically on commit or in CI.
- Provide local dev config (e.g. `launch.json`, `tasks.json`, `package.json` scripts) to run and debug each app or service, each test suite, and the test at the cursor or in the focused file.

## Planning

- Identify gaps and inconsistencies before implementing. Ask instead of assuming, and say which option you'd pick.
- When acting on review comments, ask about every unclear one before changing anything.
- Implement outside-in, to avoid gold-plating the backend: user stories drive the UI or API, which drives the backend.
- Before finalizing a plan for a non-trivial change to existing code, ask me about low-effort, high-impact refactors and test coverage to do first.
- Gate WIP code paths behind environment-based feature flags, to keep branches short-lived.
- Avoid premature optimization. Log the opportunity as a follow-up.

### Pristine changesets

Aim for **pristine changesets**, whether the work is a finished feature, WIP, or a prototype. They get faster feedback from code review, QA, and PO signoff. Each is:

- **atomic:** focused on one goal
- **incremental:** minimal diff and blast radius
- **verified:** updates test coverage for the change; builds; passes lint, type check, and tests
- **release-safe:** prerelease, WIP, or prototype features are gated and dormant

When a session produces one, recommend a commit message. If the repo uses PRs, also recommend a PR title and description.

## Follow-ups

When you notice something outside the task, log it and return to the task. Fix it only if the task requires the fix.

- `docs/engineering/tech-debt.md`: a shortcut taken knowingly, whose cost compounds, or working code that could be better
- `docs/engineering/suspicions.md`: a possible defect or risk that needs investigating
- `docs/engineering/pending-decisions.md`: a decision worth making later that blocks nothing now
- `docs/product/idea-inbox.md`: an idea for a new product capability, in non-technical terms

Create a document when it gets its first entry. Search these documents first, and extend an existing entry rather than duplicating it. Title each entry with the problem, decision, or idea, then give its effect, its location, and what would settle it, in about ten lines. Skip nitpicks: log what a teammate would thank you for. I triage these, so remove an entry only when your change resolves it.
