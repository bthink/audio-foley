import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

function fixture(t) {
  const home = mkdtempSync(join(tmpdir(), 'foley-'))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  mkdirSync(join(home, 'megabase'))
  for (const file of ['play.sh', 'codex-hook.pl', 'megabase/Recorder.pm']) {
    copyFileSync(file, join(home, file))
  }
  const dir = join(home, '.audio-foley/megabase')
  const path = join(dir, 'city.json')
  const configure = enabled => writeFileSync(join(home, 'config.json'), JSON.stringify({ megabase: enabled, muted: true }))
  configure(true)
  function fire(kind, data = {}, ...args) {
    return new Promise((resolve, reject) => {
      const file = args.length ? 'play.sh' : 'codex-hook.pl'
      const child = execFile(join(home, file), args, { env: { HOME: home, PATH: '/usr/bin:/bin' } },
        (err, stdout, stderr) => err || stderr ? reject(err || Error(stderr)) : resolve(stdout))
      child.stdin.end(JSON.stringify({ cwd: '/private/Łódź', hook_event_name: kind, ...data }))
    })
  }
  return { fire, dir, path, configure, read: () => JSON.parse(readFileSync(path)) }
}

test('recording is opt-in, independent from mute, and fails open', async t => {
  const { dir, path, configure, fire } = fixture(t)
  await fire('Stop')
  assert.equal(existsSync(path), false)
  mkdirSync(dir, { recursive: true })
  configure(false)
  await fire('Stop')
  assert.equal(existsSync(path), false)
  configure(true)
  writeFileSync(path, 'invalid')
  assert.equal(await fire('Stop'), '{}\n')
  assert.equal(readFileSync(path, 'utf8'), 'invalid')
})

test('interleaved agents share a district, omit content, and distinguish equal folder names', async t => {
  const { dir, path, read, fire } = fixture(t)
  mkdirSync(dir, { recursive: true })
  await fire('UserPromptSubmit', { prompt: 'SECRET' })
  await fire('PreToolUse', {}, 'tool-pre')
  await fire('PostToolUse', { tool_name: 'apply_patch', tool_response: 'Success. Updated the following files:\nA SECRET\n' })
  await fire('PermissionRequest', {}, 'attention')
  await fire('PostToolUse', { tool_name: 'Write', tool_input: 'SECRET' }, 'build')
  assert.equal(await fire('Stop', { cwd: '/other/Łódź' }), '{}\n')
  const { projects, recent } = read()
  assert.equal(Object.keys(projects).length, 2)
  const project = projects[recent[0].project]
  assert.equal(project.name, 'Łódź')
  assert.equal(project.modules, 3)
  assert.deepEqual(recent.map(e => e.kind), ['start', 'tool-pre', 'build', 'attention', 'build', 'complete'])
  assert.deepEqual(recent.map(e => e.source), ['codex', 'claude', 'codex', 'claude', 'claude', 'codex'])
  assert.doesNotMatch(readFileSync(path, 'utf8'), /SECRET|private|other/)
})

test('concurrent writers preserve totals and bound history', async t => {
  const { dir, read, fire } = fixture(t)
  mkdirSync(dir, { recursive: true })
  for (let i = 0; i < 9; i++) {
    await Promise.all(Array.from({ length: 8 }, () => fire('PostToolUse', {}, 'tool-post')))
  }
  const { seq, recent, projects } = read()
  assert.equal(seq, 72)
  assert.equal(Object.values(projects)[0].modules, 72)
  assert.equal(recent.length, 64)
  assert.equal(recent[0].seq, 9)
})
