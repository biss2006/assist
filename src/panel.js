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
function button(id, toggle = false) {
  return `<button type="button" data-id="${id}" ${toggle ? 'aria-pressed="false"' : ''}>
    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[id]}"/></svg><span data-t="${id}"></span></button>`
}
function step(id, decrease, increase) {
  return `<div class="step"><span data-t="${id}"></span>
    <button type="button" data-id="${id}-" data-label="${decrease}" data-title="${decrease}">
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14"/></svg>
    </button>
    <output id="${id}" data-label="${id}"></output>
    <button type="button" data-id="${id}+" data-label="${increase}" data-title="${increase}">
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg>
    </button></div>`
}
function movement(target) {
  const buttons = ['Left','Right','Up','Down'].map(direction =>
    `<button type="button" data-move="${direction}" data-t="go${direction}"></button>`)
  return `<fieldset id="${target}"><legend data-t="${target}"></legend><div>${buttons.join('')}</div></fieldset>`
}

export function panel(root, nonce) {
  const style = document.createElement('style')
  if (nonce) style.nonce = nonce
  style.textContent = css
  root.innerHTML = `
    <div id="mask" hidden></div><div id="lines" hidden></div>
    <div id="safe">
    <div id="caption" tabindex="0" role="region" data-label="bigtext" hidden></div>
    <aside data-label="panel" hidden>
      <header><strong data-title="dragPanel" data-t="panel"></strong>${button('collapse')}${button('close')}</header>
      <section>
        <div class="grid">${button('read')}${button('stop')}</div>
        <div role="status" aria-atomic="true"></div>
        <div class="playback">
          <button type="button" data-id="previous" data-t="previous"></button>
          <button type="button" data-id="pause" data-t="pause"></button>
          <button type="button" data-id="next" data-t="next"></button>
        </div>
        <details id="speech"><summary data-t="speechSettings"></summary>
          <select id="voice" data-label="voice"></select>
          <button type="button" data-id="follow" aria-pressed="false" data-t="follow"></button>
        </details>
        ${step('rate','decreaseRate','increaseRate')}
        ${step('zoom','decreaseZoom','increaseZoom')}
        ${step('font','decreaseFont','increaseFont')}
        <div class="tools">
        ${['hover','bigtext','mask','pointer','cursor','spacing','contrast','links','motion','left']
          .map(id => button(id,true)).join('')}
        </div>
        <details id="custom"></details>
        <details id="position"><summary data-t="position"></summary>
          ${movement('movePanel')}${movement('moveButton')}
        </details>
        <label><span data-t="language"></span>
          <select id="locale"><option value="auto" data-t="automatic"></option></select>
        </label>
      </section>
      <footer>${button('reset')}</footer>
    </aside>
    ${button('open')}</div>`
  root.prepend(style)
}
