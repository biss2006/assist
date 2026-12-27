import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import pkg from './package.json' with { type: 'json' }

const { version } = pkg
if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error('版本号格式无效')

const folder = 'release/v' + version
await mkdir(folder, { recursive:true })
const manifest = { version, files:{} }
for (const file of ['assist-entry.js','assist.js']) {
  const bytes = await readFile('dist/' + file)
  const integrity = 'sha384-' + createHash('sha384').update(bytes).digest('base64')
  const target = folder + '/' + file
  await writeFile(target, bytes)
  if (!bytes.equals(await readFile(target))) throw Error('复制校验失败 ' + file)
  manifest.files[file] = { bytes:bytes.length, integrity }
}
await writeFile(folder + '/manifest.json', JSON.stringify(manifest,null,2) + '\n')
console.log(folder, manifest)
