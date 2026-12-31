import { locales, resolveLocale, translator, translatePanel } from './i18n.js'
import { navigation } from './navigation.js'
import { launcher } from './launcher.js'
import { defaults, load, save } from './settings.js'
import { Bookmark } from './bookmark.js'
import { Reader, readableText, article, visibleParagraph, selectedSentences } from './reader.js'
import { effects, FontScale } from './effects.js'
import { preferences } from './preferences.js'
import { panel } from './panel.js'

const trigger = '#assist-open,[data-assist-open]'

export default class Assist {
  constructor({ namespace = 'wza-assist', content, nonce = document.currentScript?.nonce, disabled = [], shortcuts = true, floating = true, locale = 'auto' } = {}) {
    this.locale = resolveLocale(locale)
    this.t = translator(this.locale)
    if (!/^[a-zA-Z][\w-]*$/.test(namespace)) throw new Error(this.t('invalidNamespace'))
    this.config = { namespace, content, nonce, shortcuts, floating, locale }
    this.disabled = new Set(disabled)
    this.state = load(namespace)
    for (const id of this.disabled) {
      if (Object.hasOwn(defaults,id)) this.state[id] = defaults[id]
      if (id === 'read') this.state.hover = false
    }
    this.events = new AbortController()
    const listeners = new Map()
    this.events.signal.addEventListener('abort', () => listeners.clear(), { once:true })
    this.message = {
      subscribe: (key, fn) => {
        if (this.events.signal.aborted) return () => {}
        if (!listeners.has(key)) listeners.set(key, new Set())
        listeners.get(key).add(fn)
        return () => listeners.get(key)?.delete(fn)
      },
      unsubscribe: (key, fn) => fn ? listeners.get(key)?.delete(fn) : listeners.delete(key),
      publish: (key, value) => listeners.get(key)?.forEach(fn => fn(value))
    }
    this.resetAction = () => this.reset()
    const mount = () => {
      try { this.mount() }
      catch (error) {
        this.destroy()
        throw error
      }
    }
    if (document.body) mount()
    else this.on(document, 'DOMContentLoaded', mount)
  }

  on(target, type, fn) {
    target.addEventListener(type, fn, { signal: this.events.signal })
  }

  mount() {
    const { namespace } = this.config
    if (document.getElementById(namespace)) throw new Error(this.t('duplicateNamespace'))
    this.style = document.createElement('style')
    if (this.config.nonce) this.style.nonce = this.config.nonce
    document.head.append(this.style)
    this.host = document.createElement('div')
    this.fonts = new FontScale(namespace, this.config.nonce)
    this.host.id = namespace
    this.host.dataset.assistPrivate = ''
    document.body.append(this.host)
    const root = this.host.attachShadow({ mode: 'open' })
    panel(root, this.config.nonce)
    this.root = root
    this.launcher = launcher(this)
    this.status = root.querySelector('[role=status]')
    this.caption = root.getElementById('caption')
    this.display = preferences(this)
    if (this.disabled.has('read')) {
      this.disabled.add('hover')
      for (const el of root.querySelectorAll('.grid,.playback,#speech,#rate,[role=status]')) {
        (el.closest('.step') || el).hidden = true
      }
    }
    for (const el of root.querySelectorAll('.tools button')) el.hidden = this.disabled.has(el.dataset.id)
    for (const id of ['zoom','font']) if (this.disabled.has(id)) root.getElementById(id).closest('.step').hidden = true
    const groups = {palette:'contrast',line:'spacing',letter:'spacing',band:'mask',shade:'mask',
      captionSize:'bigtext',captionLight:'bigtext',captionTop:'bigtext'}
    for (const el of root.querySelectorAll('#custom [name]')) {
      el.closest('label').hidden = this.disabled.has(groups[el.name])
    }
    root.querySelector('#custom').hidden = !root.querySelector('#custom label:not([hidden])')
    this.bookmark = new Bookmark(namespace, error => {
      if (this.events.signal.aborted) return
      this.syncBookmark()
      if (error) this.status.textContent = this.t(error)
    })
    this.bookmark.refresh()
    this.reader = new Reader((msg, completed) => {
      if (completed && msg === 'finished') this.bookmark.save(null)
      if (msg === 'speaking' && this.reader.article) this.bookmark.save(this.reader.paragraph)
      if (!this.reader.queue) this.continuous = false
      if (msg === 'changed') this.caption.textContent = ''
      this.updatePlayback(msg)
    }, text => {
      if (this.state.bigtext && this.continuous) {
        this.caption.textContent = text
        this.caption.scrollTop = 0
        this.revealFocus(document.activeElement)
      }
    }, this.events.signal, () => this.state, this.locale)
    const voices = root.querySelector('#voice')
    const refreshVoices = () => {
      voices.replaceChildren(new Option(this.t('autoVoice'),''))
      for (const v of this.reader.voices()) voices.add(new Option(v.name, v.voiceURI))
      voices.value = this.state.voice
      if (voices.selectedIndex < 0) voices.selectedIndex = 0
    }
    this.refreshVoices = refreshVoices
    const language = root.querySelector('#locale')
    for (const tag of locales) {
      const option = new Option(translator(tag)('languageName'), tag)
      option.lang = tag
      language.add(option)
    }
    this.on(language, 'change', () => this.setLocale(language.value))
    const syncLanguage = () => this.setLocale(this.config.locale)
    const observer = new MutationObserver(syncLanguage)
    observer.observe(document.documentElement, {attributes:true, attributeFilter:['lang']})
    this.events.signal.addEventListener('abort', () => observer.disconnect(), {once:true})
    this.on(window, 'languagechange', syncLanguage)
    syncLanguage()
    if (this.reader.synth) this.on(this.reader.synth, 'voiceschanged', refreshVoices)
    this.on(voices, 'change', () => {
      this.state.voice = voices.value
      if (this.reader.queue && !this.reader.paused) this.reader.play()
      this.update()
    })
    this.on(root, 'click', event => {
      const button = event.target.closest('button')
      if (button?.dataset.id && button.getAttribute('aria-disabled') !== 'true') this.action(button.dataset.id)
    })
    this.on(root, 'mousedown', e => {
      if (e.target.closest('[data-id=read]')) e.preventDefault()
    })
    this.on(document, 'click', event => {
      const opener = event.target.closest?.(trigger)
      if (!opener) return
      event.preventDefault()
      if (this.redirect) {
        const href = opener.getAttribute('assist-href')
        if (href) {
          const url = new URL(href, location.href)
          if (url.origin === location.origin && /^https?:$/.test(url.protocol)) {
            save(namespace, { ...this.state, show: true })
            location.assign(url)
          }
        }
        return
      }
      this.show(opener)
    })
    this.on(document, 'keydown', e => {
      if (e.defaultPrevented || e.isComposing) return
      if (!this.config.shortcuts && (e.key === 'Escape' || e.altKey)) return
      if (e.key === 'Escape' && (e.composedPath().some(el =>
          el.matches?.('input,textarea,select,[contenteditable],[aria-expanded=true]')) ||
          [...document.querySelectorAll('dialog[open],[role=dialog],[role=alertdialog],[aria-modal=true],.el-overlay')].some(el => el.getClientRects().length))) return
      if (e.key === 'Escape' && this.state.show) this.close()
      else if (e.altKey && e.shiftKey && e.code === 'KeyA') {
        e.preventDefault()
        this.state.show ? this.close() : this.show()
      } else if (['Enter',' '].includes(e.key) && e.target.matches?.(trigger) && !e.target.matches('button,a[href]')) {
        e.preventDefault()
        e.target.click()
      }
    })
    const added = new Set()
    const prepare = () => {
      for (const entry of added) if (!entry[0].isConnected) added.delete(entry)
      document.querySelectorAll(trigger).forEach(el => {
        if (!el.matches('button,a[href]')) {
          for (const [name,value] of [['tabindex','0'],['role','button']]) {
            if (!el.hasAttribute(name)) {
              el.setAttribute(name, value)
              added.add([el,name,value])
            }
          }
        }
      })
    }
    this.events.signal.addEventListener('abort', () => {
      for (const [el,name,value] of added) if (el.getAttribute(name) === value) el.removeAttribute(name)
    })
    prepare()
    if (document.readyState === 'loading') this.on(document, 'DOMContentLoaded', prepare)
    navigation(this, prepare)
    let url = location.href
    const checkRoute = () => {
      if (url === location.href) return
      url = location.href
      this.routeChanged()
    }
    this.on(window, 'popstate', checkRoute)
    this.on(window, 'hashchange', checkRoute)
    this.on(window, 'pagehide', () => this.routeChanged())
    if (window.navigation) this.on(window.navigation, 'currententrychange', checkRoute)
    else {
      const poll = setInterval(checkRoute, 300)
      this.events.signal.addEventListener('abort', () => clearInterval(poll))
    }
    this.on(document, 'pointerover', e => this.inspect(e.target))
    this.on(document, 'pointerout', e => {
      if (!e.relatedTarget) this.inspect(null)
    })
    this.on(document, 'focusin', e => {
      this.inspect(e.target)
      this.revealFocus(e.target)
    })
    this.on(document, 'pointermove', e => {
      if (!this.state.show || !(this.state.pointer || this.state.mask)) return
      this.x = e.clientX
      this.y = e.clientY
      if (!this.frame) this.frame = requestAnimationFrame(() => {
        this.frame = 0
        this.host.style.setProperty('--x', this.x + 'px')
        this.host.style.setProperty('--y', this.y + 'px')
      })
    })
    this.collapsed ??= this.state.show
    this.updatePlayback('hint')
    this.render()
    queueMicrotask(() => { if (!this.events.signal.aborted) this.notify() })
  }

  setLocale(value = 'auto') {
    if (this.events.signal.aborted) return
    this.config.locale = value || 'auto'
    const locale = resolveLocale(this.config.locale)
    const changed = this.locale !== locale
    if (changed) {
      this.locale = locale
      this.t = translator(locale)
    }
    if (!this.root) return
    this.root.querySelector('#locale').value = this.config.locale === 'auto' ? 'auto' : locale
    if (!changed && this.host.lang === locale) return
    if (changed) {
      this.stop()
      this.caption.textContent = ''
    }
    this.host.lang = locale
    this.reader.locale = locale
    translatePanel(this.root, this.t)
    this.refreshVoices()
    if (changed) this.render()
  }

  syncBookmark() {
    const {enabled, index} = this.bookmark
    this.root.querySelector('[data-id=remember]').setAttribute('aria-pressed', enabled)
    this.root.querySelector('[data-id=readSaved]').setAttribute('aria-disabled', index === null)
  }

  routeChanged() {
    this.bookmark.refresh()
    this.syncBookmark()
    if (!this.opener?.isConnected) this.opener = null
    this.stop()
    if (this.caption) this.caption.textContent = ''
  }

  // Avoid covering a keyboard user's next control without moving focus back.
  revealFocus(target) {
    this.host.removeAttribute('data-avoid')
    if (!target || target === this.host || !target.matches?.(':focus-visible')) return
    const rect = target.getBoundingClientRect()
    const covers = (el, partial = false) => {
      if (el.hidden || !el.offsetWidth) return false
      const box = el.getBoundingClientRect()
      if (partial) return box.left < rect.right && box.right > rect.left &&
        box.top < rect.bottom && box.bottom > rect.top
      return box.left <= rect.left && box.right >= rect.right &&
        box.top <= rect.top && box.bottom >= rect.bottom
    }
    if (covers(this.root.querySelector('aside'))) {
      this.collapsed = true
      this.render()
    }
    if (covers(this.launcher, true) || covers(this.caption)) {
      this.host.setAttribute('data-avoid', rect.top < innerHeight / 2 ? 'bottom' : 'top')
    }
  }

  inspect(target) {
    const s = this.state
    clearTimeout(this.delay)
    if (!s.show || !(s.hover || s.bigtext) || target === this.host || this.continuous) return
    if (!target || target === document.body || target === document.documentElement || target.closest?.(trigger)) {
      this.lastText = ''
      this.caption.textContent = ''
      return
    }
    this.delay = setTimeout(() => {
      if (!target.isConnected) return
      const runs = s.hover ? [] : null
      const text = readableText(target, runs)
      if (text && text === this.lastText) return
      this.lastText = text
      if (s.bigtext) {
        this.caption.textContent = text
        this.caption.scrollTop = 0
        this.revealFocus(document.activeElement)
      }
      if (s.hover && text) this.reader.read(text, target, runs)
    }, 160)
  }

  action(id) {
    if (this.disabled.has(id.replace(/[+-]$/, '')) && !['close','reset','open','collapse','stop'].includes(id)) return
    const s = this.state
    switch (id) {
      case 'open':
        if (!s.show) this.opener = this.launcher
        return this.show()
      case 'close': return this.close()
      case 'collapse':
        this.collapsed = true
        this.render()
        return this.launcher.focus()
      case 'reset': return this.reset()
      case 'remember':
        if (this.disabled.has('read')) return
        this.bookmark.toggle()
        if (this.reader.article) this.bookmark.save(this.reader.paragraph)
        return
      case 'previousParagraph': return this.reader.jump(-1)
      case 'nextParagraph': return this.reader.jump(1)
      case 'readHere':
      case 'readSaved':
      case 'read': {
        if (this.disabled.has('read')) return
        this.stop()
        s.hover = false
        this.update()
        const selection = window.getSelection()
        const range = selection?.rangeCount && !selection.isCollapsed ? selection.getRangeAt(0).cloneRange() : null
        this.continuous = true
        if (id === 'read' && range) return this.reader.read(selectedSentences(range))
        const source = article(this.config.content)
        let index = 0
        if (id === 'readHere') index = visibleParagraph(source)
        if (id === 'readSaved') index = this.bookmark.url === location.href ? this.bookmark.index : null
        if (!source.groups[index]) {
          this.continuous = false
          if (id === 'readSaved') this.bookmark.save(null)
          return this.updatePlayback(id === 'readHere' ? 'nothingVisible' : 'empty')
        }
        this.reader.startArticle(source,index)
        return
      }
      case 'pause': return this.reader.pause()
      case 'previous': return this.reader.move(-1)
      case 'next': return this.reader.move(1)
      case 'stop':
        this.stop()
        s.hover = false
        break
      default: {
        if (id in defaults && typeof defaults[id] === 'boolean') {
          s[id] = !s[id]
          if (id === 'left') s.x = s.y = -1
          if (id === 'hover') {
            this.stop()
            if (s.hover) this.status.textContent = this.t('hoverHint')
          }
          if (id === 'bigtext') this.caption.textContent = s.bigtext ? this.t('captionHint') : ''
        } else {
          const key = id.slice(0, -1)
          const step = key === 'rate' ? .25 : .1
          const value = Math.round((s[key] + (id.endsWith('+') ? step : -step)) * 100) / 100
          s[key] = Math.min(2, Math.max(key === 'rate' ? .75 : 1, value))
          if (key === 'rate' && this.reader.queue && !this.reader.paused) this.reader.play()
        }
      }
    }
    this.update()
  }

  render() {
    const s = this.state
    const root = this.root
    this.host.toggleAttribute('data-left', s.left)
    root.querySelector('aside').hidden = !s.show || this.collapsed
    this.launcher.hidden = s.show ? !this.collapsed : !this.config.floating || !!this.redirect
    root.getElementById('mask').hidden = !s.show || !s.mask
    root.getElementById('lines').hidden = !s.show || !s.pointer
    this.caption.hidden = !s.show || !s.bigtext
    this.syncBookmark()
    root.querySelectorAll('[aria-pressed]:not([data-id=remember])').forEach(el => el.setAttribute('aria-pressed', s[el.dataset.id]))
    for (const key of ['rate', 'zoom', 'font']) {
      const output = root.getElementById(key)
      const value = key === 'rate' ? s[key] + this.t('speedUnit') : Math.round(s[key] * 100) + this.t('percentUnit')
      if (output.value !== value) output.value = value
      const minus = root.querySelector(`[data-id="${key}-"]`)
      const plus = root.querySelector(`[data-id="${key}+"]`)
      const focused = root.activeElement
      minus.disabled = s[key] <= (key === 'rate' ? .75 : 1)
      plus.disabled = s[key] >= 2 || (key === 'zoom' && !CSS.supports('zoom', '1.1'))
      if (focused === minus && minus.disabled) plus.focus()
      if (focused === plus && plus.disabled) minus.focus()
    }
    this.display(s)
    this.fonts.set(s.show ? s.font : 1)
    const css = effects(this.config.namespace, s)
    if (this.style.textContent !== css) this.style.textContent = css
  }

  notify() {
    const { show, zoom, bigtext } = this.state
    const current = { openState: show, zoomState: show ? zoom : 1, bigTextState: show && bigtext }
    const previous = this.previous
    this.previous = current
    for (const key in current) if (previous?.[key] !== current[key]) this.message.publish(key, current[key])
  }

  update() {
    if (this.events.signal.aborted) return
    save(this.config.namespace, this.state)
    if (this.root) {
      this.render()
      this.notify()
    }
  }

  show(opener = document.activeElement) {
    if (this.events.signal.aborted) return
    if (opener && opener !== this.host && opener !== document.body) this.opener = opener
    this.state.show = true
    this.collapsed = false
    this.update()
    this.root?.querySelector('[data-id=collapse]').focus()
  }

  updatePlayback(key) {
    // Avoid announcing the same live-region message at every sentence boundary.
    const message = this.t(key)
    if (this.status.textContent !== message) this.status.textContent = message
    const pause = this.root.querySelector('[data-id=pause]')
    const label = this.t(this.reader.paused ? 'resume' : 'pause')
    if (pause.textContent !== label) pause.textContent = label
    const index = this.reader.paragraph
    const total = this.reader.article?.groups.length
    const progress = this.root.getElementById('readingProgress')
    progress.hidden = index == null
    if (!progress.hidden) {
      const meter = progress.querySelector('progress')
      const label = this.t('paragraph') + ' ' + (index + 1) + ' / ' + total
      if (progress.firstChild.textContent !== label) {
        meter.max = total
        meter.value = index + 1
        meter.setAttribute('aria-valuetext', label)
        progress.firstChild.textContent = label
      }
    }
    for (const control of this.root.querySelectorAll('.playback button,.paragraphs button')) {
      const id = control.dataset.id
      const unavailable = !this.reader.queue ||
        (id === 'previous' && this.reader.index < 1) ||
        (id === 'previousParagraph' && !(index > 0)) ||
        (id === 'nextParagraph' && !(index + 1 < total))
      if (control.getAttribute('aria-disabled') !== String(unavailable)) {
        control.setAttribute('aria-disabled', String(unavailable))
      }
    }
  }

  stop() {
    clearTimeout(this.delay)
    this.lastText = ''
    this.continuous = false
    this.reader?.stop()
    if (this.reader) this.updatePlayback('hint')
  }

  reset(clearBookmark = true) {
    if (this.events.signal.aborted) return
    if (clearBookmark && this.bookmark?.enabled) this.bookmark.toggle()
    this.stop()
    this.state = { ...defaults, show: this.state.show }
    if (this.root) this.root.querySelector('#voice').value = ''
    if (this.caption) this.caption.textContent = ''
    this.update()
  }

  close() {
    if (this.events.signal.aborted) return
    this.state.show = false
    this.reset(false)
    const target = this.opener?.isConnected ? this.opener : this.launcher
    target?.focus({ preventScroll: true })
    this.opener = null
  }

  showTag() {
    this.redirect = true
    this.close()
  }

  destroy() {
    if (this.events.signal.aborted) return
    this.stop()
    cancelAnimationFrame(this.frame)
    this.events.abort()
    this.bookmark?.destroy()
    this.fonts?.set(1)
    this.style?.remove()
    this.host?.remove()
  }
}
