import zh from './locales/zh-CN.json'
import en from './locales/en.json'

const resources = { 'zh-CN':zh, en }
export const locales = Object.keys(resources)
const fallback = 'zh-CN'
export function resolveLocale(value) {
  const automatic = !value || value === 'auto'
  const tag = automatic ? document.documentElement.lang || navigator.language : value
  try {
    const locale = new Intl.Locale(tag.replaceAll('_', '-'))
    return locales.find(key => key === locale.baseName) ||
      locales.find(key => new Intl.Locale(key).language === locale.language) || fallback
  } catch {
    return fallback
  }
}

export function translator(locale) {
  const messages = resources[locale] || resources[fallback]
  return key => messages[key] ?? resources[fallback][key] ?? key
}

// Resource strings are text, never HTML. Keep live controls and focus intact.
export function translatePanel(root, t) {
  for (const node of root.querySelectorAll('[data-t]')) node.textContent = t(node.dataset.t)
  for (const node of root.querySelectorAll('[data-label]')) node.setAttribute('aria-label', t(node.dataset.label))
  for (const node of root.querySelectorAll('[data-title]')) node.title = t(node.dataset.title)
}
