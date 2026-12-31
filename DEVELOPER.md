# Developing Assist

**English** · [简体中文](DEVELOPER.zh-CN.md) · [Home](README.md) · [Integration guide](docs/integration.md)

## Build and run

Use Node.js 26.x and pnpm 12.31.0 from the repository root.

~~~sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm test
pnpm start
~~~

Open [the local example](http://127.0.0.1:3000/example/index.html). Run `pnpm build` to generate both standalone UMD bundles. Tests build first and serve the example to Playwright offline. Speech tests use mocks. Verify actual voices and pronunciation on target devices.

## Local package

Run `pnpm run pack:local` at the repository root. It rebuilds and writes a tarball to `release/`. In a consuming project, run `npm install /absolute/path/to/release/biss2006-assist-0.4.0.tgz` using the actual filename printed by the command. The preview inherits the repository version and uses a provisional scope with `private: true`. Tag pushes do not publish to npm.

The [README example](README.md#esm-and-typescript-local-preview) uses the manual ESM entry. For plain JavaScript use `import Assist from '@biss2006/assist'`. Return the cleanup function from React’s `useEffect`, or create the instance in Vue’s `onMounted` and clean up in `onBeforeUnmount`. Pass `nonce` explicitly for style CSP. The module neither reads global options nor sets globals. The generated `dist/assist.mjs` stays out of Git.

`pnpm test` installs the tarball offline and checks server imports, TypeScript NodeNext and Bundler resolution, and browser remounts. Keep the [declarations](types/assist.d.mts) and [consumer test](tests/package.test.mjs) in sync with public API changes.

## Choose one entry point

- [assist-entry.js](dist/assist-entry.js) mounts automatically. Configure `window.AssistOptions` first. The global `AssistEntry` is the instance.
- [assist.js](dist/assist.js) exposes the constructor. Use this when your app owns the mount and unmount lifecycle.

~~~html
<script src="/assets/assist.js"></script>
<script>
  const reader = new AssistEntry({ namespace: 'wza-assist', content: '#article' })
  const unsubscribe = reader.message.subscribe('zoomState', value => console.log(value))
  // On unmount, call unsubscribe() and reader.destroy().
</script>
~~~

Use one instance per document. The namespace doubles as the host ID and storage key. Start with an ASCII letter and use only ASCII letters, digits, underscores and hyphens. Omit `content` for automatic detection. [Mark sensitive regions explicitly](docs/integration.md#article-selection-and-privacy).

## Launcher

Both entry points default to `floating: true`. Existing `#assist-open` and `[data-assist-open]` controls keep working. With `floating: false`, minimizing still exposes the **Reading settings** button. The launcher uses `<namespace>:launcher` in local storage for the docking edge and relative height. Panel placement is independent.

## API

For deferred scripts, call the API from a subsequent deferred script or a DOMContentLoaded listener.

| Method | Effect |
| --- | --- |
| `show()` / `close()` | Expand the panel or exit and restore the page |
| `reset()` / `resetAction()` | Reset reading preferences |
| `destroy()` | Stop speech and remove listeners, styles and the toolbar while retaining saved preferences |
| `setLocale(tag)` | Switch UI and fallback speech language. Pass `auto` to resume detection |
| `routeChanged()` | Stop reading and clear captions on a same-URL view change |
| `message.subscribe(key, fn)` | Listen for changes and return an unsubscribe function |
| `message.unsubscribe(key, fn)` | Remove a listener. Omit fn to remove all listeners for that key |
| `showTag()` | Hide the launcher and let site triggers navigate to same-origin assist-href targets |

Read `state.show`, `state.bigtext` and `state.zoom` for initial values. Subsequent events are `openState` and `bigTextState` (booleans), and `zoomState` (multiplier).

## Migrating older sites

1. Replace the old script. Remove legacy CDN, external voice and cursor references. Keep #assist-open. The original .wza-assist-hide and .qunar-assist-hide classes still hide content while enabled.
2. Assist splits text into sentences without rewriting long-text nodes. Replace code that depends on generated labels or panel internals with public methods. The panel uses Shadow DOM.
3. The first load attempts to migrate the legacy cookie with the same name. Cross-subdomain sharing, ignored page lists, domain and url options are retired. Call showTag() on each redirect page.
4. Coordinate cancellations with other users of the same document’s speechSynthesis queue.

## Site configuration

~~~js
window.AssistOptions = {
  content: '#article',
  shortcuts: false,
  disabled: ['mask', 'pointer']
}
~~~

The constructor accepts the same [options](docs/integration.md#configuration-and-api). Check CSP nonces, data URL cursor support and zoomed overlays before deploying. URL changes clear speech and captions. Call destroy() when a manually managed instance leaves the page. Controls use DOM APIs. See [Trusted Types](docs/integration.md#trusted-types) for the optional loader.

## Frameworks and verification

See [framework recipes](docs/integration.md#frameworks) for installation. The Chromium fixtures exercise Astro 6 ClientRouter navigation, Hexo 8 Markdown and EJS rendering, and React 19 and Vue 3 updates. PJAX tests dispatch native events. They do not cover all themes, jQuery-only plugins, SSR hydration or component libraries.

After installing the root dependencies and Chromium, run the separate fixture suite. The site frameworks stay out of the distributed bundles.

~~~sh
pnpm build
cd tests/frameworks
npm ci --ignore-scripts
npm test
~~~

## Add a language

1. Copy [en.json](src/locales/en.json) to a BCP 47 filename such as `fr.json`. Translate the values, keeping each English key. Set `languageName` to the language’s own name.
2. Import the file in [src/i18n.js](src/i18n.js) and register its translation object in `resources`. The selector uses that registry. Matching tries the full tag, then its primary language, then zh-CN. Speech requires a matching local voice.
3. Add new keys to every catalog. Templates use `data-t` for text, `data-label` for accessible names and `data-title` for titles. Insert translated strings through textContent or attributes. Dynamic prompts use the instance’s t(key). The reader reports keys. Article text and device voice names come from outside the catalogs.
4. Run `pnpm test` to check key format, parity and nonempty values. Check a 320px viewport, keyboard focus, accessible names, missing voice messages and real speech. Run `pnpm build` and commit all four dist files.

Rollup uses i18next at build time to resolve flat static strings. Both bundles embed the compiled catalogs and look up keys locally with a Chinese fallback. Extend the build, runtime and tests before adding interpolation or plural rules. Adding a right-to-left language also requires testing direction, docking and focus order.

## Releases and CI

1. Install dependencies with the frozen lockfile and run `pnpm exec playwright install chromium firefox webkit`.
2. Update the three-part version in package.json. Run `pnpm run test:firefox` and `pnpm run test:webkit`. After bumping the version, run `pnpm run docs:cdn` and commit both READMEs with dist. The script reads an existing local tag when available and uses the build for a new version. Publishing checks both snippets.
3. Run `pnpm run release:local`. After the build and Chromium checks, find both regular and minified entry points, assist-loader.js and manifest.json in `release/v<version>/`. Repeating the command overwrites that local version. Git ignores release/ but tracks dist/.
4. Deploy one entry point. The manifest includes file sizes and SHA-384 integrity strings. Configure CORS for cross-origin scripts using subresource integrity.

[CI](.github/workflows/ci.yml) tests every branch push and pull request with Chromium, Firefox and WebKit. The Chromium job also runs the framework suite. [CI report](.github/workflows/ci-report.yml) updates the matching PR comment. Pushing a tag such as `v0.1.0` starts [Publish](.github/workflows/publish.yml). It checks the tag against package.json, runs the browser suites and publishes all four bundles, the fallback loader and the manifest as GitHub Release assets.

## Release verification and performance budgets

- Run `pnpm build` and commit all four files in dist/. Watch mode only generates readable scripts. CI compares rebuilt bytes with the checkout. Each minified script must fit 100 KiB raw and 32 KiB with Node gzip level 9.
- Each manifest.json files entry lists bytes, gzipBytes, integrity, url and html. Use CDN URLs only after publishing the matching tag. assist.min.js exposes the constructor and requires manual initialization. assist-entry.min.js mounts automatically.
- A separate post-release job downloads and compares all six assets, then checks the JavaScript MIME type, CORS and exact bytes for four jsDelivr URLs. If propagation is delayed, rerun only the failed job later. Keep published tags immutable. Investigate persistent mismatches and cut a new version for fixes.
- Browser tests log synchronous mount and both initial and repeated font adjustment times on 5,000 paragraphs. Timings are diagnostic. The tests require zero font refreshes for article updates at the default scale. Five more adjustments must leave unchanged font markers untouched.
