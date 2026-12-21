#!/usr/bin/env bash
# Shows a desktop alert on macOS or Linux. It has two modes:
#
#   notify.sh "<title>" "<body>"   for other hooks, which play their own sounds
#   notify.sh < <hook input>       as a Notification hook, which requires jq. On
#                                  macOS it also plays a sound for the kind of
#                                  notification.
set -u

title=${1:-}
body=${2:-}
sound=
if [[ -z "$title" ]]; then
  input=$(cat)
  cwd=$(jq -r '.cwd // empty' <<<"$input")
  title="Claude needs you · $(basename "${cwd:-?}")"
  body=$(jq -r '.message // "Waiting for input"' <<<"$input")
  case $(jq -r '.notification_type // empty' <<<"$input") in
  permission_prompt | idle_prompt) sound=Funk ;;
  elicitation_dialog) sound=Ping ;;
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
  notify-send "$title" "$body"
fi
exit 0
