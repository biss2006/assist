# Assist 网站接入与兼容性指南

[English](integration.md) · **简体中文** · [首页](../README.zh-CN.md) · [开发指南](../DEVELOPER.zh-CN.md)

适用于本分支的 [Assist 构建产物](../dist/)。如果你维护博客主题、CMS 或单页应用，建议先选一篇公开文章跑通入口和朗读，再验证列表页、登录页及站内跳转。

[快速接入](#快速接入) · [工作原理](#工作原理) · [正文与隐私](#正文与隐私) · [框架接入](#框架接入) · [配置与接口](#配置与接口) · [上线检查](#上线检查) · [故障排查](#故障排查)

## 快速接入

复制 [assist-entry.js](../dist/assist-entry.js) 到网站静态目录。在公共布局的 head 里加载它。路径以网站实际公开地址为准。图标和样式已经打包，生产网站无需安装本项目的开发依赖。

~~~html
<script defer src="/assets/assist-entry.js"></script>
~~~

| 希望呈现的入口 | 操作 |
| --- | --- |
| 仅悬浮球 | 使用上面一行即可 |
| 悬浮球和网站按钮 | 再添加带 data-assist-open 的按钮，见下例 |
| 仅网站按钮 | 保留按钮，在脚本加载前设置 window.AssistOptions = { floating: false } |

### 用一篇文章验收

将下例保存为测试页，通过同一站点的 HTTP 服务打开。脚本放在上面指定的路径。

~~~html
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>阅读工具条验收页</title>
  <script defer src="/assets/assist-entry.js"></script>
</head>
<body>
  <nav><button type="button" data-assist-open>无障碍阅读</button></nav>
  <main>
    <article data-assist-content>
      <h1>海边散步。</h1>
      <p>沿着海岸往前走。</p>
      <section data-assist-skip>相关推荐</section>
      <section data-assist-private>仅用于隐私测试的示例文字</section>
    </article>
  </main>
</body>
</html>
~~~

1. 首次访问，右侧有悬浮球。导航按钮和悬浮球都应打开同一块面板。
2. 放大字号并收起，正文保持放大。重新展开并退出，字号恢复。拖动悬浮球到左侧，刷新后检查停靠位置。
3. 清除选区，点击「朗读选区或正文」。有本地中文语音时，应听到「海边散步。沿着海岸往前走。」。再选中「相关推荐」并朗读，验证选区优先。私密区即使被选中也不应读出。
4. 用 Tab 聚焦悬浮球，方向键移动，Enter 或空格展开。默认 Alt + Shift + A 切换开关。Esc 退出，部分表单和弹窗会优先处理 Esc。

若只需要一个自定义入口，也可用 id="assist-open"。多个入口使用 data-assist-open，避免重复 ID。推荐原生 button，尤其是通过脚本动态插入的入口。

## 工作原理

浏览器在当前文档里操作已经渲染的 DOM。静态站点、服务端渲染站点和客户端应用可以加载同一个脚本，接入效果主要取决于正文结构和页面更新方式。

| 阶段 | 内部行为 | 对使用者的影响 |
| --- | --- | --- |
| [初始化](../src/assist-entry.js) | 自动入口创建实例，必要时等待 DOMContentLoaded。同一窗口重复执行时复用实例 | 首次加载前完成配置。站内跳转不需要重复创建 |
| [挂载](../src/assist.js) | body 中添加宿主，工具条放入 Shadow DOM | 主题 CSS 通常不会直接匹配面板内部按钮。页面正文仍会受增强样式影响 |
| [视觉增强](../src/effects.js) | 向 head 插入样式。页面缩放作用于 body 直接子元素，字号放大以原计算字号为基准 | 字号放大与整页缩放的排版结果不同。开启字体增强后，DOM 结构变化可能触发全页字号重新测量 |
| [朗读](../src/reader.js) | 朗读开始时索引段落，按需分句，记录高亮范围，选用浏览器标记为本地的同语种语音 | 系统语音、CSS 高亮与大字幕的可用性各自独立。语音合成队列与同页其他功能共享 |
| [页面恢复](../src/navigation.js) | 监测 html、head、body 的直接子节点变化，尝试恢复被移除的宿主和样式 | 同一文档内保留实例、偏好和订阅。主动 destroy() 后停止恢复 |

### 页面切换

**整页刷新**会建立新文档。每个目标页面都要引入脚本。启用状态和阅读偏好按同源、同 namespace 保存，刷新后以收起状态恢复。业务脚本需要重新注册订阅。

**局部导航**通常保留原文档。工具条监听 popstate、hashchange、pagehide 和可用的 Navigation API。不支持该 API 时还会定期检查 URL。发现路由变化后停止旧朗读、清空字幕。

| document 上的原生事件 | 工具条处理 |
| --- | --- |
| astro:before-swap、pjax:send | 停止旧朗读、清空字幕 |
| astro:page-load、pjax:end、pjax:complete | 检查挂载状态并重新处理旧式入口 |

如果文章切换不改 URL，且主题仅通过 jQuery 分发内部事件，可在主题自己的切换回调中桥接原生事件。仅在确认主题没有分发这些原生事件时使用，避免重复执行。

~~~js
// 在主题开始替换文章之前调用
function beforeArticleSwap() {
  document.dispatchEvent(new Event('pjax:send'))
}

// 在主题完成 DOM 更新之后调用
function afterArticleSwap() {
  document.dispatchEvent(new Event('pjax:end'))
}
~~~

## 正文与隐私

### 朗读范围

1. 有非折叠选区时先读选区，即使它位于正文容器外。私密过滤仍生效。
2. 没有选区且配置了 `content` 时，使用 document.querySelector 的第一个匹配项。选择器无效、没有匹配或首项隐藏时会停止并提示。逗号分隔的选择器按文档顺序匹配。
3. 省略 `content` 时，按下表逐组查找。每组按文档顺序选取首个可见且未被排除的容器。找不到时不会改读整个 body。

| 优先级 | 自动候选 |
| --- | --- |
| 1 | `[data-assist-content]` |
| 2 | `.post-content, .post-body, .entry-content, .vp-doc, .theme-doc-markdown, .markdown-body, [itemprop="articleBody"]` |
| 3 | `main, [role="main"], article` |

自动识别略过 nav、aside、导航与辅助区域角色、#comments、.comments-area 和带 data-assist-skip 的区域。列表页若只读第一张卡片，可将 data-assist-content 放在整个列表上。详情页可放在单篇文章上。每页建议只标记一个首选容器。

| 标记 | 用途 | 边界 |
| --- | --- | --- |
| data-assist-content | 指定自动识别的首选正文 | 选区和显式 content 优先 |
| data-assist-skip | 自动读正文时排除推荐、广告等 | 不限制手动选区、指读或显式 content |
| data-assist-private | 从工具条朗读、指读和大字幕中排除区域 | 其他位置的副本、父节点 aria-label、title、图片 alt 需另行检查 |
| data-assist-no-zoom | 排除页面缩放 | 仅作用于 body 直接子元素，无法抵消父元素缩放，也不关闭其他增强样式 |

私密标记仅约束本工具。访问控制和脱敏仍由业务系统负责。用虚构数据验证，避免将真实个人信息放进日志、截图和测试用例。

朗读、选区、指读和字幕都会跳过 `inert` 区域、未打开的 dialog 和折叠的 details 正文。关闭的 details 只保留首个直接子 summary 及其内容。下一句开始前会重新核对节点状态。已经交给系统发音的当前句无法撤回，敏感区域请在播放前标记。

## 框架接入

### Astro

将文件放在 `public/assist-entry.js`。公共布局中用 is:inline 保留静态脚本，部署在子目录时使用 Astro 的 base。下例假设 slot 内容为整篇文章。

~~~astro
---
const base = import.meta.env.BASE_URL.replace(/\/$/, '')
---
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <script is:inline defer src={base + '/assist-entry.js'}></script>
  </head>
  <body>
    <main data-assist-content><slot /></main>
  </body>
</html>
~~~

已有 ClientRouter 时保留原路由配置。无需为了工具条引入路由器或强制重复执行脚本。打开字号放大，再进入第二篇文章并返回，确认宿主只有一个、字号仍放大、朗读指向当前页面。参见[跳转测试页](../tests/frameworks/src/pages/next.astro)。

### Hexo

将文件放在 `source/js/assist-entry.js`。在 EJS 主题公共布局的结束 body 标签之前引入。优先使用主题提供的自定义脚本入口，降低主题升级时的冲突风险。

~~~ejs
<script defer src="<%- url_for('/js/assist-entry.js') %>"></script>
~~~

文章模板可沿用 .post-body 或 .post-content。如果主题将广告、评论也放在该容器内，建议收窄范围。

~~~ejs
<article>
  <h1><%= page.title %></h1>
  <div data-assist-content><%- page.content %></div>
</article>
~~~

此例只自动朗读正文。需要朗读标题时，将标记移到 article。保留 UTF-8 声明，重新生成静态文件，检查生成页面的脚本地址是否包含正确的站点前缀。启用 PJAX 的主题还需验证局部跳转。参见[测试主题](../tests/frameworks/themes/test/layout/page.ejs)。

### WordPress 与其他服务端 CMS

以下为 WordPress 接入建议，尚未在真实 WordPress 站点验证。将脚本放进当前主题的 assets 目录，在子主题 functions.php 的 PHP 代码中注册前台脚本。主题需要正常调用 wp_footer()。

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

检查文章页是否有 .entry-content。对于 Typecho、Halo、Hugo 等系统，先定位公共布局，再使用对应的静态资源 URL 帮助函数引入脚本。刷新页面缓存后检查最终 HTML，确认脚本标签没有被转义为正文。

### React、Vue 与服务端渲染

全站启用时，建议在应用根节点外的公共 HTML 模板加载自动入口。朗读时会查询当前 DOM，各路由可在模板里标记自己的正文。

仅部分页面需要工具条时，可改用 [assist.js](../dist/assist.js)。确保在组件挂载前加载，且不要同时引入 assist-entry.js。

~~~html
<script src="/assets/assist.js"></script>
~~~

React 客户端组件示例。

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

Vue 3 页面组件示例。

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

两例均假定页面提供 id="article"。每页只保留一个负责实例的组件。使用 Next.js 或 Nuxt 异步加载器时，须等脚本加载成功后再实例化。服务端渲染期间不要访问 window。上述手动生命周期示例属于接入建议，自动化测试覆盖的是 React 和 Vue 动态内容与自动入口的配合。

## 配置与接口

选择一种加载方式。自动入口读取 window.AssistOptions，绑定后 window.AssistEntry 是实例。手动入口导出构造函数，将同样的配置对象传给 new window.AssistEntry(options)。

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

上述示例固定读取 #article。若不同页面使用不同正文结构，删掉 content 选项，改用模板标记。

| 参数 | 默认值 | 使用说明 |
| --- | --- | --- |
| locale | auto | 初始语言，可选 zh-CN、en 或 auto，支持同语种地区标签 |
| namespace | wza-assist | 宿主 ID 和偏好存储键。以英文字母开头，后续只含英文字母、数字、下划线或连字符，避免与页面 ID 重名 |
| content | 自动识别 | 正文 CSS 选择器。不要传空字符串来表示自动 |
| floating | true | false 隐藏常驻悬浮球，收起时仍保留「阅读设置」按钮 |
| shortcuts | true | false 关闭全局 Esc 和 Alt + Shift + A |
| disabled | 空数组 | 隐藏指定功能。可选 read、hover、bigtext、zoom、font、contrast、mask、pointer、spacing、cursor、motion、links、left。read 同时禁用指读 |
| nonce | 当前脚本的 nonce（可用时） | 传给动态添加的样式。手动延迟实例化时建议显式传入 |

### 语言选择

- `auto` 先读取 html 的 lang。缺省时使用 navigator.language。页面动态修改 lang 时会重新匹配，适用于多语言 SPA 跳转。
- `en-US` 和 `en-GB` 使用英文资源。`zh`、`zh-Hans` 和其他中文地区标签目前统一使用简体中文资源。无法识别的标签回退到 zh-CN。
- 用户可在面板底部选择语言。手动选择优先于自动检测，只影响当前实例。整页刷新后重新读取初始配置。站点若要记住访客语言，可将站点自身的语言偏好传入 locale。
- 实际语言变化时，工具条停止旧语音、清空旧字幕、重新选择本地语音，并保留当前面板状态和显示偏好。不会修改网站 lang，也不会翻译页面内容。没有匹配的本地语音时显示安装提示，不回退到网络语音。

正文、选区和指读按最近的 `lang` 标记分段，含页面根元素。缺省、空值或无效标签使用界面语言，不自动猜测文字语种。首选本地声音只用于匹配的语种，否则先选相同地区，再选同语种本地声音。缺少对应声音会停止，请安装系统语音后重试。例如：

~~~html
<p lang="zh-CN">欢迎阅读。<span lang="en-GB">Welcome.</span></p>
~~~

自动入口初始化后可直接调用以下接口。使用手动入口时，在创建的实例上调用相同方法。

~~~js
const tools = window.AssistEntry
tools.setLocale('en')
console.log(tools.locale) // en
tools.setLocale('auto')
~~~

### 控制面板和监听状态

使用 defer 加载自动入口时，可在后续 defer 脚本中操作实例，或在 DOMContentLoaded 后调用。

~~~js
document.addEventListener('DOMContentLoaded', () => {
  const tools = window.AssistEntry
  const button = document.querySelector('[data-assist-open]')
  if (!button) return
  const update = enabled => button.classList.toggle('reading-enabled', enabled)
  update(tools.state.show)
  const unsubscribe = tools.message.subscribe('openState', update)
  // 如果应用会在同一文档里移除这个按钮，在组件卸载时调用 unsubscribe()
})
~~~

openState 表示阅读功能是否启用，收起面板后仍为 true。zoomState 是缩放倍数，bigTextState 是大字幕开关。订阅后需要初值时直接读取 state.show、state.zoom、state.bigtext。不要直接修改 state 来更新界面。

| 调用 | 预期结果 |
| --- | --- |
| show() | 启用并展开面板 |
| reset() | 恢复阅读默认值，保留当前启用状态 |
| close() | 退出并重置阅读偏好，恢复页面样式 |
| destroy() | 停止、移除面板与监听，保留已保存偏好。需要再次使用时重新初始化 |
| setLocale(tag) | 切换界面与未标注文本的默认朗读语言，传入 `auto` 恢复自动选择 |
| routeChanged() | 停止朗读并清空旧字幕 |
| showTag() | 用于跳转页，隐藏悬浮球，点击带 assist-href 的网站入口跳往同源 HTTP(S) 地址。目标页面也须加载脚本 |

阅读偏好保存在 localStorage 的 namespace 键中。悬浮球停靠边和相对高度单独保存在 `<namespace>:launcher`。浏览器阻止存储时，仅当前页面生效。跨协议、域名或端口不会共享同一份 localStorage。

### 朗读位置和隐私

- 正文开始朗读时索引可读块。标题、段落、列表项和换行可形成段落边界，内联语言变化只影响分句。每次开始朗读都会重建索引。文章结构改变后，段号可能对应不同内容。
- 「从当前可见段落朗读」从第一个与视口相交的正文块开头播放。没有可见正文时会给出提示。段落跳转从目标段的开头播放。选区和指读不使用正文导航。
- 「在此标签页记住进度」由用户主动开启。每个命名空间仅在 sessionStorage 的 `<namespace>:bookmark` 下保留一个位置，包含完整网址（含查询参数和片段）的 SHA-256 摘要和从零开始的段落序号。摘要用于区分页面，不能保证网址匿名。不会保存正文、选区或明文网址。
- 退出面板会保留已开启的记忆。读完会清除位置。关闭记忆或重置会删除记录。切换页面不会自动播放。需要安全上下文和可用的会话存储，无法保存时仍可朗读。

### 移动端和固定导航栏

面板、悬浮球和字幕默认避开浏览器报告的安全区域。若网站有固定顶栏或底部导航，在站点样式表中按需预留空间。下例适用于高 56px 的顶栏和高 72px 的底栏。

~~~css
@media (max-width: 600px) {
  :root { --assist-top: 56px; --assist-bottom: 72px; }
}
~~~

侧栏可使用 `--assist-left` 和 `--assist-right`。每侧取自定义距离和系统安全区域的较大值，距离从视口边缘计算。请给控件留足空间，横竖屏均需复测。阅读遮罩和指示线仍以完整视口定位。

悬浮球与页面键盘焦点部分重叠时会临时让开，不覆盖用户保存的位置。工具条面板跟随系统浅色或深色偏好，网页配色和字幕主题仍由用户单独控制。

### CSP 与加载器

使用带 nonce 的 CSP 时，由服务端为每次响应生成随机值，将同一值写入脚本标签以及响应头中适用的 script-src 和 style-src 策略。下方占位符必须由服务端替换。

~~~html
<script defer nonce="{{nonce}}" src="/assets/assist-loader.js"></script>
~~~

加载器会把 nonce 传递给 CDN 脚本和本地回退脚本，自动入口再传递给动态样式。回退需部署同一版本的 /assets/assist-entry.min.js。此方案适用于提供加载器的版本。

### Trusted Types

本次更新的两个入口使用 DOM API 构建界面。若策略包含 `require-trusted-types-for 'script'; trusted-types 'none'`，在网页静态 HTML 中直接引用入口文件。脚本和样式仍需符合站点 CSP。此说明不适用于旧版 v0.2.0。

仅可选的 assist-loader.js 需要动态设置脚本地址。若站点允许名为 site-loader 的策略，可在站点初始化脚本中执行下例一次，再加载加载器。将 VERSION 替换为当前发布的三段式版本号，并核对完整 CDN 地址与发布清单一致。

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

加载器通过 window.AssistOptions.scriptURLPolicy 请求受信任的脚本地址。请保留 SRI 校验，避免使用接受任意地址的默认策略。若站点不允许创建策略，请使用静态入口。

## 上线检查

- [ ] 检查首页、文章页、列表页实际请求的脚本地址，确认响应是 JavaScript，且每个文档只使用一种入口。
- [ ] 测试桌面和窄屏。移动悬浮球、放大字号、缩放页面，打开站内菜单、登录框和固定弹窗，确认关闭按钮仍可触达。
- [ ] 开启高对比度后检查链接、选中项、禁用按钮与图标。大范围颜色覆盖可能削弱组件原有的状态区分。
- [ ] 正文、手动选区、指读和大字幕分别测试。检查账号区、订单摘要、图片替代文本和折叠内容。
- [ ] 朗读中跳转到新文章，再返回、刷新、退出。确认旧朗读停止，页面只有一个入口宿主，退出后站点样式恢复。
- [ ] 在目标设备上实际试听本地语音。网站若也使用 speechSynthesis，应协调停止操作，否则取消队列可能中断同一文档中的其他朗读。
- [ ] CSP 站点应由服务端为当次响应生成 nonce 并匹配脚本和样式策略。大鼠标需要允许 data: 图片。强制 Trusted Types 的站点需单独验证。不要为接入而关闭整站安全策略。

### 自动化验证范围

| 场景 | 现有覆盖 | 仍需站点验证 |
| --- | --- | --- |
| 通用浏览器 | Chromium、Firefox、WebKit 的[浏览器回归](../tests/browser.test.mjs) | 真机触控、系统语音、读屏软件 |
| Astro 6 | Chromium 中的 ClientRouter 跳转、返回、脚本重复执行、字号恢复 | 自定义路由、视图过渡、特殊缓存策略 |
| Hexo 8 | Chromium 中的 Markdown、EJS 和正文识别 | 各主题真实 PJAX 插件及脚本加载顺序 |
| React 19、Vue 3 | Chromium 中组件更新、字号放大与退出恢复 | 服务端水合、弹窗组件库及虚拟列表 |

[框架测试代码](../tests/frameworks/integration.mjs)使用模拟语音。按[开发说明](../DEVELOPER.zh-CN.md)安装 Node.js、pnpm、项目依赖和 Chromium 后，从仓库根目录执行以下命令。框架依赖仅安装在测试目录。

~~~sh
pnpm test
cd tests/frameworks
npm ci --ignore-scripts
npm test
~~~

## 故障排查

在出现问题的页面打开开发者工具。下面的命令适用于默认 namespace，只输出状态和计数。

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

| 现象 | 排查顺序 |
| --- | --- |
| 看不到入口 | entry 为 undefined 时检查脚本地址、控制台和 CSP。为 function 时确认是否加载了手动入口却没有实例化。宿主存在时检查 floating、showTag() 和页面是否已经展开面板 |
| 提示没有正文 | 清除选区，检查 content 是否指向首个隐藏元素、空容器或已过期的 ID。动态内容渲染完成后再试 |
| 只读第一张卡片 | 将 data-assist-content 从单张卡片移到列表父节点，或显式指定列表容器 |
| 能显示字幕但没有声音 | 等待语音列表加载后再次检查 matchingLocalVoices。若仍为 0，安装或启用当前语言的系统本地语音。工具条不会自动切换到云端语音 |
| 跳转后入口消失 | 确认目标页面也引入脚本。局部导航时检查是否误调 destroy()、是否触发原生导航事件、是否有其他脚本持续删除宿主 |
| 弹窗错位 | 检查被缩放的 body 直接子元素，必要时把弹窗挂载到独立的 data-assist-no-zoom 容器，或通过 disabled 关闭 zoom |
| 更新后仍显示旧版 | 检查静态文件指纹、浏览器缓存、服务工作线程和 CDN。确认部署的是本次构建的 dist 文件，再完整刷新文档 |

**能力边界**　默认遍历当前文档的常规 DOM。跨域 iframe、封闭 Shadow DOM、Canvas 绘制文本及 PDF 阅读器不能假定可直接读取。站点仍应提供语义结构、键盘导航、图片替代文本和充分的对比度。接入工具条本身不能证明站点符合无障碍标准。
