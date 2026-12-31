// Keep punctuation inside numbers, dates, hostnames and query strings together.
// Chinese punctuation and ASCII sentence endings also work across scripts.
const sentencePattern = /(?:(?![.!?](?=\s|$|\p{Script=Han}))[^。！？；]){1,100}(?:[。！？；]|[.!?](?=\s|$|\p{Script=Han}))?|[。！？；.!?]/gu

// All three reading modes share the same exclusions.
const excluded = 'input,textarea,select,option,script,style,template,noscript,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="searchbox"],[role="combobox"],[data-assist-private],[aria-hidden="true" i],[hidden],[inert],dialog:not([open])'

function accessibleName(el) {
  return el.getAttribute('aria-label') || (el.tagName === 'IMG' ? el.alt : '')
}

// Closed details expose only their first direct summary, including its descendants.
function folded(node) {
  const parent = node.parentElement
  return parent?.matches('details:not([open])') && parent.querySelector(':scope > summary') !== node
}

function language(node) {
  const el = node.nodeType === Node.TEXT_NODE ? node.parentElement : node
  const tag = el?.closest('[lang]')?.getAttribute('lang')
  try { return tag ? new Intl.Locale(tag.replaceAll('_','-')).baseName : '' }
  catch { return '' }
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
    if (folded(el) || !visibleStyle(el)) return false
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
  if (folded(node) || (range && !range.intersectsNode(node))) return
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

export function readableText(root, runs, limit = 300) {
  if (!allowed(root)) return ''
  let result = ''
  for (const {text,node} of fragments(root, null, true)) {
    // Leading block separators must not shorten the preview of nested text.
    const piece = (result ? text : text.trimStart()).slice(0, limit - result.length)
    if (runs && piece) {
      const last = runs.at(-1)
      const lang = node && language(node)
      if (last && (lang === undefined || last.lang === lang)) last.text += piece
      else runs.push({text:piece,lang,node})
    }
    result += piece
    if (result.length >= limit) break
  }
  return result.replace(/\s+/g,' ').trim() || root.title?.slice(0,limit) || ''
}

// Index readable blocks once per article session. Retain node references only.
// Sentence ranges and speech strings are created on demand, never for the whole page.
export function article(selector) {
  const root = readingRoot(selector)
  const groups = []
  const auto = selector === undefined
  if (allowed(root)) {
    let group = []
    for (const {node,text} of fragments(root, null, false, auto)) {
      if (!node) {
        group = []
      } else if (group.length || text.trim()) {
        if (!group.length) groups.push(group)
        group.push(node)
      }
    }
  }
  return {root,groups,auto}
}

export function visibleParagraph({groups}) {
  const range = new Range()
  return groups.findIndex(group => {
    range.setStartBefore(group[0])
    range.setEndAfter(group.at(-1))
    const box = range.getBoundingClientRect()
    return box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth
  })
}

function* paragraphParts({root,groups,auto}, index) {
  for (const node of groups[index]) {
    const el = node.nodeType === Node.TEXT_NODE ? node.parentElement : node
    if (!root.contains(node) || !allowed(el) || folded(node) || (auto && el.closest(secondary))) continue
    if (node.nodeType === Node.TEXT_NODE) yield {node,text:node.data,start:0}
    else yield {node,text:accessibleName(node)}
  }
}

function* articleSentences(source, start) {
  for (let index = start; index < source.groups.length; index++) {
    const result = yield* sentences(paragraphParts(source,index),index)
    if (result) return result
  }
}

export function* selectedSentences(range) {
  const node = range.commonAncestorContainer
  const root = node.nodeType === 1 ? node : node.parentElement
  if (allowed(root)) return yield* sentences(fragments(root, range, false))
}

function* sentences(parts, paragraph) {
  let text = '', spans = [], lang
  for (const part of parts) {
    if (part.node && part.text.trim()) {
      const next = language(part.node)
      if (spans.length && next !== lang) {
        yield { text:text.replace(/\s+/g,' ').trim(), spans, lang, paragraph }
        text = ''
        spans = []
      }
      lang = next
    }
    let offset = part.start
    for (const match of part.text.matchAll(sentencePattern)) {
      const piece = match[0]
      if (part.node && piece.trim()) {
        const span = new Range()
        if (part.node.nodeType === Node.TEXT_NODE) {
          // The generator can resume after the site has edited this text node.
          if (part.node.data.slice(offset, offset + piece.length) !== piece) return 'changed'
          span.setStart(part.node, offset)
          span.setEnd(part.node, offset + piece.length)
        } else span.selectNodeContents(part.node)
        spans.push({ range:span, node:part.node, original:part.node.nodeType === Node.TEXT_NODE ? piece : part.text })
      }
      offset += piece.length
      text += piece
      if (text.length >= 100 || /[。！？；!?.]$/.test(piece)) {
        if (text.trim()) yield { text:text.replace(/\s+/g,' ').trim(), spans, lang, paragraph }
        text = ''
        spans = []
      }
    }
  }
  if (text.trim()) yield { text:text.replace(/\s+/g,' ').trim(), spans, lang, paragraph }
}

export class Reader {
  constructor(report, caption, signal, options, locale) {
    this.report = report
    this.caption = caption
    this.options = options
    this.locale = locale
    this.synth = window.speechSynthesis
    this.synth?.addEventListener('voiceschanged', () => {
      if (this.pending && this.voices(this.history[this.index].lang).length) this.pending()
    }, { signal })
  }

  voices(lang) {
    // No argument lists all local choices for the panel. Empty lang uses the UI fallback.
    const primary = lang === undefined ? null : (lang || this.locale).split('-')[0]
    return (this.synth?.getVoices() || []).filter(v => v.localService && v.lang &&
      (!primary || v.lang.toLowerCase().split(/[-_]/)[0] === primary))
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
    this.article = null
    this.history = []
    this.index = -1
    CSS.highlights?.delete('assist-reading')
  }

  read(source, hoverTarget, runs) {
    this.stop()
    this.queue = hoverTarget ? sentencesOfText(source, hoverTarget, runs) : source
    this.move(1)
  }

  get paragraph() {
    return this.history?.[this.index]?.paragraph
  }

  startArticle(source, index) {
    this.stop()
    this.article = source
    this.queue = articleSentences(source,index)
    this.move(1)
  }

  jump(delta) {
    const index = this.paragraph + delta
    if (this.article?.groups[index]) this.startArticle(this.article,index)
  }

  move(delta) {
    if (!this.queue || this.index + delta < 0) return
    this.index += delta
    if (!this.history[this.index]) {
      const { value:item, done } = this.queue.next()
      if (done) return this.finish(item || (this.index ? 'finished' : 'empty'))
      this.history.push(item)
      if (this.history.length > 50) {
        this.history.shift()
        this.index--
      }
    }
    this.play()
  }

  finish(message) {
    const article = this.article
    this.stop()
    this.report(message, article)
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
    if (this.voices(this.history[this.index].lang).length) return this.speak()
    this.pending = () => this.speak()
    this.timer = setTimeout(this.pending, 1800)
    this.report('loading')
  }

  speak() {
    clearTimeout(this.timer)
    this.pending = null
    const options = this.options()
    const { text, spans, hoverTarget, originalText, lang, node } = this.history[this.index]
    const voices = this.voices(lang)
    const voice = voices.find(v => v.voiceURI === options.voice) ||
      voices.find(v => v.lang.replace('_', '-').toLowerCase() === (lang || this.locale).toLowerCase()) || voices[0]
    if (!voice) return this.finish('missingVoice')
    // The page shares a single synthesis queue. Check again for each sentence.
    if (this.synth.speaking || this.synth.pending || this.synth.paused) {
      return this.finish('speechBusy')
    }
    if (hoverTarget && (readableText(hoverTarget) !== originalText || language(node) !== lang)) {
      return this.finish('changed')
    }
    if (spans.length) {
      const elements = spans.map(({node}) => node.nodeType === 1 ? node : node.parentElement)
      // Only reuse ancestor checks within this synchronous playback attempt.
      const checked = new Set()
      if (elements.some(el => !allowed(el, checked)) || spans.some(({range,node,original}) =>
          folded(node) || language(node) !== lang || (node.nodeType === Node.TEXT_NODE
            ? range.startContainer !== node || range.toString() !== original
            : accessibleName(node) !== original))) {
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
    try { this.synth.speak(msg) } catch { msg.onerror() }
  }
}

function* sentencesOfText(originalText, hoverTarget, runs) {
  if (!runs.length) runs.push({text:originalText,node:hoverTarget,lang:language(hoverTarget)})
  for (const {text,lang,node} of runs) {
    for (const [piece] of text.matchAll(sentencePattern)) {
      if (piece.trim()) yield { text:piece.trim(), spans:[], lang, node, hoverTarget, originalText }
    }
  }
}
