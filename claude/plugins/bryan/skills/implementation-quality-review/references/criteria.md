# What to look for

**Criteria** are the qualities to judge by. **Levels** and **Kinds of projects** are questions that apply them, from the whole repository down to a function.

Use all of these as lenses, not a checklist. Report what they reveal, not that you applied them.

## Criteria

### Understandable

- **Readable at a glance.** Names reveal intent. One domain term means one thing everywhere. The main path through the code is easy to follow.
- **Self-documenting.** Names, types, and structure say what the code does. Comments say why: constraints, gotchas, and reasons the obvious approach doesn't work.
- **Local.** Understanding one behavior takes few files and few hops. Hidden inputs are rare: globals, ambient configuration, import side effects, reflection, registration by naming convention.
- **Unsurprising.** Things do what their callers would expect, defaults are safe, and side effects are visible.

### Conventional

- **Consistent.** Similar things are named, organized, and solved the same way. Look for two ways of doing one thing, and for migrations that stopped halfway.
- **Idiomatic.** Languages, frameworks, and tools are used the way their documentation recommends, with defaults kept unless there's a reason to change them.
- **Vanilla unless it pays.** A custom wrapper, home-grown framework, or unusual tool gives this product something that the standard option, or a well-maintained library, can't.

### Well structured

- **One reason to change.** Each unit answers to one concern, but a concept that always changes together isn't scattered across tiny units.
- **Cohesive and loosely coupled.** What changes together lives together. Modules meet at narrow, stable contracts, without cycles or reaching into each other's internals.
- **Deep interfaces.** A small public surface hides substantial work. It's shaped by what consumers need to do, exposes nothing they don't use, and leaks no implementation details.
- **Policy apart from mechanism.** Business rules don't depend on storage, transport, or vendor details. Decisions are separate from side effects, so logic can be tested without mocks.
- **Honest extension points.** Implementations honor the whole contract they claim, including errors and edge cases. Composition is preferred to inheritance. Extension points exist where variation has occurred.
- **Invalid states are hard to express.** Types carry the invariants, and untrusted input is parsed into them once, at the boundary.
- **Sound over time.** It's clear who owns each piece of state and what can change it. Ordering, concurrency, transactions, retries, and cache invalidation are handled by design, not left for each caller to get right.

### Proportionate

Look for too much as hard as for too little.

- **Abstraction** earns its indirection when it hides a real mess, follows its consumers' use cases, and holds a policy instead of forwarding calls. Suspect any abstraction that's unused or used once, unless it's a likely seam for tests or for a future feature that an accepted vision, spec, or plan points to. Extracting a function to name one step of a longer one is fine.
- **Reuse** stops short of over-DRYness. A piece of knowledge needs one source of truth, but code that merely looks alike can wait for a third occurrence. Suspect shared helpers that branch on who's calling, shared code that ties together modules with different reasons to change, and tests or configuration that can't be read without opening several shared files. The fix is often to inline the code again and extract only what proved common.
- **Missing structure** is the opposite failure. Look for one rule maintained in several places, the same condition repeated wherever a type or status is handled, values that always travel together, and a domain concept that the documentation names but the code doesn't. The clearest sign is a fix that reached one copy and not the others. Waiting for a third occurrence applies to code that looks alike, not to a rule that has to stay the same everywhere.
- **Size** hints at structure. A long function, a crowded file or folder, or a project with many folders often holds several things that deserve their own names. Use the size signals to find candidates, starting with the largest, never as findings in themselves. Recommend a split only when each part would have a clear purpose of its own. Long but uniform is fine, such as a lookup table, a folder of migrations, or a plain sequence of steps. Look for the opposite too: tiny files and folders that only make sense together.
- **Optimization** answers a measurement or an evident scaling problem, such as a query per row or an unbounded load. Otherwise clarity wins.
- **Automation** covers work that's frequent or error-prone. Rare, simple steps are written down instead.
- **Documentation,** comments included, gives purpose, setup, rationale, and gotchas. It doesn't repeat what the code says, teach the basics of a tool, or describe the present inaccurately.
- **Surface area** is all in use. Suspect speculative options, stale feature flags, unused exports and dependencies, and commented-out code.

### Safe to change

- **Fails fast.** Mistakes surface at the earliest point that can catch them: compiler, build, startup, then request boundary. Failures off the critical path degrade on purpose.
- **Consistent errors.** Failures have one shape, with a stable code and enough context to act on. Expected outcomes are distinct from failures. Nothing is swallowed.
- **Tested where it matters.** Tests check behavior through public interfaces, at the lowest level that can catch the defect, quickly and repeatably. Look for important behavior without tests, and for tests that would still pass if the code broke. Treat code that's hard to test as a design signal.
- **Enforced by tooling.** Rules that matter are applied by types, linters, generators, and CI, not by memory. Lint suppressions and type escapes are rare, narrow, and explained.
- **Able to evolve.** Contracts, schemas, and event formats can change without breaking their consumers. Migrations and deployments are safe to repeat.

### Quick to work on

- **Setup** is short, documented, and pinned to known tool versions.
- **Commands** are discoverable and conventionally named, with one obvious command per task, and CI runs the same ones.
- **Running and debugging** an app, a test suite, or a single test takes one step, with realistic data to work with. A failure seen in production can be reproduced locally.
- **Feedback** takes seconds while editing and minutes for full verification. Slow checks run separately. Judge CI by its history as well as its configuration: how long people wait, how often it fails for reasons unrelated to the change, and whether they rerun it until it passes.
- **The right way is the easy way.** Adding something of a common kind has an obvious example or generator to follow.
- **Agents can work here.** What a contributor needs to know is in the repository as text. Agent instructions point to it instead of duplicating it. Commands run without prompts and produce readable output.

### Sustainable

- **Current.** Runtimes, frameworks, and dependencies are supported, with a routine way to update them.
- **Independent.** Reliance on one vendor, one maintainer, or a restrictive license is deliberate and contained. Open standards are used where they exist.
- **Operable.** For anything deployed: each build is promoted rather than rebuilt, configuration is separate from code, secrets stay out of the repository, and logs and telemetry are enough to diagnose a failure without redeploying.
- **Secure and private by structure.** Authorization, tenant isolation, validation, and personal-data handling are enforced in one place, not remembered at each call site.

### Hard to reverse

Look for decisions that are cheap to change now and expensive later:

- **Data already written:** tenancy keys, audit history, concurrency versions, time zones, units, currency, deletion semantics, personal-data classification.
- **Contracts already relied on:** API shape and versioning, paging, ordering, identifier formats, error formats, event delivery, localization keys.
- **Infrastructure already running:** account and network layout, regions, state layout, and names that can't change without replacing the resource.
- **Promises already made:** license, service levels, support and deprecation policy.

Recommend acting only if this repository is plausibly heading there and waiting has a real cost. Leaving a capability out is often the right choice, because every capability has to be maintained from the day it ships.

## Levels

For each kind of thing that exists here, ask two general questions:

- **How would you assess the implementation quality of one of these?** The questions below are a starting point. Add the ones this repository's stack and purpose call for.
- **Is it using the right tool for the job?** A tool can be a language, framework, library, data store, platform service, file format, or language feature. Look for a shell script that has grown into a program, hand-written code for what the database or a schema library does well, logic buried in CI configuration, a class where a function would do, or a heavy framework around a small task. Count the cost of switching, and of having two tools for one job: a slightly worse tool used everywhere often beats a better one used once. If a spec chose the tool, the choice is settled. If an accepted decision did, question it only when its reasons no longer hold.

Not everything is made of files, types, and functions. Ask those questions of the nearest equivalent, such as a resource, a module's inputs and outputs, a pipeline job, a migration, or a script.

### Repository as a whole

- Can a newcomer tell from the root what this is, where things live, and how to start?
- Do the commands, tool configuration, CI, release process, and toolchain and dependency management work as one system, or as pieces that piled up?
- Does the repository have the documentation it needs, is it true, and can people find it? Consider engineering (setup, workflow, conventions), product (what it does and why that's valuable), consumer (how to use it), and agent instructions. For agent instructions, use the rubric in the `bryan:harness-review` skill if it's available, but report in this review's format.
- What could be removed without anyone missing it?

### Architecture: the modules and their relationships

- Can you state each module's responsibility in one sentence?
- Do the boundaries match how the code changes, or do most changes cross several of them?
- Do dependencies run in a deliberate direction, and does anything enforce it?
- Are the contracts between modules explicit and narrow?
- Who owns each piece of data and its schema? Is any concept modeled more than once without a reason?
- Is shared code a set of coherent modules, or a place where leftovers collect?
- If you rebuilt this today, knowing what it has become, what would differ? Which part of that difference can be reached from here in small steps?

### Cross-cutting change: one capability that spans modules

Answer these from the change traces.

- How easy is it to add or update a domain entity that needs changes to the database, API, UI, and consumer-facing documentation?
- How many places have to change, and can the steps ship separately?
- What ties the steps together: shared or generated types, contract tests, a checklist, or memory? If one is forgotten, what notices?
- Is there a complete example to copy, and do the existing entities all follow the same path?
- From any one piece, can you find the others?
- How do the same questions come out for other things that span modules, such as a permission, a setting, an error type, or a localized string?

### Module (project, package, service)

- From the outside, is it clear what it does, why it exists, and how to use it?
- Is the public entry point small and deliberate?
- Do its folders reflect its parts, with clear relationships between them?
- Can it be built, tested, and changed on its own?
- Where its commands, configuration, tests, or documentation differ from sibling modules, is there a reason?
- Would it be simpler merged with a neighbor, or split?

### File

- Does it have one purpose, and do its name and location give that purpose away?
- Is it obvious what's exported and what's internal?
- Do its contents change together?
- Does their order help someone reading from the top?

### Type (class, interface, enum, schema)

- Can you tell its responsibility from its public members alone?
- Are those members the fewest its consumers need?
- Can it exist in an invalid state? Are its mutability and lifecycle obvious?

### Function

- Can a caller predict what it does from its signature, including side effects and how it fails?
- Does it do one thing, at one level of abstraction?
- Is it easy to call wrong, with boolean flags, many parameters, or arguments that are easily swapped?
- Can you follow the main path without tracking deep nesting or distant state?
- Can it be tested without elaborate setup?

## Kinds of projects

Ask these in addition to the questions under **Levels**. Go by what each project is, not by what the repository is called. A monorepo often contains libraries and infrastructure, and a repository of nothing but infrastructure can be a workspace with an orchestrator.

### Library or package: code that others depend on, whether it's published or internal

- Is it clear what's public, and is anything public by accident, such as deep imports, internal types, or a dependency's types?
- Would anything notice a breaking change before release? Do version numbers, the changelog, and deprecations tell consumers what they need to do?
- Are the runtimes, platforms, and framework versions that it claims to support the ones it's tested on?
- What does it impose on its consumers: dependencies, version ranges, global state, logging, load time?
- Do the tests exercise what gets published, including its entry points, type declarations, and list of files?
- Can a consumer get from the README to a working example, and does anything keep the examples working?

### Infrastructure: definitions of cloud resources, clusters, networks, or pipelines

- How much can one mistake break? Are state files or stacks divided by owner, rate of change, and what may fail together?
- Is it easy to see how environments differ, and is each difference deliberate? Do they share definitions, or are they copies that have drifted?
- Can a reviewer see what a change will do before it's applied, and is every change applied the same way? Would anyone notice a change made by hand?
- Which edits would destroy or replace something that holds data, and what stops that? Has restoring it been tested?
- Could it be rebuilt from this repository? Is it written down what has to exist first, and in what order the rest follows?
- Does each module make a decision for its callers, or only pass arguments through to the resources it wraps?

### Workspace: several projects in one repository, with or without an orchestrator such as Nx, Turborepo, Bazel, or Pants

- Does a change build, test, and deploy everything it affects, and little else? Are the declared inputs and dependencies complete? A missing one means a stale cache or a skipped test.
- From the root, can you tell which projects exist, what each is for, and which ones depend on it? Can you work on one without setting up the rest?
- Do projects in different languages share what's worth sharing, such as task names and the shape of CI, without forcing one ecosystem's habits on another?
- Where projects exchange data, is the contract generated from one definition, or kept in step by hand? Does it tolerate old and new versions running at the same time?
- Can each deployable project be released and rolled back on its own?
- Are dependency and tool versions a policy, or accidental variety? Does the orchestrator save more work than its configuration costs?
