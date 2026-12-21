import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import {
  appendFileSync,
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, test } from 'node:test'
import { setTimeout as sleep } from 'node:timers/promises'

const HOOKS = join(import.meta.dirname, '../../claude/configs/hooks')
const ALLOWED = 0
const SENT_BACK = 2

let sandbox
let repo

beforeEach(() => {
  sandbox = realpathSync(mkdtempSync(join(tmpdir(), 'session-report-')))
  mkdirSync(join(sandbox, 'bin'))
  mkdirSync(join(sandbox, 'tmp'))
  // Stand-ins that record a call, instead of making a sound or an alert.
  for (const command of ['afplay', 'osascript', 'notify-send']) {
    const path = join(sandbox, 'bin', command)
    writeFileSync(path, `#!/bin/sh\necho "$*" >> "${logPath(command)}"\n`)
    chmodSync(path, 0o755)
  }
  repo = createRepo('repo')
})

afterEach(() => rmSync(sandbox, { recursive: true, force: true }))

describe('a turn that changed nothing', () => {
  test('needs no footer', () => {
    prompt()

    assertAllowed(stop({ message: 'It returns a promise.' }))
  })

  test('needs no footer outside a Git repository', () => {
    prompt({ cwd: sandbox })

    assertAllowed(stop({ cwd: sandbox, message: 'Hello.' }))
  })

  test('needs no footer after moving into a subfolder', () => {
    write('sub/tracked.txt')
    commit()
    write('untracked.txt')
    prompt()

    assertAllowed(stop({ cwd: join(repo, 'sub'), message: 'Hello.' }))
  })

  test('needs no footer after moving into another repository', () => {
    const other = createRepo('other')
    prompt()

    assertAllowed(stop({ cwd: other, message: 'Hello.' }))
  })
})

describe('a turn that changed the repository', () => {
  const changes = {
    'edits a tracked file': () => write('README.md', 'edited'),
    'adds a file': () => write('new.txt'),
    'rewrites a file that was already untracked': () =>
      write('draft.txt', 'rewritten'),
    'makes a commit': () => {
      write('new.txt')
      commit()
    },
  }
  for (const [name, change] of Object.entries(changes)) {
    test(`needs a footer when it ${name}`, () => {
      write('draft.txt', 'first')
      prompt()
      change()

      assertSentBack(stop({ message: 'All done!' }), /Status/)
    })
  }

  test('needs a footer in a repository without commits', () => {
    const empty = createRepo('empty', { withCommit: false })
    prompt({ cwd: empty })
    writeFileSync(join(empty, 'new.txt'), 'new')

    assertSentBack(stop({ cwd: empty, message: 'All done!' }), /Status/)
  })
})

describe('the footer', () => {
  for (const status of [
    '✅ DONE',
    '❓ WAITING ON YOU',
    '⏳ WORKING',
    '🛑 STOPPED',
  ]) {
    test(`accepts ${status}`, () => {
      prompt()

      assertAllowed(stop({ message: footer({ status: `${status} · Effort` }) }))
    })
  }

  test('accepts lines that are not list items', () => {
    prompt()

    assertAllowed(stop({ message: footer().replaceAll('- **', '**') }))
  })

  test('rejects an unknown status', () => {
    prompt()

    assertSentBack(
      stop({ message: footer({ status: '🟢 FINISHED · Effort' }) }),
      /Status/,
    )
  })

  test('rejects a missing Checks line', () => {
    prompt()

    const message = footer().replace(/^.*Checks.*$/m, '')
    assertSentBack(stop({ message }), /Checks/)
  })

  test('rejects an unknown Git state', () => {
    prompt()

    assertSentBack(
      stop({ message: footer({ changes: 'saved everything' }) }),
      /Changes/,
    )
  })
})

describe('the Changes line', () => {
  test('rejects `none` when the turn changed the repository', () => {
    prompt()
    write('new.txt')

    assertSentBack(stop({ message: footer({ changes: 'none' }) }), /new\.txt/)
  })

  test('accepts `uncommitted` with uncommitted files', () => {
    prompt()
    write('new.txt')

    assertAllowed(
      stop({ message: footer({ changes: 'uncommitted on `main`' }) }),
    )
  })

  test('rejects `uncommitted` with a clean tree', () => {
    prompt()

    assertSentBack(
      stop({ message: footer({ changes: 'uncommitted on `main`' }) }),
      /clean/,
    )
  })

  const committed = 'committed on `main`, not pushed (`a1b2c3d`)'

  test('accepts `committed` after a commit', () => {
    prompt()
    write('new.txt')
    commit()

    assertAllowed(stop({ message: footer({ changes: committed }) }))
  })

  test('rejects `committed` with a file left uncommitted', () => {
    prompt()
    write('new.txt')
    commit()
    write('forgotten.txt')

    assertSentBack(
      stop({ message: footer({ changes: committed }) }),
      /forgotten\.txt/,
    )
  })

  test('accepts `committed` when the only uncommitted file predates the session', () => {
    write('unrelated.txt')
    prompt()
    write('new.txt')
    commit('new.txt')

    assertAllowed(stop({ message: footer({ changes: committed }) }))
  })

  test('rejects `committed` for a file left over from an earlier turn', () => {
    prompt()
    write('forgotten.txt')
    prompt()

    assertSentBack(
      stop({ message: footer({ changes: committed }) }),
      /forgotten\.txt/,
    )
  })

  test('rejects `not pushed` when it was pushed', () => {
    prompt()
    write('new.txt')
    commit()
    git('push', '-q')

    assertSentBack(stop({ message: footer({ changes: committed }) }), /pushed/)
  })

  for (const claim of ['pushed `main`', 'PR #7 open: `main` → main']) {
    test(`accepts \`${claim}\` after a push`, () => {
      prompt()
      write('new.txt')
      commit()
      git('push', '-q')

      assertAllowed(stop({ message: footer({ changes: claim }) }))
    })

    test(`rejects \`${claim}\` before a push`, () => {
      prompt()
      write('new.txt')
      commit()

      assertSentBack(stop({ message: footer({ changes: claim }) }), /ahead/)
    })

    test(`rejects \`${claim}\` without an upstream`, () => {
      git('switch', '-q', '-c', 'feature')
      prompt()

      assertSentBack(stop({ message: footer({ changes: claim }) }), /upstream/)
    })
  }

  const merged = 'merged to main, pushed'

  test('accepts `merged` once main is pushed', () => {
    prompt()
    write('new.txt')
    commit()
    git('push', '-q')

    assertAllowed(stop({ message: footer({ changes: merged }) }))
  })

  test('rejects `merged` when main is not pushed', () => {
    prompt()
    write('new.txt')
    commit()

    assertSentBack(stop({ message: footer({ changes: merged }) }), /ahead/)
  })

  test('rejects `merged` when the branch is not in main', () => {
    git('switch', '-q', '-c', 'feature')
    prompt()
    write('new.txt')
    commit()

    assertSentBack(
      stop({ message: footer({ changes: merged }) }),
      /not in main/,
    )
  })

  test('checks only the first repository listed', () => {
    prompt()
    write('new.txt')
    commit()

    const changes = `${committed}; other-repo: uncommitted on \`main\``
    assertAllowed(stop({ message: footer({ changes }) }))
  })

  test('leaves claims about another worktree unchecked', () => {
    prompt()

    const changes = 'uncommitted on `feature` in worktree `../feature`'
    assertAllowed(stop({ message: footer({ changes }) }))
  })
})

describe('background tasks', () => {
  const agent = { type: 'subagent', status: 'running' }

  test('reject DONE while an agent runs', () => {
    prompt()

    assertSentBack(stop({ background_tasks: [agent] }), /still running/)
  })

  test('allow WORKING while an agent runs', () => {
    prompt()

    const message = footer({ status: '⏳ WORKING · Effort' })
    assertAllowed(stop({ message, background_tasks: [agent] }))
  })

  test('allow DONE while a shell runs, such as a dev server', () => {
    prompt()

    assertAllowed(
      stop({ background_tasks: [{ type: 'shell', status: 'running' }] }),
    )
  })
})

describe('the sound and the alert', () => {
  test('fire once, with the status, when Claude stops', async () => {
    prompt()
    stop()

    assert.equal((await calls('afplay')).length, 1)
    const alerts = await calls('osascript')
    assert.equal(alerts.length, 1)
    assert.match(alerts[0], /✅ DONE · Effort/)
  })

  test('stay silent when Claude is sent back', async () => {
    prompt()
    write('new.txt')
    stop({ message: 'All done!' })

    assert.deepEqual(await calls('afplay'), [])
    assert.deepEqual(await calls('osascript'), [])
  })

  test('fire after a correction, even if the footer is still wrong', async () => {
    prompt()
    write('new.txt')

    assertAllowed(stop({ stop_hook_active: true }))
    assert.equal((await calls('afplay')).length, 1)
    assert.equal((await calls('osascript')).length, 1)
  })

  test('play only Submarine for an answer without a footer', async () => {
    prompt()
    stop({ message: 'Hello.' })

    assertPlayed(await calls('afplay'), 'Submarine')
    assert.deepEqual(await calls('osascript'), [])
  })

  const statusSounds = {
    '✅ DONE · Effort': 'Blow',
    '❓ WAITING ON YOU · Effort': 'Hero',
    '🛑 STOPPED · Effort': 'Sosumi',
    '⏳ WORKING · Effort': 'Ping',
  }
  for (const [status, sound] of Object.entries(statusSounds)) {
    test(`play ${sound} when the status is ${status}`, async () => {
      prompt()
      assertAllowed(stop({ message: footer({ status }) }))

      assertPlayed(await calls('afplay'), sound)
    })
  }

  test('alert with the message when Claude needs permission', async () => {
    run('notify.sh', { cwd: repo, message: 'Claude needs your permission' })

    const [alert] = await calls('osascript')
    assert.match(alert, /Claude needs your permission/)
  })

  for (const type of [
    'permission_prompt',
    'elicitation_dialog',
    'elicitation_url_dialog',
  ]) {
    test(`play Hero for ${type}`, async () => {
      run('notify.sh', { cwd: repo, notification_type: type })

      assertPlayed(await calls('afplay'), 'Hero')
    })
  }

  for (const tool of ['AskUserQuestion', 'ExitPlanMode']) {
    test(`stay silent for the permission prompt that follows ${tool}`, async () => {
      // The PreToolUse hook already announced it, about six seconds earlier.
      run('notify.sh', {
        cwd: repo,
        notification_type: 'permission_prompt',
        message: `Claude needs your permission to use ${tool}`,
      })

      assert.deepEqual(await calls('afplay'), [])
      assert.deepEqual(await calls('osascript'), [])
    })
  }

  for (const type of ['idle_prompt', 'auth_success']) {
    test(`play no sound for ${type}`, async () => {
      run('notify.sh', { cwd: repo, notification_type: type })

      assert.deepEqual(await calls('afplay'), [])
      assert.equal((await calls('osascript')).length, 1)
    })
  }

  const blockingTools = {
    AskUserQuestion: /Claude has a question/,
    ExitPlanMode: /Plan ready for review/,
  }
  for (const [tool, body] of Object.entries(blockingTools)) {
    test(`play Hero and alert when Claude calls ${tool}`, async () => {
      const result = run('notify.sh', {
        cwd: repo,
        hook_event_name: 'PreToolUse',
        tool_name: tool,
        tool_input: {},
      })

      // Any output or other exit code could affect whether the tool runs.
      assert.equal(result.status, 0)
      assert.equal(result.stdout, '')
      assertPlayed(await calls('afplay'), 'Hero')
      const alerts = await calls('osascript')
      assert.equal(alerts.length, 1)
      assert.match(alerts[0], body)
    })
  }

  test('play Sosumi and alert with the error when an API error stops Claude', async () => {
    run('notify.sh', {
      cwd: repo,
      hook_event_name: 'StopFailure',
      error: 'rate_limit',
      last_assistant_message: 'API Error: Rate limit reached',
    })

    assertPlayed(await calls('afplay'), 'Sosumi')
    const alerts = await calls('osascript')
    assert.equal(alerts.length, 1)
    assert.match(alerts[0], /Claude stopped .*API Error: Rate limit reached/)
  })
})

test('the hooks never change the repository', () => {
  write('draft.txt')
  const before = git('status', '--porcelain') + git('rev-parse', 'HEAD')
  prompt()
  stop()

  assert.equal(git('status', '--porcelain') + git('rev-parse', 'HEAD'), before)
})

function footer({ status = '✅ DONE · Effort', changes = 'none' } = {}) {
  return [
    'Summary.',
    '',
    '---',
    '',
    `- **Status:** ${status}`,
    `- **Changes:** ${changes}`,
    '- **Checks:** `npm test` passed',
  ].join('\n')
}

function prompt({ cwd = repo } = {}) {
  const result = run('session-report-snapshot.sh', { cwd })
  assert.equal(result.status, 0, result.stderr)
  // Claude Code adds this hook's output to the conversation.
  assert.equal(result.stdout, '')
}

function stop({ message = footer(), cwd = repo, ...input } = {}) {
  return run('session-report-stop.sh', {
    cwd,
    last_assistant_message: message,
    stop_hook_active: false,
    background_tasks: [],
    ...input,
  })
}

function run(hook, input) {
  return spawnSync(join(HOOKS, hook), {
    input: JSON.stringify({ session_id: 'session-1', ...input }),
    encoding: 'utf8',
    env: {
      ...process.env,
      PATH: `${join(sandbox, 'bin')}:${process.env.PATH}`,
      TMPDIR: join(sandbox, 'tmp'),
    },
  })
}

function assertAllowed(result) {
  assert.equal(result.status, ALLOWED, result.stderr)
  assert.equal(result.stderr, '')
}

function assertSentBack(result, reason) {
  assert.equal(result.status, SENT_BACK, 'expected Claude to be sent back')
  assert.match(result.stderr, reason)
}

function assertPlayed(played, sound) {
  assert.equal(played.length, 1)
  assert.match(played[0], new RegExp(`/${sound}\\.aiff`))
}

/** Reads a stand-in's calls, allowing for hooks that make them in the background. */
async function calls(command) {
  await sleep(300)
  const log = logPath(command)
  return existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n') : []
}

function logPath(command) {
  return join(sandbox, `${command}.log`)
}

function createRepo(name, { withCommit = true } = {}) {
  const path = join(sandbox, name)
  const origin = join(sandbox, `${name}-origin.git`)
  gitIn(sandbox, 'init', '-q', '--bare', '-b', 'main', origin)
  gitIn(sandbox, 'init', '-q', '-b', 'main', path)
  gitIn(path, 'remote', 'add', 'origin', origin)
  if (withCommit) {
    writeFileSync(join(path, 'README.md'), 'readme\n')
    gitIn(path, 'add', '-A')
    gitIn(path, 'commit', '-q', '-m', 'first')
    gitIn(path, 'push', '-q', '-u', 'origin', 'main')
  }
  return path
}

function write(path, text = 'text') {
  mkdirSync(join(repo, path, '..'), { recursive: true })
  appendFileSync(join(repo, path), `${text}\n`)
}

function commit(path = '-A') {
  git('add', path)
  git('commit', '-q', '-m', 'change')
}

function git(...args) {
  return gitIn(repo, ...args)
}

function gitIn(cwd, ...args) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    env: {
      ...process.env,
      GIT_CONFIG_GLOBAL: '/dev/null',
      GIT_AUTHOR_NAME: 'Test',
      GIT_AUTHOR_EMAIL: 'test@example.com',
      GIT_COMMITTER_NAME: 'Test',
      GIT_COMMITTER_EMAIL: 'test@example.com',
    },
  })
}
