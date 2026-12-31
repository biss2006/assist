import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import test from 'node:test'
import assert from 'node:assert/strict'
import { cp, mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { files, folder, loader, manifest } from '../scripts/delivery.mjs'

test('release scripts retain licenses and meet production size budgets', async () => {
  const data = await manifest()
  for (const file of files) {
    const bytes = await readFile('dist/' + file)
    const { integrity, html, gzipBytes } = data.files[file]
    assert.ok(html.includes(integrity) && html.includes('crossorigin="anonymous"'))
    assert.match(bytes.toString(), /Assist \| MIT/)
    assert.match(bytes.toString(), /Copyright .* i18next/)
    if (file.endsWith('.min.js')) {
      console.log(file, bytes.length, 'bytes, gzip', gzipBytes)
      assert.ok(bytes.length <= 100 * 1024, file + ' exceeds 100 KiB')
      assert.ok(gzipBytes <= 32 * 1024, file + ' exceeds 32 KiB gzip')
    }
  }
})

test('CI builds reproduce every tracked bundle', {skip:!process.env.CI}, async () => {
  for (const file of files) {
    const path = 'dist/' + file
    assert.ok((await readFile(path)).equals(execFileSync('git',['show','HEAD:' + path])), 'Rebuild and commit ' + path)
  }
})

test('local release packages matching scripts, loader and manifest', async t => {
  const cwd = await mkdtemp(tmpdir() + '/assist-release-')
  t.after(() => rm(cwd,{recursive:true,force:true}))
  await cp('dist',cwd + '/dist',{recursive:true})
  execFileSync(process.execPath,[resolve('release.mjs')],{cwd})
  const dir = cwd + '/' + folder + '/'
  assert.deepEqual((await readdir(dir)).sort(),[...files,'assist-loader.js','manifest.json'].sort())
  const data = JSON.parse(await readFile(dir + 'manifest.json','utf8'))
  assert.deepEqual(data,await manifest())
  for (const file of files) {
    assert.ok((await readFile(dir + file)).equals(await readFile('dist/' + file)))
  }
  const entry = 'assist-entry.min.js'
  assert.equal(await readFile(dir + 'assist-loader.js','utf8'),loader(entry,data.files[entry].integrity))
})
