// A period ends a sentence only before whitespace or the end of a text node.
const sentencePattern = /(?:(?!\.(?=\s|$))[^。！？；!?]){1,100}(?:[。！？；!?]|\.(?=\s|$))?|[。！？；!?]|\.(?=\s|$)/gu

// All three reading modes share the same exclusions.
const excluded = 'input,textarea,select,option,script,style,template,noscript,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="searchbox"],[role="combobox"],[data-assist-private],[aria-hidden="true"],[hidden]'

function accessibleName(el) {
  return el.getAttribute('aria-label') || (el.tagName === 'IMG' ? el.alt : '')
}

function visibleStyle(el) {
  if (el.matches(excluded)) return null
  const style = getComputedStyle(el)
  return style.display !== 'none' && style.visibility === 'visible' &&
    style.contentVisibility !== 'hidden' && style.opacity !== '0' ? style : null
}

function allowed(el, checked) {
  if (!el?.isConnected || el.isContentEditable) return false
  for (; el; el = el.parentElement) {
    if (checked?.has(el)) break
    if (!visibleStyle(el)) return false
    checked?.add(el)
  }
  return true
}

const secondary = 'nav,aside,[role="navigation"],[role="complementary"],#comments,.comments-area,[data-assist-skip]'
const bodySelectors = [
  '[data-assist-content]',
  '.post-content,.post-body,.entry-content,.vp-doc,.theme-doc-markdown,.markdown-body,[itemprop="articleBody"]',
  'main,[role="main"],article'
]

function readingRoot(selector) {
  if (selector !== undefined) {
    try { return document.querySelector(selector) }
    catch { return null }
  }
  for (const group of bodySelectors) {
    for (const el of document.querySelectorAll(group)) {
      if (!el.closest(secondary) && allowed(el)) return el
    }
  }
  return null
}

function* fragments(node, range, hover, auto = false) {
  if (range && !range.intersectsNode(node)) return
  if (node.nodeType === Node.TEXT_NODE) {
    const start = range?.startContainer === node ? range.startOffset : 0
    const end = range?.endContainer === node ? range.endOffset : node.length
    yield { text: node.data.slice(start,end), node, start }
    return
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return
  if (auto && node.matches(secondary)) return
  const style = visibleStyle(node)
  if (!style) return
  const name = accessibleName(node)
  if (!range && name && (hover || node.matches('img,svg,button,a,[role="img"]'))) {
    yield { text:name, node }
    return
  }
  const block = !style.display.startsWith('inline') || node.tagName === 'BR'
  if (block) yield { text:' ' }
  for (const child of node.childNodes) yield* fragments(child, range, false, auto)
  if (block) yield { text:' ' }
}

export function readableText(root, limit = 300) {
  if (!allowed(root)) return ''
  let result = ''
  for (const {text} of fragments(root, null, true)) {
    // Leading block separators must not shorten the preview of nested text.
    result += (result ? text : text.trimStart()).slice(0, limit - result.length)
    if (result.length >= limit) break
  }
  return result.replace(/\s+/g,' ').trim() || root.title?.slice(0,limit) || ''
}

// Keep DOM offsets for CSS Highlights. Pull the next sentence only on demand.
export function* sentences(selector, range) {
  let root
  const auto = !range && selector === undefined
  if (range) {
    const node = range.commonAncestorContainer
    root = node.nodeType === 1 ? node : node.parentElement
  } else root = readingRoot(selector)
  if (!allowed(root)) return
  let text = '', spans = []
  for (const part of fragments(root, range, false, auto)) {
    let offset = part.start
    for (const match of part.text.matchAll(sentencePattern)) {
      const piece = match[0]
      if (part.node && piece.trim()) {
        const span = new Range()
        if (part.node.nodeType === Node.TEXT_NODE) {
          span.setStart(part.node, offset)
          span.setEnd(part.node, offset + piece.length)
        } else span.selectNodeContents(part.node)
        spans.push({ range:span, node:part.node, original:part.node.nodeType === Node.TEXT_NODE ? piece : part.text })
      }
      offset += piece.length
      text += piece
      if (text.length >= 100 || /[。！？；!?.]$/.test(piece)) {
        if (text.trim()) yield { text:text.replace(/\s+/g,' ').trim(), spans }
        text = ''
        spans = []
      }
    }
  }
  if (text.trim()) yield { text:text.replace(/\s+/g,' ').trim(), spans }
}

export class Reader {
  constructor(report, caption, signal, options, locale) {
    this.report = report
    this.caption = caption
    this.options = options
    this.locale = locale
    this.synth = window.speechSynthesis
    this.synth?.addEventListener('voiceschanged', () => {
      if (this.pending && this.voices().length) this.pending()
    }, { signal })
  }

  voices() {
    const language = this.locale.split('-')[0]
    return (this.synth?.getVoices() || []).filter(v => v.localService && v.lang?.toLowerCase().split(/[-_]/)[0] === language)
  }

  cancel() {
    if (this.current) {
      this.current = null
      this.synth.cancel()
    }
  }

  stop() {
    clearTimeout(this.timer)
    this.pending = null
    this.cancel()
    this.paused = false
    this.queue = null
    this.history = []
    this.index = -1
    CSS.highlights?.delete('assist-reading')
  }

  read(source, hoverTarget) {
    this.stop()
    this.queue = typeof source === 'string' ? sentencesOfText(source, hoverTarget) : source
    this.move(1)
  }

  move(delta) {
    if (!this.queue || this.index + delta < 0) return
    this.index += delta
    if (!this.history[this.index]) {
      const item = this.queue.next().value
      if (!item) return this.finish(this.index ? 'finished' : 'empty')
      this.history.push(item)
      if (this.history.length > 50) {
        this.history.shift()
        this.index--
      }
    }
    this.play()
  }

  finish(message) {
    this.stop()
    this.report(message)
  }

  pause() {
    if (!this.queue) return
    if (this.paused) return this.play()
    this.cancel()
    clearTimeout(this.timer)
    this.pending = null
    this.paused = true
    this.report('paused')
  }

  play() {
    this.cancel()
    this.paused = false
    clearTimeout(this.timer)
    this.pending = null
    if (!this.synth || !window.SpeechSynthesisUtterance) return this.finish('unsupported')
    if (this.voices().length) return this.speak()
    this.pending = () => this.speak()
    this.timer = setTimeout(this.pending, 1800)
    this.report('loading')
  }

  speak() {
    clearTimeout(this.timer)
    this.pending = null
    const options = this.options()
    const voices = this.voices()
    const voice = voices.find(v => v.voiceURI === options.voice) ||
      voices.find(v => v.lang.replace('_', '-').toLowerCase() === this.locale.toLowerCase()) || voices[0]
    if (!voice) return this.finish('missingVoice')
    // The page shares a single synthesis queue. Check again for each sentence.
    if (this.synth.speaking || this.synth.pending || this.synth.paused) {
      return this.finish('speechBusy')
    }
    const { text, spans, hoverTarget, originalText } = this.history[this.index]
    if (hoverTarget && readableText(hoverTarget) !== originalText) {
      return this.finish('changed')
    }
    if (spans.length) {
      const elements = spans.map(({node}) => node.nodeType === 1 ? node : node.parentElement)
      // Only reuse ancestor checks within this synchronous playback attempt.
      const checked = new Set()
      if (elements.some(el => !allowed(el, checked)) || spans.some(({range,node,original}) =>
          node.nodeType === Node.TEXT_NODE
            ? range.startContainer !== node || range.toString() !== original
            : accessibleName(node) !== original)) {
        return this.finish('changed')
      }
      if (CSS.highlights && window.Highlight) CSS.highlights.set('assist-reading', new Highlight(...spans.map(s => s.range)))
      if (options.follow) {
        const rect = spans[0].range.getBoundingClientRect()
        if (rect.top < 0 || rect.bottom > innerHeight * .7) {
          elements[0].scrollIntoView({block:'center',behavior:'instant'})
        }
      }
    }
    const msg = new SpeechSynthesisUtterance(text)
    this.current = msg
    msg.voice = voice
    msg.lang = voice.lang
    msg.rate = options.rate
    this.caption(text)
    this.report('speaking')
    msg.onend = () => {
      if (this.current !== msg) return
      this.current = null
      this.move(1)
    }
    msg.onerror = () => {
      if (this.current !== msg) return
      this.current = null
      this.finish('failed')
    }
    this.synth.speak(msg)
  }
}

function* sentencesOfText(text, hoverTarget) {
  for (const [piece] of text.matchAll(sentencePattern)) {
    yield { text:piece, spans:[], hoverTarget, originalText:text }
  }
}
