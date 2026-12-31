import { palettes } from './preferences.js'

const arrow = encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="44" height="48"><path d="M4 3v38l10-10 7 14 8-4-7-14h15Z" stroke="white" stroke-width="4" stroke-linejoin="round"/><path d="M4 3v38l10-10 7 14 8-4-7-14h15Z" stroke="black" stroke-width="2" fill="#ffdc35"/></svg>')

// Removing this stylesheet restores the site's own rules, including inline styles.
export function effects(id, s) {
  if (!s.show) return ''
  const page = `body > :not(#${id})`
  const all = `:is(${page}, ${page} *)`
  const rules = [`.${id}-hide,.qunar-assist-hide {display:none!important}`]
  if (s.zoom !== 1) rules.push(`${page}:not([data-assist-no-zoom],dialog,[role="dialog"],[aria-modal="true"],.el-overlay){zoom:${s.zoom}!important}`)
  if (s.cursor) rules.push(`${all}{cursor:url("data:image/svg+xml,${arrow}") 4 3,auto!important}`)
  const [bg,fg] = palettes[s.palette]
  if (s.contrast) rules.push(`html,body,${all}{background-color:${bg}!important;color:${fg}!important;text-shadow:none!important;border-color:${fg}!important}
    ${all}:is(a,a *){color:${bg === '#000' ? '#ffed69' : '#003b8e'}!important;text-decoration:underline!important}`)
  if (s.links) rules.push(`${all}:is(a[href],a[href] *){color:#102d48!important;background:#ffe368!important;text-decoration:underline!important}`)
  if (s.spacing) rules.push(`${all}{line-height:${s.line}!important;letter-spacing:${s.letter}em!important;word-spacing:.2em!important}`)
  if (s.motion) rules.push(`${all},${all}::before,${all}::after{animation:none!important;transition:none!important}html{scroll-behavior:auto!important}`)
  rules.push('::highlight(assist-reading){background-color:#ffdf55;color:#102d48}')
  return rules.join('\n')
}

const fontTargets = 'p,li,td,dd,blockquote,label,button,a,span,h1,h2,h3,h4,h5,h6,div,summary,pre'

function textOnly(nodes) {
  return !nodes.length || (nodes.length === 1 && nodes[0].nodeType === Node.TEXT_NODE)
}

function hasText(el) {
  for (let child = el.firstChild; child; child = child.nextSibling) {
    if (child.nodeType === Node.TEXT_NODE && child.data.trim()) return true
  }
  return false
}

// Measure every baseline before applying any scale so nested em sizes don't compound.
export class FontScale {
  constructor(id, nonce) {
    this.attr = 'data-' + id.toLowerCase() + '-fontsize'
    this.sheet = document.createElement('style')
    if (nonce) this.sheet.nonce = nonce
    this.observer = new MutationObserver(records => {
      if (this.frame) return
      for (const record of records) {
        // Updating a counter in place needs no new baseline unless text appears or disappears.
        const direct = record.type === 'characterData'
        if (direct || (textOnly(record.addedNodes) && textOnly(record.removedNodes))) {
          const el = direct ? record.target.parentElement : record.target
          if (!el?.matches(fontTargets) || el.hasAttribute(this.attr) === hasText(el)) continue
        }
        this.frame = requestAnimationFrame(() => this.refresh())
        break
      }
    })
    this.marked = []
  }

  set(scale) {
    if (this.scale === scale) return
    this.scale = scale
    this.refresh()
  }

  refresh() {
    cancelAnimationFrame(this.frame)
    this.frame = 0
    this.observer.disconnect()
    this.sheet.remove()
    if (this.scale === 1) {
      for (const el of this.marked) el.removeAttribute(this.attr)
      this.marked = []
      return
    }
    // Disabling our sheet restores the underlying sizes. Keep unchanged markers
    // in place so host observers don't receive two mutations per paragraph.
    const stale = new Set(this.marked)
    this.marked = []
    const sizes = new Map()
    for (const el of document.body.querySelectorAll(fontTargets)) {
      if (!hasText(el)) continue
      const owned = stale.delete(el)
      if (!owned && el.hasAttribute(this.attr)) continue
      const size = parseFloat(getComputedStyle(el).fontSize)
      if (!sizes.has(size)) sizes.set(size, [])
      sizes.get(size).push(el)
    }
    for (const el of stale) el.removeAttribute(this.attr)
    const rules = []
    for (const [size, elements] of sizes) {
      for (const el of elements) {
        if (el.getAttribute(this.attr) !== String(size)) el.setAttribute(this.attr, size)
        this.marked.push(el)
      }
      rules.push(`[${this.attr}="${size}"]{font-size:${size * this.scale}px!important}`)
    }
    this.sheet.textContent = rules.join('\n')
    document.head.append(this.sheet)
    this.observer.observe(document.body, {childList:true, characterData:true, subtree:true})
  }
}
