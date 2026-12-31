// Only internal element and attribute names are used here. Translations are
// applied separately as text, without HTML parsing or a Trusted Types policy.
export function el(tag, attrs, ...children) {
  const node = ['svg','circle','path'].includes(tag)
    ? document.createElementNS('http://www.w3.org/2000/svg', tag)
    : document.createElement(tag)
  for (const key of Object.keys(attrs)) node.setAttribute(key, attrs[key])
  node.append(...children)
  return node
}
