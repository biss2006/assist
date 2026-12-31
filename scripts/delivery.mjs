import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { readFile } from 'node:fs/promises'
import pkg from '../package.json' with { type: 'json' }

export const version = pkg.version
if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error('Invalid release version')
export const folder = 'release/v' + version
export const files = ['assist-entry.js','assist.js','assist-entry.min.js','assist.min.js']
export const cdn = 'https://cdn.jsdelivr.net/gh/biss2006/assist@v' + version + '/dist/'

export function describe(bytes) {
  return {
    bytes: bytes.length,
    gzipBytes: gzipSync(bytes, { level:9 }).length,
    integrity: 'sha384-' + createHash('sha384').update(bytes).digest('base64')
  }
}

export function scriptTag(file, integrity) {
  return '<script defer src="' + cdn + file + '" integrity="' + integrity + '" crossorigin="anonymous"></script>'
}

// Both paths must use the same pinned bytes, including on an integrity failure.
export function loader(file, integrity) {
  return `(() => {
  const policy = window.AssistOptions?.scriptURLPolicy
  const source = url => policy ? policy.createScriptURL(url) : url
  const script = document.createElement('script')
  script.nonce = document.currentScript?.nonce || ''
  script.crossOrigin = 'anonymous'
  script.integrity = '${integrity}'
  script.src = source('${cdn}${file}')
  script.onerror = () => {
    const local = document.createElement('script')
    local.nonce = script.nonce
    local.integrity = script.integrity
    local.src = source(location.origin + '/assets/${file}')
    document.head.append(local)
  }
  document.head.append(script)
})()
`
}

export async function manifest() {
  const result = { version, files:{} }
  for (const file of files) {
    const meta = describe(await readFile('dist/' + file))
    result.files[file] = { ...meta, url:cdn + file, html:scriptTag(file, meta.integrity) }
  }
  return result
}
