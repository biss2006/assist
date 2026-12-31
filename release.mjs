import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { files, folder, loader, manifest } from './scripts/delivery.mjs'

const data = await manifest()
await mkdir(folder, { recursive:true })
for (const file of files) {
  const bytes = await readFile('dist/' + file)
  const target = folder + '/' + file
  await writeFile(target, bytes)
  if (!bytes.equals(await readFile(target))) throw Error('Copy verification failed for ' + file)
}
const entry = 'assist-entry.min.js'
const meta = data.files[entry]
await writeFile(folder + '/assist-loader.js', loader(entry, meta.integrity))
await writeFile(folder + '/manifest.json', JSON.stringify(data,null,2) + '\n')
console.log(folder, meta.html)
