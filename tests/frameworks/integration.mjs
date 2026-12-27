import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { chromium } from 'playwright'

let browser
before(async () => { browser = await chromium.launch() })
after(async () => browser?.close())

async function site(t, path) {
  const page = await browser.newPage()
  const errors = []
  page.setDefaultTimeout(5000)
  page.on('pageerror', e => errors.push(e.message))
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== 'https://site.test') return route.abort()
    const file = url.pathname === '/assist-entry.js' ? '../../dist/assist-entry.js'
      : 'dist' + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : '')
    return route.fulfill({ path:resolve(file) })
  })
  await page.goto('https://site.test' + path)
  await page.evaluate(() => {
    window.original = AssistEntry
    AssistEntry.show()
    AssistEntry.action('font+')
  })
  return page
}

async function read(page) {
  return page.evaluate(() => {
    let text
    speechSynthesis.getVoices = () => [{ localService:true, lang:'zh-CN' }]
    window.SpeechSynthesisUtterance = class { constructor(value) { text = value } }
    speechSynthesis.speak = () => {}
    AssistEntry.action('read')
    return text
  })
}

test('Astro ClientRouter swaps preserve the instance and restore styles', async t => {
  const page = await site(t, '/')
  await page.locator('main a').click()
  await page.waitForSelector('.entry-content')
  await page.waitForFunction(() => getComputedStyle(document.querySelector('main p')).fontSize === '22px')
  assert.equal(await page.evaluate(() => window.original === AssistEntry), true)
  assert.equal(await page.locator('#wza-assist').count(), 1)
  assert.equal(await read(page), '文章正文。')
  await page.goBack()
  await page.waitForSelector('main a')
  assert.equal(await page.evaluate(() => window.original === AssistEntry && AssistEntry.host.isConnected), true)
})

test('Hexo theme without main or article reads rendered Markdown', async t => {
  const page = await site(t, '/hexo.html')
  assert.equal(await read(page), '博客正文。')
})

test('React and Vue updates retain scaled text and restore sizes on exit', async t => {
  const page = await site(t, '/apps/')
  await page.locator('#vue button').click()
  await page.waitForFunction(() => document.querySelector('#react p')?.textContent === 'React 1')
  assert.equal(await page.locator('#vue button').innerText(), 'Vue 1')
  const sizes = () => page.locator('#react p, #vue button').evaluateAll(nodes =>
    nodes.map(el => getComputedStyle(el).fontSize))
  assert.deepEqual(await sizes(), ['22px','22px'])
  await page.evaluate(() => AssistEntry.close())
  assert.deepEqual(await sizes(), ['20px','20px'])
})
