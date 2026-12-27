import test from 'node:test'
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'

test('locale catalogs have matching English keys and nonempty translations', async () => {
  const dir = 'src/locales'
  const keys = Object.keys(JSON.parse(await readFile(dir + '/en.json','utf8'))).sort()
  for (const file of await readdir(dir)) {
    if (!file.endsWith('.json')) continue
    new Intl.Locale(file.slice(0,-5))
    const messages = JSON.parse(await readFile(dir + '/' + file,'utf8'))
    assert.deepEqual(Object.keys(messages).sort(), keys, file)
    for (const key of keys) {
      assert.match(key, /^[a-z][a-zA-Z0-9]*$/)
      assert.ok(typeof messages[key] === 'string' && messages[key].trim(), file + ' ' + key)
    }
  }
})

test('source modules keep Chinese text in locale files', async () => {
  for (const file of await readdir('src')) {
    if (/\.(js|css)$/.test(file)) {
      assert.doesNotMatch(await readFile('src/' + file,'utf8'), /\p{Script=Han}/u, file)
    }
  }
})
