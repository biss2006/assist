# 开发与集成

[English](DEVELOPER.md) · **简体中文** · [首页](README.zh-CN.md) · [接入指南](docs/integration.zh-CN.md)

使用 Node.js 26.x 和 pnpm 12.31.0。

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm test
pnpm start
```

开发地址为 http://127.0.0.1:3000/example/index.html 。单独执行 `pnpm build` 生成两个独立的 UMD 文件。测试会先构建，然后通过 Playwright 离线加载示例页。语音用模拟对象验证，不代表真机播放测试。

## 本地打包

在仓库根目录执行 `pnpm run pack:local`。它会重新构建，并在 `release/` 下生成压缩包。在消费项目运行 `npm install /实际路径/release/biss2006-assist-0.4.0.tgz`，文件名以命令输出为准。当前沿用仓库版本号，包名是暂定的，保留了 `private: true`。推送标签不会发布 npm 包。

[README 示例](README.zh-CN.md#esm-与-typescript本地预览)使用手动挂载的 ESM 入口。纯 JavaScript 项目只需 `import Assist from '@biss2006/assist'`。React 在 `useEffect` 中返回清理函数，Vue 在 `onMounted` 中创建实例并在 `onBeforeUnmount` 中清理。启用样式 CSP 时请显式传入 `nonce`。模块不读取全局配置，不写入全局变量。构建时生成的 `dist/assist.mjs` 无需提交。

`pnpm test` 会离线安装真实压缩包，验证服务端导入、TypeScript 的 NodeNext 和 Bundler 两种解析模式，以及浏览器端重复挂载。修改公开 API 时同步更新 [类型声明](types/assist.d.mts) 和 [消费测试](tests/package.test.mjs)。

## 选择一个入口

- assist-entry.js 自动挂载，浏览器全局 AssistEntry 是实例。加载脚本前可设置 window.AssistOptions。
- assist.js 提供构造函数，适合在 SPA 挂载和卸载时管理实例。不要同时引入两个文件。

```html
<script src="/assets/assist.js"></script>
<script>
  const reader = new AssistEntry({ namespace: 'wza-assist', content: '#article' })
  const unsubscribe = reader.message.subscribe('zoomState', value => console.log(value))
  // 离开页面时调用 unsubscribe() 和 reader.destroy()
</script>
```

namespace 必须以英文字母开头，仅包含字母、数字、下划线、连字符。它也是容器 ID 和存储键。content 为可选的正文 CSS 选择器，省略时自动识别。每页挂载一个实例。若正文不存在会提示没有可朗读的内容，业务页应标记私密区域。

## 悬浮入口

自动挂载和构造函数均支持 `floating`，默认值为 `true`。已有的 #assist-open 和 [data-assist-open] 可与悬浮球同时使用。传入 `new AssistEntry({ floating: false })` 可关闭悬浮球，收起后仍显示原有的「阅读设置」按钮。调用 showTag() 后隐藏悬浮球，使用带 assist-href 的网站入口跳转。

悬浮球在 localStorage 的 `<namespace>:launcher` 中保存停靠边和可用高度比例。窗口大小变化时位置随之调整。面板的拖动和左右停靠设置独立生效。

## 接口

| 调用 | 作用 |
| --- | --- |
| show() / close() | 展开 / 退出并恢复样式 |
| reset() / resetAction() | 恢复默认偏好 |
| destroy() | 移除面板、页面样式和监听，停止朗读，保留偏好 |
| message.subscribe(key, fn) | 监听变化，返回取消订阅函数 |
| message.unsubscribe(key, fn) | 取消指定订阅，省略 fn 清除此事件的全部订阅 |
| setLocale(tag) | 切换界面与未标注文本的默认朗读语言，传入 `auto` 恢复自动选择 |
| routeChanged() | 停止朗读并清空旧字幕 |
| showTag() | 当前页作为跳转页，点击入口时打开同源的 assist-href 目标 |

事件包括 openState 和 bigTextState（布尔值）、zoomState（缩放倍数）。若脚本使用 defer，请在它之后的 defer 脚本或 DOMContentLoaded 中调用 API。订阅后如需读取当前值，使用实例的 state.show、state.bigtext 和 state.zoom。

## 从旧版迁移

1. 替换旧脚本，去掉旧 CDN、外部语音配置和 cur 文件引用。原先绑定的 #assist-open 保留。旧的 .wza-assist-hide 和 .qunar-assist-hide 仍在开启时隐藏。
2. 不再改写 long-text 节点，正文朗读自动分句。原先依赖生成 label 的代码需调整。原有工具条内部 DOM 已改为 Shadow DOM，请使用公开方法。
3. 首次加载尝试迁移同名旧 Cookie。跨子域共享和旧的忽略页列表不再使用，跳转页请每次调用 showTag()。旧 domain 和 url 配置无效。
4. 插件使用当前文档的语音合成队列。站点若也使用 speechSynthesis，请协调停止操作，避免 cancel() 打断其他朗读。

## 业务网站

加载脚本前可设置以下选项。使用构造函数时也可传入同样的对象。

```js
window.AssistOptions = {
  content: '#article',
  shortcuts: false,
  disabled: ['mask', 'pointer']
}
```

- shortcuts 默认开启，设为 false 禁用全局 Esc 和 Alt + Shift + A。
- disabled 可列出 read（含指读）、hover、bigtext、zoom、font、contrast、mask、pointer、spacing、cursor、motion、links、left。仅用于界面功能配置。
- 使用 CSP 时可传入服务端当次响应生成的 nonce。默认读取当前脚本的 nonce，需与 style-src 匹配。光标需允许 data: 图片。面板使用 DOM API 创建控件。强制 Trusted Types 时请参阅[接入说明](docs/integration.zh-CN.md#trusted-types)。
- 页面缩放按 body 的直接子元素设置。固定浮层可在对应直接子元素加 data-assist-no-zoom。dialog、模态对话框和 .el-overlay 默认跳过，嵌套在缩放容器内的元素仍会受父级影响。
- URL 变化会停止朗读并清空字幕。URL 不变的视图切换可在路由钩子调用实例的 routeChanged()。卸载时仍需调用 destroy()。

## 本地发布

1. 执行 `pnpm install --frozen-lockfile` 和 `pnpm exec playwright install chromium firefox webkit`。
2. 更新 package.json 的三段式版本号，执行 `pnpm run test:firefox` 和 `pnpm run test:webkit` 复测。 更新版本号后执行 `pnpm run docs:cdn`，将两份 README 和 dist 一起提交。已有本地标签时脚本读取该标签中的文件，新版本使用本地构建。发布前会校验示例。
3. 执行 `pnpm run release:local`。构建及 Chromium 回归测试完成后，在 release/v版本号/ 生成两个入口的普通版与压缩版、assist-loader.js 和 manifest.json。重复执行将覆盖相同版本的本地文件。
4. 选择一个入口复制到自己的静态目录。manifest.json 包含字节数和 SHA-384 完整性值，供核对部署文件。使用 SRI 时将对应的 integrity 值填入 script 标签，跨域使用还需配置 CORS。

release/ 已忽略，不会自动上传。仓库中的 dist/ 与源码一同提交。

## GitHub Actions

- 推送到任意分支或创建、更新 Pull Request 时运行 CI，分别执行 Chromium、Firefox 和 WebKit（对应 Safari 内核）回归测试。本地可用 `pnpm run test:webkit` 复测。
- 推送形如 `v0.1.0` 的标签时运行 Publish：校验标签与 package.json 版本一致，完成三套浏览器测试后生成产物，并以 GitHub Release 形式发布四个脚本、回退加载器和 manifest.json。标签必须带 `v` 前缀。

## 框架接入与验证范围

- **Astro** 将脚本放到 `public/assist-entry.js`，公共布局中使用 `<script is:inline defer src="/assist-entry.js"></script>`。部署在子路径时请加上站点前缀。已用 Astro 6 ClientRouter 验证前进、返回、脚本重复执行和字体恢复。
- **Hexo** 将脚本放在 `source/js/assist-entry.js`，EJS 布局中使用 `<script defer src="<%- url_for('/js/assist-entry.js') %>"></script>`。已用 Hexo 8 和 EJS 渲染 Markdown 验证正文朗读。PJAX 测试使用原生 document 事件模拟，未覆盖所有主题或仅由 jQuery 分发的事件。
- **React 和 Vue** 建议将自动入口放在应用根节点外。已验证 React 19 和 Vue 3 组件更新、字号放大及退出恢复。手动创建实例的应用仍应在卸载时调用 destroy()。未覆盖 SSR 水合或所有组件库。

重复执行自动入口会返回原实例，保留首次配置和事件订阅。工具条监测 html、head、body 下的直接子节点变化，重新挂载被移除的宿主或样式。监听 astro:before-swap 和 pjax:send 停止旧朗读，在 astro:page-load、pjax:end 和 pjax:complete 后重新检查入口。主动 destroy() 会关闭恢复机制。

选区优先于正文。配置 `content` 后只查找该选择器的首个匹配元素，选择器无效、未匹配或目标不可读时停止。省略时依次查找以下各组中首个可见且未被排除的容器。

1. `[data-assist-content]`
2. `.post-content, .post-body, .entry-content, .vp-doc, .theme-doc-markdown, .markdown-body, [itemprop="articleBody"]`
3. `main, [role="main"], article`

自动模式略过导航、侧栏、#comments、.comments-area 和 [data-assist-skip]。不会回退到整个 body。使用自定义选择器或选区时仍保留私密区域过滤。

### 本地框架测试

在仓库根目录安装项目依赖和 Chromium 后执行以下命令。框架依赖仅用于测试站点，不进入工具条包。

```sh
pnpm build
cd tests/frameworks
npm ci --ignore-scripts
npm test
```

## 新增语言包

Rollup 在构建时通过 i18next 解析扁平的静态语言资源。两个 UMD 入口各自包含编译后的字典，运行时按键查找并回退至中文。新增带插值或复数规则的消息前需要扩展构建和运行时，并补充测试。业务模块使用英文语义键。站点正文、系统提供的声音名称和测试样例不属于工具条翻译内容。

1. 复制 [en.json](src/locales/en.json) 为对应 BCP 47 标签的 JSON 文件，例如 fr.json。保留所有键名，翻译值。languageName 使用该语言自己的名称，便于用户识别。
2. 在 [src/i18n.js](src/i18n.js) 导入并注册到 resources。优先完整标签匹配，再按主语言匹配，最后回退到 zh-CN。语言菜单由注册表生成。工具条只在本地寻找匹配语种的声音。
3. 新增界面文案时同时更新所有语言包。模板用 data-t、data-label、data-title 分别指定文本、aria-label 和 title。翻译通过 textContent 或属性写入，避免将翻译当成 HTML。动态提示使用实例的 t(key)，朗读模块只上报键名。
4. 执行 pnpm test。资源测试检查键名、键集合和空值。再用目标语言检查 320px 窄屏、键盘焦点、辅助名称、语音缺失提示和实际设备发音。运行 pnpm build 后同时提交 dist 四份产物。

当前内置语言采用从左到右的布局。添加从右到左的语言还需适配方向、停靠和焦点顺序。

## 发布校验与性能预算

- 使用生产构建命令 `pnpm build`，把 dist/ 下四个文件一并提交。开发监听模式只生成普通版。CI 将重建结果与当前提交逐字节比对。两个压缩脚本各自上限为 100 KiB，使用 Node gzip 级别 9 时各自上限为 32 KiB。
- manifest.json 的 files 记录每个入口的 bytes、gzipBytes、integrity、url 和 html。仅在对应标签发布后使用 CDN 地址。手动构造入口 assist.min.js 需要自行创建实例。自动入口 assist-entry.min.js 会自行挂载。
- 发布后独立任务下载并比对六个附件，核对 jsDelivr 四个脚本的响应类型、跨域许可及内容。若 CDN 尚未同步，等待后仅重跑失败任务。不要移动已发布标签。若字节确实不一致，应检查构建并发布新版本。
- 浏览器测试在 5000 个段落上记录构造、首次调整字号和连续调整五次的同步耗时，检查默认状态下更新正文不会触发字号重算，连续调整时不会重复写入未变化的字号标记。耗时受硬件影响，仅作参考。
