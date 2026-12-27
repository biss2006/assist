import { palettes, ranges } from './preferences.js'

export const defaults = {
  show: false, zoom: 1, rate: 1, cursor: false, pointer: false, bigtext: false,
  hover: false, contrast: false, links: false, motion: false, spacing: false,
  line: 1.85, letter: .1, band: 110, shade: 65, captionSize: 32, captionTop: false,
  captionLight: false, palette: 'dark', x: -1, y: -1,
  follow: false, voice: '', mask: false, left: false, font: 1
}

export function save(key, state) {
  try { localStorage.setItem(key, JSON.stringify(state)) } catch { /* Session only */ }
}

export function load(key) {
  const state = { ...defaults }
  try {
    const stored = localStorage.getItem(key)
    const legacy = !stored && document.cookie.split('; ').find(s => s.startsWith(key + '='))
    const data = JSON.parse(stored || (legacy && decodeURIComponent(legacy.slice(key.length + 1))) || '{}')
    if (legacy) {
      data.zoom = data.zomm
      data.rate = data.speed === 'fast' ? 1.5 : 1
      data.hover = data.audio && data.overead
    }
    if (Object.hasOwn(palettes,data.palette)) state.palette = data.palette
    for (const [key,[,min,max]] of Object.entries(ranges)) {
      if (Number.isFinite(data[key]) && data[key] >= min && data[key] <= max) state[key] = data[key]
    }
    for (const key of ['x','y']) if (Number.isInteger(data[key]) && data[key] >= 0) state[key] = data[key]
    if (typeof data.voice === 'string') state.voice = data.voice
    for (const name in defaults) {
      if (typeof defaults[name] === 'boolean') state[name] = data[name] === true
    }
    for (const k of ['font', 'zoom', 'rate']) {
      if (Number.isFinite(data[k]) && data[k] >= (k === 'rate' ? 0.75 : 1) && data[k] <= 2) state[k] = data[k]
    }
    if (legacy) {
      localStorage.setItem(key, JSON.stringify(state))
      document.cookie = key + '=; Max-Age=0; Path=/'
    }
  } catch { /* Blocked storage or malformed data */ }
  return state
}
