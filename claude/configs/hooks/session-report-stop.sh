#!/usr/bin/env bash
# Stop hook: checks the footer that rules/session-report.md asks for, and checks its
# Changes line against Git. Then it plays a sound and shows the status in a desktop
# alert. Requires jq.
#
# Exit code 2 sends Claude back, with stderr as the reason. The script doesn't use
# `set -e`, because an unexpected error should let Claude stop.
set -u

here=$(cd "$(dirname "$0")" && pwd)
# shellcheck source=claude/configs/hooks/session-report-lib.sh
source "$here/session-report-lib.sh"

readonly FOOTER='After a blank line and a --- line, end the message with:
- **Status:** <✅ DONE | ❓ WAITING ON YOU | ⏳ WORKING | 🛑 STOPPED> · <short name for the task>
- **Changes:** <none | uncommitted on <branch> | committed on <branch>, not pushed | pushed <branch> | PR #<n> open: <branch> → main | merged to main, pushed>
- **Checks:** <commands run and their results, or "none run" and why>
See ~/.claude/rules/session-report.md.'

main() {
  input=$(cat)
  cwd=$(field '.cwd // ""')
  message=$(field '.last_assistant_message // ""')
  message=${message//$'\xEF\xB8\x8F'/} # Emoji variation selectors, which are invisible.
  message=${message//\`/}
  status=$(footer_line Status)
  changes=$(footer_line Changes)
  changes=${changes%%;*} # Other repositories' states follow a semicolon.
  checks=$(footer_line Checks)
  root=$(git -C "$cwd" rev-parse --show-toplevel 2>/dev/null)
  snapshot=$(snapshot_dir "$(field '.session_id // ""')" "$root")

  # True when a Stop hook already sent Claude back in this turn. Checking again could loop.
  if [[ "$(field '.stop_hook_active // false')" != true ]]; then
    check_footer
    check_background_tasks
    check_changes
  fi
  announce
}

check_footer() {
  if [[ -z "$status" ]]; then
    turn_changed_repo && send_back "This turn changed the repository, so it needs a session report. $FOOTER"
    return
  fi
  grep -qE '^(✅ DONE|❓ WAITING ON YOU|⏳ WORKING|🛑 STOPPED)( · .+)?$' <<<"$status" ||
    send_back "The Status line isn't one of the four states. $FOOTER"
  [[ -n "$changes" && -n "$checks" ]] ||
    send_back "The footer needs its Status, Changes, and Checks lines. $FOOTER"
}

check_background_tasks() {
  [[ "$status" == '✅ DONE'* ]] || return
  local running
  # Shells are left out, because a dev server can outlive the work.
  running=$(field '[.background_tasks[]? | select(.status == "running" and .type != "shell")] | length')
  [[ "${running:-0}" -eq 0 ]] ||
    send_back "Status says DONE, but $running background agent(s) are still running. Use ⏳ WORKING, or wait for them."
}

check_changes() {
  [[ -n "$status" ]] || return
  case "$changes" in
  none*)
    turn_changed_repo &&
      send_back "Changes says none, but the repository changed during this turn: $(git -C "$root" status --short | summarize) If you didn't make these changes, keep none and say so under Risks and gaps."
    ;;
  *'in worktree '*) ;; # The current folder may not be that worktree.
  'uncommitted on '*)
    in_repo && [[ -z "$(uncommitted_files)" ]] &&
      send_back 'Changes says uncommitted, but the working tree is clean.'
    ;;
  'committed on '*)
    in_repo || return
    check_nothing_left_uncommitted
    [[ "$(commits_ahead '@{u}' HEAD)" != 0 ]] ||
      send_back 'Changes says not pushed, but HEAD is already pushed.'
    ;;
  'pushed '* | 'PR #'*)
    in_repo || return
    check_nothing_left_uncommitted
    check_pushed '@{u}' HEAD
    ;;
  'merged to main, pushed'*)
    in_repo || return
    check_nothing_left_uncommitted
    local main=main
    git show-ref --verify --quiet refs/heads/main || main=master
    git merge-base --is-ancestor HEAD "$main" 2>/dev/null ||
      send_back "Changes says merged to main, but HEAD is not in $main."
    check_pushed "origin/$main" "$main"
    ;;
  *) send_back "The Changes line doesn't start with one of the Git states. $FOOTER" ;;
  esac
}

check_nothing_left_uncommitted() {
  # Without a snapshot, there's no telling which files predate the session.
  [[ -f "$snapshot/uncommitted" ]] || return
  local left
  left=$(LC_ALL=C comm -13 "$snapshot/uncommitted" <(uncommitted_files))
  [[ -z "$left" ]] ||
    send_back "Changes says the work is committed, but these files aren't: $(summarize <<<"$left")"
}

check_pushed() {
  local upstream=$1 branch=$2 ahead
  ahead=$(commits_ahead "$upstream" "$branch")
  [[ -n "$ahead" ]] ||
    send_back "Changes says pushed, but $(git branch --show-current) has no upstream."
  [[ "$ahead" -eq 0 ]] ||
    send_back "Changes says pushed, but $branch is $ahead commit(s) ahead of its upstream."
}

# One sound per state, matching notify.sh for the states the two share.
announce() {
  local sound
  case "$status" in
  '✅ DONE'*) sound=Blow ;;
  '❓ WAITING ON YOU'*) sound=Hero ;;
  '🛑 STOPPED'*) sound=Sosumi ;;
  '⏳ WORKING'*) sound=Ping ;;
  *) sound=Submarine ;; # An answer without a footer, or a footer that went through malformed.
  esac
  # In the background and detached from this script's output, so that Claude Code doesn't wait.
  if [[ -n "$status" ]]; then
    "$here/notify.sh" "Claude · $(basename "${cwd:-?}")" "$status" "$sound" >/dev/null 2>&1 &
  elif command -v afplay >/dev/null; then
    afplay "/System/Library/Sounds/$sound.aiff" >/dev/null 2>&1 &
  fi
}

send_back() {
  printf '%s\n' "$1" >&2
  exit 2
}

field() { jq -r "$1" <<<"$input"; }

# Prints the text after "**<name>:** " on the last such line of the message.
footer_line() {
  sed -nE "s/^([-*] )?\*\*$1:\*\* (.*[^ ]) *\$/\2/p" <<<"$message" | tail -n 1
}

in_repo() { [[ -n "$root" ]] && cd "$root"; }

turn_changed_repo() {
  in_repo && [[ -f "$snapshot/fingerprint" ]] &&
    [[ "$(<"$snapshot/fingerprint")" != "$(fingerprint)" ]]
}

# Prints nothing when either side doesn't exist.
commits_ahead() { git rev-list --count "$1..$2" 2>/dev/null; }

summarize() { head -n 5 | tr '\n' ';'; }

main
