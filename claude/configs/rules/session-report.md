# Session report

End each message that finishes or pauses work on a task with the sections below that have content, then the footer. Leave both out when you only answered a question, or when you're a subagent. A recommended commit message or PR description goes above the sections.

## Sections

In this order:

- ❓ **Questions for you:** numbered. Mark each one as blocking, or state the default you used.
- 📋 **Your to-dos:** `- [ ]` steps only I can do, such as secrets, approvals, accounts, purchases, and manual QA.
- 🔀 **Changed from your ask:** what you decided without me about scope, approach, or naming, and why.
- ⚠️ **Risks and gaps:** what's unverified, broken, or assumed.
- 📌 **Logged follow-ups:** the count per document. Name only those that risk security, data, or an outage.

## Footer

After a blank line and a `---` line, end the message with exactly these three items:

- **Status:** <state> · <short name for the task, such as "Webhook retry backoff">
- **Changes:** <git state>
- **Checks:** <commands run and their results, or "none run" and why>

States:

- ✅ DONE: finished. My to-dos may remain, but they block nothing.
- ❓ WAITING ON YOU: you can't continue until I answer a blocking question or act.
- ⏳ WORKING: a subagent or background job is still running, and you'll resume when it ends.
- 🛑 STOPPED: ended early. Say what's done and what's left.

Git states, least to most integrated. Add the short hash, and `in worktree <path>` when relevant. For each other repository you changed, append `; <repo>: <git state>`.

`none` | `uncommitted on <branch>` | `committed on <branch>, not pushed` | `pushed <branch>` | `PR #<n> open: <branch> → main` | `merged to main, pushed`

Use these emoji only in chat, never in files, commits, or PRs.
