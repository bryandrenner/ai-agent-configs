#!/usr/bin/env bash
# Shows a desktop alert on macOS or Linux. It has two modes:
#
#   notify.sh "<title>" "<body>"   for other hooks
#   notify.sh < <hook input>       as a Notification hook, which requires jq
set -u

title=${1:-}
body=${2:-}
if [[ -z "$title" ]]; then
  input=$(cat)
  cwd=$(jq -r '.cwd // empty' <<<"$input")
  title="Claude needs you · $(basename "${cwd:-?}")"
  body=$(jq -r '.message // "Waiting for input"' <<<"$input")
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
