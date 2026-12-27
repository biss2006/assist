// Never inspect form values, editable regions or excluded subtrees.
const excluded = 'input,textarea,select,option,script,style,template,noscript,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="searchbox"],[role="combobox"],[data-assist-private],[aria-hidden="true"],[hidden]'

export function readableText(root, range, limit = Infinity) {
  if (!root || root.closest(excluded) || root.isContentEditable) return ''
  for (let el = root; el; el = el.parentElement) {
    const style = getComputedStyle(el)
    if (style.display === 'none' || style.visibility !== 'visible' ||
        style.contentVisibility === 'hidden' || style.opacity === '0') return ''
  }
  const parts = []
  let length = 0
  function append(text) {
    parts.push(text.slice(0, limit - length))
    length += text.length
  }
  function visit(node) {
    if (range && !range.intersectsNode(node)) return
    if (node.nodeType === Node.TEXT_NODE) {
      const start = range?.startContainer === node ? range.startOffset : 0
      const end = range?.endContainer === node ? range.endOffset : node.length
      append(node.data.slice(start, end))
      return
    }
    if (node.nodeType !== Node.ELEMENT_NODE || node.matches(excluded)) return
    const style = getComputedStyle(node)
    if (style.display === 'none' || style.visibility !== 'visible' || style.contentVisibility === 'hidden' || style.opacity === '0') return
    if (!range) {
      const name = node.getAttribute('aria-label') || (node.tagName === 'IMG' ? node.alt : '')
      if (name && (node === root && Number.isFinite(limit) || node.matches('img,svg,button,a,[role="img"]'))) return append(name)
    }
    const block = !style.display.startsWith('inline') || node.tagName === 'BR'
    if (block) parts.push(' ')
    for (const child of node.childNodes) {
      if (length >= limit) break
      visit(child)
    }
    if (block) parts.push(' ')
  }
  visit(root)
  return parts.join('').replace(/\s+/g, ' ').trim() || (!range ? root.title || '' : '')
}

export function selectionText() {
  const selection = window.getSelection()
  if (!selection?.rangeCount || selection.isCollapsed) return ''
  const range = selection.getRangeAt(0)
  const node = range.commonAncestorContainer
  return readableText(node.nodeType === 1 ? node : node.parentElement, range)
}

export class Reader {
  constructor(report, caption, signal) {
    this.report = report
    this.caption = caption
    this.synth = window.speechSynthesis
    this.synth?.addEventListener('voiceschanged', () => {
      if (this.pending && this.voice()) this.pending()
    }, { signal })
  }

  voice() {
    const local = this.synth.getVoices().filter(v => v.localService && /^zh([-_]|$)/i.test(v.lang))
    return local.find(v => /^zh[-_]CN$/i.test(v.lang)) || local[0]
  }

  stop() {
    clearTimeout(this.timer)
    this.pending = null
    if (this.current) {
      this.current = null
      this.synth.cancel()
    }
  }

  read(text, rate) {
    this.stop()
    if (!text) return this.report('没有可朗读的内容')
    if (!this.synth || !window.SpeechSynthesisUtterance) return this.report('此浏览器不支持语音朗读')
    const start = () => {
      this.pending = null
      clearTimeout(this.timer)
      const voice = this.voice()
      if (!voice) return this.report('未找到本地中文语音，请安装系统中文语音包')
      const chunks = text.match(/[^。！？；!?]{1,100}[。！？；!?]?|[。！？；!?]/gu) || []
      let index = 0
      const next = () => {
        if (index === chunks.length) {
          this.current = null
          return this.report('朗读结束')
        }
        const msg = new SpeechSynthesisUtterance(chunks[index++])
        this.current = msg
        msg.voice = voice
        msg.lang = voice.lang
        msg.rate = rate
        this.caption(msg.text)
        this.report('正在朗读')
        msg.onend = () => { if (this.current === msg) next() }
        msg.onerror = () => {
          if (this.current !== msg) return
          this.current = null
          this.report('朗读失败，请检查系统语音设置')
        }
        this.synth.speak(msg)
      }
      next()
    }
    if (this.voice()) return start()
    this.pending = start
    this.report('正在加载本地语音')
    this.timer = setTimeout(start, 1800)
  }
}
