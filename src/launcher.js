import { el } from './dom.js'

// Keep docking separate from reading preferences so exiting doesn't move the button.
export function launcher(app) {
  const button = app.root.querySelector('[data-id=open]')
  const area = button.parentElement
  const controls = app.root.getElementById('moveButton')
  controls.hidden = !app.config.floating
  if (!app.config.floating) return button

  button.className = 'launcher'
  button.dataset.label = 'launcher'
  button.dataset.title = 'moveLauncher'
  button.replaceChildren(el('svg', {'aria-hidden':true,viewBox:'0 0 32 32'},
    el('circle', {cx:16,cy:6,r:3.5,fill:'currentColor',stroke:'none'}),
    el('path', {d:'M5 11Q16 15 27 11M16 14V19M10 28L16 19L22 28','stroke-width':3.5})
  ))

  const key = app.config.namespace + ':launcher'
  let left = false, ratio = .65
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (saved && Number.isFinite(saved.ratio) && saved.ratio >= 0 && saved.ratio <= 1) {
      left = saved.left === true
      ratio = saved.ratio
    }
  } catch { /* Storage may be blocked. */ }

  function dock(save = false) {
    button.classList.toggle('dock-left', left)
    button.style.left = ''
    button.style.right = ''
    button.style.top = ''
    button.style.setProperty('--position', ratio)
    if (save) {
      try { localStorage.setItem(key, JSON.stringify({left, ratio})) } catch { /* Session only. */ }
    }
  }
  dock()

  let drag, moved = false
  app.on(button, 'pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || drag) return
    moved = false
    drag = { id:e.pointerId, x:e.clientX, y:e.clientY, left:button.offsetLeft, top:button.offsetTop }
    button.setPointerCapture(e.pointerId)
  })
  app.on(button, 'pointermove', e => {
    if (drag?.id !== e.pointerId) return
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (!moved && Math.hypot(dx, dy) < 6) return
    moved = true
    const x = Math.max(0, Math.min(drag.left + dx, area.clientWidth - button.offsetWidth))
    const y = Math.max(0, Math.min(drag.top + dy, area.clientHeight - button.offsetHeight))
    button.style.right = 'auto'
    button.style.left = x + 'px'
    button.style.top = y + 'px'
  })
  app.on(button, 'pointerup', e => {
    if (drag?.id !== e.pointerId) return
    drag = null
    if (!moved) return
    left = button.offsetLeft + button.offsetWidth / 2 < area.clientWidth / 2
    ratio = Math.min(1, button.offsetTop / Math.max(1, area.clientHeight - button.offsetHeight))
    dock(true)
  })
  app.on(button, 'lostpointercapture', e => {
    if (drag?.id !== e.pointerId) return
    drag = null
    dock()
  })
  app.on(button, 'click', e => {
    if (moved && e.detail) e.stopPropagation()
    moved = false
  })
  function move(direction) {
    switch (direction) {
      case 'Left': left = true; break
      case 'Right': left = false; break
      case 'Up': ratio = Math.max(0, ratio - .1); break
      case 'Down': ratio = Math.min(1, ratio + .1); break
      default: return
    }
    dock(true)
  }
  app.on(controls, 'click', e => move(e.target.closest('button')?.dataset.move))
  app.on(button, 'keydown', e => {
    if (drag || e.altKey || e.ctrlKey || e.metaKey || !e.key.startsWith('Arrow')) return
    e.preventDefault()
    move(e.key.slice(5))
  })
  return button
}
