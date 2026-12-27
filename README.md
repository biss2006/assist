# Assist

**English** · [简体中文](README.zh-CN.md)

A reading toolbar for websites. Visitors can listen to an article, enlarge text, or follow a line with a reading mask. One self-hosted script includes the panel, icons, styles, and English and Simplified Chinese translations. Speech uses local voices on the visitor’s device.

[Integration guide](docs/integration.md) · [Developer guide](DEVELOPER.md) · [Example page](example/index.html) · [Releases](https://github.com/biss2006/assist/releases)

## Quick start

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

## Language and speech

Assist follows `<html lang>`, then the browser language if the attribute is absent. Unsupported languages fall back to Simplified Chinese. Choose a language at the bottom of the panel or set the initial language before loading the script.

~~~html
<script>window.AssistOptions = { locale: 'en' }</script>
<script defer src="/assets/assist-entry.js"></script>
~~~

Switching languages stops speech and selects matching local voices. It leaves article text unchanged. If no matching voice is available, install a system voice or use captions. Assist does not switch to a network voice.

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
