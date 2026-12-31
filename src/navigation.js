// Observe only the containers that own our nodes. Content updates inside a
// framework root should not trigger a full document scan.
export function navigation(app, prepare) {
  let head, body
  const observer = new MutationObserver(restore)
  function watch() {
    observer.disconnect()
    head = document.head
    body = document.body
    for (const node of [document.documentElement, head, body]) {
      if (node) observer.observe(node, {childList:true})
    }
  }

  function restore() {
    // A router can move our host into the new body without disconnecting it
    // by the time this observer runs. Rebind font observation in that case.
    const changed = body !== document.body
    if (head !== document.head || changed) watch()
    if (!body || !head || app.events.signal.aborted) return
    const missing = !app.host.isConnected
    const needsFonts = app.fonts.scale !== 1 && !app.fonts.sheet.isConnected
    if (!changed && !missing && app.style.isConnected && !needsFonts) return
    if (changed || missing) {
      app.routeChanged()
      if (missing) body.append(app.host)
      prepare()
    }
    if (!app.style.isConnected) head.append(app.style)
    if ((changed || missing || needsFonts) && app.fonts.scale !== 1) app.fonts.refresh()
  }

  watch()
  app.events.signal.addEventListener('abort', () => observer.disconnect(), {once:true})
  for (const type of ['astro:before-swap', 'pjax:send']) {
    app.on(document, type, () => app.routeChanged())
  }
  for (const type of ['astro:page-load', 'pjax:end', 'pjax:complete']) {
    app.on(document, type, () => {
      restore()
      prepare()
    })
  }
}
