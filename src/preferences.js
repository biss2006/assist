
export const palettes = {
  dark: ['黑底白字','#000','#fff'],
  yellow: ['黑底黄字','#000','#ffed69'],
  light: ['白底黑字','#fff','#000'],
  soft: ['柔和绿底','#e4f1df','#183527']
}

export const ranges = {
  line: ['行距', 1, 3, .05, '倍','spacing'],
  letter: ['字距', 0, .4, .01, 'em','spacing'],
  band: ['遮罩开口', 50, 300, 10, 'px','mask'],
  shade: ['遮罩深度', 10, 90, 5, '%','mask'],
  captionSize: ['字幕字号', 20, 60, 2, 'px','bigtext']
}

export function preferences(app) {
  const root = app.root
  const group = root.querySelector('#custom')
  group.innerHTML = `<summary>显示设置</summary>
    <label>对比配色<select name="palette">${Object.entries(palettes).map(([k,[name]]) =>
      `<option value="${k}">${name}</option>`).join('')}</select></label>
    ${Object.entries(ranges).map(([key,[name,min,max,step]]) =>
      `<label>${name}<output></output><input type="range" name="${key}" min="${min}" max="${max}" step="${step}"></label>`).join('')}
    <label>字幕位置<select name="captionTop"><option value="false">底部</option><option value="true">顶部</option></select></label>
    <label>字幕背景<select name="captionLight"><option value="false">深蓝底白字</option><option value="true">白底黑字</option></select></label>`
  app.on(group, 'input', e => {
    const {name,value} = e.target
    const s = app.state
    if (ranges[name]) {
      s[name] = Number(value)
      s[ranges[name][5]] = true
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
    panel.style.top = Math.max(0,Math.min(y,innerHeight - panel.offsetHeight)) + 'px'
  }
  app.on(handle, 'pointerdown', e => {
    if (e.button !== 0) return
    drag = { x:e.clientX - panel.offsetLeft, y:e.clientY - panel.offsetTop }
    handle.setPointerCapture(e.pointerId)
  })
  app.on(handle, 'pointermove', e => {
    if (!drag || !handle.hasPointerCapture(e.pointerId)) return
    app.state.x = Math.max(0,Math.min(e.clientX - drag.x,innerWidth - panel.offsetWidth))
    app.state.y = Math.max(0,Math.min(e.clientY - drag.y,innerHeight - panel.offsetHeight))
    position()
  })
  app.on(handle, 'lostpointercapture', () => {
    drag = null
    app.update()
  })
  const observer = new ResizeObserver(position)
  observer.observe(panel)
  app.on(window, 'resize', position)
  app.events.signal.addEventListener('abort', () => observer.disconnect(), { once:true })
  return s => {
    group.querySelectorAll('input,select').forEach(el => {
      el.value = s[el.name]
      if (el.type === 'range') el.previousElementSibling.value = el.value + ranges[el.name][4]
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
