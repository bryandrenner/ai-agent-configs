# Manual setup

These steps change files that hold your own machine's settings, so they can't be symlinked from this repository.

## Turn on the session report hooks

The [session report rule](../configs/rules/session-report.md) asks Claude to end its work with a status footer. These hooks send Claude back when the footer is missing or contradicts Git, then play a sound and show the status in a desktop alert. They also play a sound and show an alert when Claude needs you mid-turn, or an API error stops it.

Each state has its own macOS sound:

| When | Sound |
| --- | --- |
| Status is ✅ DONE | Blow |
| Status is ❓ WAITING ON YOU, or Claude asks for permission, asks you a question, presents a plan, or an MCP server asks for input | Hero |
| Status is 🛑 STOPPED, or an API error ends the turn | Sosumi |
| Status is ⏳ WORKING | Ping |
| An answer without a footer | Submarine |

To hear one, run `afplay /System/Library/Sounds/Hero.aiff`. To change one, edit [notify.sh](../configs/hooks/notify.sh) and `announce` in [session-report-stop.sh](../configs/hooks/session-report-stop.sh). No sound plays when you press Esc, or for the reminder that Claude Code sends after a minute without a reply, which would follow every finished turn.

They need `jq`, which macOS 15 and later include.

1. Link the hooks folder, as the [README](../../README.md#installing-claude-code-configuration) says.
1. Back up `~/.claude/settings.json`.
1. Merge the entries in [settings-hooks.json](settings-hooks.json) into its `hooks`:
   - `UserPromptSubmit`: add the entry.
   - `Stop`: add the entry, and remove any entry that plays a sound. Claude Code runs `Stop` hooks side by side, so a separate sound also plays when Claude is sent back.
   - `StopFailure` and `PreToolUse`: add the entries.
   - `Notification`: add the entry, and remove any entry that plays a sound, because the hook plays its own.
1. Run `~/.claude/hooks/notify.sh "Test" "Hello" Hero`. If no alert appears, allow notifications for Script Editor in **System Settings > Notifications**.
1. Start a new session, and check that `/hooks` lists the entries. Then ask Claude to create a file in a scratch repository. The reply should end with the footer, and you should hear one sound and see one alert.

To turn the hooks off, remove those entries.

### Limits

- **The hooks can't tell who changed the repository.** They compare it when you send a prompt with when Claude stops. If you or another session edits the same checkout in between, Claude may be asked for a footer that it didn't owe, or may list your edit as its own. Separate clones and worktrees aren't affected.
- **Claude is sent back once per turn.** If its second footer is also wrong, it goes through, which prevents loops.
- **Only the repository that Claude is in is checked,** not other repositories or worktrees named on the Changes line, nor whether a PR is open.

## Dim `[101]` notes in VS Code

Install [Better Comments](https://github.com/aaron-bond/better-comments), then add the tag in [vscode-settings.json](vscode-settings.json) to your user settings. `better-comments.tags` replaces the extension's defaults, so also copy in any default tags that you use.
