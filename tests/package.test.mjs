import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import test from 'node:test'
import pkg from '../package.json' with { type: 'json' }

test('an offline consumer can import the packed module and type-check its API', async t => {
  const cwd = await mkdtemp(join(tmpdir(), 'assist-consumer-'))
  t.after(() => rm(cwd, { recursive:true, force:true }))
  const [pack] = JSON.parse(execFileSync('npm', [
    'pack', '--ignore-scripts', '--json', '--pack-destination', cwd
  ]))
  assert.deepEqual(pack.files.map(f => f.path).sort(), [
    'LICENSE', 'README.md', 'README.zh-CN.md', 'dist/assist.mjs', 'package.json', 'types/assist.d.mts'
  ])
  await writeFile(join(cwd, 'package.json'), '{"private":true}')
  execFileSync('npm', ['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', './' + pack.filename], { cwd })
  const run = args => execFileSync(process.execPath, args, { cwd, stdio:'inherit' })
  run(['--input-type=module','-e',`
    import Assist from '${pkg.name}'
    if (typeof Assist !== 'function' || 'AssistEntry' in globalThis) throw Error('Invalid SSR import')
  `])
  await writeFile(join(cwd, 'app.mts'), `
    import Assist, { type AssistOptions } from '${pkg.name}'
    const options = { locale: 'en-GB', disabled: ['mask'] } as const satisfies AssistOptions
    const tools = new Assist(options)
    const off = tools.message.subscribe('zoomState', zoom => zoom.toFixed(2))
    tools.message.subscribe('openState', open => {
      // @ts-expect-error openState is boolean
      open.toFixed(2)
    })
    // @ts-expect-error unknown tool
    new Assist({ disabled: ['typo'] })
    tools.show()
    tools.setLocale('auto')
    off()
    tools.destroy()
  `)
  for (const [mode, resolution] of [['NodeNext','NodeNext'], ['ESNext','Bundler']]) {
    run([resolve('node_modules/typescript/bin/tsc'), '--noEmit', '--strict', '--target', 'ES2022',
      '--module', mode, '--moduleResolution', resolution, 'app.mts'])
  }
})
