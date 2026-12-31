import { readFile } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'
import { cdn, files } from './delivery.mjs'

async function verify(file) {
  const expected = await readFile('dist/' + file)
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(cdn + file, { signal:AbortSignal.timeout(15000) })
      if (response.status !== 200) throw Error('HTTP ' + response.status)
      if (!/^(application|text)\/javascript\b/i.test(response.headers.get('content-type')) ||
          response.headers.get('access-control-allow-origin') !== '*') throw Error('Invalid MIME or CORS headers')
      if (!expected.equals(Buffer.from(await response.arrayBuffer()))) throw Error('CDN byte mismatch')
      console.log('Verified', cdn + file)
      return
    } catch (error) {
      if (attempt === 5) throw error
      console.warn(file, error.message, 'retrying')
      await wait(5000 * attempt)
    }
  }
}
await Promise.all(files.map(verify))
