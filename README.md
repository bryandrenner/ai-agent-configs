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

### Learning as you go

To have Claude explain a technology that you're learning, in `[101]` comments beside the code, list it in that repository's `AGENTS.md` or `CLAUDE.md`:

```md
101 topics: Pulumi, Python (use the bryan:teaching-notes skill)
```

Take a topic off the list once you know it, and ask Claude to strip its notes.
