# Assist 无障碍阅读工具条

[English](README.md) · **简体中文**

让访客听文章、放大文字，或用阅读遮罩跟随当前行。一个脚本包含面板、图标、样式和中英文语言包，朗读使用访客设备上的本地语音。

[接入指南](docs/integration.zh-CN.md) · [开发指南](DEVELOPER.zh-CN.md) · [示例页面](example/index.html) · [版本发布](https://github.com/biss2006/assist/releases)

## 快速接入

### jsDelivr

将下列代码放入网站的公共布局。示例使用固定版本的压缩入口，加载后自动显示悬浮球。如已使用自托管脚本，请只保留一个入口。

<!-- assist-cdn -->
~~~html
<script defer src="https://cdn.jsdelivr.net/gh/biss2006/assist@v0.4.0/dist/assist-entry.min.js"
  integrity="sha384-vtmcbk7Ixmo70P/KFLD+bV+buDSe+9ao6dr4678xQnaXQfQE607u2LOLCtxXDXkA"
  crossorigin="anonymous"></script>
~~~
<!-- /assist-cdn -->

jsDelivr 读取 Git 标签中的文件。升级时同时替换 URL 和完整性值，避免把固定哈希与 @latest 或分支名混用。[Release](https://github.com/biss2006/assist/releases) 可直接复制发布说明中的代码。

### ESM 与 TypeScript（本地预览）

包尚未发布到 npm。先按[开发指南](DEVELOPER.zh-CN.md#本地打包)安装本地压缩包。导入模块不会创建悬浮球。只在客户端调用下面的函数，组件卸载时调用返回的清理函数。页面需有 `#article`，也可以省略 `content` 自动识别正文。不要同时加载自动挂载脚本。

~~~ts
import Assist, { type AssistOptions } from '@biss2006/assist'

export function mountToolbar() {
  const options: AssistOptions = { locale: 'auto', content: '#article' }
  const toolbar = new Assist(options)
  return () => toolbar.destroy()
}
~~~

### 自托管

复制 [dist/assist-entry.js](dist/assist-entry.js) 到自己网站的静态目录。下例假定放在 /assets/ 下。

```html
<script defer src="/assets/assist-entry.js"></script>
```

点击右侧悬浮球，调大**字号**，然后点击**收起**，正文会保持放大。点击**退出**可恢复页面原有样式。

| 入口 | 接入方法 |
| --- | --- |
| 悬浮球 | 仅引入上面的脚本 |
| 双入口 | 再在导航栏放置 `<button type="button" id="assist-open">无障碍阅读</button>` |
| 仅网站按钮 | 保留网站按钮，并在加载脚本前设置 `window.AssistOptions = { floating: false }` |

已有网站升级后默认增加悬浮球。希望维持原外观时请选择仅网站按钮。多个入口可用 `<button type="button" data-assist-open>阅读设置</button>`。旧版 div 入口仍可使用，动态插入的入口请用原生 button。

直接打开 [示例页](example/index.html) 即可试用。正式接入建议使用同源静态文件。如使用自己的 CDN，把脚本路径改成固定版本地址；推送版本标签后会在 GitHub Releases 发布对应产物。

### 可选的本地回退

若同一个版本的 Release 提供 assist-loader.js 和 assist-entry.min.js，将两者放到网站的 /assets/ 下。仅引入下方脚本，配置项须提前设置。

~~~html
<script defer src="/assets/assist-loader.js"></script>
~~~

加载器异步请求 CDN，在加载错误或完整性校验失败时尝试一次同源文件，两者使用同一 SHA-384 值。回退不处理脚本运行时异常。若需要固定执行顺序或避免第三方请求，直接自托管入口文件。

### 段落导航

朗读正文时，进度条显示当前段落和总段数。在「朗读与语音设置」中可跳到上一段、下一段，或从视口内第一段开始朗读。选区和指读不会改变正文进度。

「在此标签页记住进度」默认关闭。开启后，刷新同一页面可点「从已保存的段落朗读」。关闭记忆或重置会清除记录。

## 多语言

默认跟随网页的 `<html lang>`，网页未声明时使用浏览器语言。支持简体中文和英文，其他语言回退到简体中文。可在面板底部选择语言，或在脚本加载前指定初始语言。

```html
<script>window.AssistOptions = { locale: 'en' }</script>
<script defer src="/assets/assist-entry.js"></script>
```

切换界面语言会停止当前朗读，不会翻译正文。朗读时会优先匹配正文最近的 `lang` 标记，未标注时使用界面语言。详见[语言选择与 API](docs/integration.zh-CN.md#语言选择)和[新增语言包](DEVELOPER.zh-CN.md#新增语言包)。

## 使用

- 用鼠标或手指拖动悬浮球，松开后自动吸附到最近的左右边缘。聚焦悬浮球后，左右方向键切换边缘，上下方向键调节高度。收起后点击悬浮球可继续使用。
- 点击入口或按 Alt + Shift + A 打开或退出。Tab 移动焦点，Enter 或空格操作按钮。Esc 退出并恢复页面，收起保留设置。
- 选择文字再点朗读，未选择时优先读取标记了 data-assist-content 的正文，再查找常见博客或文档容器，最后查找 main、[role="main"] 或 article。找不到时停止并提示。指读跟随鼠标或键盘焦点。开始连续朗读或点击停止会关闭指读。支持上一句、下一句、暂停和继续，继续或切换语速、声音时从当前句重新朗读。在「朗读与语音设置」中可选择首选本地声音和跟随滚动。支持 CSS Highlights 的浏览器会标记正在朗读的正文。
- 支持独立大字幕、页面缩放、字号、间距、阅读遮罩、十字线、大鼠标、高对比度、链接高亮和减少动画。展开「显示设置」可调节配色、行距、字距、遮罩高度和深度、字幕字号、位置及背景。拖动标题可移动面板，使用左右停靠可恢复贴边位置。窄屏可收起面板查看正文。阅读遮罩与十字线跟随指针。
- 偏好保存在当前来源的 localStorage 中，刷新时以收起状态恢复。恢复默认保留面板，退出会重置阅读偏好。悬浮球位置单独保存，退出后保留。存储不可用时仅当前页生效。

## 博客和动态网站

在公共布局引入一次脚本即可。Astro 使用 ClientRouter 切换页面或主题通过 PJAX 更新内容时，工具条会尝试保留设置并恢复挂载。多栏、列表页建议明确标记正文，避免只读到第一张文章卡片。

```html
<article data-assist-content>
  <p>文章正文</p>
  <section data-assist-skip>相关推荐</section>
</article>
```

`data-assist-skip` 只影响自动正文识别。私密区域请使用 `data-assist-private`。详见[框架接入与验证范围](DEVELOPER.zh-CN.md#框架接入与验证范围)。

## 隐私与边界

只选用浏览器标记为本地且与朗读语言匹配的语音，不调用网上的语音服务。没有合适的声音时请安装对应语言的系统语音包。字幕无需语音包。

朗读和字幕忽略表单输入值、可编辑区域、隐藏节点及标记的私密区域。普通页面文字、图片替代文本和部分无障碍标签可能被读取。请给含个人数据的展示区域显式加标记，包括这些内容的副本。

```html
<section data-assist-private>此区域不参与指读、字幕或正文朗读</section>
```

该标记仅约束本插件。工具条不能替代网页本身的语义结构、键盘支持或专业读屏软件。

面向支持 Shadow DOM 的现代浏览器，取消 IE 支持。缩放按钮按 CSS zoom 支持情况启用。高对比度、字号和缩放可能影响复杂布局，接入后请针对实际页面检查。严格 CSP 站点需考虑内联样式和 data: 光标资源。

## 文档导航

| 主题 | 简体中文 | English |
| --- | --- | --- |
| 无障碍测试和人工复核 | [无障碍声明](docs/accessibility.zh-CN.md) | [Accessibility](docs/accessibility.md) |
| 安装、隐私和常见问题 | [接入与排错](docs/integration.zh-CN.md) | [Integration guide](docs/integration.md) |
| Astro、Hexo、WordPress、React 和 Vue | [框架示例](docs/integration.zh-CN.md#框架接入) | [Framework examples](docs/integration.md#frameworks) |
| 配置与接口 | [配置说明](docs/integration.zh-CN.md#配置与接口) | [Options and API](docs/integration.md#configuration-and-api) |
| 开发、测试和发布 | [开发指南](DEVELOPER.zh-CN.md) | [Developer guide](DEVELOPER.md) |
| 贡献翻译 | [新增语言包](DEVELOPER.zh-CN.md#新增语言包) | [Add a language](DEVELOPER.md#add-a-language) |

基于 [muzihuaner/assist](https://github.com/muzihuaner/assist) 继续维护，原作者墨子，MIT。
