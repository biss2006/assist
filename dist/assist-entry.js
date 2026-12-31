/*! Assist | MIT | https://github.com/biss2006/assist */
/*! The MIT License (MIT)

Copyright (c) 2011-present i18next

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
 */
(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? module.exports = factory() :
  typeof define === 'function' && define.amd ? define(factory) :
  (global = typeof globalThis !== 'undefined' ? globalThis : global || self, global.AssistEntry = factory());
})(this, (function () { 'use strict';

  var zh = {
    languageName: "简体中文",
    language: "语言",
    automatic: "自动",
    panel: "无障碍阅读",
    dragPanel: "拖动调整面板位置",
    launcher: "打开无障碍阅读",
    moveLauncher: "无障碍阅读（可拖动或用方向键移动）",
    open: "阅读设置",
    collapse: "收起",
    close: "退出",
    reset: "恢复默认",
    read: "朗读选区或正文",
    stop: "停止",
    previous: "上一句",
    next: "下一句",
    pause: "暂停",
    resume: "继续",
    paragraph: "段落",
    previousParagraph: "上一段",
    nextParagraph: "下一段",
    readHere: "从当前可见段落朗读",
    remember: "在此标签页记住进度",
    readSaved: "从已保存的段落朗读",
    nothingVisible: "当前视口没有可朗读的段落，请滚动到正文后重试",
    storageUnavailable: "无法记住进度，请检查浏览器存储权限和 HTTPS",
    speechSettings: "朗读与语音设置",
    voice: "首选本地语音",
    autoVoice: "自动匹配文本语言",
    follow: "跟随朗读滚动",
    rate: "语速",
    zoom: "页面缩放",
    font: "字号",
    increaseRate: "提高语速",
    decreaseRate: "降低语速",
    increaseZoom: "提高页面缩放",
    decreaseZoom: "降低页面缩放",
    increaseFont: "提高字号",
    decreaseFont: "降低字号",
    hover: "指读",
    bigtext: "大字幕",
    mask: "阅读遮罩",
    pointer: "十字线",
    cursor: "大鼠标",
    spacing: "宽间距",
    contrast: "高对比度",
    links: "突出链接",
    motion: "减少动画",
    left: "左侧停靠",
    displaySettings: "显示设置",
    palette: "对比配色",
    dark: "黑底白字",
    yellow: "黑底黄字",
    light: "白底黑字",
    soft: "柔和绿底",
    line: "行距",
    letter: "字距",
    band: "遮罩开口",
    shade: "遮罩深度",
    captionSize: "字幕字号",
    captionTop: "字幕位置",
    bottom: "底部",
    top: "顶部",
    captionLight: "字幕背景",
    navy: "深蓝底白字",
    lineUnit: "倍",
    pixelUnit: "px",
    emUnit: "em",
    percentUnit: "%",
    speedUnit: "×",
    hint: "选中文字后朗读，或直接朗读正文",
    hoverHint: "指向文字或用键盘聚焦即可朗读",
    captionHint: "指向需要阅读的文字",
    invalidNamespace: "无效的工具条标识",
    duplicateNamespace: "工具条标识已被使用",
    finished: "朗读结束",
    empty: "没有可朗读的内容",
    paused: "已暂停",
    unsupported: "此浏览器不支持语音朗读",
    loading: "正在加载本地语音",
    speechBusy: "网页语音正在使用或已暂停，请在播放结束后重试。",
    missingVoice: "未找到匹配的本地语音，请安装文本语言对应的语音包",
    changed: "正文已变化，请重新朗读",
    speaking: "正在朗读",
    failed: "朗读失败，请检查系统语音设置",
    position: "位置设置",
    movePanel: "移动面板",
    moveButton: "移动悬浮球",
    goLeft: "向左",
    goRight: "向右",
    goUp: "向上",
    goDown: "向下"
  };

  var en = {
    languageName: "English",
    language: "Language",
    automatic: "Automatic",
    panel: "Reading tools",
    dragPanel: "Drag to move the panel",
    launcher: "Open reading tools",
    moveLauncher: "Reading tools (drag or use arrow keys to move)",
    open: "Reading settings",
    collapse: "Minimize",
    close: "Exit",
    reset: "Reset to defaults",
    read: "Read selection or article",
    stop: "Stop",
    previous: "Previous",
    next: "Next",
    pause: "Pause",
    resume: "Resume",
    paragraph: "Paragraph",
    previousParagraph: "Previous paragraph",
    nextParagraph: "Next paragraph",
    readHere: "Read from first visible paragraph",
    remember: "Remember position in this tab",
    readSaved: "Read from saved paragraph",
    nothingVisible: "No readable paragraph is visible. Scroll to the article and try again.",
    storageUnavailable: "Position unavailable. Check browser storage and HTTPS.",
    speechSettings: "Reading and speech",
    voice: "Preferred local voice",
    autoVoice: "Match the text language automatically",
    follow: "Scroll with speech",
    rate: "Speed",
    zoom: "Page zoom",
    font: "Font size",
    increaseRate: "Increase speech speed",
    decreaseRate: "Decrease speech speed",
    increaseZoom: "Zoom in",
    decreaseZoom: "Zoom out",
    increaseFont: "Increase font size",
    decreaseFont: "Decrease font size",
    hover: "Read on hover",
    bigtext: "Captions",
    mask: "Reading mask",
    pointer: "Crosshairs",
    cursor: "Large cursor",
    spacing: "Extra spacing",
    contrast: "High contrast",
    links: "Highlight links",
    motion: "Reduce motion",
    left: "Dock left",
    displaySettings: "Display settings",
    palette: "Color scheme",
    dark: "White on black",
    yellow: "Yellow on black",
    light: "Black on white",
    soft: "Soft green",
    line: "Line height",
    letter: "Letter spacing",
    band: "Reading window height",
    shade: "Mask opacity",
    captionSize: "Caption size",
    captionTop: "Caption position",
    bottom: "Bottom",
    top: "Top",
    captionLight: "Caption background",
    navy: "White on navy",
    lineUnit: "×",
    pixelUnit: "px",
    emUnit: "em",
    percentUnit: "%",
    speedUnit: "×",
    hint: "Select text to read, or start reading the article.",
    hoverHint: "Point to text or focus it with the keyboard to read it aloud.",
    captionHint: "Point to text to show captions.",
    invalidNamespace: "Invalid toolbar ID",
    duplicateNamespace: "This toolbar ID is already in use",
    finished: "Reading complete",
    empty: "No readable content found",
    paused: "Paused",
    unsupported: "This browser does not support speech synthesis.",
    loading: "Loading local voices…",
    speechBusy: "Page speech is busy or paused. Try again when it finishes.",
    missingVoice: "No matching local voice. Install a voice for the text language.",
    changed: "The text has changed. Start reading again.",
    speaking: "Reading aloud",
    failed: "Reading failed. Check your device’s speech settings.",
    position: "Position",
    movePanel: "Move panel",
    moveButton: "Move launcher",
    goLeft: "Left",
    goRight: "Right",
    goUp: "Up",
    goDown: "Down"
  };

  const resources = { 'zh-CN':zh, en };
  const locales = Object.keys(resources);
  const fallback = 'zh-CN';
  function resolveLocale(value) {
    const automatic = !value || value === 'auto';
    const tag = automatic ? document.documentElement.lang || navigator.language : value;
    try {
      const locale = new Intl.Locale(tag.replaceAll('_', '-'));
      return locales.find(key => key === locale.baseName) ||
        locales.find(key => new Intl.Locale(key).language === locale.language) || fallback
    } catch {
      return fallback
    }
  }

  function translator(locale) {
    const messages = resources[locale] || resources[fallback];
    return key => messages[key] ?? resources[fallback][key] ?? key
  }

  // Resource strings are text, never HTML. Keep live controls and focus intact.
  function translatePanel(root, t) {
    for (const node of root.querySelectorAll('[data-t]')) node.textContent = t(node.dataset.t);
    for (const node of root.querySelectorAll('[data-label]')) node.setAttribute('aria-label', t(node.dataset.label));
    for (const node of root.querySelectorAll('[data-title]')) node.title = t(node.dataset.title);
  }

  // Observe only the containers that own our nodes. Content updates inside a
  // framework root should not trigger a full document scan.
  function navigation(app, prepare) {
    let head, body;
    const observer = new MutationObserver(restore);
    function watch() {
      observer.disconnect();
      head = document.head;
      body = document.body;
      for (const node of [document.documentElement, head, body]) {
        if (node) observer.observe(node, {childList:true});
      }
    }

    function restore() {
      // A router can move our host into the new body without disconnecting it
      // by the time this observer runs. Rebind font observation in that case.
      const changed = body !== document.body;
      if (head !== document.head || changed) watch();
      if (!body || !head || app.events.signal.aborted) return
      const missing = !app.host.isConnected;
      const needsFonts = app.fonts.scale !== 1 && !app.fonts.sheet.isConnected;
      if (!changed && !missing && app.style.isConnected && !needsFonts) return
      if (changed || missing) {
        app.routeChanged();
        if (missing) body.append(app.host);
        prepare();
      }
      if (!app.style.isConnected) head.append(app.style);
      if ((changed || missing || needsFonts) && app.fonts.scale !== 1) app.fonts.refresh();
    }

    watch();
    app.events.signal.addEventListener('abort', () => observer.disconnect(), {once:true});
    for (const type of ['astro:before-swap', 'pjax:send']) {
      app.on(document, type, () => app.routeChanged());
    }
    for (const type of ['astro:page-load', 'pjax:end', 'pjax:complete']) {
      app.on(document, type, () => {
        restore();
        prepare();
      });
    }
  }

  // Only internal element and attribute names are used here. Translations are
  // applied separately as text, without HTML parsing or a Trusted Types policy.
  function el(tag, attrs, ...children) {
    const node = ['svg','circle','path'].includes(tag)
      ? document.createElementNS('http://www.w3.org/2000/svg', tag)
      : document.createElement(tag);
    for (const key of Object.keys(attrs)) node.setAttribute(key, attrs[key]);
    node.append(...children);
    return node
  }

  // Keep docking separate from reading preferences so exiting doesn't move the button.
  function launcher(app) {
    const button = app.root.querySelector('[data-id=open]');
    const area = button.parentElement;
    const controls = app.root.getElementById('moveButton');
    controls.hidden = !app.config.floating;
    if (!app.config.floating) return button

    button.className = 'launcher';
    button.dataset.label = 'launcher';
    button.dataset.title = 'moveLauncher';
    button.replaceChildren(el('svg', {'aria-hidden':true,viewBox:'0 0 32 32'},
      el('circle', {cx:16,cy:6,r:3.5,fill:'currentColor',stroke:'none'}),
      el('path', {d:'M5 11Q16 15 27 11M16 14V19M10 28L16 19L22 28','stroke-width':3.5})
    ));

    const key = app.config.namespace + ':launcher';
    let left = false, ratio = .65;
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && Number.isFinite(saved.ratio) && saved.ratio >= 0 && saved.ratio <= 1) {
        left = saved.left === true;
        ratio = saved.ratio;
      }
    } catch { /* Storage may be blocked. */ }

    function dock(save = false) {
      button.classList.toggle('dock-left', left);
      button.style.left = '';
      button.style.right = '';
      button.style.top = '';
      button.style.setProperty('--position', ratio);
      if (save) {
        try { localStorage.setItem(key, JSON.stringify({left, ratio})); } catch { /* Session only. */ }
      }
    }
    dock();

    let drag, moved = false;
    app.on(button, 'pointerdown', e => {
      if (!e.isPrimary || e.button !== 0 || drag) return
      moved = false;
      drag = { id:e.pointerId, x:e.clientX, y:e.clientY, left:button.offsetLeft, top:button.offsetTop };
      button.setPointerCapture(e.pointerId);
    });
    app.on(button, 'pointermove', e => {
      if (drag?.id !== e.pointerId) return
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 6) return
      moved = true;
      const x = Math.max(0, Math.min(drag.left + dx, area.clientWidth - button.offsetWidth));
      const y = Math.max(0, Math.min(drag.top + dy, area.clientHeight - button.offsetHeight));
      button.style.right = 'auto';
      button.style.left = x + 'px';
      button.style.top = y + 'px';
    });
    app.on(button, 'pointerup', e => {
      if (drag?.id !== e.pointerId) return
      drag = null;
      if (!moved) return
      left = button.offsetLeft + button.offsetWidth / 2 < area.clientWidth / 2;
      ratio = Math.min(1, button.offsetTop / Math.max(1, area.clientHeight - button.offsetHeight));
      dock(true);
    });
    app.on(button, 'lostpointercapture', e => {
      if (drag?.id !== e.pointerId) return
      drag = null;
      dock();
    });
    app.on(button, 'click', e => {
      if (moved && e.detail) e.stopPropagation();
      moved = false;
    });
    function move(direction) {
      switch (direction) {
        case 'Left': left = true; break
        case 'Right': left = false; break
        case 'Up': ratio = Math.max(0, ratio - .1); break
        case 'Down': ratio = Math.min(1, ratio + .1); break
        default: return
      }
      dock(true);
    }
    app.on(controls, 'click', e => move(e.target.closest('button')?.dataset.move));
    app.on(button, 'keydown', e => {
      if (drag || e.altKey || e.ctrlKey || e.metaKey || !e.key.startsWith('Arrow')) return
      e.preventDefault();
      move(e.key.slice(5));
    });
    return button
  }

  const palettes = {
    dark: ['#000','#fff'],
    yellow: ['#000','#ffed69'],
    light: ['#fff','#000'],
    soft: ['#e4f1df','#183527']
  };

  const ranges = {
    line: [1, 3, .05, 'lineUnit','spacing'],
    letter: [0, .4, .01, 'emUnit','spacing'],
    band: [50, 300, 10, 'pixelUnit','mask'],
    shade: [10, 90, 5, 'percentUnit','mask'],
    captionSize: [20, 60, 2, 'pixelUnit','bigtext']
  };

  function preferences(app) {
    const root = app.root;
    const group = root.querySelector('#custom');
    const select = (name, options) => el('label', {},
      el('span', {'data-t':name}),
      el('select', {name}, ...Object.entries(options).map(([value,key]) =>
        el('option', {value,'data-t':key}))));
    group.append(
      el('summary', {'data-t':'displaySettings'}),
      select('palette', Object.fromEntries(Object.keys(palettes).map(key => [key,key]))),
      ...Object.entries(ranges).map(([name,[min,max,step]]) => el('label', {},
        el('span', {'data-t':name}), el('span', {class:'value','aria-hidden':true}),
        el('input', {type:'range',name,min,max,step}))),
      select('captionTop', {false:'bottom',true:'top'}),
      select('captionLight', {false:'navy',true:'light'})
    );
    app.on(group, 'input', e => {
      const {name,value} = e.target;
      const s = app.state;
      if (ranges[name]) {
        s[name] = Number(value);
        s[ranges[name][4]] = true;
      } else if (name === 'palette') {
        s.palette = value;
        s.contrast = true;
      } else {
        s[name] = value === 'true';
        s.bigtext = true;
      }
      app.update();
    });

    const panel = root.querySelector('aside');
    const area = panel.parentElement;
    const handle = root.querySelector('strong');
    let drag;
    const position = () => {
      const {x,y} = app.state;
      if (x < 0 || y < 0) {
        panel.style.removeProperty('left');
        panel.style.removeProperty('right');
        panel.style.removeProperty('top');
        return
      }
      panel.style.right = 'auto';
      panel.style.left = 'clamp(0px,' + x + 'px,100% - ' + panel.offsetWidth + 'px)';
      panel.style.top = Math.max(0,Math.min(y,area.clientHeight - panel.offsetHeight)) + 'px';
    };
    app.on(root.getElementById('movePanel'), 'click', e => {
      const direction = e.target.closest('button')?.dataset.move;
      if (!direction) return
      const dx = {Left:-32, Right:32}[direction] || 0;
      const dy = {Up:-32, Down:32}[direction] || 0;
      app.state.x = Math.max(0, Math.min(panel.offsetLeft + dx, area.clientWidth - panel.offsetWidth));
      app.state.y = Math.max(0, Math.min(panel.offsetTop + dy, area.clientHeight - panel.offsetHeight));
      app.update();
    });
    app.on(handle, 'pointerdown', e => {
      if (!e.isPrimary || e.button !== 0 || drag) return
      drag = { originalX:app.state.x, originalY:app.state.y, x:e.clientX - panel.offsetLeft, y:e.clientY - panel.offsetTop };
      handle.setPointerCapture(e.pointerId);
    });
    app.on(handle, 'pointermove', e => {
      if (!drag || !handle.hasPointerCapture(e.pointerId)) return
      app.state.x = Math.max(0,Math.min(e.clientX - drag.x,area.clientWidth - panel.offsetWidth));
      app.state.y = Math.max(0,Math.min(e.clientY - drag.y,area.clientHeight - panel.offsetHeight));
      position();
    });
    app.on(handle, 'pointercancel', () => {
      if (!drag) return
      app.state.x = drag.originalX;
      app.state.y = drag.originalY;
      drag = null;
      position();
    });
    app.on(handle, 'lostpointercapture', () => {
      drag = null;
      app.update();
    });
    const observer = new ResizeObserver(position);
    observer.observe(panel);
    observer.observe(area);
    app.on(window, 'resize', position);
    app.events.signal.addEventListener('abort', () => observer.disconnect(), { once:true });
    return s => {
      group.querySelectorAll('input,select').forEach(el => {
        el.value = s[el.name];
        if (el.type === 'range') {
          const value = el.value + app.t(ranges[el.name][3]);
          el.previousElementSibling.textContent = value;
          el.setAttribute('aria-valuetext', value);
        }
      });
      const mask = root.getElementById('mask');
      mask.style.setProperty('--height', s.band + 'px');
      mask.style.setProperty('--shade', s.shade + '%');
      app.caption.style.fontSize = s.captionSize + 'px';
      app.caption.classList.toggle('top', s.captionTop);
      app.caption.classList.toggle('light', s.captionLight);
      position();
    }
  }

  const defaults = {
    show: false, zoom: 1, rate: 1, cursor: false, pointer: false, bigtext: false,
    hover: false, contrast: false, links: false, motion: false, spacing: false,
    line: 1.85, letter: .1, band: 110, shade: 65, captionSize: 32, captionTop: false,
    captionLight: false, palette: 'dark', x: -1, y: -1,
    follow: false, voice: '', mask: false, left: false, font: 1
  };

  function save(key, state) {
    try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* Session only */ }
  }

  function load(key) {
    const state = { ...defaults };
    try {
      const stored = localStorage.getItem(key);
      const legacy = !stored && document.cookie.split('; ').find(s => s.startsWith(key + '='));
      const data = JSON.parse(stored || (legacy && decodeURIComponent(legacy.slice(key.length + 1))) || '{}');
      if (legacy) {
        data.zoom = data.zomm;
        data.rate = data.speed === 'fast' ? 1.5 : 1;
        data.hover = data.audio && data.overead;
      }
      if (Object.hasOwn(palettes,data.palette)) state.palette = data.palette;
      for (const [key,[min,max]] of Object.entries(ranges)) {
        if (Number.isFinite(data[key]) && data[key] >= min && data[key] <= max) state[key] = data[key];
      }
      for (const key of ['x','y']) if (Number.isInteger(data[key]) && data[key] >= 0) state[key] = data[key];
      if (typeof data.voice === 'string') state.voice = data.voice;
      for (const name in defaults) {
        if (typeof defaults[name] === 'boolean') state[name] = data[name] === true;
      }
      for (const k of ['font', 'zoom', 'rate']) {
        if (Number.isFinite(data[k]) && data[k] >= (k === 'rate' ? 0.75 : 1) && data[k] <= 2) state[k] = data[k];
      }
      if (legacy) {
        localStorage.setItem(key, JSON.stringify(state));
        document.cookie = key + '=; Max-Age=0; Path=/';
      }
    } catch { /* Blocked storage or malformed data */ }
    return state
  }

  // One opt-in bookmark per tab and namespace. No article text or raw URL is stored.
  class Bookmark {
    constructor(namespace, notify) {
      this.key = namespace + ':bookmark';
      this.notify = notify;
      this.enabled = false;
      try { this.enabled = !!sessionStorage.getItem(this.key); } catch { /* Blocked */ }
      this.index = null;
    }

    async refresh() {
      const token = {};
      this.token = token;
      this.page = this.index = null;
      this.pending = undefined;
      if (!this.enabled) return
      const url = location.href;
      try {
        const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(url));
        if (this.token !== token || url !== location.href) return
        this.url = url;
        this.page = btoa(String.fromCharCode(...new Uint8Array(bytes)));
        const saved = JSON.parse(sessionStorage.getItem(this.key));
        if (saved?.page === this.page && Number.isSafeInteger(saved.index) && saved.index >= 0) {
          this.index = saved.index;
        }
        if (this.pending !== undefined) this.save(this.pending);
        this.notify();
      } catch {
        if (this.token === token) this.fail();
      }
    }

    destroy() {
      this.token = null;
    }

    fail() {
      this.token = null;
      try { sessionStorage.removeItem(this.key); } catch { /* Blocked */ }
      this.enabled = false;
      this.page = this.index = null;
      this.notify('storageUnavailable');
    }

    toggle() {
      try {
        if (this.enabled) sessionStorage.removeItem(this.key);
        else sessionStorage.setItem(this.key, '{}');
        this.enabled = !this.enabled;
        this.refresh();
        this.notify();
      } catch { this.fail(); }
    }

    save(index) {
      if (!this.enabled) return
      if (!this.page) {
        this.pending = index;
        return
      }
      if (this.url !== location.href || index === this.index) return
      try {
        sessionStorage.setItem(this.key, index === null ? '{}' : JSON.stringify({page:this.page,index}));
        this.index = index;
        this.notify();
      } catch { this.fail(); }
    }
  }

  // Keep punctuation inside numbers, dates, hostnames and query strings together.
  // Chinese punctuation and ASCII sentence endings also work across scripts.
  const sentencePattern = /(?:(?![.!?](?=\s|$|\p{Script=Han}))[^。！？；]){1,100}(?:[。！？；]|[.!?](?=\s|$|\p{Script=Han}))?|[。！？；.!?]/gu;

  // All three reading modes share the same exclusions.
  const excluded = 'input,textarea,select,option,script,style,template,noscript,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="searchbox"],[role="combobox"],[data-assist-private],[aria-hidden="true" i],[hidden],[inert],dialog:not([open])';

  function accessibleName(el) {
    return el.getAttribute('aria-label') || (el.tagName === 'IMG' ? el.alt : '')
  }

  // Closed details expose only their first direct summary, including its descendants.
  function folded(node) {
    const parent = node.parentElement;
    return parent?.matches('details:not([open])') && parent.querySelector(':scope > summary') !== node
  }

  function language(node) {
    const el = node.nodeType === Node.TEXT_NODE ? node.parentElement : node;
    const tag = el?.closest('[lang]')?.getAttribute('lang');
    try { return tag ? new Intl.Locale(tag.replaceAll('_','-')).baseName : '' }
    catch { return '' }
  }

  function visibleStyle(el) {
    if (el.matches(excluded)) return null
    const style = getComputedStyle(el);
    return style.display !== 'none' && style.visibility === 'visible' &&
      style.contentVisibility !== 'hidden' && style.opacity !== '0' ? style : null
  }

  function allowed(el, checked) {
    if (!el?.isConnected || el.isContentEditable) return false
    for (; el; el = el.parentElement) {
      if (checked?.has(el)) break
      if (folded(el) || !visibleStyle(el)) return false
      checked?.add(el);
    }
    return true
  }

  const secondary = 'nav,aside,[role="navigation"],[role="complementary"],#comments,.comments-area,[data-assist-skip]';
  const bodySelectors = [
    '[data-assist-content]',
    '.post-content,.post-body,.entry-content,.vp-doc,.theme-doc-markdown,.markdown-body,[itemprop="articleBody"]',
    'main,[role="main"],article'
  ];

  function readingRoot(selector) {
    if (selector !== undefined) {
      try { return document.querySelector(selector) }
      catch { return null }
    }
    for (const group of bodySelectors) {
      for (const el of document.querySelectorAll(group)) {
        if (!el.closest(secondary) && allowed(el)) return el
      }
    }
    return null
  }

  function* fragments(node, range, hover, auto = false) {
    if (folded(node) || (range && !range.intersectsNode(node))) return
    if (node.nodeType === Node.TEXT_NODE) {
      const start = range?.startContainer === node ? range.startOffset : 0;
      const end = range?.endContainer === node ? range.endOffset : node.length;
      yield { text: node.data.slice(start,end), node, start };
      return
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return
    if (auto && node.matches(secondary)) return
    const style = visibleStyle(node);
    if (!style) return
    const name = accessibleName(node);
    if (!range && name && (hover || node.matches('img,svg,button,a,[role="img"]'))) {
      yield { text:name, node };
      return
    }
    const block = !style.display.startsWith('inline') || node.tagName === 'BR';
    if (block) yield { text:' ' };
    for (const child of node.childNodes) yield* fragments(child, range, false, auto);
    if (block) yield { text:' ' };
  }

  function readableText(root, runs, limit = 300) {
    if (!allowed(root)) return ''
    let result = '';
    for (const {text,node} of fragments(root, null, true)) {
      // Leading block separators must not shorten the preview of nested text.
      const piece = (result ? text : text.trimStart()).slice(0, limit - result.length);
      if (runs && piece) {
        const last = runs.at(-1);
        const lang = node && language(node);
        if (last && (lang === undefined || last.lang === lang)) last.text += piece;
        else runs.push({text:piece,lang,node});
      }
      result += piece;
      if (result.length >= limit) break
    }
    return result.replace(/\s+/g,' ').trim() || root.title?.slice(0,limit) || ''
  }

  // Index readable blocks once per article session. Retain node references only.
  // Sentence ranges and speech strings are created on demand, never for the whole page.
  function article(selector) {
    const root = readingRoot(selector);
    const groups = [];
    const auto = selector === undefined;
    if (allowed(root)) {
      let group = [];
      for (const {node,text} of fragments(root, null, false, auto)) {
        if (!node) {
          group = [];
        } else if (group.length || text.trim()) {
          if (!group.length) groups.push(group);
          group.push(node);
        }
      }
    }
    return {root,groups,auto}
  }

  function visibleParagraph({groups}) {
    const range = new Range();
    return groups.findIndex(group => {
      range.setStartBefore(group[0]);
      range.setEndAfter(group.at(-1));
      const box = range.getBoundingClientRect();
      return box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth
    })
  }

  function* paragraphParts({root,groups,auto}, index) {
    for (const node of groups[index]) {
      const el = node.nodeType === Node.TEXT_NODE ? node.parentElement : node;
      if (!root.contains(node) || !allowed(el) || folded(node) || (auto && el.closest(secondary))) continue
      if (node.nodeType === Node.TEXT_NODE) yield {node,text:node.data,start:0};
      else yield {node,text:accessibleName(node)};
    }
  }

  function* articleSentences(source, start) {
    for (let index = start; index < source.groups.length; index++) {
      const result = yield* sentences(paragraphParts(source,index),index);
      if (result) return result
    }
  }

  function* selectedSentences(range) {
    const node = range.commonAncestorContainer;
    const root = node.nodeType === 1 ? node : node.parentElement;
    if (allowed(root)) return yield* sentences(fragments(root, range, false))
  }

  function* sentences(parts, paragraph) {
    let text = '', spans = [], lang;
    for (const part of parts) {
      if (part.node && part.text.trim()) {
        const next = language(part.node);
        if (spans.length && next !== lang) {
          yield { text:text.replace(/\s+/g,' ').trim(), spans, lang, paragraph };
          text = '';
          spans = [];
        }
        lang = next;
      }
      let offset = part.start;
      for (const match of part.text.matchAll(sentencePattern)) {
        const piece = match[0];
        if (part.node && piece.trim()) {
          const span = new Range();
          if (part.node.nodeType === Node.TEXT_NODE) {
            // The generator can resume after the site has edited this text node.
            if (part.node.data.slice(offset, offset + piece.length) !== piece) return 'changed'
            span.setStart(part.node, offset);
            span.setEnd(part.node, offset + piece.length);
          } else span.selectNodeContents(part.node);
          spans.push({ range:span, node:part.node, original:part.node.nodeType === Node.TEXT_NODE ? piece : part.text });
        }
        offset += piece.length;
        text += piece;
        if (text.length >= 100 || /[。！？；!?.]$/.test(piece)) {
          if (text.trim()) yield { text:text.replace(/\s+/g,' ').trim(), spans, lang, paragraph };
          text = '';
          spans = [];
        }
      }
    }
    if (text.trim()) yield { text:text.replace(/\s+/g,' ').trim(), spans, lang, paragraph };
  }

  class Reader {
    constructor(report, caption, signal, options, locale) {
      this.report = report;
      this.caption = caption;
      this.options = options;
      this.locale = locale;
      this.synth = window.speechSynthesis;
      this.synth?.addEventListener('voiceschanged', () => {
        if (this.pending && this.voices(this.history[this.index].lang).length) this.pending();
      }, { signal });
    }

    voices(lang) {
      // No argument lists all local choices for the panel. Empty lang uses the UI fallback.
      const primary = lang === undefined ? null : (lang || this.locale).split('-')[0];
      return (this.synth?.getVoices() || []).filter(v => v.localService && v.lang &&
        (!primary || v.lang.toLowerCase().split(/[-_]/)[0] === primary))
    }

    cancel() {
      if (this.current) {
        this.current = null;
        this.synth.cancel();
      }
    }

    stop() {
      clearTimeout(this.timer);
      this.pending = null;
      this.cancel();
      this.paused = false;
      this.queue = null;
      this.article = null;
      this.history = [];
      this.index = -1;
      CSS.highlights?.delete('assist-reading');
    }

    read(source, hoverTarget, runs) {
      this.stop();
      this.queue = hoverTarget ? sentencesOfText(source, hoverTarget, runs) : source;
      this.move(1);
    }

    get paragraph() {
      return this.history?.[this.index]?.paragraph
    }

    startArticle(source, index) {
      this.stop();
      this.article = source;
      this.queue = articleSentences(source,index);
      this.move(1);
    }

    jump(delta) {
      const index = this.paragraph + delta;
      if (this.article?.groups[index]) this.startArticle(this.article,index);
    }

    move(delta) {
      if (!this.queue || this.index + delta < 0) return
      this.index += delta;
      if (!this.history[this.index]) {
        const { value:item, done } = this.queue.next();
        if (done) return this.finish(item || (this.index ? 'finished' : 'empty'))
        this.history.push(item);
        if (this.history.length > 50) {
          this.history.shift();
          this.index--;
        }
      }
      this.play();
    }

    finish(message) {
      const article = this.article;
      this.stop();
      this.report(message, article);
    }

    pause() {
      if (!this.queue) return
      if (this.paused) return this.play()
      this.cancel();
      clearTimeout(this.timer);
      this.pending = null;
      this.paused = true;
      this.report('paused');
    }

    play() {
      this.cancel();
      this.paused = false;
      clearTimeout(this.timer);
      this.pending = null;
      if (!this.synth || !window.SpeechSynthesisUtterance) return this.finish('unsupported')
      if (this.voices(this.history[this.index].lang).length) return this.speak()
      this.pending = () => this.speak();
      this.timer = setTimeout(this.pending, 1800);
      this.report('loading');
    }

    speak() {
      clearTimeout(this.timer);
      this.pending = null;
      const options = this.options();
      const { text, spans, hoverTarget, originalText, lang, node } = this.history[this.index];
      const voices = this.voices(lang);
      const voice = voices.find(v => v.voiceURI === options.voice) ||
        voices.find(v => v.lang.replace('_', '-').toLowerCase() === (lang || this.locale).toLowerCase()) || voices[0];
      if (!voice) return this.finish('missingVoice')
      // The page shares a single synthesis queue. Check again for each sentence.
      if (this.synth.speaking || this.synth.pending || this.synth.paused) {
        return this.finish('speechBusy')
      }
      if (hoverTarget && (readableText(hoverTarget) !== originalText || language(node) !== lang)) {
        return this.finish('changed')
      }
      if (spans.length) {
        const elements = spans.map(({node}) => node.nodeType === 1 ? node : node.parentElement);
        // Only reuse ancestor checks within this synchronous playback attempt.
        const checked = new Set();
        if (elements.some(el => !allowed(el, checked)) || spans.some(({range,node,original}) =>
            folded(node) || language(node) !== lang || (node.nodeType === Node.TEXT_NODE
              ? range.startContainer !== node || range.toString() !== original
              : accessibleName(node) !== original))) {
          return this.finish('changed')
        }
        if (CSS.highlights && window.Highlight) CSS.highlights.set('assist-reading', new Highlight(...spans.map(s => s.range)));
        if (options.follow) {
          const rect = spans[0].range.getBoundingClientRect();
          if (rect.top < 0 || rect.bottom > innerHeight * .7) {
            elements[0].scrollIntoView({block:'center',behavior:'instant'});
          }
        }
      }
      const msg = new SpeechSynthesisUtterance(text);
      this.current = msg;
      msg.voice = voice;
      msg.lang = voice.lang;
      msg.rate = options.rate;
      this.caption(text);
      this.report('speaking');
      msg.onend = () => {
        if (this.current !== msg) return
        this.current = null;
        this.move(1);
      };
      msg.onerror = () => {
        if (this.current !== msg) return
        this.current = null;
        this.finish('failed');
      };
      try { this.synth.speak(msg); } catch { msg.onerror(); }
    }
  }

  function* sentencesOfText(originalText, hoverTarget, runs) {
    if (!runs.length) runs.push({text:originalText,node:hoverTarget,lang:language(hoverTarget)});
    for (const {text,lang,node} of runs) {
      for (const [piece] of text.matchAll(sentencePattern)) {
        if (piece.trim()) yield { text:piece.trim(), spans:[], lang, node, hoverTarget, originalText };
      }
    }
  }

  const arrow = encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="44" height="48"><path d="M4 3v38l10-10 7 14 8-4-7-14h15Z" stroke="white" stroke-width="4" stroke-linejoin="round"/><path d="M4 3v38l10-10 7 14 8-4-7-14h15Z" stroke="black" stroke-width="2" fill="#ffdc35"/></svg>');

  // Removing this stylesheet restores the site's own rules, including inline styles.
  function effects(id, s) {
    if (!s.show) return ''
    const page = `body > :not(#${id})`;
    const all = `:is(${page}, ${page} *)`;
    const rules = [`.${id}-hide,.qunar-assist-hide {display:none!important}`];
    if (s.zoom !== 1) rules.push(`${page}:not([data-assist-no-zoom],dialog,[role="dialog"],[aria-modal="true"],.el-overlay){zoom:${s.zoom}!important}`);
    if (s.cursor) rules.push(`${all}{cursor:url("data:image/svg+xml,${arrow}") 4 3,auto!important}`);
    const [bg,fg] = palettes[s.palette];
    if (s.contrast) rules.push(`html,body,${all}{background-color:${bg}!important;color:${fg}!important;text-shadow:none!important;border-color:${fg}!important}
    ${all}:is(a,a *){color:${bg === '#000' ? '#ffed69' : '#003b8e'}!important;text-decoration:underline!important}`);
    if (s.links) rules.push(`${all}:is(a[href],a[href] *){color:#102d48!important;background:#ffe368!important;text-decoration:underline!important}`);
    if (s.spacing) rules.push(`${all}{line-height:${s.line}!important;letter-spacing:${s.letter}em!important;word-spacing:.2em!important}`);
    if (s.motion) rules.push(`${all},${all}::before,${all}::after{animation:none!important;transition:none!important}html{scroll-behavior:auto!important}`);
    rules.push('::highlight(assist-reading){background-color:#ffdf55;color:#102d48}');
    return rules.join('\n')
  }

  const fontTargets = 'p,li,td,dd,blockquote,label,button,a,span,h1,h2,h3,h4,h5,h6,div,summary,pre';

  function textOnly(nodes) {
    return !nodes.length || (nodes.length === 1 && nodes[0].nodeType === Node.TEXT_NODE)
  }

  function hasText(el) {
    for (let child = el.firstChild; child; child = child.nextSibling) {
      if (child.nodeType === Node.TEXT_NODE && child.data.trim()) return true
    }
    return false
  }

  // Measure every baseline before applying any scale so nested em sizes don't compound.
  class FontScale {
    constructor(id, nonce) {
      this.attr = 'data-' + id.toLowerCase() + '-fontsize';
      this.sheet = document.createElement('style');
      if (nonce) this.sheet.nonce = nonce;
      this.observer = new MutationObserver(records => {
        if (this.frame) return
        for (const record of records) {
          // Updating a counter in place needs no new baseline unless text appears or disappears.
          const direct = record.type === 'characterData';
          if (direct || (textOnly(record.addedNodes) && textOnly(record.removedNodes))) {
            const el = direct ? record.target.parentElement : record.target;
            if (!el?.matches(fontTargets) || el.hasAttribute(this.attr) === hasText(el)) continue
          }
          this.frame = requestAnimationFrame(() => this.refresh());
          break
        }
      });
      this.marked = [];
    }

    set(scale) {
      if (this.scale === scale) return
      this.scale = scale;
      this.refresh();
    }

    refresh() {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.observer.disconnect();
      this.sheet.remove();
      if (this.scale === 1) {
        for (const el of this.marked) el.removeAttribute(this.attr);
        this.marked = [];
        return
      }
      // Disabling our sheet restores the underlying sizes. Keep unchanged markers
      // in place so host observers don't receive two mutations per paragraph.
      const stale = new Set(this.marked);
      this.marked = [];
      const sizes = new Map();
      for (const el of document.body.querySelectorAll(fontTargets)) {
        if (!hasText(el)) continue
        const owned = stale.delete(el);
        if (!owned && el.hasAttribute(this.attr)) continue
        const size = parseFloat(getComputedStyle(el).fontSize);
        if (!sizes.has(size)) sizes.set(size, []);
        sizes.get(size).push(el);
      }
      for (const el of stale) el.removeAttribute(this.attr);
      const rules = [];
      for (const [size, elements] of sizes) {
        for (const el of elements) {
          if (el.getAttribute(this.attr) !== String(size)) el.setAttribute(this.attr, size);
          this.marked.push(el);
        }
        rules.push(`[${this.attr}="${size}"]{font-size:${size * this.scale}px!important}`);
      }
      this.sheet.textContent = rules.join('\n');
      document.head.append(this.sheet);
      this.observer.observe(document.body, {childList:true, characterData:true, subtree:true});
    }
  }

  var css = ":host{all:initial!important;direction:ltr!important;position:fixed!important;inset:0!important;z-index:2147483647!important;pointer-events:none!important;font:16px/1.5 system-ui,\"Microsoft YaHei\",sans-serif!important;color:#102d48!important}#safe{--ink:#102d48;--sea:#006762;--mist:#edf4f6;--edge:14px;container-type:size;position:absolute;inset:max(env(safe-area-inset-top,0),var(--assist-top, 0px)) max(env(safe-area-inset-right,0),var(--assist-right, 0px)) max(env(safe-area-inset-bottom,0),var(--assist-bottom, 0px)) max(env(safe-area-inset-left,0),var(--assist-left, 0px))}*{box-sizing:border-box}[hidden]{display:none!important}aside,[data-id=open]{pointer-events:auto;position:absolute;right:var(--edge);top:var(--edge);border-radius:16px;background:#fff;box-shadow:0 8px 36px #102d4838;border:1px solid #b5c8d0}:host([data-left]) :is(aside,[data-id=open]:not(.launcher)){right:auto;left:var(--edge)}aside{width:min(352px,100% - 2*var(--edge));overflow:hidden;display:flex;flex-direction:column;max-height:calc(100% - 2*var(--edge))}header,footer,.step,button{display:flex;align-items:center}header{padding:6px 10px 6px 18px;background:var(--ink);color:#fff;flex-wrap:wrap}strong{cursor:grab;touch-action:none;user-select:none;margin-right:auto;font-size:19px}section{overflow:auto;overscroll-behavior:contain;padding:14px}button{font:inherit;font-weight:600;justify-content:center;gap:6px;cursor:pointer;border-radius:9px;border:1px solid #536b7d;background:var(--mist);color:inherit;padding:6px;min-height:44px;min-width:44px}svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}header button,footer button{background:0 0;border-color:currentColor}.grid,.tools{display:grid;grid-template-columns:2fr 1fr;gap:8px}.tools{grid-template-columns:repeat(2,1fr);margin-top:12px}[data-id=read],[data-id=open],[aria-pressed=true]{color:#fff;background:var(--sea)}[data-id=open]{padding:10px 15px}[aria-pressed=true]::after{content:\"✓\";font-weight:700}button:hover{box-shadow:inset 0 0 0 2px currentColor}:focus-visible{outline:3px solid #102d48;outline-offset:2px;box-shadow:0 0 0 2px #fff;scroll-margin:6px}button:disabled{opacity:.5;cursor:default}button[aria-disabled=true]{cursor:default;border-style:dashed;color:#465b69}button[aria-disabled=true]:hover{box-shadow:none}[role=status]{color:#38536b;font-size:14px;margin:9px 0}.step{min-height:52px;border-top:1px solid #d3e0e6}.step span{flex:1}.step button{background:0 0}output{width:64px;font-weight:700;text-align:center;font-variant-numeric:tabular-nums}footer{border-top:1px solid #d3e0e6;justify-content:center}footer button{width:100%}#custom label{display:block;padding:6px 2px}#custom .value{float:right;width:auto}#custom input{display:block;width:100%;min-height:44px;accent-color:var(--sea)}#caption.top{top:0;bottom:auto}#caption.light{background:#fff;color:#000}#caption:empty{display:none}#caption{pointer-events:auto;overscroll-behavior:contain;position:absolute;bottom:0;left:0;width:100%;overflow:auto;max-height:28%;background:var(--ink);color:#fff;text-align:center;padding:8px 16px;font-size:clamp(24px,3vw,42px);overflow-wrap:anywhere;border-top:4px solid #54d8c2}#mask{position:absolute;top:calc(var(--y,50%) - var(--height)/2);height:var(--height);width:100%;box-shadow:0 0 0 150vmax rgb(6 23 42/var(--shade));border-block:2px solid #54d8c2}#lines::before,#lines::after{content:\"\";position:absolute;background:#cf2525;outline:1px solid #fff}#lines::before{top:var(--y,50%);width:100%;height:2px}#lines::after{left:var(--x,50%);height:100%;width:2px}@media (max-width:480px){#safe{--edge:6px}section{padding:10px}button{gap:4px;font-size:15px}aside{max-height:calc(100% - 12px)}.step{min-height:46px}}#readingProgress{font-size:14px;margin-top:8px}#readingProgress progress{display:block;width:100%;accent-color:var(--sea)}.paragraphs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}#speech button{overflow-wrap:anywhere}.playback{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}summary{padding:10px 0;cursor:pointer;font-weight:600}select,details button{width:100%;font:inherit;min-height:44px;margin-bottom:8px}select{border:1px solid #536b7d;color:var(--ink);background:#fff;border-radius:6px}[data-id=open].launcher{--size:56px;width:var(--size);height:var(--size);padding:0;border-radius:50%;top:clamp(var(--edge),(100% - var(--size))*var(--position),100% - var(--size) - var(--edge));border:2px solid #fff;box-shadow:0 3px 12px #102d4859;touch-action:none;user-select:none}[data-id=open].launcher.dock-left{left:var(--edge);right:auto}.launcher svg{width:34px;height:34px;pointer-events:none}.launcher:hover{background:#004e4b}.launcher:active{cursor:grabbing}button span,.playback button,.step span{min-width:0;overflow-wrap:anywhere}button svg{flex-shrink:0}#locale{margin-top:4px}#position fieldset{min-width:0;margin:4px 0;border:1px solid #536b7d;padding:8px}#position fieldset div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}#position button{margin:0;overflow-wrap:anywhere}#custom input{margin-inline:0}#custom .value{font-weight:700}header :focus-visible,[data-id=open]:focus-visible{outline-color:#fff;box-shadow:0 0 0 6px var(--ink)}#caption:focus-visible{outline:3px solid currentColor;outline-offset:-4px}:host([data-avoid=top]) :is([data-id=open],#caption){top:var(--edge)!important;bottom:auto}:host([data-avoid=bottom]) :is([data-id=open],#caption){top:auto!important;bottom:var(--edge)}@media (max-height:420px){aside{display:block;overflow:auto;overscroll-behavior:contain}section{overflow:visible}}@container (max-height: 420px){aside{display:block;overflow:auto;overscroll-behavior:contain}section{overflow:visible}}@media (prefers-color-scheme:dark){aside,select{color-scheme:dark;background:#142634;color:#eef6fa;--mist:#253e50}button,select,#position fieldset{border-color:#a4bdca}[role=status],button[aria-disabled=true]{color:#c5dbe6}:focus-visible{outline-color:#fff;box-shadow:0 0 0 2px var(--ink)}}@media (forced-colors:active){button,select,aside,[data-id=open],#position fieldset{border-color:ButtonText}[aria-pressed=true]{border:3px double Highlight}:focus-visible,header :focus-visible,[data-id=open]:focus-visible,#caption:focus-visible{outline-color:Highlight}button:disabled,button[aria-disabled=true]{opacity:1;color:GrayText}}@media (prefers-reduced-motion:reduce){*,::before,::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}";

  const icons = {
    read: 'M5 4l14 8-14 8z',
    stop: 'M5 5h14v14H5z',
    hover: 'M4 3l16 9-7 2-3 7z',
    bigtext: 'M2 4h20v16H2z M6 11h5m2 0h5M6 15h12',
    pointer: 'M2 12h20M12 2v20M9 9h6v6H9z',
    mask: 'M2 7h20M2 17h20M5 4h14M5 20h14',
    cursor: 'M4 3v17l5-5 4 7 4-2-4-7h7z',
    contrast: 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20v20M15 5v14m3-11v8',
    links: 'M9 15l6-6M7 11l-3 3a5 5 0 0 0 7 7l3-3M10 6l3-3a5 5 0 0 1 7 7l-3 3',
    spacing: 'M8 5h13M8 12h13M8 19h13M3 4v16M1 6l2-2 2 2M1 18l2 2 2-2',
    motion: 'M8 5v14M16 5v14',
    left: 'M2 4h20v16H2zM8 4v16m4-4 4-4-4-4',
    collapse: 'M5 12h14',
    close: 'M5 5l14 14M5 19L19 5',
    reset: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
    open: 'M3 6h18M3 12h18M3 18h12'
  };

  function icon(d) {
    return el('svg', {'aria-hidden':true,viewBox:'0 0 24 24'}, el('path', {d}))
  }

  function button(id, toggle = false) {
    const attrs = {type:'button','data-id':id};
    if (toggle) attrs['aria-pressed'] = false;
    return icons[id]
      ? el('button', attrs, icon(icons[id]), el('span', {'data-t':id}))
      : el('button', {...attrs,'data-t':id})
  }

  function step(id, decrease, increase) {
    const adjust = (suffix, key, path) => el('button', {
      type:'button','data-id':id + suffix,'data-label':key,'data-title':key
    }, icon(path));
    return el('div', {class:'step'}, el('span', {'data-t':id}),
      adjust('-', decrease, 'M5 12h14'),
      el('output', {id,'data-label':id}),
      adjust('+', increase, 'M5 12h14M12 5v14'))
  }

  function movement(id) {
    const buttons = ['Left','Right','Up','Down'].map(direction =>
      el('button', {type:'button','data-move':direction,'data-t':'go' + direction}));
    return el('fieldset', {id}, el('legend', {'data-t':id}), el('div', {}, ...buttons))
  }

  function panel(root, nonce) {
    const style = document.createElement('style');
    if (nonce) style.nonce = nonce;
    style.textContent = css;
    const tools = ['hover','bigtext','mask','pointer','cursor','spacing','contrast','links','motion','left'];
    const section = el('section', {},
      el('div', {class:'grid'}, button('read'), button('stop')),
      el('div', {role:'status','aria-atomic':true}),
      el('div', {class:'playback'}, button('previous'), button('pause'), button('next')),
      el('div', {id:'readingProgress',hidden:''},
        el('span', {}), el('progress', {'data-label':'paragraph'})),
      el('details', {id:'speech'}, el('summary', {'data-t':'speechSettings'}),
        el('div', {class:'paragraphs'}, button('previousParagraph'), button('nextParagraph')),
        button('readHere'), button('remember',true), button('readSaved'),
        el('select', {id:'voice','data-label':'voice'}), button('follow', true)),
      step('rate','decreaseRate','increaseRate'),
      step('zoom','decreaseZoom','increaseZoom'),
      step('font','decreaseFont','increaseFont'),
      el('div', {class:'tools'}, ...tools.map(id => button(id,true))),
      el('details', {id:'custom'}),
      el('details', {id:'position'}, el('summary', {'data-t':'position'}),
        movement('movePanel'), movement('moveButton')),
      el('label', {}, el('span', {'data-t':'language'}),
        el('select', {id:'locale'}, el('option', {value:'auto','data-t':'automatic'}))));
    const aside = el('aside', {'data-label':'panel',hidden:''},
      el('header', {}, el('strong', {'data-title':'dragPanel','data-t':'panel'}),
        button('collapse'), button('close')),
      section, el('footer', {}, button('reset')));
    root.append(style, el('div', {id:'mask',hidden:''}), el('div', {id:'lines',hidden:''}),
      el('div', {id:'safe'},
        el('div', {id:'caption',tabindex:0,role:'region','data-label':'bigtext',hidden:''}),
        aside, button('open')));
  }

  const trigger = '#assist-open,[data-assist-open]';

  class Assist {
    constructor({ namespace = 'wza-assist', content, nonce = document.currentScript?.nonce, disabled = [], shortcuts = true, floating = true, locale = 'auto' } = {}) {
      this.locale = resolveLocale(locale);
      this.t = translator(this.locale);
      if (!/^[a-zA-Z][\w-]*$/.test(namespace)) throw new Error(this.t('invalidNamespace'))
      this.config = { namespace, content, nonce, shortcuts, floating, locale };
      this.disabled = new Set(disabled);
      this.state = load(namespace);
      for (const id of this.disabled) {
        if (Object.hasOwn(defaults,id)) this.state[id] = defaults[id];
        if (id === 'read') this.state.hover = false;
      }
      this.events = new AbortController();
      const listeners = new Map();
      this.events.signal.addEventListener('abort', () => listeners.clear(), { once:true });
      this.message = {
        subscribe: (key, fn) => {
          if (this.events.signal.aborted) return () => {}
          if (!listeners.has(key)) listeners.set(key, new Set());
          listeners.get(key).add(fn);
          return () => listeners.get(key)?.delete(fn)
        },
        unsubscribe: (key, fn) => fn ? listeners.get(key)?.delete(fn) : listeners.delete(key),
        publish: (key, value) => listeners.get(key)?.forEach(fn => fn(value))
      };
      this.resetAction = () => this.reset();
      const mount = () => {
        try { this.mount(); }
        catch (error) {
          this.destroy();
          throw error
        }
      };
      if (document.body) mount();
      else this.on(document, 'DOMContentLoaded', mount);
    }

    on(target, type, fn) {
      target.addEventListener(type, fn, { signal: this.events.signal });
    }

    mount() {
      const { namespace } = this.config;
      if (document.getElementById(namespace)) throw new Error(this.t('duplicateNamespace'))
      this.style = document.createElement('style');
      if (this.config.nonce) this.style.nonce = this.config.nonce;
      document.head.append(this.style);
      this.host = document.createElement('div');
      this.fonts = new FontScale(namespace, this.config.nonce);
      this.host.id = namespace;
      this.host.dataset.assistPrivate = '';
      document.body.append(this.host);
      const root = this.host.attachShadow({ mode: 'open' });
      panel(root, this.config.nonce);
      this.root = root;
      this.launcher = launcher(this);
      this.status = root.querySelector('[role=status]');
      this.caption = root.getElementById('caption');
      this.display = preferences(this);
      if (this.disabled.has('read')) {
        this.disabled.add('hover');
        for (const el of root.querySelectorAll('.grid,.playback,#speech,#rate,[role=status]')) {
          (el.closest('.step') || el).hidden = true;
        }
      }
      for (const el of root.querySelectorAll('.tools button')) el.hidden = this.disabled.has(el.dataset.id);
      for (const id of ['zoom','font']) if (this.disabled.has(id)) root.getElementById(id).closest('.step').hidden = true;
      const groups = {palette:'contrast',line:'spacing',letter:'spacing',band:'mask',shade:'mask',
        captionSize:'bigtext',captionLight:'bigtext',captionTop:'bigtext'};
      for (const el of root.querySelectorAll('#custom [name]')) {
        el.closest('label').hidden = this.disabled.has(groups[el.name]);
      }
      root.querySelector('#custom').hidden = !root.querySelector('#custom label:not([hidden])');
      this.bookmark = new Bookmark(namespace, error => {
        if (this.events.signal.aborted) return
        this.syncBookmark();
        if (error) this.status.textContent = this.t(error);
      });
      this.bookmark.refresh();
      this.reader = new Reader((msg, completed) => {
        if (completed && msg === 'finished') this.bookmark.save(null);
        if (msg === 'speaking' && this.reader.article) this.bookmark.save(this.reader.paragraph);
        if (!this.reader.queue) this.continuous = false;
        if (msg === 'changed') this.caption.textContent = '';
        this.updatePlayback(msg);
      }, text => {
        if (this.state.bigtext && this.continuous) {
          this.caption.textContent = text;
          this.caption.scrollTop = 0;
          this.revealFocus(document.activeElement);
        }
      }, this.events.signal, () => this.state, this.locale);
      const voices = root.querySelector('#voice');
      const refreshVoices = () => {
        voices.replaceChildren(new Option(this.t('autoVoice'),''));
        for (const v of this.reader.voices()) voices.add(new Option(v.name, v.voiceURI));
        voices.value = this.state.voice;
        if (voices.selectedIndex < 0) voices.selectedIndex = 0;
      };
      this.refreshVoices = refreshVoices;
      const language = root.querySelector('#locale');
      for (const tag of locales) {
        const option = new Option(translator(tag)('languageName'), tag);
        option.lang = tag;
        language.add(option);
      }
      this.on(language, 'change', () => this.setLocale(language.value));
      const syncLanguage = () => this.setLocale(this.config.locale);
      const observer = new MutationObserver(syncLanguage);
      observer.observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
      this.events.signal.addEventListener('abort', () => observer.disconnect(), {once:true});
      this.on(window, 'languagechange', syncLanguage);
      syncLanguage();
      if (this.reader.synth) this.on(this.reader.synth, 'voiceschanged', refreshVoices);
      this.on(voices, 'change', () => {
        this.state.voice = voices.value;
        if (this.reader.queue && !this.reader.paused) this.reader.play();
        this.update();
      });
      this.on(root, 'click', event => {
        const button = event.target.closest('button');
        if (button?.dataset.id && button.getAttribute('aria-disabled') !== 'true') this.action(button.dataset.id);
      });
      this.on(root, 'mousedown', e => {
        if (e.target.closest('[data-id=read]')) e.preventDefault();
      });
      this.on(document, 'click', event => {
        const opener = event.target.closest?.(trigger);
        if (!opener) return
        event.preventDefault();
        if (this.redirect) {
          const href = opener.getAttribute('assist-href');
          if (href) {
            const url = new URL(href, location.href);
            if (url.origin === location.origin && /^https?:$/.test(url.protocol)) {
              save(namespace, { ...this.state, show: true });
              location.assign(url);
            }
          }
          return
        }
        this.show(opener);
      });
      this.on(document, 'keydown', e => {
        if (e.defaultPrevented || e.isComposing) return
        if (!this.config.shortcuts && (e.key === 'Escape' || e.altKey)) return
        if (e.key === 'Escape' && (e.composedPath().some(el =>
            el.matches?.('input,textarea,select,[contenteditable],[aria-expanded=true]')) ||
            [...document.querySelectorAll('dialog[open],[role=dialog],[role=alertdialog],[aria-modal=true],.el-overlay')].some(el => el.getClientRects().length))) return
        if (e.key === 'Escape' && this.state.show) this.close();
        else if (e.altKey && e.shiftKey && e.code === 'KeyA') {
          e.preventDefault();
          this.state.show ? this.close() : this.show();
        } else if (['Enter',' '].includes(e.key) && e.target.matches?.(trigger) && !e.target.matches('button,a[href]')) {
          e.preventDefault();
          e.target.click();
        }
      });
      const added = new Set();
      const prepare = () => {
        for (const entry of added) if (!entry[0].isConnected) added.delete(entry);
        document.querySelectorAll(trigger).forEach(el => {
          if (!el.matches('button,a[href]')) {
            for (const [name,value] of [['tabindex','0'],['role','button']]) {
              if (!el.hasAttribute(name)) {
                el.setAttribute(name, value);
                added.add([el,name,value]);
              }
            }
          }
        });
      };
      this.events.signal.addEventListener('abort', () => {
        for (const [el,name,value] of added) if (el.getAttribute(name) === value) el.removeAttribute(name);
      });
      prepare();
      if (document.readyState === 'loading') this.on(document, 'DOMContentLoaded', prepare);
      navigation(this, prepare);
      let url = location.href;
      const checkRoute = () => {
        if (url === location.href) return
        url = location.href;
        this.routeChanged();
      };
      this.on(window, 'popstate', checkRoute);
      this.on(window, 'hashchange', checkRoute);
      this.on(window, 'pagehide', () => this.routeChanged());
      if (window.navigation) this.on(window.navigation, 'currententrychange', checkRoute);
      else {
        const poll = setInterval(checkRoute, 300);
        this.events.signal.addEventListener('abort', () => clearInterval(poll));
      }
      this.on(document, 'pointerover', e => this.inspect(e.target));
      this.on(document, 'pointerout', e => {
        if (!e.relatedTarget) this.inspect(null);
      });
      this.on(document, 'focusin', e => {
        this.inspect(e.target);
        this.revealFocus(e.target);
      });
      this.on(document, 'pointermove', e => {
        if (!this.state.show || !(this.state.pointer || this.state.mask)) return
        this.x = e.clientX;
        this.y = e.clientY;
        if (!this.frame) this.frame = requestAnimationFrame(() => {
          this.frame = 0;
          this.host.style.setProperty('--x', this.x + 'px');
          this.host.style.setProperty('--y', this.y + 'px');
        });
      });
      this.collapsed ??= this.state.show;
      this.updatePlayback('hint');
      this.render();
      queueMicrotask(() => { if (!this.events.signal.aborted) this.notify(); });
    }

    setLocale(value = 'auto') {
      if (this.events.signal.aborted) return
      this.config.locale = value || 'auto';
      const locale = resolveLocale(this.config.locale);
      const changed = this.locale !== locale;
      if (changed) {
        this.locale = locale;
        this.t = translator(locale);
      }
      if (!this.root) return
      this.root.querySelector('#locale').value = this.config.locale === 'auto' ? 'auto' : locale;
      if (!changed && this.host.lang === locale) return
      if (changed) {
        this.stop();
        this.caption.textContent = '';
      }
      this.host.lang = locale;
      this.reader.locale = locale;
      translatePanel(this.root, this.t);
      this.refreshVoices();
      if (changed) this.render();
    }

    syncBookmark() {
      const {enabled, index} = this.bookmark;
      this.root.querySelector('[data-id=remember]').setAttribute('aria-pressed', enabled);
      this.root.querySelector('[data-id=readSaved]').setAttribute('aria-disabled', index === null);
    }

    routeChanged() {
      this.bookmark.refresh();
      this.syncBookmark();
      if (!this.opener?.isConnected) this.opener = null;
      this.stop();
      if (this.caption) this.caption.textContent = '';
    }

    // Avoid covering a keyboard user's next control without moving focus back.
    revealFocus(target) {
      this.host.removeAttribute('data-avoid');
      if (!target || target === this.host || !target.matches?.(':focus-visible')) return
      const rect = target.getBoundingClientRect();
      const covers = (el, partial = false) => {
        if (el.hidden || !el.offsetWidth) return false
        const box = el.getBoundingClientRect();
        if (partial) return box.left < rect.right && box.right > rect.left &&
          box.top < rect.bottom && box.bottom > rect.top
        return box.left <= rect.left && box.right >= rect.right &&
          box.top <= rect.top && box.bottom >= rect.bottom
      };
      if (covers(this.root.querySelector('aside'))) {
        this.collapsed = true;
        this.render();
      }
      if (covers(this.launcher, true) || covers(this.caption)) {
        this.host.setAttribute('data-avoid', rect.top < innerHeight / 2 ? 'bottom' : 'top');
      }
    }

    inspect(target) {
      const s = this.state;
      clearTimeout(this.delay);
      if (!s.show || !(s.hover || s.bigtext) || target === this.host || this.continuous) return
      if (!target || target === document.body || target === document.documentElement || target.closest?.(trigger)) {
        this.lastText = '';
        this.caption.textContent = '';
        return
      }
      this.delay = setTimeout(() => {
        if (!target.isConnected) return
        const runs = s.hover ? [] : null;
        const text = readableText(target, runs);
        if (text && text === this.lastText) return
        this.lastText = text;
        if (s.bigtext) {
          this.caption.textContent = text;
          this.caption.scrollTop = 0;
          this.revealFocus(document.activeElement);
        }
        if (s.hover && text) this.reader.read(text, target, runs);
      }, 160);
    }

    action(id) {
      if (this.disabled.has(id.replace(/[+-]$/, '')) && !['close','reset','open','collapse','stop'].includes(id)) return
      const s = this.state;
      switch (id) {
        case 'open':
          if (!s.show) this.opener = this.launcher;
          return this.show()
        case 'close': return this.close()
        case 'collapse':
          this.collapsed = true;
          this.render();
          return this.launcher.focus()
        case 'reset': return this.reset()
        case 'remember':
          if (this.disabled.has('read')) return
          this.bookmark.toggle();
          if (this.reader.article) this.bookmark.save(this.reader.paragraph);
          return
        case 'previousParagraph': return this.reader.jump(-1)
        case 'nextParagraph': return this.reader.jump(1)
        case 'readHere':
        case 'readSaved':
        case 'read': {
          if (this.disabled.has('read')) return
          this.stop();
          s.hover = false;
          this.update();
          const selection = window.getSelection();
          const range = selection?.rangeCount && !selection.isCollapsed ? selection.getRangeAt(0).cloneRange() : null;
          this.continuous = true;
          if (id === 'read' && range) return this.reader.read(selectedSentences(range))
          const source = article(this.config.content);
          let index = 0;
          if (id === 'readHere') index = visibleParagraph(source);
          if (id === 'readSaved') index = this.bookmark.url === location.href ? this.bookmark.index : null;
          if (!source.groups[index]) {
            this.continuous = false;
            if (id === 'readSaved') this.bookmark.save(null);
            return this.updatePlayback(id === 'readHere' ? 'nothingVisible' : 'empty')
          }
          this.reader.startArticle(source,index);
          return
        }
        case 'pause': return this.reader.pause()
        case 'previous': return this.reader.move(-1)
        case 'next': return this.reader.move(1)
        case 'stop':
          this.stop();
          s.hover = false;
          break
        default: {
          if (id in defaults && typeof defaults[id] === 'boolean') {
            s[id] = !s[id];
            if (id === 'left') s.x = s.y = -1;
            if (id === 'hover') {
              this.stop();
              if (s.hover) this.status.textContent = this.t('hoverHint');
            }
            if (id === 'bigtext') this.caption.textContent = s.bigtext ? this.t('captionHint') : '';
          } else {
            const key = id.slice(0, -1);
            const step = key === 'rate' ? .25 : .1;
            const value = Math.round((s[key] + (id.endsWith('+') ? step : -step)) * 100) / 100;
            s[key] = Math.min(2, Math.max(key === 'rate' ? .75 : 1, value));
            if (key === 'rate' && this.reader.queue && !this.reader.paused) this.reader.play();
          }
        }
      }
      this.update();
    }

    render() {
      const s = this.state;
      const root = this.root;
      this.host.toggleAttribute('data-left', s.left);
      root.querySelector('aside').hidden = !s.show || this.collapsed;
      this.launcher.hidden = s.show ? !this.collapsed : !this.config.floating || !!this.redirect;
      root.getElementById('mask').hidden = !s.show || !s.mask;
      root.getElementById('lines').hidden = !s.show || !s.pointer;
      this.caption.hidden = !s.show || !s.bigtext;
      this.syncBookmark();
      root.querySelectorAll('[aria-pressed]:not([data-id=remember])').forEach(el => el.setAttribute('aria-pressed', s[el.dataset.id]));
      for (const key of ['rate', 'zoom', 'font']) {
        const output = root.getElementById(key);
        const value = key === 'rate' ? s[key] + this.t('speedUnit') : Math.round(s[key] * 100) + this.t('percentUnit');
        if (output.value !== value) output.value = value;
        const minus = root.querySelector(`[data-id="${key}-"]`);
        const plus = root.querySelector(`[data-id="${key}+"]`);
        const focused = root.activeElement;
        minus.disabled = s[key] <= (key === 'rate' ? .75 : 1);
        plus.disabled = s[key] >= 2 || (key === 'zoom' && !CSS.supports('zoom', '1.1'));
        if (focused === minus && minus.disabled) plus.focus();
        if (focused === plus && plus.disabled) minus.focus();
      }
      this.display(s);
      this.fonts.set(s.show ? s.font : 1);
      const css = effects(this.config.namespace, s);
      if (this.style.textContent !== css) this.style.textContent = css;
    }

    notify() {
      const { show, zoom, bigtext } = this.state;
      const current = { openState: show, zoomState: show ? zoom : 1, bigTextState: show && bigtext };
      const previous = this.previous;
      this.previous = current;
      for (const key in current) if (previous?.[key] !== current[key]) this.message.publish(key, current[key]);
    }

    update() {
      if (this.events.signal.aborted) return
      save(this.config.namespace, this.state);
      if (this.root) {
        this.render();
        this.notify();
      }
    }

    show(opener = document.activeElement) {
      if (this.events.signal.aborted) return
      if (opener && opener !== this.host && opener !== document.body) this.opener = opener;
      this.state.show = true;
      this.collapsed = false;
      this.update();
      this.root?.querySelector('[data-id=collapse]').focus();
    }

    updatePlayback(key) {
      // Avoid announcing the same live-region message at every sentence boundary.
      const message = this.t(key);
      if (this.status.textContent !== message) this.status.textContent = message;
      const pause = this.root.querySelector('[data-id=pause]');
      const label = this.t(this.reader.paused ? 'resume' : 'pause');
      if (pause.textContent !== label) pause.textContent = label;
      const index = this.reader.paragraph;
      const total = this.reader.article?.groups.length;
      const progress = this.root.getElementById('readingProgress');
      progress.hidden = index == null;
      if (!progress.hidden) {
        const meter = progress.querySelector('progress');
        const label = this.t('paragraph') + ' ' + (index + 1) + ' / ' + total;
        if (progress.firstChild.textContent !== label) {
          meter.max = total;
          meter.value = index + 1;
          meter.setAttribute('aria-valuetext', label);
          progress.firstChild.textContent = label;
        }
      }
      for (const control of this.root.querySelectorAll('.playback button,.paragraphs button')) {
        const id = control.dataset.id;
        const unavailable = !this.reader.queue ||
          (id === 'previous' && this.reader.index < 1) ||
          (id === 'previousParagraph' && !(index > 0)) ||
          (id === 'nextParagraph' && !(index + 1 < total));
        if (control.getAttribute('aria-disabled') !== String(unavailable)) {
          control.setAttribute('aria-disabled', String(unavailable));
        }
      }
    }

    stop() {
      clearTimeout(this.delay);
      this.lastText = '';
      this.continuous = false;
      this.reader?.stop();
      if (this.reader) this.updatePlayback('hint');
    }

    reset(clearBookmark = true) {
      if (this.events.signal.aborted) return
      if (clearBookmark && this.bookmark?.enabled) this.bookmark.toggle();
      this.stop();
      this.state = { ...defaults, show: this.state.show };
      if (this.root) this.root.querySelector('#voice').value = '';
      if (this.caption) this.caption.textContent = '';
      this.update();
    }

    close() {
      if (this.events.signal.aborted) return
      this.state.show = false;
      this.reset(false);
      const target = this.opener?.isConnected ? this.opener : this.launcher;
      target?.focus({ preventScroll: true });
      this.opener = null;
    }

    showTag() {
      this.redirect = true;
      this.close();
    }

    destroy() {
      if (this.events.signal.aborted) return
      this.stop();
      cancelAnimationFrame(this.frame);
      this.events.abort();
      this.bookmark?.destroy();
      this.fonts?.set(1);
      this.style?.remove();
      this.host?.remove();
    }
  }

  // A PJAX theme may execute the same bundle again, even before DOMContentLoaded.
  const key = Symbol.for('assist.auto');
  let instance = window[key];
  if (!instance) {
    instance = new Assist(window.AssistOptions);
    window[key] = instance;
    instance.events.signal.addEventListener('abort', () => { delete window[key]; }, { once:true });
  }
  var instance_default = instance;

  return instance_default;

}));
