import { el } from './dom.js'

export const palettes = {
  dark: ['#000','#fff'],
  yellow: ['#000','#ffed69'],
  light: ['#fff','#000'],
  soft: ['#e4f1df','#183527']
}

export const ranges = {
  line: [1, 3, .05, 'lineUnit','spacing'],
  letter: [0, .4, .01, 'emUnit','spacing'],
  band: [50, 300, 10, 'pixelUnit','mask'],
  shade: [10, 90, 5, 'percentUnit','mask'],
  captionSize: [20, 60, 2, 'pixelUnit','bigtext']
}

export function preferences(app) {
  const root = app.root
  const group = root.querySelector('#custom')
  const select = (name, options) => el('label', {},
    el('span', {'data-t':name}),
    el('select', {name}, ...Object.entries(options).map(([value,key]) =>
      el('option', {value,'data-t':key}))))
  group.append(
    el('summary', {'data-t':'displaySettings'}),
    select('palette', Object.fromEntries(Object.keys(palettes).map(key => [key,key]))),
    ...Object.entries(ranges).map(([name,[min,max,step]]) => el('label', {},
      el('span', {'data-t':name}), el('span', {class:'value','aria-hidden':true}),
      el('input', {type:'range',name,min,max,step}))),
    select('captionTop', {false:'bottom',true:'top'}),
    select('captionLight', {false:'navy',true:'light'})
  )
  app.on(group, 'input', e => {
    const {name,value} = e.target
    const s = app.state
    if (ranges[name]) {
      s[name] = Number(value)
      s[ranges[name][4]] = true
    } else if (name === 'palette') {
      s.palette = value
      s.contrast = true
    } else {
      s[name] = value === 'true'
      s.bigtext = true
    }
    app.update()
  })

  const panel = root.querySelector('aside')
  const area = panel.parentElement
  const handle = root.querySelector('strong')
  let drag
  const position = () => {
    const {x,y} = app.state
    if (x < 0 || y < 0) {
      panel.style.removeProperty('left')
      panel.style.removeProperty('right')
      panel.style.removeProperty('top')
      return
    }
    panel.style.right = 'auto'
    panel.style.left = 'clamp(0px,' + x + 'px,100% - ' + panel.offsetWidth + 'px)'
    panel.style.top = Math.max(0,Math.min(y,area.clientHeight - panel.offsetHeight)) + 'px'
  }
  app.on(root.getElementById('movePanel'), 'click', e => {
    const direction = e.target.closest('button')?.dataset.move
    if (!direction) return
    const dx = {Left:-32, Right:32}[direction] || 0
    const dy = {Up:-32, Down:32}[direction] || 0
    app.state.x = Math.max(0, Math.min(panel.offsetLeft + dx, area.clientWidth - panel.offsetWidth))
    app.state.y = Math.max(0, Math.min(panel.offsetTop + dy, area.clientHeight - panel.offsetHeight))
    app.update()
  })
  app.on(handle, 'pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || drag) return
    drag = { originalX:app.state.x, originalY:app.state.y, x:e.clientX - panel.offsetLeft, y:e.clientY - panel.offsetTop }
    handle.setPointerCapture(e.pointerId)
  })
  app.on(handle, 'pointermove', e => {
    if (!drag || !handle.hasPointerCapture(e.pointerId)) return
    app.state.x = Math.max(0,Math.min(e.clientX - drag.x,area.clientWidth - panel.offsetWidth))
    app.state.y = Math.max(0,Math.min(e.clientY - drag.y,area.clientHeight - panel.offsetHeight))
    position()
  })
  app.on(handle, 'pointercancel', () => {
    if (!drag) return
    app.state.x = drag.originalX
    app.state.y = drag.originalY
    drag = null
    position()
  })
  app.on(handle, 'lostpointercapture', () => {
    drag = null
    app.update()
  })
  const observer = new ResizeObserver(position)
  observer.observe(panel)
  observer.observe(area)
  app.on(window, 'resize', position)
  app.events.signal.addEventListener('abort', () => observer.disconnect(), { once:true })
  return s => {
    group.querySelectorAll('input,select').forEach(el => {
      el.value = s[el.name]
      if (el.type === 'range') {
        const value = el.value + app.t(ranges[el.name][3])
        el.previousElementSibling.textContent = value
        el.setAttribute('aria-valuetext', value)
      }
    })
    const mask = root.getElementById('mask')
    mask.style.setProperty('--height', s.band + 'px')
    mask.style.setProperty('--shade', s.shade + '%')
    app.caption.style.fontSize = s.captionSize + 'px'
    app.caption.classList.toggle('top', s.captionTop)
    app.caption.classList.toggle('light', s.captionLight)
    position()
  }
}
