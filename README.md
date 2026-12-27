# Assist 无障碍阅读工具条

为中文网站提供可收起的阅读面板。默认使用系统本地中文语音，图标、样式、大鼠标均内嵌在 JS 中。

## 接入

复制 [dist/assist-entry.js](dist/assist-entry.js) 到自己网站的静态目录。下例假定放在 /assets/ 下。

```html
<button type="button" id="assist-open">无障碍阅读</button>
<script defer src="/assets/assist-entry.js"></script>
```

多个入口可用 `<button type="button" data-assist-open>阅读设置</button>`。旧版 div 入口仍可使用，动态插入的入口请用原生 button。

直接打开 [示例页](example/index.html) 即可试用。正式接入建议使用同源静态文件。如使用自己的 CDN，把脚本路径改成发布后的固定版本地址。项目不会自动发布到任何平台。

## 使用

- 点击入口或按 Alt + Shift + A 打开或退出。Tab 移动焦点，Enter 或空格操作按钮。Esc 退出并恢复页面，收起保留设置。
- 选择文字再点朗读，未选择时读取首个 main 或 article，找不到时读取 body。指读跟随鼠标或键盘焦点。开始连续朗读或点击停止会关闭指读。语速在下次朗读时生效。
- 支持独立大字幕、页面缩放、字号、间距、阅读遮罩、十字线、大鼠标、高对比度、链接高亮和减少动画。窄屏可收起面板查看正文。阅读遮罩与十字线跟随指针。
- 偏好保存在当前来源的 localStorage 中，刷新时以收起状态恢复。恢复默认保留面板，退出会清空偏好。存储不可用时仅当前页生效。

## 隐私与边界

只选用浏览器标记为本地的中文语音，不调用网上的语音服务。没有合适的声音时请安装系统中文语音包。字幕无需语音包。

朗读和字幕忽略表单输入值、可编辑区域、隐藏节点及标记的私密区域。普通页面文字、图片替代文本和部分无障碍标签可能被读取。请给含个人数据的展示区域显式加标记，包括这些内容的副本。

```html
<section data-assist-private>此区域不参与指读、字幕或正文朗读</section>
```

该标记仅约束本插件。工具条不能替代网页本身的语义结构、键盘支持或专业读屏软件。

面向支持 Shadow DOM 的现代浏览器，取消 IE 支持。缩放按钮按 CSS zoom 支持情况启用。高对比度、字号和缩放可能影响复杂布局，接入后请针对实际页面检查。严格 CSP 站点需考虑内联样式和 data: 光标资源。

[开发、API 和迁移](DEVELOPER.md)

基于 [muzihuaner/assist](https://github.com/muzihuaner/assist) 继续维护，原作者墨子，MIT。
