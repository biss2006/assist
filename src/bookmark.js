// One opt-in bookmark per tab and namespace. No article text or raw URL is stored.
export class Bookmark {
  constructor(namespace, notify) {
    this.key = namespace + ':bookmark'
    this.notify = notify
    this.enabled = false
    try { this.enabled = !!sessionStorage.getItem(this.key) } catch { /* Blocked */ }
    this.index = null
  }

  async refresh() {
    const token = {}
    this.token = token
    this.page = this.index = null
    this.pending = undefined
    if (!this.enabled) return
    const url = location.href
    try {
      const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(url))
      if (this.token !== token || url !== location.href) return
      this.url = url
      this.page = btoa(String.fromCharCode(...new Uint8Array(bytes)))
      const saved = JSON.parse(sessionStorage.getItem(this.key))
      if (saved?.page === this.page && Number.isSafeInteger(saved.index) && saved.index >= 0) {
        this.index = saved.index
      }
      if (this.pending !== undefined) this.save(this.pending)
      this.notify()
    } catch {
      if (this.token === token) this.fail()
    }
  }

  destroy() {
    this.token = null
  }

  fail() {
    this.token = null
    try { sessionStorage.removeItem(this.key) } catch { /* Blocked */ }
    this.enabled = false
    this.page = this.index = null
    this.notify('storageUnavailable')
  }

  toggle() {
    try {
      if (this.enabled) sessionStorage.removeItem(this.key)
      else sessionStorage.setItem(this.key, '{}')
      this.enabled = !this.enabled
      this.refresh()
      this.notify()
    } catch { this.fail() }
  }

  save(index) {
    if (!this.enabled) return
    if (!this.page) {
      this.pending = index
      return
    }
    if (this.url !== location.href || index === this.index) return
    try {
      sessionStorage.setItem(this.key, index === null ? '{}' : JSON.stringify({page:this.page,index}))
      this.index = index
      this.notify()
    } catch { this.fail() }
  }
}
