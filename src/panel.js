import { el } from './dom.js'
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

function icon(d) {
  return el('svg', {'aria-hidden':true,viewBox:'0 0 24 24'}, el('path', {d}))
}

function button(id, toggle = false) {
  const attrs = {type:'button','data-id':id}
  if (toggle) attrs['aria-pressed'] = false
  return icons[id]
    ? el('button', attrs, icon(icons[id]), el('span', {'data-t':id}))
    : el('button', {...attrs,'data-t':id})
}

function step(id, decrease, increase) {
  const adjust = (suffix, key, path) => el('button', {
    type:'button','data-id':id + suffix,'data-label':key,'data-title':key
  }, icon(path))
  return el('div', {class:'step'}, el('span', {'data-t':id}),
    adjust('-', decrease, 'M5 12h14'),
    el('output', {id,'data-label':id}),
    adjust('+', increase, 'M5 12h14M12 5v14'))
}

function movement(id) {
  const buttons = ['Left','Right','Up','Down'].map(direction =>
    el('button', {type:'button','data-move':direction,'data-t':'go' + direction}))
  return el('fieldset', {id}, el('legend', {'data-t':id}), el('div', {}, ...buttons))
}

export function panel(root, nonce) {
  const style = document.createElement('style')
  if (nonce) style.nonce = nonce
  style.textContent = css
  const tools = ['hover','bigtext','mask','pointer','cursor','spacing','contrast','links','motion','left']
  const section = el('section', {},
    el('div', {class:'grid'}, button('read'), button('stop')),
    el('div', {role:'status','aria-atomic':true}),
    el('div', {class:'playback'}, button('previous'), button('pause'), button('next')),
    el('div', {id:'readingProgress',hidden:''},
      el('span', {}), el('progress', {'data-label':'paragraph'})),
    el('details', {id:'speech'}, el('summary', {'data-t':'speechSettings'}),
      el('div', {class:'paragraphs'}, button('previousParagraph'), button('nextParagraph')),
      button('readHere'), button('remember',true), button('readSaved'),
      el('select', {id:'voice','data-label':'voice'}), button('follow', true)),
    step('rate','decreaseRate','increaseRate'),
    step('zoom','decreaseZoom','increaseZoom'),
    step('font','decreaseFont','increaseFont'),
    el('div', {class:'tools'}, ...tools.map(id => button(id,true))),
    el('details', {id:'custom'}),
    el('details', {id:'position'}, el('summary', {'data-t':'position'}),
      movement('movePanel'), movement('moveButton')),
    el('label', {}, el('span', {'data-t':'language'}),
      el('select', {id:'locale'}, el('option', {value:'auto','data-t':'automatic'}))))
  const aside = el('aside', {'data-label':'panel',hidden:''},
    el('header', {}, el('strong', {'data-title':'dragPanel','data-t':'panel'}),
      button('collapse'), button('close')),
    section, el('footer', {}, button('reset')))
  root.append(style, el('div', {id:'mask',hidden:''}), el('div', {id:'lines',hidden:''}),
    el('div', {id:'safe'},
      el('div', {id:'caption',tabindex:0,role:'region','data-label':'bigtext',hidden:''}),
      aside, button('open')))
}
