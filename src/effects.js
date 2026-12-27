const arrow = encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="44" height="48"><path d="M4 3v38l10-10 7 14 8-4-7-14h15Z" stroke="white" stroke-width="4" stroke-linejoin="round"/><path d="M4 3v38l10-10 7 14 8-4-7-14h15Z" stroke="black" stroke-width="2" fill="#ffdc35"/></svg>')

// Removing this stylesheet restores the site's own rules, including inline styles.
export function effects(id, s) {
  if (!s.show) return ''
  const page = `body > :not(#${id})`
  const all = `:is(${page}, ${page} *)`
  const rules = [`.${id}-hide,.qunar-assist-hide {display:none!important}`]
  if (s.zoom !== 1) rules.push(`${page}{zoom:${s.zoom}!important}`)
  if (s.font !== 1) rules.push(`html {font-size:${s.font * 100}%!important}
    ${all}:is(p,li,td,dd,blockquote,label,button) {font-size:1.125rem!important}`)
  if (s.cursor) rules.push(`${all}{cursor:url("data:image/svg+xml,${arrow}") 4 3,auto!important}`)
  if (s.contrast) rules.push(`html,body,${all}{background-color:#000!important;color:#fff!important;text-shadow:none!important;border-color:#fff!important}
    ${all}:is(a,a *){color:#ffed69!important}`)
  if (s.links) rules.push(`${all}:is(a[href],a[href] *){color:#102d48!important;background:#ffe368!important;text-decoration:underline!important}`)
  if (s.spacing) rules.push(`${all}{line-height:1.85!important;letter-spacing:.1em!important;word-spacing:.2em!important}`)
  if (s.motion) rules.push(`${all},${all}::before,${all}::after{animation:none!important;transition:none!important}html{scroll-behavior:auto!important}`)
  return rules.join('\n')
}
