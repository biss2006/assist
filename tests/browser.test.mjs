import { cdn, loader, manifest } from '../scripts/delivery.mjs'
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { chromium, firefox, webkit } from 'playwright'
import { resolve } from 'node:path'
import { readFile } from 'node:fs/promises'

const browserTypes = { chromium, firefox, webkit }
const browserName = process.env.ASSIST_BROWSER || 'chromium'
if (!browserTypes[browserName]) throw Error('Unsupported browser: ' + browserName)

let browser
before(async () => { browser = await browserTypes[browserName].launch() })
after(async () => browser.close())

async function demo(t, width = 1280) {
  const page = await browser.newPage({ viewport: { width, height: 720 } })
  const errors = []
  page.setDefaultTimeout(3000)
  page.on('pageerror', e => errors.push(e.message))
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  await page.addInitScript(() => {
    if ('speechSynthesis' in window) return
    window.speechSynthesis = Object.assign(new EventTarget(), {
      getVoices: () => [],
      speak() {},
      cancel() {},
      pause() {},
      resume() {}
    })
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text } }
  })
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin === 'https://demo.test' && ['/example/index.html','/dist/assist-entry.js'].includes(url.pathname)) {
      return route.fulfill({ path: resolve('.' + url.pathname) })
    }
    errors.push(url.href)
    return route.abort()
  })
  await page.goto('https://demo.test/example/index.html')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await page.locator('aside').waitFor()
  return page
}

for (const width of [320,375,768,1280]) {
  test('keyboard and layout ' + width, async t => {
    const page = await demo(t, width)
    // Measure after native, synchronous scrolling. Playwright's stability wait
    // can stall on WebKit while waiting for animation frames between buttons.
    const buttons = await page.locator('aside').evaluate(panel => {
      for (const details of panel.querySelectorAll('details')) details.open = true
      const results = []
      for (const button of panel.querySelectorAll('button')) {
        if (!button.getClientRects().length) continue
        button.scrollIntoView({block:'center',behavior:'instant'})
        const box = button.getBoundingClientRect()
        const clip = (button.closest('section') || panel).getBoundingClientRect()
        results.push({
          id:button.dataset.id || button.dataset.move, height:box.height, top:box.top, bottom:box.bottom,
          visible:box.left >= 0 && box.right <= innerWidth &&
            box.top >= Math.max(0,clip.top) - 1 && box.bottom <= Math.min(innerHeight,clip.bottom) + 1,
          keyboard:button.disabled || button.tabIndex === 0
        })
      }
      return results
    })
    assert.ok(buttons.length >= 24)
    for (const button of buttons) {
      assert.ok(button.visible && button.height >= 44 && button.keyboard, JSON.stringify(button))
    }
    await page.keyboard.press('Escape')
    assert.ok(await page.locator('#assist-open').evaluate(el => el === document.activeElement))
  })
}

test('reset, persistence, events, dynamic content and close without navigation', async t => {
  const p = await demo(t)
  const click = id => p.locator('[data-id="' + id + '"]').click()
  await p.evaluate(() => {
    window.changes = []
    AssistEntry.message.subscribe('zoomState', v => changes.push(v))
    document.body.insertAdjacentHTML('beforeend','<input value="draft"><a href="#">link</a>')
  })
  await click('zoom+')
  await click('cursor')
  assert.equal(await p.locator('main').evaluate(el => getComputedStyle(el).zoom), '1.1')
  assert.match(await p.locator('a').last().evaluate(el => getComputedStyle(el).cursor), /svg/)
  await click('reset')
  assert.deepEqual(await p.evaluate(() => changes), [1.1,1])
  await click('close')
  assert.equal(await p.locator('body > input').inputValue(), 'draft')
  await p.locator('#assist-open').click()
  await p.reload()
  assert.ok(await p.locator('[data-id=open]').isVisible())
  assert.doesNotMatch(await p.locator('main').evaluate(el => getComputedStyle(el).cursor), /svg/)
  await p.evaluate(() => AssistEntry.destroy())
  assert.equal(await p.locator('#wza-assist').count(), 0)
})

test('private text excluded from captions, full text and selections', async t => {
  const p = await demo(t)
  await p.evaluate(() => {
    window.spoken = []
    speechSynthesis.getVoices = () => [{ localService:true, lang:'zh-CN' }]
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text } }
    speechSynthesis.speak = m => { spoken.push(m.text); queueMicrotask(m.onend) }
    document.querySelector('main').innerHTML = '<p>公开<input type="password" value="SECRET"><textarea>SECRET</textarea><b data-assist-private>SECRET</b><span contenteditable>SECRET</span>内容</p><p>其它</p>'
  })
  await p.locator('[data-id=bigtext]').click()
  await p.locator('[data-id=hover]').click()
  await p.locator('input[type=password]').hover()
  await p.waitForTimeout(250)
  assert.equal(await p.locator('#caption').textContent(), '')
  await p.locator('[data-id=read]').click()
  assert.deepEqual(await p.evaluate(() => spoken), ['公开内容','其它'])
  await p.evaluate(() => { spoken.length = 0; window.getSelection().selectAllChildren(document.querySelector('p')) })
  await p.locator('[data-id=read]').click()
  assert.equal(await p.evaluate(() => spoken.join('')), '公开内容')
})

test('no network voice fallback', async t => {
  const p = await demo(t)
  await p.evaluate(() => {
    speechSynthesis.getVoices = () => [{localService:false,lang:'zh-CN'}]
    speechSynthesis.speak = () => { throw Error('unexpected speech') }
  })
  await p.locator('[data-id=read]').click()
  await p.getByText(/未找到匹配的本地语音/).waitFor()
})

test('legacy settings and late script initialization', async t => {
  const p = await demo(t)
  await p.evaluate(() => {
    AssistEntry.destroy()
    localStorage.clear()
    document.cookie = 'wza-assist=' + encodeURIComponent(JSON.stringify({show:true,zomm:1.2,cursor:true})) + '; Path=/'
    document.querySelector('nav').innerHTML = '<div id="assist-open"><span>旧版入口</span></div>'
  })
  await p.addScriptTag({ path: resolve('dist/assist.js') })
  await p.evaluate(() => { window.instance = new AssistEntry() })
  assert.equal(await p.locator('main').evaluate(el => getComputedStyle(el).zoom), '1.2')
  assert.equal(await p.evaluate(() => document.cookie), '')
  await p.locator('#assist-open span').click()
  await p.locator('aside').waitFor()
  await p.evaluate(() => instance.destroy())
  assert.equal(await p.locator('#assist-open').getAttribute('tabindex'), null)
  await p.evaluate(() => { window.instance = new AssistEntry() })
  await p.keyboard.press('Escape')
  await p.keyboard.press('Alt+Shift+a')
  await p.locator('aside').waitFor()
})

test('local voice appears asynchronously, stop cancels reading', async t => {
  const p = await demo(t)
  await p.evaluate(() => {
    window.calls = []
    speechSynthesis.getVoices = () => []
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text } }
    speechSynthesis.speak = msg => calls.push(msg.lang)
    speechSynthesis.cancel = () => calls.push('cancel')
  })
  await p.locator('[data-id=read]').click()
  await p.evaluate(() => {
    speechSynthesis.getVoices = () => [{localService:true,lang:'zh-CN'}]
    speechSynthesis.dispatchEvent(new Event('voiceschanged'))
  })
  await p.locator('[data-id=stop]').click()
  assert.deepEqual(await p.evaluate(() => calls), ['zh-CN','cancel'])
})

test('visual aids apply to new elements and restore original styles', async t => {
  const p = await demo(t)
  for (const id of ['spacing','font+','contrast','links','motion','mask','pointer','left']) {
    await p.locator('[data-id="' + id + '"]').click()
  }
  await p.evaluate(() => document.body.insertAdjacentHTML('beforeend','<a id="new" href="#" style="color:red">New</a>'))
  assert.equal(await p.locator('#new').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(255, 227, 104)')
  await p.mouse.move(500,300)
  await p.waitForFunction(() => document.querySelector('#wza-assist').style.getPropertyValue('--y') === '300px')
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('#new').evaluate(el => getComputedStyle(el).color), 'rgb(255, 0, 0)')
})

const press = (page, id) => page.locator('[data-id="' + id + '"]').click()

async function mockVoice(page) {
  await page.evaluate(() => {
    window.said = []
    speechSynthesis.getVoices = () => [{localService:true,lang:'zh-CN',name:'测试',voiceURI:'one'}]
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text } }
    speechSynthesis.speak = m => { said.push(m.text); window.lastMessage = m }
    speechSynthesis.cancel = () => {}
  })
}

test('missing and hidden content never falls back to page text', async t => {
  const p = await demo(t)
  await mockVoice(p)
  await p.evaluate(() => { AssistEntry.config.content = '#missing' })
  await press(p,'read')
  await p.evaluate(() => {
    document.querySelector('main').innerHTML = '<div style="display:none"><p id="missing" title="secret">hidden</p></div>'
  })
  await press(p,'read')
  assert.deepEqual(await p.evaluate(() => said), [])
})

test('font uses original size, handles inserted text and restores on exit', async t => {
  const p = await demo(t)
  const el = p.locator('p').first()
  await el.evaluate(n => n.style.fontSize = '32px')
  await press(p,'font+')
  assert.ok(Math.abs(await el.evaluate(n => parseFloat(getComputedStyle(n).fontSize)) - 35.2) < 0.001)
  await el.evaluate(n => n.insertAdjacentHTML('afterend','<p id="added" style="font-size:20px">new</p>'))
  await p.waitForFunction(() => getComputedStyle(document.querySelector('#added')).fontSize === '22px')
  await press(p,'close')
  assert.equal(await el.evaluate(n => getComputedStyle(n).fontSize), '32px')
})

test('Escape dismisses modal without quitting assist', async t => {
  const p = await demo(t)
  await p.evaluate(() => document.body.appendChild(document.createElement('dialog')).showModal())
  await p.keyboard.press('Escape')
  assert.ok(await p.evaluate(() => AssistEntry.state.show && !document.querySelector('dialog').open))
})

test('caption scrolls, clears on leave and skips repeated parent', async t => {
  const p = await demo(t)
  await mockVoice(p)
  await p.evaluate(() => {
    document.querySelector('main').innerHTML = '<p>' + '测试'.repeat(150) + '</p>'
    document.querySelector('main').style.height = '500px'
  })
  for (const id of ['hover','bigtext','collapse']) await press(p,id)
  await p.locator('p').hover({position:{x:10,y:10}})
  const cap = p.locator('#caption')
  await cap.waitFor()
  await p.locator('main').hover({position:{x:10,y:450}})
  await p.waitForTimeout(240)
  assert.equal(await p.evaluate(() => said.length),1)
  await cap.hover()
  await p.mouse.wheel(0,200)
  await p.waitForFunction(() => AssistEntry.caption.scrollTop > 0)
  await p.mouse.move(10,400)
  await cap.waitFor({state:'hidden'})
})

test('playback controls, local voice, stale callback and highlight cleanup', async t => {
  const p = await demo(t)
  await mockVoice(p)
  await p.evaluate(() => {
    document.querySelector('main').textContent = '第一句。第二句。第三句。'
    speechSynthesis.dispatchEvent(new Event('voiceschanged'))
  })
  await press(p,'read')
  await p.evaluate(() => { window.stale = lastMessage })
  await press(p,'pause')
  await p.evaluate(() => stale.onend())
  assert.equal(await p.evaluate(() => said.length), 1)
  await press(p,'pause')
  await press(p,'next')
  await press(p,'rate+')
  assert.deepEqual(await p.evaluate(() => [lastMessage.text,lastMessage.rate,CSS.highlights.has('assist-reading')]), ['第二句。',1.25,true])
  await press(p,'previous')
  assert.equal(await p.evaluate(() => lastMessage.text), '第一句。')
  await p.locator('summary').first().click()
  await p.locator('#voice').selectOption('one')
  assert.equal(await p.evaluate(() => lastMessage.voice.voiceURI),'one')
  await press(p,'stop')
  assert.equal(await p.evaluate(() => CSS.highlights.has('assist-reading')),false)
})

test('lazy reading skips content made private before the next sentence', async t => {
  const p = await demo(t)
  await mockVoice(p)
  await p.evaluate(() => { document.querySelector('main').innerHTML = '<p>一。</p><p>二。</p>' })
  await press(p,'read')
  await p.evaluate(() => {
    document.querySelector('main p:last-child').dataset.assistPrivate = ''
    lastMessage.onend()
  })
  assert.deepEqual(await p.evaluate(() => said),['一。'])
})

test('display adjustments, drag, persisted settings and viewport bounds', async t => {
  const p = await demo(t)
  await p.locator('#custom summary').click()
  await p.locator('[name=palette]').selectOption('yellow')
  await p.locator('[name=band]').fill('180')
  await p.locator('[name=letter]').fill('0.2')
  await p.locator('[name=captionSize]').fill('44')
  await p.locator('[name=captionTop]').selectOption('true')
  assert.equal(await p.locator('main').evaluate(el => getComputedStyle(el).color),'rgb(255, 237, 105)')
  assert.equal(await p.locator('#mask').evaluate(el => el.offsetHeight),180)
  const handle = await p.locator('header strong').boundingBox()
  await p.mouse.move(handle.x + 5,handle.y + 5)
  await p.mouse.down()
  await p.mouse.move(550,100,{steps:6})
  await p.mouse.up()
  const x = (await p.locator('aside').boundingBox()).x
  assert.ok(x > 400 && x < 600)
  await p.reload()
  await press(p,'open')
  assert.equal((await p.locator('aside').boundingBox()).x,x)
  assert.equal(await p.locator('#caption').evaluate(el => el.style.fontSize),'44px')
  await p.setViewportSize({width:320,height:480})
  await p.waitForFunction(() => AssistEntry.root.querySelector('aside').getBoundingClientRect().right <= 320)
  await press(p,'reset')
  assert.equal(await p.evaluate(() => AssistEntry.state.x),-1)
})

test('SPA navigation clears speech, highlights and subtitles', async t => {
  const p = await demo(t)
  await mockVoice(p)
  await press(p,'bigtext')
  await press(p,'read')
  await p.evaluate(() => history.pushState({}, '', '/next'))
  await p.waitForFunction(() => !AssistEntry.reader.queue)
  assert.equal(await p.locator('#caption').textContent(),'')
  assert.equal(await p.evaluate(() => CSS.highlights.has('assist-reading')),false)
})

test('nonce styling, feature restrictions, shortcut opt-out and fixed overlays', async t => {
  const p = await demo(t)
  await p.evaluate(() => {
    AssistEntry.destroy()
    window.AssistOptions = {disabled:['read','contrast','mask'], shortcuts:false, nonce:'dGVzdA=='}
    const meta = document.createElement('meta')
    meta.httpEquiv = 'Content-Security-Policy'
    meta.content = "style-src 'nonce-dGVzdA=='"
    document.head.append(meta)
    document.body.insertAdjacentHTML('beforeend','<div data-assist-no-zoom id="overlay">fixed</div>')
  })
  await p.addScriptTag({path:resolve('dist/assist-entry.js')})
  await p.evaluate(() => AssistEntry.show())
  assert.equal(await p.locator('aside').evaluate(el => getComputedStyle(el).position),'absolute')
  for (const id of ['hover','read','contrast','mask']) assert.ok(await p.locator('[data-id="'+id+'"]').isHidden())
  await p.keyboard.press('Escape')
  await press(p,'zoom+')
  assert.equal(await p.locator('main').evaluate(n => getComputedStyle(n).zoom),'1.1')
  assert.equal(await p.locator('#overlay').evaluate(n => getComputedStyle(n).zoom),'1')
  await press(p,'font+')
  assert.ok(await p.evaluate(() => AssistEntry.fonts.sheet.sheet !== null))
})

test('paused speech does not repeat removed text', async t => {
  const p = await demo(t)
  await mockVoice(p)
  await press(p,'read')
  await press(p,'pause')
  await p.locator('main').evaluate(el => el.replaceChildren())
  await press(p,'pause')
  assert.equal(await p.evaluate(() => said.length),1)
})

test('paused reading drops a changed image description', async t => {
  const p = await demo(t)
  await mockVoice(p)
  await p.locator('main').evaluate(el => el.innerHTML = '<img alt="原说明">')
  await press(p,'read')
  await press(p,'pause')
  await p.locator('main img').evaluate(el => el.alt = '新说明')
  await press(p,'pause')
  assert.deepEqual(await p.evaluate(() => said), ['原说明'])
})

test('hover reading stops when a descendant becomes private', async t => {
  const p = await demo(t)
  await mockVoice(p)
  await press(p,'hover')
  await p.evaluate(() => {
    const main = document.querySelector('main')
    main.innerHTML = '<p>公开。<span>后文。</span></p>'
    AssistEntry.inspect(main.firstChild)
  })
  await p.waitForFunction(() => said.length > 0)
  await p.evaluate(() => {
    document.querySelector('main span').dataset.assistPrivate = ''
    lastMessage.onend()
  })
  assert.deepEqual(await p.evaluate(() => said), ['公开。'])
})

test('destroy disconnects panel sizing and prevents stale instance updates', async t => {
  const p = await demo(t)
  await press(p,'font+')
  const result = await p.evaluate(() => {
    let disconnects = 0, updates = 0
    const disconnect = ResizeObserver.prototype.disconnect
    ResizeObserver.prototype.disconnect = function () {
      disconnects++
      return disconnect.call(this)
    }
    const app = AssistEntry
    app.message.subscribe('openState', () => updates++)
    const saved = localStorage.getItem(app.config.namespace)
    app.destroy()
    app.destroy()
    app.show()
    app.close()
    app.message.publish('openState', false)
    return [disconnects, updates, app.fonts.sheet.isConnected, saved === localStorage.getItem(app.config.namespace)]
  })
  assert.deepEqual(result, [1, 0, false, true])
})

test('font scaling tracks text node edits without rescanning for counter updates', async t => {
  const p = await demo(t)
  await p.locator('main').evaluate(el => el.innerHTML = '<p id="counter" style="font-size:20px"> </p>')
  await press(p,'font+')
  const counter = p.locator('#counter')
  await counter.evaluate(el => el.firstChild.data = '1')
  await p.waitForFunction(() => getComputedStyle(document.getElementById('counter')).fontSize === '22px')
  const refreshes = await counter.evaluate(async el => {
    const fonts = AssistEntry.fonts
    let count = 0
    const refresh = fonts.refresh.bind(fonts)
    fonts.refresh = () => { count++; refresh() }
    el.firstChild.data = '2'
    el.textContent = '3'
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    return count
  })
  assert.equal(refreshes, 0)
  await counter.evaluate(el => el.firstChild.data = ' ')
  await p.waitForFunction(() => getComputedStyle(document.getElementById('counter')).fontSize === '20px')
})

test('script alone provides a keyboard launcher and restores focus on exit', async t => {
  const p = await demo(t, 320)
  await p.evaluate(() => {
    AssistEntry.destroy()
    localStorage.clear()
    document.querySelector('nav').remove()
  })
  await p.addScriptTag({path:resolve('dist/assist-entry.js')})
  const ball = p.getByRole('button', {name:'打开无障碍阅读'})
  await ball.focus()
  await p.keyboard.press('ArrowLeft')
  assert.ok((await ball.boundingBox()).x < 20)
  await p.keyboard.press('Enter')
  await press(p,'font+')
  await press(p,'collapse')
  await ball.click()
  assert.equal(await p.evaluate(() => AssistEntry.state.font), 1.1)
  await p.keyboard.press('Escape')
  assert.ok(await ball.evaluate(el => el.matches(':focus')))
  assert.equal(await p.evaluate(() => AssistEntry.state.font), 1)
})

test('launcher snaps without opening, persists and stays in a resized viewport', async t => {
  const p = await demo(t)
  await press(p,'close')
  const ball = p.locator('[data-id=open]')
  const start = await ball.boundingBox()
  await p.mouse.move(start.x + 28, start.y + 28)
  await p.mouse.down()
  await p.mouse.move(200, 615, {steps:5})
  await p.mouse.up()
  const end = await ball.boundingBox()
  assert.ok(end && end.x < 20 && Math.abs(end.y - 587) < 2)
  await p.reload()
  assert.deepEqual(await ball.boundingBox(), end)
  await p.setViewportSize({width:320,height:240})
  const small = await ball.boundingBox()
  assert.ok(small.x < 20 && small.y >= 0 && small.y + small.height <= 240)
  await ball.click()
  await p.locator('aside').waitFor()
})

test('custom-only sites retain the original collapsed button', async t => {
  const p = await demo(t)
  await p.evaluate(() => {
    AssistEntry.close()
    AssistEntry.destroy()
    window.AssistOptions = { floating:false }
  })
  await p.addScriptTag({path:resolve('dist/assist-entry.js')})
  const button = p.locator('[data-id=open]')
  assert.ok(await button.isHidden())
  await p.locator('#assist-open').click()
  await press(p,'collapse')
  assert.equal((await button.innerText()).trim(), '阅读设置')
  await button.click()
  await press(p,'close')
  assert.ok(await button.isHidden())
})

test('repeated entry scripts and document swaps keep one live toolbar', async t => {
  const p = await demo(t)
  await press(p, 'font+')
  await p.evaluate(() => {
    window.original = AssistEntry
    window.changes = []
    original.message.subscribe('openState', value => changes.push(value))
    const body = document.createElement('body')
    body.innerHTML = '<div data-assist-open>入口</div><p style="font-size:20px">新内容</p>'
    document.head.replaceWith(document.createElement('head'))
    document.body.replaceWith(body)
  })
  await p.addScriptTag({path:resolve('dist/assist-entry.js')})
  await p.waitForFunction(() => getComputedStyle(document.querySelector('p')).fontSize === '22px')
  assert.ok(await p.evaluate(() => original === AssistEntry && original.style.isConnected))
  assert.equal(await p.locator('#wza-assist').count(), 1)
  assert.equal(await p.locator('[data-assist-open]').getAttribute('role'), 'button')
  await p.keyboard.press('Alt+Shift+a')
  assert.deepEqual(await p.evaluate(() => changes), [false])
  await p.evaluate(() => {
    AssistEntry.destroy()
    document.dispatchEvent(new Event('astro:page-load'))
    document.body.append(document.createElement('div'))
  })
  assert.equal(await p.locator('#wza-assist').count(), 0)
  await p.addScriptTag({path:resolve('dist/assist-entry.js')})
  assert.ok(await p.evaluate(() => original !== AssistEntry && AssistEntry.host.isConnected))
})

test('PJAX stops stale speech and discovers new legacy triggers', async t => {
  const p = await demo(t)
  await mockVoice(p)
  await press(p,'read')
  await p.evaluate(() => {
    document.dispatchEvent(new Event('pjax:send'))
    document.querySelector('main').innerHTML = '<div data-assist-open>打开</div>'
    document.dispatchEvent(new Event('pjax:end'))
    lastMessage.onend()
  })
  assert.equal(await p.evaluate(() => said.length), 1)
  assert.equal(await p.locator('main div').getAttribute('tabindex'), '0')
})

test('CMS detection skips secondary and private content and respects selector overrides', async t => {
  const p = await demo(t)
  await mockVoice(p)
  await p.locator('main').evaluate(el => {
    el.innerHTML = `<aside><div class="entry-content">推荐</div></aside>
      <div class="post-content" hidden>隐藏</div><div class="post-body" data-assist-private>私密</div>
      <div class="vp-doc">正文。<nav>目录</nav><div class="comments-area">评论</div></div>
      <div id="custom">指定。</div>`
  })
  await press(p,'read')
  await p.evaluate(() => lastMessage.onend())
  for (const selector of ['#custom', '#missing', '[']) {
    await p.evaluate(value => AssistEntry.config.content = value, selector)
    await press(p,'read')
  }
  assert.deepEqual(await p.evaluate(() => said), ['正文。','指定。'])
})

test('language selector updates labels, preserves preferences and follows document language', async t => {
  const p = await demo(t, 320)
  await press(p,'font+')
  await p.locator('#locale').selectOption('en')
  assert.equal(await p.locator('aside').getAttribute('aria-label'), 'Reading tools')
  assert.equal(await p.locator('[data-id="font+"]').getAttribute('aria-label'), 'Increase font size')
  assert.equal(await p.locator('#voice option').first().textContent(), 'Match the text language automatically')
  assert.equal(await p.locator('#custom summary').textContent(), 'Display settings')
  assert.equal(await p.locator('[name=palette] option').first().textContent(), 'White on black')
  assert.equal(await p.locator('#caption').getAttribute('aria-label'), 'Captions')
  assert.ok(await p.locator('aside section').evaluate(el => el.scrollWidth <= el.clientWidth))
  assert.equal(await p.evaluate(() => AssistEntry.state.font), 1.1)
  await press(p,'collapse')
  await p.getByRole('button',{name:'Open reading tools'}).click()
  await p.locator('#locale').selectOption('auto')
  assert.equal(await p.locator('#wza-assist').getAttribute('lang'), 'zh-CN')
  await p.evaluate(() => { document.documentElement.lang = 'en-GB' })
  await p.waitForFunction(() => AssistEntry.locale === 'en')
  await p.evaluate(() => AssistEntry.setLocale('invalid_tag!'))
  assert.equal(await p.locator('#wza-assist').getAttribute('lang'), 'zh-CN')
})

test('voice selection lists local voices and switching UI language stops playback', async t => {
  const p = await demo(t)
  await mockVoice(p)
  await p.evaluate(() => {
    AssistEntry.destroy()
    window.AssistOptions = { locale:'en-US' }
    speechSynthesis.getVoices = () => [
      {lang:'zh-CN', localService:true, voiceURI:'zh', name:'Chinese'},
      {lang:'en-US', localService:false, voiceURI:'remote', name:'Remote'},
      {lang:'en-GB', localService:true, voiceURI:'local', name:'Local'}
    ]
    document.querySelector('main').lang = 'en-US'
    document.querySelector('main').textContent = 'Version 1.5 works. Next sentence.'
  })
  await p.addScriptTag({path:resolve('dist/assist-entry.js')})
  await p.evaluate(() => AssistEntry.show())
  assert.deepEqual(await p.locator('#voice option').evaluateAll(opts => opts.map(o => o.value)), ['', 'zh', 'local'])
  await press(p,'read')
  assert.deepEqual(await p.evaluate(() => [lastMessage.lang,lastMessage.text]), ['en-GB','Version 1.5 works.'])
  await press(p,'pause')
  assert.equal(await p.locator('[data-id=pause]').textContent(), 'Resume')
  await press(p,'pause')
  await p.evaluate(() => { AssistEntry.setLocale('zh-Hans'); lastMessage.onend() })
  assert.deepEqual(await p.evaluate(() => [AssistEntry.locale,AssistEntry.reader.queue,said.length]), ['zh-CN',null,2])
  assert.equal(await p.locator('[data-id=pause]').textContent(), '暂停')
})

test('keyboard shortcuts restore the previous control and step limits keep focus', async t => {
  const p = await demo(t)
  await p.keyboard.press('Escape')
  const link = p.locator('footer a')
  await link.focus()
  await p.keyboard.press('Alt+Shift+a')
  await p.locator('[data-id="rate-"]').focus()
  await p.keyboard.press('Enter')
  assert.ok(await p.locator('[data-id="rate+"]').evaluate(el => el.matches(':focus')))
  await p.keyboard.press('Escape')
  assert.ok(await link.evaluate(el => el.matches(':focus')))
})

test('keyboard focus behind the panel stays on the page and becomes visible', async t => {
  const p = await demo(t)
  await p.evaluate(() => {
    const target = document.createElement('button')
    target.id = 'covered'
    target.textContent = 'Target'
    target.style.cssText = 'position:fixed;right:45px;top:55px'
    AssistEntry.host.before(target)
  })
  await p.keyboard.press('Shift+Tab')
  await p.waitForFunction(() => document.activeElement.id === 'covered')
  assert.ok(await p.locator('aside').isHidden())
  assert.ok(await p.locator('#covered').evaluate(el => {
    const box = el.getBoundingClientRect()
    return document.elementFromPoint(box.left + 5, box.top + 5) === el
  }))
})

test('position buttons move the panel and launcher without dragging', async t => {
  const p = await demo(t)
  await p.locator('#position summary').click()
  const start = await p.locator('aside').boundingBox()
  await p.locator('#movePanel [data-move=Left]').click()
  assert.ok((await p.locator('aside').boundingBox()).x < start.x)
  await p.locator('#moveButton [data-move=Left]').click()
  await p.locator('#moveButton [data-move=Up]').click()
  await press(p,'collapse')
  const ball = await p.locator('.launcher').boundingBox()
  assert.ok(ball.x < 20 && ball.y < 400)
})

test('320 CSS pixel reflow, text spacing, control names and target sizes', async t => {
  const p = await demo(t, 320)
  await p.setViewportSize({width:320,height:256})
  await p.evaluate(() => {
    AssistEntry.setLocale('en')
    const style = document.createElement('style')
    style.textContent = '* {letter-spacing:.12em !important; word-spacing:.16em !important; line-height:1.5 !important}'
    AssistEntry.root.append(style)
    AssistEntry.root.querySelectorAll('details').forEach(el => el.open = true)
  })
  const problems = await p.locator('aside').evaluate(panel => {
    const failures = []
    if (panel.scrollWidth > panel.clientWidth || panel.querySelector('section').scrollWidth > panel.querySelector('section').clientWidth) failures.push('overflow')
    for (const el of panel.querySelectorAll('button,select,summary,input')) {
      if (!el.offsetWidth) continue
      el.scrollIntoView({block:'nearest'})
      const box = el.getBoundingClientRect()
      if (box.width < 24 || box.height < 24 || box.left < 0 || box.right > innerWidth ||
          box.top < 0 || box.bottom > innerHeight) failures.push(el.outerHTML.slice(0,100))
      if (el.type === 'range' && (!el.labels.length || !el.getAttribute('aria-valuetext'))) failures.push(el.name)
    }
    return failures
  })
  assert.deepEqual(problems, [])
})

test('forced colors preserve keyboard focus and reduced motion disables toolbar transitions', async t => {
  const p = await demo(t)
  await p.emulateMedia({forcedColors:'active', reducedMotion:'reduce'})
  await p.keyboard.press('Tab')
  const result = await p.evaluate(() => {
    const el = AssistEntry.root.activeElement
    const css = getComputedStyle(el)
    return [css.outlineStyle,css.outlineWidth,css.transitionDuration,css.animationName]
  })
  assert.equal(result[0], 'solid')
  assert.ok(parseFloat(result[1]) >= 2)
  assert.deepEqual(result.slice(2), ['0s','none'])
})

for (const colorScheme of ['light','dark']) test('toolbar contrast in ' + colorScheme + ' mode', async t => {
  const p = await demo(t)
  const article = p.locator('main p').first()
  const before = await article.evaluate(el => getComputedStyle(el).color)
  await p.emulateMedia({colorScheme})
  assert.equal(await article.evaluate(el => getComputedStyle(el).color),before)
  assert.equal(await p.locator('aside').evaluate(el => getComputedStyle(el).backgroundColor),
    colorScheme === 'dark' ? 'rgb(20, 38, 52)' : 'rgb(255, 255, 255)')
  const ratios = await p.evaluate(() => {
    function luminance(color) {
      const [r,g,b] = color.match(/\d+/g).map(n => {
        const value = Number(n) / 255
        return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4
      })
      return .2126*r + .7152*g + .0722*b
    }
    function ratio(a,b) {
      const x = luminance(a), y = luminance(b)
      return (Math.max(x,y) + .05) / (Math.min(x,y) + .05)
    }
    const css = selector => getComputedStyle(AssistEntry.root.querySelector(selector))
    const bg = css('aside').backgroundColor
    const samples = {
      status: ratio(css('[role=status]').color,bg),
      control: ratio(css('[data-id=stop]').color,css('[data-id=stop]').backgroundColor),
      select: ratio(css('#locale').color,css('#locale').backgroundColor),
      symbol: ratio(css('[data-id="rate-"]').color,bg),
      border: ratio(css('#locale').borderColor,bg),
      primary: ratio(css('[data-id=read]').color,css('[data-id=read]').backgroundColor),
      header: ratio(css('header').color,css('header').backgroundColor)
    }
    const palette = AssistEntry.root.querySelector('[name=palette]')
    for (const option of palette.options) {
      palette.value = option.value
      palette.dispatchEvent(new Event('input', {bubbles:true}))
      for (const selector of ['h1','main p','footer a']) {
        const style = getComputedStyle(document.querySelector(selector))
        samples[option.value + ' ' + selector] = ratio(style.color, style.backgroundColor)
      }
    }
    return samples
  })
  for (const [name,value] of Object.entries(ratios)) {
    assert.ok(value >= (['symbol','border'].includes(name) ? 3 : 4.5), name + ' ' + value)
  }
})

test('speech controls expose availability without repeating live messages for every sentence', async t => {
  const p = await demo(t)
  await mockVoice(p)
  const previous = p.locator('[data-id=previous]')
  const pause = p.locator('[data-id=pause]')
  assert.equal(await pause.getAttribute('aria-disabled'), 'true')
  await p.locator('main').evaluate(el => el.textContent = '第一句。第二句。')
  await press(p,'read')
  assert.equal(await previous.getAttribute('aria-disabled'), 'true')
  assert.equal(await pause.getAttribute('aria-disabled'), 'false')
  const mutations = await p.evaluate(() => {
    const observer = new MutationObserver(() => {})
    observer.observe(AssistEntry.status, {childList:true, subtree:true, characterData:true})
    lastMessage.onend()
    const count = observer.takeRecords().length
    observer.disconnect()
    return count
  })
  assert.equal(mutations, 0)
  assert.equal(await previous.getAttribute('aria-disabled'), 'false')
  await p.evaluate(() => lastMessage.onend())
  assert.equal(await pause.getAttribute('aria-disabled'), 'true')
  assert.equal(await previous.getAttribute('aria-disabled'), 'true')
})

test('Escape respects a native select inside a shadow root', async t => {
  const p = await demo(t)
  await p.locator('#locale').focus()
  await p.keyboard.press('Escape')
  assert.ok(await p.locator('aside').isVisible())
  await p.locator('[data-id=collapse]').focus()
  await p.keyboard.press('Escape')
  assert.ok(await p.locator('aside').isHidden())
})

test('all step buttons expose distinct localized names and descriptions', async t => {
  const p = await demo(t,320)
  for (const locale of ['zh-CN','en']) {
    await p.evaluate(lang => AssistEntry.setLocale(lang), locale)
    const names = new Set()
    for (const button of await p.locator('.step button').all()) {
      const name = await button.getAttribute('aria-label')
      assert.ok(name)
      assert.equal(await button.getAttribute('title'), name)
      assert.equal(await p.getByRole('button',{name,exact:true}).count(),1)
      names.add(name)
    }
    assert.equal(names.size,6)
  }
})

test('reading yields to page speech before starting and between sentences', async t => {
  const p = await demo(t)
  await mockVoice(p)
  await p.evaluate(() => {
    window.cancels = 0
    speechSynthesis.cancel = () => window.cancels++
    document.querySelector('main').textContent = '第一句。第二句。'
    for (const key of ['speaking','pending','paused']) {
      Object.defineProperty(speechSynthesis,key,{get:() => window.busy === key})
    }
  })
  for (const key of ['speaking','pending','paused']) {
    await p.evaluate(value => window.busy = value,key)
    await press(p,'read')
    assert.equal(await p.evaluate(() => AssistEntry.status.textContent), await p.evaluate(() => AssistEntry.t('speechBusy')))
    assert.deepEqual(await p.evaluate(() => [said.length,cancels]),[0,0])
  }
  await p.evaluate(() => window.busy = null)
  await press(p,'read')
  await p.evaluate(() => { window.busy = 'pending'; lastMessage.onend() })
  assert.deepEqual(await p.evaluate(() => [said.length,cancels,AssistEntry.reader.queue]),[1,0,null])
  await p.evaluate(() => window.busy = null)
  await press(p,'read')
  await p.evaluate(() => lastMessage.onerror())
  assert.deepEqual(await p.evaluate(() => [said.length,cancels]),[2,0])
})

test('pinned loader verifies CDN and local bytes and never retries twice', async t => {
  const file = 'assist-entry.min.js'
  const meta = (await manifest()).files[file]
  for (const scenario of ['ok','offline','corrupt','both-corrupt']) {
    const page = await browser.newPage()
    t.after(() => page.close())
    const requests = []
    await page.route('**/*', route => {
      const url = route.request().url()
      if (url === 'https://site.test/') return route.fulfill({contentType:'text/html',body:'<main>Demo</main>'})
      requests.push(url)
      const remote = url === cdn + file
      if (remote && scenario === 'offline') return route.abort()
      const bad = scenario === 'both-corrupt' || (remote && scenario === 'corrupt')
      return route.fulfill({
        contentType:'application/javascript', headers:{'access-control-allow-origin':'*'},
        ...(bad ? {body:'window.badScript = true'} : {path:'dist/' + file})
      })
    })
    await page.goto('https://site.test/')
    await page.evaluate(() => {
      document.addEventListener('error', e => {
        if (e.target.src?.startsWith(location.origin)) window.localFailed = true
      }, true)
    })
    await page.addScriptTag({content:loader(file,meta.integrity)})
    await page.waitForFunction(() => window.localFailed || window.AssistEntry?.host?.isConnected, null,{timeout:5000})
    assert.deepEqual(requests, scenario === 'ok' ? [meta.url] : [meta.url,'https://site.test/assets/' + file])
    assert.equal(await page.evaluate(() => !!window.badScript), false)
    assert.equal(await page.locator('#wza-assist').count(), scenario === 'both-corrupt' ? 0 : 1)
    await page.close()
  }
})

test('minified constructor stays idle during large article updates', async t => {
  const page = await browser.newPage()
  t.after(() => page.close())
  await page.setContent('<main>' + '<p>Article text</p>'.repeat(5000) + '</main>')
  await page.addScriptTag({path:resolve('dist/assist.min.js')})
  const result = await page.evaluate(async () => {
    const start = performance.now()
    const app = new AssistEntry()
    const mountMs = performance.now() - start
    const article = document.querySelector('main')
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
    await frame()
    let refreshes = 0
    const refresh = app.fonts.refresh.bind(app.fonts)
    app.fonts.refresh = () => { refreshes++; refresh() }
    for (const el of article.children) el.firstChild.data = 'Updated'
    article.append(document.createElement('p'))
    await frame()
    await frame()
    const idle = refreshes
    app.show()
    const begin = performance.now()
    app.action('font+')
    const scaleMs = performance.now() - begin
    const marked = app.fonts.marked.length
    const writes = new MutationObserver(() => {})
    writes.observe(article, {subtree:true, attributes:true, attributeFilter:[app.fonts.attr]})
    const repeatStart = performance.now()
    for (let i = 0; i < 5; i++) app.action('font+')
    const repeatMs = performance.now() - repeatStart
    const mutations = writes.takeRecords().length
    writes.disconnect()
    app.destroy()
    return {mountMs, scaleMs, repeatMs, mutations, idle, marked}
  })
  console.log(browserName, '5000 paragraphs', result)
  assert.equal(result.idle,0)
  assert.equal(result.marked,5000)
  assert.equal(result.mutations,0)
})

test('repeated scaling remeasures nested text and only cleans up owned markers', async t => {
  const p = await demo(t)
  const result = await p.evaluate(async () => {
    const app = AssistEntry
    const attr = app.fonts.attr
    const main = document.querySelector('main')
    main.innerHTML = '<p style="font-size:20px">Outer<span style="font-size:0.5em">Inner</span></p><p>Site</p>'
    const outer = main.firstChild, inner = outer.lastChild, site = main.lastChild
    site.setAttribute(attr, 'site')
    app.action('font+')
    outer.style.fontSize = '30px'
    app.action('font+')
    const sizes = [outer,inner].map(el => parseFloat(getComputedStyle(el).fontSize))
    outer.textContent = ' '
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const cleared = [outer,inner].every(el => !el.hasAttribute(attr))
    outer.textContent = 'New'
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const restored = parseFloat(getComputedStyle(outer).fontSize)
    app.close()
    return {sizes,cleared,restored,site:site.getAttribute(attr),remaining:outer.hasAttribute(attr)}
  })
  assert.deepEqual(result,{sizes:[36,18],cleared:true,restored:36,site:'site',remaining:false})
})

test('reserved edges constrain the launcher, caption and panel even after resizing', async t => {
  const p = await demo(t,375)
  await p.addStyleTag({content:':root{--assist-top:36px;--assist-bottom:84px;--assist-left:20px;--assist-right:28px}'})
  const area = p.locator('#safe')
  assert.deepEqual(await area.boundingBox(),{x:20,y:36,width:327,height:600})
  const inside = async selector => {
    const box = await p.locator(selector).boundingBox()
    const bounds = await area.boundingBox()
    assert.ok(box.x >= bounds.x && box.y >= bounds.y &&
      box.x + box.width <= bounds.x + bounds.width + 1 &&
      box.y + box.height <= bounds.y + bounds.height + 1, selector + JSON.stringify(box))
  }
  await inside('aside')
  await p.evaluate(() => {
    AssistEntry.state.x = AssistEntry.state.y = 1000
    AssistEntry.action('bigtext')
  })
  await inside('aside')
  await inside('#caption')
  await p.setViewportSize({width:360,height:530})
  await p.waitForFunction(() => {
    const panel = AssistEntry.root.querySelector('aside')
    return panel.offsetTop + panel.offsetHeight <= panel.parentElement.clientHeight
  })
  await inside('aside')
  assert.equal(await p.locator('aside').evaluate(el => getComputedStyle(el).overflowY),'auto')
  await press(p,'collapse')
  for (const key of ['ArrowLeft','ArrowRight','ArrowDown','ArrowUp']) {
    await p.keyboard.press(key)
    await inside('.launcher')
  }
})

test('a partially obscured keyboard target temporarily moves the launcher', async t => {
  const p = await demo(t)
  await press(p,'close')
  const ball = p.locator('.launcher')
  const start = await ball.boundingBox()
  await p.evaluate(y => {
    const target = document.createElement('button')
    target.id = 'partial'
    target.textContent = 'Action'
    target.style.cssText = 'position:fixed;right:40px;top:' + y + 'px;width:140px'
    AssistEntry.host.before(target)
  },start.y)
  await ball.focus()
  await p.keyboard.press('Shift+Tab')
  assert.equal(await p.evaluate(() => document.activeElement.id),'partial')
  const moved = await ball.boundingBox()
  assert.ok(moved.y + moved.height <= start.y)
  await p.keyboard.press('Tab')
  assert.deepEqual(await ball.boundingBox(),start)
})

test('loader propagates a response nonce through strict CSP and local fallback', async t => {
  const file = 'assist-entry.min.js'
  const {integrity} = (await manifest()).files[file]
  const p = await browser.newPage()
  t.after(() => p.close())
  const nonce = 'c2FtcGxlLW5vbmNl'
  await p.addInitScript(() => {
    window.violations = []
    document.addEventListener('securitypolicyviolation',e => violations.push([e.effectiveDirective,e.blockedURI]))
  })
  await p.route('**/*',route => {
    const url = route.request().url()
    // Firefox requests the document favicon even on a page with no images.
    if (url === 'https://site.test/favicon.ico') return route.fulfill({status:204})
    if (url === 'https://site.test/') return route.fulfill({
      contentType:'text/html',
      headers:{'content-security-policy':"default-src 'none'; img-src https://site.test/favicon.ico; script-src 'nonce-" + nonce + "'; style-src 'nonce-" + nonce + "'"},
      body:'<main><p>Article</p></main><script defer nonce="' + nonce + '" src="/loader.js"></script>'
    })
    if (url === 'https://site.test/loader.js') return route.fulfill({contentType:'application/javascript',body:loader(file,integrity)})
    if (url === 'https://site.test/assets/' + file) return route.fulfill({contentType:'application/javascript',path:'dist/' + file})
    return route.abort()
  })
  await p.goto('https://site.test/')
  await p.locator('.launcher').click({timeout:5000})
  await press(p,'font+')
  assert.deepEqual(await p.evaluate(() => [
    AssistEntry.config.nonce, AssistEntry.root.querySelector('style').nonce,
    AssistEntry.style.nonce, AssistEntry.fonts.sheet.nonce, window.violations
  ]),[nonce,nonce,nonce,nonce,[]])
})

test('preserving the host during a body swap rebinds reading and font state', async t => {
  const p = await demo(t)
  await mockVoice(p)
  await press(p,'font+')
  await press(p,'read')
  await p.evaluate(() => {
    const next = document.createElement('body')
    next.innerHTML = '<div data-assist-open>Open</div><main><p>New article</p></main>'
    next.append(AssistEntry.host)
    document.body.replaceWith(next)
  })
  await p.waitForFunction(() => document.querySelector('[data-assist-open]').getAttribute('role') === 'button')
  assert.equal(await p.evaluate(() => AssistEntry.reader.queue),null)
  await p.locator('main').evaluate(el => el.insertAdjacentHTML('beforeend','<p id="new" style="font-size:20px">Next</p>'))
  await p.waitForFunction(() => getComputedStyle(document.getElementById('new')).fontSize === '22px')
  assert.equal(await p.locator('#wza-assist').count(),1)
})

test('failed mount rolls back styles and allows a clean retry', async t => {
  const p = await demo(t)
  await p.evaluate(() => AssistEntry.destroy())
  await p.addScriptTag({path:resolve('dist/assist.min.js')})
  const result = await p.evaluate(() => {
    const count = () => document.head.querySelectorAll('style').length
    const before = count()
    const original = Element.prototype.attachShadow
    let error
    try {
      Element.prototype.attachShadow = () => { throw Error('mount failed') }
      new AssistEntry()
    } catch (e) { error = e.message }
    finally { Element.prototype.attachShadow = original }
    const leaked = count() !== before || !!document.getElementById('wza-assist')
    const retry = new AssistEntry()
    const alive = retry.host.isConnected
    retry.destroy()
    return [error,leaked,alive,count() === before]
  })
  assert.deepEqual(result,['mount failed',false,true,true])
})

test('host theme variables and RTL layout do not override toolbar controls', async t => {
  const p = await demo(t)
  await p.addStyleTag({content:'#wza-assist{--ink:red!important;--sea:red!important;--edge:90px!important;direction:rtl!important;display:none!important}'})
  assert.equal(await p.locator('header').last().evaluate(el => getComputedStyle(el).direction),'ltr')
  assert.equal(await p.locator('[data-id=read]').evaluate(el => getComputedStyle(el).backgroundColor),'rgb(0, 103, 98)')
  assert.equal((await p.locator('aside').boundingBox()).y,14)
})

test('Trusted Types enforcement supports direct scripts without policies and a restricted loader', {
  skip:browserName !== 'chromium'
}, async t => {
  const file = 'assist-entry.min.js'
  const data = (await manifest()).files[file]
  for (const mode of ['direct','constructor','fallback']) {
    const p = await browser.newPage()
    t.after(() => p.close())
    const fallback = mode === 'fallback'
    const policy = fallback ? 'site-loader' : "'none'"
    const setup = fallback ? `<script>
      window.AssistOptions = {scriptURLPolicy:trustedTypes.createPolicy('site-loader',{
        createScriptURL(url) {
          if (!['${data.url}',location.origin + '/assets/${file}'].includes(url)) throw Error('Unexpected script')
          return url
        }
      })}
    </script>` : ''
    const path = fallback ? '/loader.js' : mode === 'constructor' ? '/assist.js' : '/assets/' + file
    await p.addInitScript(() => {
      window.violations = []
      document.addEventListener('securitypolicyviolation',e => violations.push(e.effectiveDirective))
    })
    await p.route('**/*',route => {
      const url = route.request().url()
      if (url === 'https://site.test/') return route.fulfill({
        contentType:'text/html',
        headers:{'content-security-policy':"require-trusted-types-for 'script'; trusted-types " + policy},
        body:'<main>Article</main>' + setup + '<script src="' + path + '"></script>'
      })
      if (url === 'https://site.test/loader.js') return route.fulfill({contentType:'application/javascript',body:loader(file,data.integrity)})
      if (url === 'https://site.test/assets/' + file || url === 'https://site.test/assist.js') {
        return route.fulfill({contentType:'application/javascript',path:'dist/' + (mode === 'constructor' ? 'assist.js' : file)})
      }
      return route.abort()
    })
    await p.goto('https://site.test/')
    if (mode === 'constructor') await p.evaluate(() => new AssistEntry().show())
    else await p.locator('.launcher').click({timeout:5000})
    await p.locator('#locale').selectOption('en')
    assert.equal(await p.locator('[data-id=read]').isVisible(),true)
    assert.deepEqual(await p.evaluate(() => violations),[])
    await p.close()
  }
})

test('closed disclosures expose only the first summary to speech, selection and captions', async t => {
  const p = await demo(t)
  await mockVoice(p)
  await p.evaluate(() => {
    document.querySelector('main').innerHTML = `<details>SECRET<summary><b>摘要。</b></summary>
      <summary>SECRET</summary><p class="post-content">SECRET</p></details>
      <p inert>SECRET</p><dialog style="display:block">SECRET</dialog><p>正文。</p>`
  })
  await press(p,'read')
  await p.evaluate(() => { lastMessage.onend(); lastMessage.onend() })
  assert.deepEqual(await p.evaluate(() => said),['摘要。','正文。'])
  await p.evaluate(() => {
    getSelection().selectAllChildren(document.querySelector('main'))
    AssistEntry.action('read')
    lastMessage.onend()
    lastMessage.onend()
    getSelection().removeAllRanges()
    AssistEntry.config.content = '.post-content'
    AssistEntry.action('read')
    AssistEntry.action('bigtext')
    AssistEntry.action('hover')
    AssistEntry.inspect(document.querySelector('main details'))
  })
  await p.waitForFunction(() => said.length >= 5)
  assert.deepEqual(await p.evaluate(() => [said,AssistEntry.caption.textContent]),
    [['摘要。','正文。','摘要。','正文。','摘要。'],'摘要。'])
  await p.evaluate(() => {
    document.querySelector('main details').open = true
    AssistEntry.action('read')
  })
  assert.equal(await p.evaluate(() => said.at(-1)),'SECRET')
})

test('body, selection and hover switch local voices at inline language boundaries', async t => {
  const p = await demo(t)
  await mockVoice(p)
  await p.evaluate(() => {
    speechSynthesis.getVoices = () => ['zh-CN','en-US','en-GB'].map(lang => ({lang,name:lang,voiceURI:lang,localService:true}))
    speechSynthesis.speak = msg => { said.push([msg.lang,msg.text]); window.lastMessage = msg }
    document.querySelector('main').innerHTML = '<p>开头<span lang="en-GB">Visit https://demo.test/a?q=1.5 on 2026.10.01.</span>结尾。</p>'
    AssistEntry.setLocale('en')
    AssistEntry.state.voice = 'zh-CN'
    AssistEntry.action('read')
  })
  const expected = [['zh-CN','开头'],['en-GB','Visit https://demo.test/a?q=1.5 on 2026.10.01.'],['zh-CN','结尾。']]
  for (const mode of ['body','selection','hover']) {
    await p.evaluate(mode => {
      const el = document.querySelector('main p')
      if (mode === 'selection') {
        getSelection().selectAllChildren(el)
        AssistEntry.action('read')
      }
      if (mode === 'hover') {
        getSelection().removeAllRanges()
        AssistEntry.action('hover')
        AssistEntry.inspect(el)
      }
    },mode)
    await p.waitForFunction(() => said.length > 0)
    const actual = await p.evaluate(() => {
      lastMessage.onend()
      lastMessage.onend()
      lastMessage.onend()
      return said.splice(0)
    })
    assert.deepEqual(actual,expected,mode)
  }
})

test('delayed voice availability rechecks language, privacy and stale ranges', async t => {
  const p = await demo(t)
  await mockVoice(p)
  await p.evaluate(() => {
    const main = document.querySelector('main')
    main.innerHTML = '<details open><summary></summary><p lang="en">Hidden.</p></details>'
    const zh = speechSynthesis.getVoices()
    const en = {lang:'en-US',name:'English',voiceURI:'en',localService:true}
    speechSynthesis.getVoices = () => [...zh,{...en,localService:false}]
    AssistEntry.action('read')
    speechSynthesis.dispatchEvent(new Event('voiceschanged'))
  })
  assert.deepEqual(await p.evaluate(() => [!!AssistEntry.reader.pending,said.length]),[true,0])
  await p.evaluate(() => {
    document.querySelector('main details').open = false
    speechSynthesis.getVoices = () => [{lang:'en-US',name:'English',voiceURI:'en',localService:true}]
    speechSynthesis.dispatchEvent(new Event('voiceschanged'))
    const main = document.querySelector('main')
    main.lang = 'en'
    AssistEntry.action('bigtext')
    main.textContent = 'First. Outdated.'
    AssistEntry.action('read')
    main.firstChild.data = 'New.'
    lastMessage.onend()
    window.afterEdit = [AssistEntry.caption.textContent,AssistEntry.status.textContent === AssistEntry.t('changed')]
    main.textContent = 'Again.'
    AssistEntry.action('read')
    AssistEntry.action('pause')
    main.inert = true
    AssistEntry.action('pause')
  })
  assert.deepEqual(await p.evaluate(() => afterEdit),['',true])
  assert.deepEqual(await p.evaluate(() => said),['First.','Again.'])
})

test('article progress follows paragraph jumps and excludes hidden or private blocks', async t => {
  const p = await demo(t,375)
  await mockVoice(p)
  await p.locator('main').evaluate(el => el.innerHTML =
    '<h2>标题</h2><p>开始。继续。</p><p hidden>隐</p><p data-assist-private>密</p><p>结尾</p>')
  await press(p,'read')
  const progress = p.locator('#readingProgress')
  const next = p.locator('[data-id=nextParagraph]')
  const previous = p.locator('[data-id=previousParagraph]')
  assert.equal(await progress.textContent(),'段落 1 / 3')
  assert.equal(await previous.getAttribute('aria-disabled'),'true')
  await p.locator('#speech summary').click()
  await p.evaluate(() => window.stale = lastMessage)
  await next.click()
  await p.evaluate(() => { stale.onend(); lastMessage.onend() })
  assert.equal(await progress.textContent(),'段落 2 / 3')
  await next.click()
  assert.equal(await next.getAttribute('aria-disabled'),'true')
  await previous.click()
  assert.deepEqual(await p.evaluate(() => said),['标题','开始。','继续。','结尾','开始。'])
  await press(p,'stop')
  assert.ok(await progress.isHidden())
  await p.evaluate(() => {
    getSelection().selectAllChildren(document.querySelector('h2'))
    AssistEntry.action('read')
  })
  assert.ok(await progress.isHidden())
  assert.equal(await next.getAttribute('aria-disabled'),'true')
})

test('visible start uses viewport geometry and does not fall back to hidden content', async t => {
  const p = await demo(t)
  await mockVoice(p)
  await p.evaluate(() => {
    const el = document.querySelector('main')
    el.innerHTML = '<p>之前</p><p data-assist-private>不读</p><p id="visible">这里</p><p>之后</p>'
    el.style.paddingBottom = '200vh'
    document.querySelector('#visible').scrollIntoView()
    AssistEntry.action('readHere')
  })
  assert.deepEqual(await p.evaluate(() => said), ['这里'])
  assert.equal(await p.locator('#readingProgress').textContent(),'段落 2 / 3')
  await p.evaluate(() => {
    window.scrollTo(0,document.body.scrollHeight)
    AssistEntry.action('readHere')
  })
  assert.deepEqual(await p.evaluate(() => [said, AssistEntry.status.textContent === AssistEntry.t('nothingVisible')]),[['这里'],true])
})

test('position memory is opt-in, scoped to the page, and erased after completion or opt-out', async t => {
  const p = await demo(t)
  await mockVoice(p)
  const key = 'wza-assist:bookmark'
  const content = '<p>First</p><p>Second</p><p>Third</p>'
  await p.locator('main').evaluate((el,html) => el.innerHTML = html,content)
  await press(p,'read')
  await p.evaluate(() => lastMessage.onend())
  assert.equal(await p.evaluate(key => sessionStorage.getItem(key),key),null)
  await p.locator('#speech summary').click()
  await press(p,'remember')
  await p.waitForFunction(key => JSON.parse(sessionStorage.getItem(key))?.index === 1,key)
  const saved = await p.evaluate(key => sessionStorage.getItem(key),key)
  assert.doesNotMatch(saved,/First|Second|Third|demo.test|example/)
  assert.deepEqual(Object.keys(JSON.parse(saved)).sort(),['index','page'])
  await p.reload()
  await mockVoice(p)
  await p.locator('main').evaluate((el,html) => el.innerHTML = html,content)
  await p.waitForFunction(() => AssistEntry.bookmark.index === 1)
  await p.evaluate(() => { AssistEntry.show(); AssistEntry.action('readSaved') })
  assert.deepEqual(await p.evaluate(() => said),['Second'])
  await p.evaluate(() => {
    history.pushState({},'','/elsewhere')
    AssistEntry.routeChanged()
  })
  await p.waitForFunction(() => AssistEntry.bookmark.url === location.href)
  assert.equal(await p.locator('[data-id=readSaved]').getAttribute('aria-disabled'),'true')
  await p.evaluate(() => {
    history.replaceState({},'','/example/index.html')
    AssistEntry.routeChanged()
  })
  await p.waitForFunction(() => AssistEntry.bookmark.index === 1)
  await p.evaluate(() => {
    AssistEntry.action('readSaved')
    lastMessage.onend()
    lastMessage.onend()
  })
  assert.equal(await p.evaluate(() => AssistEntry.bookmark.index),null)
  assert.equal(await p.evaluate(key => sessionStorage.getItem(key),key),'{}')
  await p.evaluate(() => AssistEntry.action('remember'))
  assert.equal(await p.evaluate(key => sessionStorage.getItem(key),key),null)
})

test('blocked session storage leaves article playback available', async t => {
  const p = await demo(t)
  await mockVoice(p)
  await p.evaluate(() => {
    Object.defineProperty(window,'sessionStorage',{get(){throw Error('blocked')}})
    AssistEntry.action('remember')
  })
  assert.equal(await p.locator('[data-id=remember]').getAttribute('aria-pressed'),'false')
  await press(p,'read')
  assert.equal(await p.evaluate(() => said.length),1)
})

test('compiled static translations preserve every catalog string', async t => {
  const p = await demo(t)
  for (const lang of ['zh-CN','en']) {
    const catalog = JSON.parse(await readFile('src/locales/' + lang + '.json','utf8'))
    const messages = await p.evaluate(([locale,keys]) => {
      AssistEntry.setLocale(locale)
      return Object.fromEntries(keys.map(key => [key,AssistEntry.t(key)]))
    },[lang,Object.keys(catalog)])
    assert.deepEqual(messages,catalog)
  }
})

test('reset forgets a bookmark and selection reading never overwrites it', async t => {
  const p = await demo(t)
  await mockVoice(p)
  await p.evaluate(() => {
    const main = document.querySelector('main')
    main.innerHTML = '<p>One</p><p>Two</p>'
    AssistEntry.action('remember')
    AssistEntry.action('read')
    AssistEntry.action('nextParagraph')
  })
  await p.waitForFunction(() => AssistEntry.bookmark.index === 1)
  await p.evaluate(() => {
    getSelection().selectAllChildren(document.querySelector('main p'))
    AssistEntry.action('read')
    lastMessage.onend()
  })
  assert.equal(await p.evaluate(() => AssistEntry.bookmark.index),1)
  await p.evaluate(() => AssistEntry.reset())
  assert.equal(await p.evaluate(() => sessionStorage.getItem('wza-assist:bookmark')),null)
})

test('ESM import is inert and supports component remounts without globals', async t => {
  const page = await browser.newPage()
  t.after(() => page.close())
  await page.route('https://assist.test/**', route => route.request().url().endsWith('.mjs')
    ? route.fulfill({ path:resolve('dist/assist.mjs'), contentType:'text/javascript' })
    : route.fulfill({ contentType:'text/html', body:'<!doctype html><html lang="en"><body></body></html>' }))
  await page.goto('https://assist.test/')
  const result = await page.evaluate(async () => {
    const { default:Assist } = await import('/assist.mjs')
    const initial = document.body.childElementCount
    const states = []
    for (let i = 0; i < 2; i++) {
      const tools = new Assist({ namespace:'example', nonce:'test' })
      const off = tools.message.subscribe('openState', value => states.push(value))
      tools.show()
      tools.close()
      off()
      tools.destroy()
    }
    return [initial, states, document.body.childElementCount, 'AssistEntry' in window]
  })
  assert.deepEqual(result, [0, [true, false, true, false], 0, false])
})
