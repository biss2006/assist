# Assist

**English** · [简体中文](README.zh-CN.md)

A reading toolbar for websites. Visitors can listen to an article, enlarge text, or follow a line with a reading mask. One self-hosted script includes the panel, icons, styles, and English and Simplified Chinese translations. Speech uses local voices on the visitor’s device.

[Integration guide](docs/integration.md) · [Developer guide](DEVELOPER.md) · [Example page](example/index.html) · [Releases](https://github.com/biss2006/assist/releases)

## Quick start

### jsDelivr

Add this to the shared layout to mount the floating button automatically. Use one entry per page. This example pins a minified release.

<!-- assist-cdn -->
~~~html
<script defer src="https://cdn.jsdelivr.net/gh/biss2006/assist@v0.4.0/dist/assist-entry.min.js"
  integrity="sha384-vtmcbk7Ixmo70P/KFLD+bV+buDSe+9ao6dr4678xQnaXQfQE607u2LOLCtxXDXkA"
  crossorigin="anonymous"></script>
~~~
<!-- /assist-cdn -->

jsDelivr serves files from the Git tag. Update the URL and integrity together. Avoid pairing a fixed hash with @latest or a branch. For [releases](https://github.com/biss2006/assist/releases) with minified assets, copy the snippet in the release notes.

### ESM and TypeScript (local preview)

The package is not published on npm yet. [Install a local tarball](DEVELOPER.md#local-package) first. Importing creates no UI. Call this function on the client and run its returned cleanup function on unmount. Provide an element with ID `article` or omit `content` for automatic detection. Use only one entry per page.

~~~ts
import Assist, { type AssistOptions } from '@biss2006/assist'

export function mountToolbar() {
  const options: AssistOptions = { locale: 'auto', content: '#article' }
  const toolbar = new Assist(options)
  return () => toolbar.destroy()
}
~~~

### Self-hosting

Copy [assist-entry.js](dist/assist-entry.js) to your site’s `/assets/` directory and add this line to your shared layout.

~~~html
<script defer src="/assets/assist-entry.js"></script>
~~~

Open the floating button on the right, increase **Font size**, then select **Minimize**. The text stays enlarged. **Exit** restores the original page styles.

| Launch from | Setup |
| --- | --- |
| Floating button | Use the script above |
| Floating button and site navigation | Add `<button type="button" data-assist-open>Reading tools</button>` |
| Site navigation only | Keep the site button and set `window.AssistOptions = { floating: false }` before loading the script |

The legacy `#assist-open` trigger still works. Use native buttons for dynamically inserted controls. To try the toolbar locally, open [example/index.html](example/index.html) in a checkout.

### Optional local fallback

When a release includes assist-loader.js and assist-entry.min.js, host both from the same release under /assets/. Set options first and load only this script.

~~~html
<script defer src="/assets/assist-loader.js"></script>
~~~

The loader requests the CDN script asynchronously. On load or integrity failure it tries the same-origin copy once with the same SHA-384 hash. Runtime exceptions do not trigger fallback. Self-host the entry directly for predictable execution order or to avoid third-party requests.

## Choose what gets read

A selection takes priority. Otherwise Assist looks for a marked article, common CMS containers, then `main`, `[role="main"]` or `article`. On a page with several posts, mark the container visitors should hear.

~~~html
<article data-assist-content>
  <p>The tide is coming in.</p>
  <section data-assist-skip>Related stories</section>
  <section data-assist-private>Account details</section>
</article>
~~~

**Use `data-assist-private` for sensitive content.** It excludes that region from Assist speech and captions. `data-assist-skip` only affects automatic article reading. Review copies and accessible labels too. These markers do not control access to data.

## Reading controls

| Task | How |
| --- | --- |
| Open or exit | Press **Alt + Shift + A**. **Esc** exits when the page does not need it. |
| Move the launcher | Drag it to either edge, or focus it and use the arrow keys. |
| Listen | Read a selection or article, pause, replay a sentence, change speed, or follow the text as it scrolls. |
| Read without sound | Turn on captions and point to text or focus it with the keyboard. |
| Adjust the page | Change zoom, spacing or contrast. Highlight links, reduce motion, or use a larger cursor, crosshairs or a reading mask. |

Reading preferences use same-origin local storage. Reloading an enabled page restores the minimized toolbar. Exiting resets reading preferences and keeps the launcher position.

### Paragraph navigation

Article playback shows the current paragraph and total. Open **Reading and speech** to move between paragraphs or start at the first visible paragraph. Selections and hover do not change your article position.

**Remember position in this tab** is off by default. Enable it and choose **Read from saved paragraph** after reloading the same page. Turn it off or reset to clear the record.

## Language and speech

Assist follows `<html lang>`, then the browser language if the attribute is absent. Unsupported languages fall back to Simplified Chinese. Choose a language at the bottom of the panel or set the initial language before loading the script.

~~~html
<script>window.AssistOptions = { locale: 'en' }</script>
<script defer src="/assets/assist-entry.js"></script>
~~~

Switching the interface language stops speech. Assist uses the nearest `lang` for speech and falls back to the interface language for unmarked text. It leaves article text unchanged. If no matching voice is available, install a system voice or use captions. Assist does not switch to a network voice.

## Documentation

| Topic | English | 简体中文 |
| --- | --- | --- |
| Accessibility tests and manual review | [Accessibility](docs/accessibility.md) | [无障碍声明](docs/accessibility.zh-CN.md) |
| Setup, privacy and troubleshooting | [Integration guide](docs/integration.md) | [接入与排错](docs/integration.zh-CN.md) |
| Astro, Hexo, WordPress, React and Vue | [Framework examples](docs/integration.md#frameworks) | [框架示例](docs/integration.zh-CN.md#框架接入) |
| Configuration and API | [Options and API](docs/integration.md#configuration-and-api) | [配置与接口](docs/integration.zh-CN.md#配置与接口) |
| Development, tests and releases | [Developer guide](DEVELOPER.md) | [开发指南](DEVELOPER.zh-CN.md) |
| Translation contributions | [Add a language](DEVELOPER.md#add-a-language) | [新增语言包](DEVELOPER.zh-CN.md#新增语言包) |

Assist targets modern browsers with Shadow DOM. Test menus, dialogs and layouts with zoom and contrast enabled. Keep semantic markup, keyboard access and screen reader testing in your accessibility plan.

MIT · Based on [muzihuaner/assist](https://github.com/muzihuaner/assist) by 墨子.
