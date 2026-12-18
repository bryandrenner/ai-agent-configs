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
```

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
