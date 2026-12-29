import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'

const profile = await mkdtemp(tmpdir() + '/assist-zoom-')
await mkdir(profile + '/Default')
// Chromium stores per-site zoom as a logarithm with a 1.2 step.
const level = Math.log(4) / Math.log(1.2)
await writeFile(profile + '/Default/Preferences', JSON.stringify({
  partition:{per_host_zoom_levels:{x:{'demo.test':{zoom_level:level}}}}
}))
const context = await chromium.launchPersistentContext(profile, {
  channel:'chromium', executablePath:process.env.CHROMIUM_PATH, viewport:null,
  args:['--window-size=1280,1024']
})
try {
  const page = context.pages()[0]
  await page.route('**/*', route => {
    const { pathname } = new URL(route.request().url())
    return ['/example/index.html','/dist/assist-entry.js'].includes(pathname)
      ? route.fulfill({path:'.' + pathname}) : route.abort()
  })
  const before = await page.evaluate(() => [innerWidth,devicePixelRatio])
  await page.goto('https://demo.test/example/index.html')
  await page.waitForFunction(([width,ratio]) => devicePixelRatio === ratio * 4 && Math.abs(innerWidth - width / 4) <= 1, before,{timeout:5000})
  console.log('400% zoom', await page.evaluate(() => [innerWidth,innerHeight]))
  for (const locale of ['en','zh-CN']) {
    await page.evaluate(lang => {
      AssistEntry.setLocale(lang)
      AssistEntry.show()
      AssistEntry.root.querySelectorAll('details').forEach(el => el.open = true)
    },locale)
    const panel = page.locator('aside')
    const count = await panel.evaluate(el => el.querySelectorAll('button:enabled,select:enabled,summary,input:enabled').length)
    assert.ok(count > 10)
    const seen = new Set()
    for (let i = 0; i < count; i++) {
      const {index,visible,name} = await panel.evaluate(el => {
        const active = el.getRootNode().activeElement
        const index = [...el.querySelectorAll('button:enabled,select:enabled,summary,input:enabled')].indexOf(active)
        const box = active?.getBoundingClientRect()
        const bounds = el.getBoundingClientRect()
        const visible = box && box.left >= bounds.left && box.right <= bounds.right &&
          bounds.left >= 0 && bounds.top >= 0 && box.top >= bounds.top && box.bottom <= bounds.bottom && bounds.right <= innerWidth && bounds.bottom <= innerHeight
        return {index,visible,name:active?.outerHTML.slice(0,100)}
      })
      assert.ok(index >= 0 && visible && !seen.has(index), locale + ' ' + name)
      seen.add(index)
      if (i + 1 < count) await page.keyboard.press('Tab')
    }
    console.log(locale, seen.size, 'controls reached')
  }
} finally {
  await context.close()
  await rm(profile,{recursive:true,force:true})
}
