# shellcheck shell=bash
# Shared by the session report hooks, which source it. It only reads the repository.

# Don't lock the index, because other sessions may be using the repository.
export GIT_OPTIONAL_LOCKS=0

# Prints the folder that holds this session's snapshots of the repository at $2.
snapshot_dir() {
  local session=$1 root=$2
  printf '%s/claude-session-report/%s/%s' \
    "${TMPDIR:-/tmp}" "$session" "$(git hash-object --stdin <<<"$root")"
}

# Prints one hash for the state of the repository: HEAD, uncommitted changes, and
# the names and contents of untracked files. Run it from the repository's root,
# because Git lists untracked files only under the current folder.
fingerprint() {
  {
    git rev-parse HEAD
    # HEAD doesn't exist before the first commit.
    git diff --no-ext-diff --binary HEAD || git diff --no-ext-diff --binary --cached
    git ls-files -z --others --exclude-standard | xargs -0 shasum --
  } 2>/dev/null | git hash-object --stdin
}

uncommitted_files() {
  git status --porcelain --untracked-files=all | LC_ALL=C sort
}
