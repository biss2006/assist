import css from './panel.css'

const icons = {
  read: 'M5 4l14 8-14 8z',
  stop: 'M5 5h14v14H5z',
  hover: 'M4 3l16 9-7 2-3 7z',
  bigtext: 'M2 4h20v16H2z M6 11h5m2 0h5M6 15h12',
  pointer: 'M2 12h20M12 2v20M9 9h6v6H9z',
  mask: 'M2 7h20M2 17h20M5 4h14M5 20h14',
  cursor: 'M4 3v17l5-5 4 7 4-2-4-7h7z',
  contrast: 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20v20M15 5v14m3-11v8',
  links: 'M9 15l6-6M7 11l-3 3a5 5 0 0 0 7 7l3-3M10 6l3-3a5 5 0 0 1 7 7l-3 3',
  spacing: 'M8 5h13M8 12h13M8 19h13M3 4v16M1 6l2-2 2 2M1 18l2 2 2-2',
  motion: 'M8 5v14M16 5v14',
  left: 'M2 4h20v16H2zM8 4v16m4-4 4-4-4-4',
  collapse: 'M5 12h14',
  close: 'M5 5l14 14M5 19L19 5',
  reset: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  open: 'M3 6h18M3 12h18M3 18h12'
}
function button(id, label, toggle = false) {
  return `<button type="button" data-id="${id}" ${toggle ? 'aria-pressed="false"' : ''}>
    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[id]}"/></svg>${label}</button>`
}
function step(id, label) {
  return `<div class="step"><span>${label}</span>
    <button type="button" data-id="${id}-" aria-label="降低${label}">−</button>
    <output id="${id}" aria-label="${label}"></output>
    <button type="button" data-id="${id}+" aria-label="提高${label}">+</button></div>`
}
export function panel(root, nonce) {
  const style = document.createElement('style')
  if (nonce) style.nonce = nonce
  style.textContent = css
  root.innerHTML = `
    <div id="mask" hidden></div><div id="lines" hidden></div>
    <div id="caption" tabindex="0" role="region" aria-label="大字幕" hidden></div>
    <aside aria-label="无障碍阅读" hidden>
      <header><strong title="拖动调整面板位置">无障碍阅读</strong>${button('collapse','收起')}${button('close','退出')}</header>
      <section>
        <div class="grid">${button('read','朗读选区或正文')}${button('stop','停止')}</div>
        <div role="status"></div>
        <div class="playback">
          <button type="button" data-id="previous">上一句</button>
          <button type="button" data-id="pause">暂停</button>
          <button type="button" data-id="next">下一句</button>
        </div>
        <details><summary>语音设置</summary>
          <select id="voice" aria-label="本地中文语音"></select>
          <button type="button" data-id="follow" aria-pressed="false">跟随朗读滚动</button>
        </details>
        ${step('rate','语速')}${step('zoom','页面缩放')}${step('font','字号')}
        <div class="tools">
        ${Object.entries({hover:'指读',bigtext:'大字幕',mask:'阅读遮罩',pointer:'十字线',
          cursor:'大鼠标',spacing:'宽间距',contrast:'高对比度',links:'突出链接',motion:'减少动画',left:'左侧停靠'})
          .map(([id,label]) => button(id,label,true)).join('')}
        </div>
        <details id="custom"></details>
      </section>
      <footer>${button('reset','恢复默认')}</footer>
    </aside>
    ${button('open','阅读设置')}`
  root.prepend(style)
}
