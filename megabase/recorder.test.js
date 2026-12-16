import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile, execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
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
  const configure = (enabled, megabaseRoots) => writeFileSync(join(home, 'config.json'),
    JSON.stringify({ megabase: enabled, megabaseRoots, muted: true }))
  configure(true)
  function fire(kind, data = {}, ...args) {
    return new Promise((resolve, reject) => {
      const file = args.length ? 'play.sh' : 'codex-hook.pl'
      const child = execFile(join(home, file), args, { env: { HOME: home, PATH: '/usr/bin:/bin' } },
        (err, stdout, stderr) => err || stderr ? reject(err || Error(stderr)) : resolve(stdout))
      child.stdin.end(JSON.stringify({ cwd: '/private/Łódź', hook_event_name: kind, ...data }))
    })
  }
  return { home, fire, dir, path, configure, read: () => JSON.parse(readFileSync(path)) }
}

const projectId = path => createHash('sha256').update(path).digest('hex').slice(0, 16)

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

test('both agents share the original vault ID at any depth, including nested Git repos', async t => {
  const { home, dir, path, configure, read, fire } = fixture(t)
  mkdirSync(dir, { recursive: true })
  const vault = join(home, 'Library/Mobile Documents/iCloud~md~obsidian/Documents/Bf-vault')
  const repo = join(vault, '96_ClaudeMemory')
  execFileSync('git', ['init', '-q', repo])
  await fire('Stop', { cwd: vault })
  const { megabaseRoots } = JSON.parse(readFileSync(new URL('../config.json', import.meta.url)))
  configure(true, megabaseRoots)
  await fire('Stop', { cwd: vault + '/' })
  await fire('Stop', { cwd: repo }, 'complete')
  await fire('Stop', { cwd: join(repo, 'a/b/c/nowe') })
  await fire('Stop', { cwd: join(vault, 'inne/Łódź/nowe') }, 'complete')
  const id = projectId(vault)
  assert.deepEqual(read().projects, { [id]: { name: 'Bf-vault', first: 1, modules: 5, source: 'claude' } })
  assert.deepEqual(read().recent.map(event => event.project), Array(5).fill(id))
  assert.doesNotMatch(readFileSync(path, 'utf8'), /Library|ClaudeMemory|iCloud/)
})

test('roots match complete path components, with the most specific match first', async t => {
  const { home, dir, configure, read, fire } = fixture(t)
  mkdirSync(dir, { recursive: true })
  const root = join(home, 'Zażółć [1]')
  const nested = join(root, 'nested')
  configure(true, [null, {}, '/', 'relative', root + '/', nested, '~/other'])
  await fire('Stop', { cwd: root + '//./a/b' })
  await fire('Stop', { cwd: nested + '/child' })
  await fire('Stop', { cwd: home + '/other/child' })
  const sibling = root + '-copy/child'
  const elsewhere = join(home, 'elsewhere/Zażółć [1]/child')
  const escaped = root + '/../outside/child'
  for (const cwd of [sibling, elsewhere, escaped]) await fire('Stop', { cwd })
  configure(true, 'invalid')
  await fire('Stop', { cwd: root + '/child' })
  assert.deepEqual(read().recent.map(event => event.project),
    [root, nested, join(home, 'other'), sibling, elsewhere, escaped, root + '/child'].map(projectId))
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

test('Git roots, subdirectories and linked checkout metadata resolve to the same project', async t => {
  const { dir, configure, read, fire } = fixture(t)
  mkdirSync(dir, { recursive: true })
  configure(true, ['~/unrelated'])
  const repo = join(dir, 'project')
  const linked = join(dir, 'other name')
  execFileSync('git', ['init', '-q', repo])
  mkdirSync(join(repo, 'src'))
  mkdirSync(join(linked, 'nested'), { recursive: true })
  // Minimal Git metadata for a linked checkout, without creating a branch.
  const meta = join(repo, '.git/worktrees/sample')
  mkdirSync(meta, { recursive: true })
  writeFileSync(join(meta, 'HEAD'), 'ref: refs/heads/sample\n')
  writeFileSync(join(meta, 'commondir'), '../..\n')
  writeFileSync(join(meta, 'gitdir'), join(linked, '.git') + '\n')
  writeFileSync(join(linked, '.git'), 'gitdir: ' + meta + '\n')
  await fire('Stop', { cwd: repo })
  await fire('Stop', { cwd: join(repo, 'src') })
  await fire('Stop', { cwd: join(linked, 'nested') }, 'complete')
  const { projects } = read()
  assert.equal(Object.keys(projects).length, 1)
  assert.equal(Object.values(projects)[0].modules, 3)
  assert.equal(Object.values(projects)[0].name, 'project')
})

test('explicit merge keeps the original backup, sequence, totals and event references', async t => {
  const { dir, path, read, fire } = fixture(t)
  mkdirSync(dir, { recursive: true })
  await fire('Stop', { cwd: '/old/sample' })
  await fire('Stop', { cwd: '/new/sample' })
  const before = read()
  const [old, target] = before.recent.map(event => event.project)
  const merge = () => execFileSync('perl', ['-Imegabase', '-MRecorder', '-e',
    'Recorder::merge_projects(@ARGV)', dir, target, old], { stdio: 'pipe' })
  merge()
  assert.deepEqual(JSON.parse(readFileSync(join(dir, 'city-before-merge-2.json'))), before)
  assert.equal(read().seq, 2)
  assert.deepEqual(read().recent.map(event => event.project), [target, target])
  assert.deepEqual(read().projects, { [target]: { ...before.projects[target], first: 1, modules: 2 } })
  assert.throws(merge)
  assert.equal(JSON.parse(readFileSync(path)).projects[target].modules, 2)
})

test('an archived non-Git project still receives agent progress under the same ID', async t => {
  const { dir, read, fire } = fixture(t)
  mkdirSync(dir, { recursive: true })
  await fire('Stop')
  const id = read().recent[0].project
  const manage = action => execFileSync('perl', ['-Imegabase', '-MRecorder', '-e',
    'Recorder::manage(@ARGV)', dir, action, id])
  manage('archive')
  await fire('UserPromptSubmit')
  assert.equal(read().projects[id].archived, true)
  assert.equal(read().projects[id].modules, 2)
  manage('restore')
  assert.equal(read().projects[id].archived, undefined)
  assert.equal(read().projects[id].modules, 2)
})
