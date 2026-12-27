import { chromium } from 'playwright'
import { appendFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const browser = await chromium.launch()
const results = []
const tags = ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22a','wcag22aa']
try {
  for (const locale of ['zh-CN','en']) {
    const page = await browser.newPage({viewport:{width:320,height:640}})
    await page.route('**/*', route => {
      const { pathname } = new URL(route.request().url())
      return ['/example/index.html','/dist/assist-entry.js'].includes(pathname)
        ? route.fulfill({path:'.' + pathname}) : route.abort()
    })
    await page.goto('https://demo.test/example/index.html')
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
    await page.evaluate(lang => AssistEntry.setLocale(lang), locale)
    for (const state of ['launcher','panel','settings','contrast','minimized']) {
      await page.evaluate(state => {
        const app = window.AssistEntry
        if (state === 'panel') app.show()
        if (state === 'settings') app.root.querySelectorAll('details').forEach(el => el.open = true)
        if (state === 'contrast') app.action('contrast')
        if (state === 'minimized') app.action('collapse')
      }, state)
      const report = await page.evaluate(async values => {
        const { passes, violations, incomplete, testEngine } = await axe.run(document, {
          runOnly:{ type:'tag', values }
        })
        const details = rules => rules.map(({id,helpUrl,nodes}) => ({
          id, helpUrl, nodes:nodes.map(({target,failureSummary}) => ({target,failureSummary}))
        }))
        return {version:testEngine.version, passes:passes.length, violations:details(violations), incomplete:details(incomplete)}
      }, tags)
      results.push({locale,state,...report})
    }
    await page.close()
  }
} finally {
  await browser.close()
}

const lines = ['## Assist accessibility · axe-core ' + results[0].version,
  'WCAG A/AA rules on the sample page at 320 × 640 CSS pixels. Incomplete checks need manual review.',
  '', '| Locale | State | Rules passed | Violations | Incomplete |','|---|---|---:|---:|---:|']
for (const r of results) {
  const ids = items => items.map(item => item.id).join(', ') || '0'
  lines.push(`| ${r.locale} | ${r.state} | ${r.passes} | ${ids(r.violations)} | ${ids(r.incomplete)} |`)
}
console.log(lines.join('\n'))
await writeFile('accessibility-report.json', JSON.stringify(results,null,2))
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n')
if (results.some(result => result.violations.length)) process.exitCode = 1
