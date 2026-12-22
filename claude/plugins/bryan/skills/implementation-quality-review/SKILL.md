---
name: implementation-quality-review
description: Reviews a whole repository's maintainability and writes a prioritized report of recommended improvements. Use for a full repository or codebase quality review, not for reviewing a diff, branch, or pull request, hunting for bugs, or auditing security.
argument-hint: '[why now, focus, or any other setting, in your own words]'
disable-model-invocation: true
---

# Implementation quality review

Review this entire repository and write a report of prioritized improvements that its maintainers can act on.

Here, **implementation quality means maintainability: how cheaply and safely the next person, human or LLM agent, can understand, change, verify, and operate this code.** Every criterion is a proxy for that. When criteria conflict, or one doesn't fit, return to this definition.

The review is done when a maintainer who knows the code could read the report, agree that it describes their repository rather than a generic one, and start on the first recommendation without asking a question.

Three files hold what every agent in the review needs. Pass on their full paths, never a summary of them, because paraphrasing loses the exceptions.

- `${CLAUDE_SKILL_DIR}/references/rules.md`: what may be written and run, how to judge, and which documents count
- `${CLAUDE_SKILL_DIR}/references/criteria.md`: what to look for, at each level and in each kind of project
- `${CLAUDE_SKILL_DIR}/references/report.md`: how to rate, name, and order findings, and the format of each file in the report

If your context is compacted during the review, reread `rules.md` and your working notes before you continue.

## Settings

Take each setting from the user's request. If it isn't there, use the default.

- **Scope:** the whole repository
- **Focus:** none (e.g. "onboarding", "the billing module", "test suite")
- **Why now:** ask (e.g. "I'm about to onboard new collaborators and want this to be easier to work in", "product commitments are in a lull, and I want to set up future development to go faster")
- **Lifespan stage:** infer it, then ask (e.g. "prototype with one maintainer: app data is ephemeral, databases can be rebuilt from scratch, and backward compatibility doesn't matter yet")
- **Running code:** full local setup. The alternatives are "no services", which skips containers and databases, and "read only", which runs nothing but Git, searches, and counts.
- **Where documents live:** infer it from the repository's folders and instruction files, starting with `docs/engineering/` and `docs/product/` (e.g. "specs in `docs/product/specs/`, accepted decisions in `docs/engineering/decisions/`")
- **Other context the code can't show:** none (e.g. "`legacy/` is being retired in March")
- **Size signals,** for deciding where to look closer:
  - functions over 30 lines
  - files over 150 lines
  - files with more than 5 exports, except barrel files
  - files with more than 10 internal members
  - folders with more than 20 files, not counting tests
  - projects with more than 10 immediate subfolders
  - Clear exceptions: test files, large configuration files, root folders that hold many tools' configuration files, and script-like files such as service bootstrapping
- **Report folder:** `docs/engineering/audit-reports/`
- **Security notes:** final reply only (or the path of a git-ignored file, e.g. `docs/engineering/audit-reports/issues/security.md` after adding it to `.gitignore`)

**Why now** decides which changes to trace and tips close calls when you order the recommendations. **Lifespan stage** decides what's proportionate, what a breaking change costs, and which hard-to-reverse decisions matter yet.

## Process

Track these steps in a task list.

### Prepare

1. **Check for the user's personal instructions,** before you look at the repository. If your context doesn't include their user-level `CLAUDE.md`, ask them to attach it, or to reply "skip". Ask only that, and end your turn. Cloud sessions don't load it. It starts with "General instructions" and has a "Follow-ups" section. A repository's own `CLAUDE.md` is a different file.
2. **Create a folder for working notes** in a temporary directory outside the repository, so that a long review survives context limits. If the user attached their instructions, save them there and give every subagent the path.
3. **Read `rules.md` and `criteria.md` in full.** Read `report.md` before you consolidate.

### Agree on a plan

Take a quick look, without running the repository's code: its README, folders, languages, rough size, workspace and CI configuration, recent history, and any earlier report. Then send one message and wait for the reply. Give a default for everything you ask, so that "go" is a complete answer.

- **What you see:** the purpose, the kinds of projects in it, and the lifespan stage you infer
- **What you need:** the reason for this review if it's missing, and anything else that would change the plan
- **How big it gets:** the review units, the number of subagents, and what you'd sample instead of reading in full
- **What you'd run:** the setup steps that start containers or databases, and any that you'd skip or aren't sure are safe

Fit the plan to the repository. If you can read all of it yourself, you need few subagents or none. Group small related modules, and plan more than ten units only if the user agrees to it here.

After that, work through to the finished report without stopping for questions. Where you have to assume something, choose the most reasonable reading and list it in the report. If nobody is there to answer, or the request says not to stop, go ahead with your defaults and list them too.

### Orient

Build a one-page profile in your notes before judging anything:

- **Purpose and consumers:** what it does, for whom, and at what stage. Consider every consumer: end users, API or library consumers, operators, support staff, content editors, contributors, and agents.
- **Shape:** stack, modules, how modules depend on each other, the rough size of each, how much exceeds the size signals, and the largest outliers.
- **Intent:** standards, accepted decisions, visions, specs, and earlier reviews. Don't raise a recommendation that maintainers already declined unless something has changed.
- **Workflow:** follow the documented setup literally in a throwaway clone, from clone to verified, as far as **Running code** allows. Note every failure, guess, undocumented step, and step that wasn't safe to run. Time the main commands.
- **Known debt:** debt records, suspicions, open issues if you can read them, TODO and FIXME comments, and skipped tests.
- **Baseline:** results from the type checks, linters, tests, and dependency checks the repository already has.
- **Hot spots:** source files that change often and are large or complex. List this repository's source extensions, and skip generated files and files that no longer exist. Run `git rev-parse --is-shallow-repository` first. If it prints `true`, run `git fetch --unshallow`, and if that fails, report that the history was unavailable and draw no conclusions from it.

  ```sh
  git log --since="12 months ago" --no-merges --no-renames --format= --name-only -- '*.ts' '*.tsx' '*.sql' | sort | uniq -c | sort -rn | head -50
  ```

  For each hot spot, list what changes in the same commits. Files that keep changing together, in one module or across several, may be sharing a rule that has no home of its own:

  ```sh
  git log --since="12 months ago" --no-merges --no-renames --full-diff --format= --name-only -- '<file>' | sort | uniq -c | sort -rn | head -20
  ```

- **CI history:** what it costs in practice, if the repository uses GitHub Actions and `gh` can read it. For another CI service, use its CLI if one is signed in. Otherwise, note that the history was unavailable.

  ```sh
  gh run list --limit 500 --json workflowName,conclusion,attempt,startedAt,updatedAt --jq '
    group_by(.workflowName)[] | {
      workflow: .[0].workflowName,
      runs: length,
      failed: (map(select(.conclusion == "failure")) | length),
      passedOnRerun: (map(select(.conclusion == "success" and .attempt > 1)) | length),
      medianMinutes: (map(select(.conclusion == "success") | (.updatedAt | fromdate) - (.startedAt | fromdate)) | sort | if length == 0 then null else .[length / 2 | floor] / 60 | round end)
    }'
  ```

  For the workflows that fail most, read a few failures with `gh run view <id> --log-failed`. Look for the same failure recurring, runs that passed on a rerun without a fix, slow jobs that every change waits for, and workflows that are always red or never run.

### Trace realistic changes

Trace at least three changes, and more if the repository has several kinds of work. At least one should cross every layer, such as adding a domain entity, or whatever the equivalent is here.

- **Replay at least two real ones.** From git history and pull requests, pick recently merged features that are typical of the work here. Look for later commits that fixed or completed them, because those show what nothing caught at the time.
- **Trace at least one likely one** through the code without making it. Choose it from the reason for this review, if one is given, and from the repository's direction, as its history and its accepted visions, specs, and plans show it. An idea inbox or another proposal isn't direction. For example: change a business rule, replace a major dependency, or diagnose a failure in production.

For each, record which files and modules it touches, what a newcomer would have to guess, and what would catch a mistake or a forgotten step, and how soon. If the history is too short to replay, trace likely changes only. These traces are the most direct evidence of maintainability you can get, so use them to decide which findings matter.

### Evaluate

Divide the review into units that together cover depth and breadth:

- **One unit per module,** or per cluster of small related modules, from module level down to function level.
- **One unit for repository-level concerns,** including commands, tooling, and CI.
- **Units for what a single-module reviewer can't see:** architecture and dependencies, cross-cutting changes, consistency and duplication across modules, tests and verification, documentation. Combine these when the repository is small.

If you can use subagents, run units in parallel. Use a general-purpose type, because search-oriented ones read excerpts instead of whole files. A subagent starts without your context, so give each one:

- its scope, the levels to cover, and the kinds of projects in it
- the full paths to the profile, the change traces, and the three reference files, which it reads before starting
- a file in the notes folder to write to: findings in the full-entry format without codenames or ratings, observations, nits, strengths, issues it came across, and what it read and skipped
- the instruction to reply with only that file's path and the title of each finding, so that your own context lasts

Without subagents, work through the units one at a time and save notes after each.

Read all the code if its size allows. If not, read every public interface, entry point, configuration file, and hot spot, and at least two examples of each repeated kind of thing. For generated and vendored code, review how it's managed, not what it contains.

In a throwaway clone where the tests pass, break at least three important behaviors, one at a time, and see whether a test fails. Restore each before breaking the next. This tells you more than reading the tests or a coverage figure. Give this job to one agent with a clone of its own, so that nobody else reads or runs broken code.

Give each piece of known debt one of three verdicts: **resolved**, **still debt**, or **not worth fixing**, including anything that never was debt. What's still debt competes with your own findings on the same terms. Being written down doesn't raise or lower its rating.

### Look for gaps

The next steps only remove findings, so first look for what's missing. Use a fresh subagent if you can, and give it the profile, the change traces, the coverage notes, and the titles of the findings. Ask:

- Which criteria, levels, and parts of the repository produced nothing? Were they sound, or never examined?
- What would you expect in a repository of this kind and stage that isn't here at all? Reviewers tend to comment only on what they can see.
- Which difficulty in a change trace does no finding explain?

Examine each gap, or list it as skipped in the report. If that turns up something that changes the picture, look for gaps again.

### Consolidate

- Merge duplicates, and group symptoms under their root cause.
- Prefer one fix that prevents a class of problems (a type, a lint rule, shared configuration, a deleted layer) over a list of instances.
- Sort what's left into recommendations, observations, and nits. Rate the recommendations, and give codenames, as `report.md` describes. If an earlier review named an item, keep that codename.

### Verify

Treat each recommendation and each issue as a hypothesis. Before you write it up, try to disprove it, ideally with a fresh subagent that gets only the findings, `rules.md`, and the code. One subagent can check several findings about the same area.

- Does the cited code do what the finding says?
- Is it deliberate, for a reason that still holds?
- Does the recommendation survive contact with callers, tests, public contracts, and the framework version in use?
- Would the change leave less to understand, or only move the complexity?
- Does it depend on a claim about current best practice or a tool's features? Check official documentation if you can, and otherwise mark the claim as unverified.

Drop what fails. If it was tempting but unjustified, move it to "Considered but not recommended". If the facts hold but the cost doesn't, make it an observation. For observations and nits, open each cited location and confirm what's there.

### Write the report

Check that the recommendations don't contradict each other. Then order them, and write each file as `report.md` describes.

### Account for every note

Points get lost between the notes and the report, most often the small ones that came from looking for gaps and verifying. Use a fresh subagent if you can, because it's hard to see what you left out yourself. Give it the notes folder and the files you wrote, and have it go through every notes file point by point, including open questions and side remarks.

For each point, name where it ended up: a recommendation, an observation, a nit, an issue, the security notes, or another section of the report. "Disproved" and "merged into another point" also count. Then add every point that has no place yet, as an observation if nothing else fits.

### Final checks

Before you finish, confirm that:

- every cited location exists and shows what you say it shows
- someone who hasn't read the rest of the report could start work from any full entry
- every codename is unique, starts the item it names, and is spelled the same wherever it's mentioned
- `git status` shows no changes beyond the review's own files, apart from any that were there when you started
- nothing you wrote to a file that git tracks or could track discloses a security problem
- every point in the notes is accounted for
- every clone, container, volume, and temporary file that you or a subagent created is gone, apart from your working notes

If the environment variable `CLAUDE_CODE_REMOTE` is `true`, this is a cloud session, and files that aren't pushed can be lost. Commit only the review's own files, on the session's branch or a new one but never the default branch, and push it. This is the only exception to the rule against committing. Put security problems in your final reply, whatever the **Security notes** setting says. If you can't push, say so at the top of your reply.

Then reply with the paths of the files you wrote, the verdict in two sentences, the top three recommendations, and any issue that needs attention right away, with their codenames. Include the security problems in full, or the path of the ignored file that holds them.
