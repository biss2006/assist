import { readFile, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { describe, scriptTag, version } from './delivery.mjs'

// Never pair a released URL with bytes from a newer working tree.
const tag = 'v' + version
const file = 'assist-entry.min.js'
const git = (...args) => execFileSync('git', args)
const released = git('tag','--list',tag).length > 0
const bytes = released ? git('show',tag + ':dist/' + file) : await readFile('dist/' + file)
const html = scriptTag(file,describe(bytes).integrity).replaceAll('" ','"\n  ')
const block = '<!-- assist-cdn -->\n~~~html\n' + html + '\n~~~\n<!-- /assist-cdn -->'
for (const path of ['README.md','README.zh-CN.md']) {
  const content = await readFile(path,'utf8')
  const pattern = /<!-- assist-cdn -->[\s\S]*?<!-- \/assist-cdn -->/g
  if (content.match(pattern)?.length !== 1) throw Error('Expected one CDN example in ' + path)
  const next = content.replace(pattern,block)
  if (content === next) continue
  if (process.argv.includes('--check')) throw Error('Refresh ' + path + ' with pnpm run docs:cdn')
  await writeFile(path,next)
}
console.log('CDN examples',tag,released ? 'from tag' : 'from local build')
