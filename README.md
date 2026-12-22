# AI Agent Configs

A collection of configurations to standardize LLM agent behavior across my local workspace

## Installing Claude Code configuration

After cloning this repository, symlink each file under `<this-repo>/claude/configs/` to `~/.claude/`.

> [!CAUTION]
>
> Be careful not to overwrite existing files in the `~/.claude` folder.

```sh
ln -s ~/<path-to-this-repo>/claude/configs/CLAUDE.md ~/.claude/CLAUDE.md
ln -s ~/<path-to-this-repo>/claude/configs/rules ~/.claude/rules
ln -s ~/<path-to-this-repo>/claude/configs/hooks ~/.claude/hooks
```

Then follow the [manual setup](claude/manual-setup/README.md) to turn on the hooks.

## Installing the plugin(s)

There are few ways to install plugin(s) from this repository.

**Option A: Using the general purpose Claude app**

In the GUI:

1. Add this repository as a marketplace using the GUI.
1. Add the plugin(s) from that marketplace.

**Option B: Using the Claude Code CLI**

In the terminal, run:

```sh
claude plugin marketplace add bryandrenner/ai-agent-configs
claude plugin install <plugin-name>@drenner-marketplace
```

**Option C: Using a Claude Code session**

In the session, enter:

```txt
/plugin install bryan --marketplace bryandrenner/ai-agent-configs
```

## Day-to-day use

### Reading a session report

When Claude finishes or pauses work, its message ends with what needs your attention, then its status, the state of its changes in Git, and the checks it ran. A section that's missing has nothing in it.

| Status | What to do |
| --- | --- |
| ✅ DONE | Review when convenient, and do any to-dos. |
| ❓ WAITING ON YOU | Answer the blocking questions, or do the blocking step. |
| ⏳ WORKING | Nothing yet. Claude resumes on its own, unless you close the session. |
| 🛑 STOPPED | Choose whether to retry, change the scope, or drop it. |

### Triaging follow-ups

Claude logs what it notices outside its task, rather than fixing it, in the documents that [CLAUDE.md](claude/configs/CLAUDE.md#follow-ups) lists. Go through them now and then. Fix an entry, move it to an epic, story, or issue, or delete it.

### Reviewing a repository's implementation quality

To get a prioritized report on how easy a repository is to understand, change, and operate, start a session in it and run the skill. Only you can start it. Say why you want the review, and anything else that the code can't show:

```txt
/bryan:implementation-quality-review I'm about to onboard two collaborators. It's a prototype, so breaking changes are fine.
```

1. In a cloud session, it first asks for your [CLAUDE.md](claude/configs/CLAUDE.md), because those sessions don't load it. At the end, it commits the report to a branch and pushes it, so that it isn't lost.
1. After a quick look, it proposes a plan, including how many subagents it needs and what it would run. Adjust the plan, or reply "go". It doesn't stop again until the report is done.
1. It writes everything it noticed to `docs/engineering/audit-reports/`. Read the numbered files in order, and stop when you have what you need:
   - `1-overview.md`: the verdict, and the best first step
   - `2-recommendations.md`: what to change, most important first
   - `3-observations.md`: what it couldn't tie to a cost, and a check of your recorded debt
   - `4-evidence.md`: the changes it traced, and what it covered
   - `nits.md`: line-level problems, such as names and typos
   - `issues/`: bugs, performance problems, and accessibility problems that it came across

   Security problems appear only in its reply, unless you name a git-ignored file for them.

1. Refer to an item by its codename, such as `R-refactor-tests` for a recommendation or `I-false-refund-email` for an issue. For example, ask Claude to "do R-refactor-tests". Codenames stay the same in later reviews.
1. To turn down a recommendation, change its status to `declined: <reason>` and commit the report. The next review won't raise it again unless something has changed.

The [skill](claude/plugins/bryan/skills/implementation-quality-review/SKILL.md#settings) lists every setting, such as the scope, the focus, and how much of the repository's code it may run.

### Learning as you go

To have Claude explain a technology that you're learning, in `[101]` comments beside the code, list it in that repository's `AGENTS.md` or `CLAUDE.md`:

```md
101 topics: Pulumi, Python (use the bryan:teaching-notes skill)
```

Take a topic off the list once you know it, and ask Claude to strip its notes.
