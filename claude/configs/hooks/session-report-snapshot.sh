#!/usr/bin/env bash
# UserPromptSubmit hook: records the repository's state when a prompt arrives, so
# that session-report-stop.sh can tell what the turn changed. Requires jq.
#
# It prints nothing, because Claude Code adds its output to the conversation. It
# doesn't use `set -e`, because a problem here should never hold up a prompt.
set -u

here=$(cd "$(dirname "$0")" && pwd)
# shellcheck source=claude/configs/hooks/session-report-lib.sh
source "$here/session-report-lib.sh"

input=$(cat)
session=$(jq -r '.session_id // empty' <<<"$input")
cwd=$(jq -r '.cwd // empty' <<<"$input")
[[ -n "$session" && -n "$cwd" ]] || exit 0

root=$(git -C "$cwd" rev-parse --show-toplevel 2>/dev/null) || exit 0
cd "$root" || exit 0

dir=$(snapshot_dir "$session" "$root")
mkdir -p "$dir"
fingerprint >"$dir/fingerprint"
# Kept from the session's first prompt, so that a file that Claude left uncommitted
# in an earlier turn still counts as Claude's.
[[ -f "$dir/uncommitted" ]] || uncommitted_files >"$dir/uncommitted"
exit 0
