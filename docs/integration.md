# Integrating Assist into a website

**English** · [简体中文](integration.zh-CN.md) · [Home](../README.md) · [Developer guide](../DEVELOPER.md)

Start on a public article. Check the reading controls, then test index pages, signed-in views and navigation. Use the [bundles](../dist/) from the same revision as this guide.

[Quick start](#quick-start) · [How it works](#how-it-works) · [Article selection and privacy](#article-selection-and-privacy) · [Frameworks](#frameworks) · [Configuration and API](#configuration-and-api) · [Launch checklist](#launch-checklist) · [Troubleshooting](#troubleshooting)

## Quick start

Copy [assist-entry.js](../dist/assist-entry.js) into your static assets and include it in the shared layout. Adjust the URL for deployments under a subdirectory. The script includes all styles, icons and translations. You can deploy it without installing the development dependencies on your server.

~~~html
<script defer src="/assets/assist-entry.js"></script>
~~~

| Launch from | Setup |
| --- | --- |
| Floating button | Load the script above |
| Floating button and site navigation | Add a button with data-assist-open |
| Site navigation only | Keep the button and set `window.AssistOptions = { floating: false }` before the script runs |

### Test with one article

Save this page and serve it over HTTP alongside the script at the path above.

~~~html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Reading tools test</title>
  <script defer src="/assets/assist-entry.js"></script>
</head>
<body>
  <nav><button type="button" data-assist-open>Reading tools</button></nav>
  <main>
    <article data-assist-content>
      <h1>A walk by the sea.</h1>
      <p>Follow the coastline.</p>
      <section data-assist-skip>Related stories</section>
      <section data-assist-private>Sample private text</section>
    </article>
  </main>
</body>
</html>
~~~

1. Open the page in a fresh session. The floating button and the navigation button should open the same panel.
2. Increase **Font size** and minimize the panel. Text should stay enlarged. Reopen it and choose **Exit** to restore its size. Drag the launcher left, reload and check its position.
3. Clear the selection and choose **Read selection or article**. With a local English voice, you should hear “A walk by the sea. Follow the coastline.” Select “Related stories” and try again. It should now play. Selecting the private text should never read it aloud.
4. Tab to the launcher. Use arrow keys to move it and Enter or Space to open it. Alt + Shift + A toggles the toolbar. Esc exits unless a form, dialog or another control needs the key.

A single trigger may use `id="assist-open"`. For multiple triggers, use data-assist-open so IDs stay unique. Prefer native buttons, especially when adding triggers dynamically.

## How it works

Assist operates on the rendered DOM. Static, server-rendered and client-rendered sites can load the same script. The structure of the page and how it updates determine what the toolbar can read and change.

| Stage | Behavior | Integration impact |
| --- | --- | --- |
| [Initialization](../src/assist-entry.js) | Waits for the body if needed. Repeated execution reuses the current instance. | Configure before the first load. |
| [Mounting](../src/assist.js) | Adds a host to body and places the controls in Shadow DOM. | Theme selectors generally cannot target internal buttons. Enhancements still affect site content. |
| [Visual controls](../src/effects.js) | Adds styles to head. Zoom affects direct children of body. Font scaling uses original computed sizes. | Test both controls. Structural changes can trigger a new font measurement pass. |
| [Speech](../src/reader.js) | Indexes article blocks at playback start and builds sentence ranges on demand. Uses local voices matching the content language. | Speech, highlights and captions have different browser requirements. The speech queue is shared. |
| [Recovery](../src/navigation.js) | Observes direct children of html, head and body to restore removed hosts or styles. | Same-document swaps preserve subscriptions and settings. Destroying the instance disables recovery. |

### Navigation

A full navigation creates a new document. Include the script on every destination and resubscribe to events. With the same origin and namespace, an enabled toolbar returns minimized after a reload.

For same-document navigation, Assist listens for popstate, hashchange, pagehide and available Navigation API events. It also checks the URL periodically when the Navigation API is unavailable. A detected route change stops speech and clears stale captions.

| Native document events | Result |
| --- | --- |
| astro:before-swap, pjax:send | Stop old speech and clear captions |
| astro:page-load, pjax:end, pjax:complete | Check mounting and prepare legacy triggers again |

For same-URL swaps in themes that emit only jQuery events, call these functions from the theme’s own navigation callbacks. Skip the bridge when the theme already dispatches native events.

~~~js
// Call before the theme replaces the article.
function beforeArticleSwap() {
  document.dispatchEvent(new Event('pjax:send'))
}

// Call when the theme finishes updating the DOM.
function afterArticleSwap() {
  document.dispatchEvent(new Event('pjax:end'))
}
~~~

## Article selection and privacy

1. A nonempty selection takes priority even outside the article. Private regions remain excluded.
2. With no selection and an explicit `content` selector, Assist reads the first match in document order. Invalid selectors, hidden first matches and missing elements stop reading. Commas in a CSS selector do not specify priority.
3. Without `content`, Assist checks these groups in order. It picks the first eligible visible element in each group and never falls back to the entire body.

| Priority | Selectors |
| --- | --- |
| 1 | `[data-assist-content]` |
| 2 | `.post-content, .post-body, .entry-content, .vp-doc, .theme-doc-markdown, .markdown-body, [itemprop="articleBody"]` |
| 3 | `main, [role="main"], article` |

Automatic mode skips nav, aside, navigation and complementary roles, #comments, .comments-area and data-assist-skip regions. If only the first card plays on an index page, mark the list container. On an article page, mark the article itself. Prefer a single primary container.

| Attribute | Purpose | Limit |
| --- | --- | --- |
| data-assist-content | Preferred automatic article | Selections and explicit content take priority |
| data-assist-skip | Skip related links or ads in automatic mode | Selection, hover and explicit content may still read them |
| data-assist-private | Exclude a region from speech, hover reading and captions | Check duplicates, parent aria-label and title attributes, and image alt text separately |
| data-assist-no-zoom | Exclude a direct body child from page zoom | Does not cancel ancestor zoom or other display adjustments |

The site remains responsible for authorization and redaction. Use fictional data when testing private areas to avoid exposing personal details in logs or screenshots.

Speech, selections, hover and captions skip inert subtrees, closed dialogs and collapsed details content. Only the first direct summary and its contents remain available in closed details. Nodes are rechecked before the next utterance. Mark sensitive regions before playback because a sentence already sent to the local voice cannot be recalled.

## Frameworks

### Astro

Place the file in `public/assist-entry.js`. Keep the external script URL with is:inline and respect the configured base path. This layout assumes the slot contains the article.

~~~astro
---
const base = import.meta.env.BASE_URL.replace(/\/$/, '')
---
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <script is:inline defer src={base + '/assist-entry.js'}></script>
  </head>
  <body>
    <main data-assist-content><slot /></main>
  </body>
</html>
~~~

Keep any existing ClientRouter. Assist requires no extra router or forced script reruns. Enlarge the text, navigate to another article and go back. Check for one host, preserved font scaling and speech from the current document. See the [navigation fixture](../tests/frameworks/src/pages/next.astro).

### Hexo

Place the script in `source/js/assist-entry.js`. In an EJS theme, include it before the closing body tag in the shared layout. Prefer a supported theme customization hook to reduce merge conflicts on upgrades.

~~~ejs
<script defer src="<%- url_for('/js/assist-entry.js') %>"></script>
~~~

Use an existing .post-body or .post-content container. If it includes ads or comments, narrow the target.

~~~ejs
<article>
  <h1><%= page.title %></h1>
  <div data-assist-content><%- page.content %></div>
</article>
~~~

To include the title, move data-assist-content to article. Keep a UTF-8 declaration. Regenerate the site and check the script URL on nested pages. Test local navigation separately for PJAX themes. See the [EJS fixture](../tests/frameworks/themes/test/layout/page.ejs).

### WordPress and other CMS platforms

This WordPress recipe has not been tested against a live installation. Place the script under assets in the active child theme. Add this hook within the PHP section of functions.php. The theme must call wp_footer().

~~~php
add_action('wp_enqueue_scripts', function () {
    $path = '/assets/assist-entry.js';
    $file = get_stylesheet_directory() . $path;
    if (is_readable($file)) {
        wp_enqueue_script('site-assist', get_stylesheet_directory_uri() . $path,
            array(), (string) filemtime($file), true);
    }
});
~~~

Look for .entry-content in the rendered article. For Typecho, Halo or Hugo, locate the shared layout and use the platform’s static asset URL helper. Refresh caches and inspect the resulting HTML for escaped script tags.

### React, Vue and server rendering

For a site-wide toolbar, load the automatic script outside the app root. Assist finds the current article when reading starts, so each route can mark its own content.

For component-managed instances, load [assist.js](../dist/assist.js) before mounting. Use only this entry point in the document.

~~~html
<script src="/assets/assist.js"></script>
~~~

React client component

~~~jsx
import { useEffect } from 'react'

export function ReadingTools() {
  useEffect(() => {
    const tools = new window.AssistEntry({ content: '#article' })
    return () => tools.destroy()
  }, [])
  return null
}
~~~

Vue 3 page component

~~~vue
<script setup>
import { onMounted, onBeforeUnmount } from 'vue'

let tools
onMounted(() => {
  tools = new window.AssistEntry({ content: '#article' })
})
onBeforeUnmount(() => tools?.destroy())
</script>
~~~

Both examples expect an element with id="article". Give one component ownership of the instance. In Next.js or Nuxt, wait for the client script’s load callback before constructing the toolbar. Avoid window access during server rendering. The integration suite tests dynamic React and Vue content with automatic mounting. These manual lifecycle examples are suggested patterns.

## Configuration and API

For automatic mounting, set window.AssistOptions first. For manual mounting, pass the same object to the constructor.

~~~html
<script>
  window.AssistOptions = {
    namespace: 'blog-reader',
    content: '#article',
    disabled: ['mask', 'pointer'],
    floating: true,
    shortcuts: true
  }
</script>
<script defer src="/assets/assist-entry.js"></script>
~~~

This configuration limits article reading to #article. When templates differ across routes, omit content and mark individual containers instead.

| Option | Default | Behavior |
| --- | --- | --- |
| locale | auto | Initial language. Accepts zh-CN, en, auto and regional variants |
| namespace | wza-assist | Unique host ID and storage key. Start with an ASCII letter. Use letters, digits, underscores or hyphens |
| content | Automatic | CSS selector. Omit the option for detection instead of passing an empty string |
| floating | true | False hides the persistent launcher. Minimizing still exposes Reading settings |
| shortcuts | true | False disables global Esc and Alt + Shift + A handling |
| disabled | Empty array | Hides read, hover, bigtext, zoom, font, contrast, mask, pointer, spacing, cursor, motion, links or left when listed. Disabling read also disables hover |
| nonce | Current script nonce when available | Applied to injected styles. Pass explicitly when instantiating later under CSP |

### Language selection

Automatic mode follows html lang and falls back to navigator.language if the attribute is absent. It follows changes to lang during SPA navigation. English variants such as en-GB use English. Chinese tags currently use Simplified Chinese. Unknown or malformed tags fall back to zh-CN.

The panel language selector overrides automatic detection for the current instance. A full reload reads the initial configuration again. For persistent choices, supply the site’s saved locale at startup. An actual language change stops speech, clears captions and refreshes local voices while preserving display preferences. Assist does not translate site content or change the document language.

Article reading, selection and hover split at language changes using the nearest `lang`, including the document root. Missing, empty or invalid tags fall back to the interface language. No language guessing is performed. A preferred local voice applies only to its language. Otherwise Assist tries the exact locale, then the same language. Playback stops if no matching local voice is available. For example:

~~~html
<p lang="zh-CN">欢迎阅读。<span lang="en-GB">Welcome.</span></p>
~~~

Run this after automatic initialization, or call the same methods on your manual instance.

~~~js
const tools = window.AssistEntry
tools.setLocale('en')
console.log(tools.locale) // en
tools.setLocale('auto')
~~~

### Panel and events

With defer, use a subsequent deferred script or a DOMContentLoaded listener.

~~~js
document.addEventListener('DOMContentLoaded', () => {
  const tools = window.AssistEntry
  const button = document.querySelector('[data-assist-open]')
  if (!button) return
  const update = enabled => button.classList.toggle('reading-enabled', enabled)
  update(tools.state.show)
  const unsubscribe = tools.message.subscribe('openState', update)
  // Call unsubscribe() when the component owning this button unmounts.
})
~~~

openState stays true while minimized. zoomState reports the zoom multiplier. bigTextState tracks captions. Read state.show, state.zoom and state.bigtext for initial values. Use public methods to apply changes.

| Call | Result |
| --- | --- |
| show() | Enable and expand |
| reset() | Reset preferences while keeping the enabled state |
| close() | Exit, reset reading preferences and restore page styles |
| destroy() | Stop speech and remove the panel and listeners. Keep saved preferences until the next initialization |
| showTag() | Hide the launcher and follow same-origin HTTP(S) assist-href destinations from site triggers. Load Assist on the destination too |

Local storage holds preferences under the namespace and launcher position under `<namespace>:launcher`. Blocked storage limits settings to the current page. Protocol, host and port must match to share storage.

### Reading position and privacy

- Article playback indexes readable blocks at the start. Headings, paragraphs, list items and line breaks can start a block. Inline language changes only split utterances. Restart playback after edits to rebuild the index. An ordinal can point to different content after reordering.
- Read from the first visible paragraph starts at the beginning of the first article block intersecting the viewport. A message appears if no block is visible. Jumps start at the target paragraph. Selection and hover reading bypass paragraph navigation.
- Remembering progress requires explicit opt-in. Each namespace has one sessionStorage entry named `<namespace>:bookmark` with a SHA-256 digest of the full URL (including query and hash) and a zero-based paragraph index. The digest distinguishes pages and does not guarantee anonymity. No raw URLs, article text or selections are stored.
- Exiting the toolbar keeps the enabled bookmark. Finishing clears the position. Resetting or turning memory off removes the record. Navigation never starts speech automatically. Saving requires a secure context and session storage. Reading remains available if storage fails.

### Mobile screens and fixed navigation

The panel, launcher and captions respect browser safe area insets. Reserve additional space in the site stylesheet for fixed navigation. This example accounts for a 56px header and a 72px bottom bar.

~~~css
@media (max-width: 600px) {
  :root { --assist-top: 56px; --assist-bottom: 72px; }
}
~~~

Use `--assist-left` and `--assist-right` for sidebars. Each edge uses the larger of the configured distance from the viewport edge and the system inset. Leave room for controls and test both orientations. The reading mask and pointer guides still use the full viewport.

The launcher temporarily moves away from partially covered keyboard focus without changing the saved position. The panel follows the system color scheme. Article contrast and caption colors remain separate user choices.

### CSP and the loader

For nonce-based CSP, generate a random nonce on the server for every response. Use the same value in the script tag and the applicable script-src and style-src directives. Replace the placeholder on the server.

~~~html
<script defer nonce="{{nonce}}" src="/assets/assist-loader.js"></script>
~~~

The loader forwards the nonce to both CDN and local scripts. The automatic entry passes it to injected styles. Use a release with the loader and deploy its matching /assets/assist-entry.min.js for fallback.

### Trusted Types

The updated entry points build controls with DOM APIs. For `require-trusted-types-for 'script'; trusted-types 'none'`, include the entry directly in static HTML. Script and style directives still apply. This guidance does not apply to the older v0.2.0 bundles.

Only the optional assist-loader.js sets dynamic script URLs. If your CSP permits a policy named site-loader, run this once in your site initialization script before the loader. Replace VERSION with the three-part release number and check the exact URL against the release manifest.

~~~js
if (window.trustedTypes) {
  const allowed = new Set([
    'https://cdn.jsdelivr.net/gh/biss2006/assist@vVERSION/dist/assist-entry.min.js',
    location.origin + '/assets/assist-entry.min.js'
  ])
  const scriptURLPolicy = trustedTypes.createPolicy('site-loader', {
    createScriptURL(url) {
      if (!allowed.has(url)) throw new TypeError('Unexpected script URL')
      return url
    }
  })
  window.AssistOptions = { ...window.AssistOptions, scriptURLPolicy }
}
~~~

The loader uses window.AssistOptions.scriptURLPolicy to request trusted script URLs. Keep SRI enabled and avoid permissive default policies. Use the static entry when policy creation is prohibited.

## Launch checklist

- [ ] Check script URLs on home, article and index pages. Verify JavaScript responses and one entry point per page.
- [ ] Test desktop and narrow screens. Move the launcher, change font size and zoom, and check that menus, sign-in dialogs and close buttons remain usable.
- [ ] Verify selected and disabled states, icons and links under high contrast.
- [ ] Check article reading, selections, hover and captions separately. Include private summaries, duplicate text, alt text and collapsed sections.
- [ ] Navigate during playback. Go back, reload and exit. Look for stale speech, duplicate hosts and leftover styles.
- [ ] Test actual voices. Coordinate speechSynthesis cancellation with other readers sharing the document queue.
- [ ] Under CSP, match per-response nonces to script and style policies. The large cursor needs data URL images. Test enforced Trusted Types separately. Keep site security policies enabled.

### Automated coverage

| Fixture | Tested | Verify on your site |
| --- | --- | --- |
| [Browser suite](../tests/browser.test.mjs) | Chromium, Firefox, WebKit | Physical touch input, system voices and screen readers |
| Astro 6 | Chromium ClientRouter navigation, back, repeated scripts and font restoration | Custom transitions and caches |
| Hexo 8 | Chromium with Markdown and EJS | Theme-specific PJAX and script ordering |
| React 19 and Vue 3 | Chromium component updates, scaling and exit | SSR hydration, component libraries and virtual lists |

[Framework tests](../tests/frameworks/integration.mjs) use mock speech. Follow [development setup](../DEVELOPER.md) to install Node.js, pnpm, dependencies and Chromium. From the repository root, run the following commands.

~~~sh
pnpm test
cd tests/frameworks
npm ci --ignore-scripts
npm test
~~~

## Troubleshooting

For automatic mounting with the default namespace, run this in the affected page’s console. It prints counts and status without article text.

~~~js
console.table({
  entry: typeof window.AssistEntry,
  hosts: document.querySelectorAll('#wza-assist').length,
  markedArticles: document.querySelectorAll('[data-assist-content]').length,
  matchingLocalVoices: window.speechSynthesis?.getVoices()
    .filter(v => v.localService && v.lang.toLowerCase().split(/[-_]/)[0] ===
      (document.documentElement.lang || window.AssistEntry?.locale)?.toLowerCase().split(/[-_]/)[0]).length
})
~~~

| Symptom | Check |
| --- | --- |
| No launcher | If entry is undefined, check the script URL, console and CSP. A function indicates the constructor bundle. If the host exists, check floating, showTag() and whether the panel is expanded |
| No readable content | Clear the selection and inspect the first match for content. Wait for dynamic data and check visibility |
| Only one card plays | Mark the whole list or supply its selector |
| Captions work but speech is silent | Wait for voices to load. If matchingLocalVoices remains zero, install a matching local system voice. Assist does not use network voices |
| Launcher disappears on navigation | Check destination scripts, unexpected destroy() calls, native events and scripts that repeatedly remove the host |
| A dialog moves under zoom | Mount the overlay in a direct body child with data-assist-no-zoom, or disable zoom |
| An upgrade appears unchanged | Check the deployed dist file, cache keys, service workers and CDN. Reload the whole document |

Assist reads the current document’s regular DOM. Check cross-origin frames, closed shadow roots, canvas text and PDF viewers separately. Keep semantic structure, keyboard navigation, image alternatives and contrast in your accessibility plan. Installing a toolbar alone cannot establish compliance.
