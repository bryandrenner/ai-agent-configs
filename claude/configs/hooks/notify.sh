#!/usr/bin/env bash
# Shows a desktop alert on macOS or Linux, and on macOS plays a sound. It has two modes:
#
#   notify.sh "<title>" "<body>" [<sound>]   for other hooks. <sound> names a file in
#                                            /System/Library/Sounds, without .aiff.
#   notify.sh < <hook input>                 as a Notification, PreToolUse, or
#                                            StopFailure hook, which requires jq. It
#                                            picks the sound for the event.
#
# It prints nothing and always exits 0, so that as a PreToolUse hook it never
# affects whether a tool runs.
set -u

# One sound per state, so that each can be told apart by ear. The Stop hook uses the same names.
readonly BLOCKED=Hero STOPPED=Sosumi

title=${1:-}
body=${2:-}
sound=${3:-}
if [[ -z "$title" ]]; then
  input=$(cat)
  field() { jq -r "$1" <<<"$input"; }
  dir=$(basename "$(field '.cwd // "?"')")
  title="Claude needs you · $dir"
  case $(field '.hook_event_name // "Notification"') in
  PreToolUse)
    sound=$BLOCKED
    case $(field '.tool_name // empty') in
    ExitPlanMode) body='Plan ready for review' ;;
    *) body='Claude has a question' ;;
    esac
    ;;
  StopFailure)
    sound=$STOPPED
    title="Claude stopped · $dir"
    body=$(field '.last_assistant_message // .error // "API error"')
    ;;
  *)
    body=$(field '.message // "Waiting for input"')
    # Some clients, such as VS Code, show questions and plans as permission prompts, and
    # notify about them about six seconds after the PreToolUse hook already did. If the
    # wording changes, both alerts show again, which is safer than showing neither.
    [[ "$body" =~ (AskUserQuestion|ExitPlanMode) ]] && exit 0
    case $(field '.notification_type // empty') in
    permission_prompt | elicitation_dialog | elicitation_url_dialog) sound=$BLOCKED ;;
    esac
    ;;
  esac
fi

# In the background and detached from this script's output, so that Claude Code doesn't wait.
if [[ -n "$sound" ]] && command -v afplay >/dev/null; then
  afplay "/System/Library/Sounds/$sound.aiff" >/dev/null 2>&1 &
fi

if command -v osascript >/dev/null; then
  # Passed as arguments, so that quotes in the text can't break the script.
  osascript -e 'on run argv' \
    -e 'display notification (item 2 of argv) with title (item 1 of argv)' \
    -e 'end run' "$title" "$body" >/dev/null 2>&1
elif command -v notify-send >/dev/null; then
  notify-send "$title" "$body" >/dev/null 2>&1
fi
exit 0
