/*! Assist | MIT | https://github.com/bishshi/assist */
(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? module.exports = factory() :
  typeof define === 'function' && define.amd ? define(factory) :
  (global = typeof globalThis !== 'undefined' ? globalThis : global || self, global.AssistEntry = factory());
})(this, (function () { 'use strict';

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
      if (head !== document.head || body !== document.body) watch();
      if (!body || !head || app.events.signal.aborted) return
      const missing = !app.host.isConnected;
      const needsFonts = app.fonts.scale !== 1 && !app.fonts.sheet.isConnected;
      if (!missing && app.style.isConnected && !needsFonts) return
      if (missing) {
        app.routeChanged();
        body.append(app.host);
        prepare();
      }
      if (!app.style.isConnected) head.append(app.style);
      if ((missing || needsFonts) && app.fonts.scale !== 1) app.fonts.refresh();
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

  // Keep docking separate from reading preferences so exiting doesn't move the button.
  function launcher(app) {
    const button = app.root.querySelector('[data-id=open]');
    if (!app.config.floating) return button

    button.className = 'launcher';
    button.setAttribute('aria-label', '打开无障碍阅读');
    button.title = '无障碍阅读（可拖动或用方向键移动）';
    button.innerHTML = `<svg aria-hidden="true" viewBox="0 0 32 32">
    <circle cx="16" cy="6" r="3.5" fill="currentColor" stroke="none"/>
    <path d="M5 11Q16 15 27 11M16 14V19M10 28L16 19L22 28" stroke-width="3.5"/>
  </svg>`;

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
      const x = Math.max(0, Math.min(drag.left + dx, app.host.clientWidth - button.offsetWidth));
      const y = Math.max(0, Math.min(drag.top + dy, app.host.clientHeight - button.offsetHeight));
      button.style.right = 'auto';
      button.style.left = x + 'px';
      button.style.top = y + 'px';
    });
    app.on(button, 'pointerup', e => {
      if (drag?.id !== e.pointerId) return
      drag = null;
      if (!moved) return
      left = button.offsetLeft + button.offsetWidth / 2 < app.host.clientWidth / 2;
      ratio = Math.min(1, button.offsetTop / Math.max(1, app.host.clientHeight - button.offsetHeight));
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
    app.on(button, 'keydown', e => {
      if (drag || e.altKey || e.ctrlKey || e.metaKey) return
      switch (e.key) {
        case 'ArrowLeft': left = true; break
        case 'ArrowRight': left = false; break
        case 'ArrowUp': ratio = Math.max(0, ratio - .1); break
        case 'ArrowDown': ratio = Math.min(1, ratio + .1); break
        default: return
      }
      e.preventDefault();
      dock(true);
    });
    return button
  }

  const palettes = {
    dark: ['黑底白字','#000','#fff'],
    yellow: ['黑底黄字','#000','#ffed69'],
    light: ['白底黑字','#fff','#000'],
    soft: ['柔和绿底','#e4f1df','#183527']
  };

  const ranges = {
    line: ['行距', 1, 3, .05, '倍','spacing'],
    letter: ['字距', 0, .4, .01, 'em','spacing'],
    band: ['遮罩开口', 50, 300, 10, 'px','mask'],
    shade: ['遮罩深度', 10, 90, 5, '%','mask'],
    captionSize: ['字幕字号', 20, 60, 2, 'px','bigtext']
  };

  function preferences(app) {
    const root = app.root;
    const group = root.querySelector('#custom');
    group.innerHTML = `<summary>显示设置</summary>
    <label>对比配色<select name="palette">${Object.entries(palettes).map(([k,[name]]) =>
      `<option value="${k}">${name}</option>`).join('')}</select></label>
    ${Object.entries(ranges).map(([key,[name,min,max,step]]) =>
      `<label>${name}<output></output><input type="range" name="${key}" min="${min}" max="${max}" step="${step}"></label>`).join('')}
    <label>字幕位置<select name="captionTop"><option value="false">底部</option><option value="true">顶部</option></select></label>
    <label>字幕背景<select name="captionLight"><option value="false">深蓝底白字</option><option value="true">白底黑字</option></select></label>`;
    app.on(group, 'input', e => {
      const {name,value} = e.target;
      const s = app.state;
      if (ranges[name]) {
        s[name] = Number(value);
        s[ranges[name][5]] = true;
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
      panel.style.top = Math.max(0,Math.min(y,innerHeight - panel.offsetHeight)) + 'px';
    };
    app.on(handle, 'pointerdown', e => {
      if (e.button !== 0) return
      drag = { x:e.clientX - panel.offsetLeft, y:e.clientY - panel.offsetTop };
      handle.setPointerCapture(e.pointerId);
    });
    app.on(handle, 'pointermove', e => {
      if (!drag || !handle.hasPointerCapture(e.pointerId)) return
      app.state.x = Math.max(0,Math.min(e.clientX - drag.x,innerWidth - panel.offsetWidth));
      app.state.y = Math.max(0,Math.min(e.clientY - drag.y,innerHeight - panel.offsetHeight));
      position();
    });
    app.on(handle, 'lostpointercapture', () => {
      drag = null;
      app.update();
    });
    const observer = new ResizeObserver(position);
    observer.observe(panel);
    app.on(window, 'resize', position);
    app.events.signal.addEventListener('abort', () => observer.disconnect(), { once:true });
    return s => {
      group.querySelectorAll('input,select').forEach(el => {
        el.value = s[el.name];
        if (el.type === 'range') el.previousElementSibling.value = el.value + ranges[el.name][4];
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
      for (const [key,[,min,max]] of Object.entries(ranges)) {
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

  // All three reading modes share the same exclusions.
  const excluded = 'input,textarea,select,option,script,style,template,noscript,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="searchbox"],[role="combobox"],[data-assist-private],[aria-hidden="true"],[hidden]';

  function accessibleName(el) {
    return el.getAttribute('aria-label') || (el.tagName === 'IMG' ? el.alt : '')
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
      if (!visibleStyle(el)) return false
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
    if (range && !range.intersectsNode(node)) return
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

  function readableText(root, limit = 300) {
    if (!allowed(root)) return ''
    let result = '';
    for (const {text} of fragments(root, null, true)) {
      // Leading block separators must not shorten the preview of nested text.
      result += (result ? text : text.trimStart()).slice(0, limit - result.length);
      if (result.length >= limit) break
    }
    return result.replace(/\s+/g,' ').trim() || root.title?.slice(0,limit) || ''
  }

  // Keep DOM offsets for CSS Highlights. Pull the next sentence only on demand.
  function* sentences(selector, range) {
    let root;
    const auto = !range && selector === undefined;
    if (range) {
      const node = range.commonAncestorContainer;
      root = node.nodeType === 1 ? node : node.parentElement;
    } else root = readingRoot(selector);
    if (!allowed(root)) return
    let text = '', spans = [];
    for (const part of fragments(root, range, false, auto)) {
      let offset = part.start;
      for (const match of part.text.matchAll(/[^。！？；!?]{1,100}[。！？；!?]?|[。！？；!?]/gu)) {
        const piece = match[0];
        if (part.node && piece.trim()) {
          const span = new Range();
          if (part.node.nodeType === Node.TEXT_NODE) {
            span.setStart(part.node, offset);
            span.setEnd(part.node, offset + piece.length);
          } else span.selectNodeContents(part.node);
          spans.push({ range:span, node:part.node, original:part.node.nodeType === Node.TEXT_NODE ? piece : part.text });
        }
        offset += piece.length;
        text += piece;
        if (text.length >= 100 || /[。！？；!?]$/.test(piece)) {
          if (text.trim()) yield { text:text.replace(/\s+/g,' ').trim(), spans };
          text = '';
          spans = [];
        }
      }
    }
    if (text.trim()) yield { text:text.replace(/\s+/g,' ').trim(), spans };
  }

  class Reader {
    constructor(report, caption, signal, options) {
      this.report = report;
      this.caption = caption;
      this.options = options;
      this.synth = window.speechSynthesis;
      this.synth?.addEventListener('voiceschanged', () => {
        if (this.pending && this.voices().length) this.pending();
      }, { signal });
    }

    voices() {
      return (this.synth?.getVoices() || []).filter(v => v.localService && /^zh([-_]|$)/i.test(v.lang))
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
      this.history = [];
      this.index = -1;
      CSS.highlights?.delete('assist-reading');
    }

    read(source, hoverTarget) {
      this.stop();
      this.queue = typeof source === 'string' ? sentencesOfText(source, hoverTarget) : source;
      this.move(1);
    }

    move(delta) {
      if (!this.queue || this.index + delta < 0) return
      this.index += delta;
      if (!this.history[this.index]) {
        const item = this.queue.next().value;
        if (!item) return this.finish(this.index ? '朗读结束' : '没有可朗读的内容')
        this.history.push(item);
        if (this.history.length > 50) {
          this.history.shift();
          this.index--;
        }
      }
      this.play();
    }

    finish(message) {
      this.stop();
      this.report(message);
    }

    pause() {
      if (!this.queue) return
      if (this.paused) return this.play()
      this.cancel();
      clearTimeout(this.timer);
      this.pending = null;
      this.paused = true;
      this.report('已暂停');
    }

    play() {
      this.cancel();
      this.paused = false;
      clearTimeout(this.timer);
      this.pending = null;
      if (!this.synth || !window.SpeechSynthesisUtterance) return this.finish('此浏览器不支持语音朗读')
      if (this.voices().length) return this.speak()
      this.pending = () => this.speak();
      this.timer = setTimeout(this.pending, 1800);
      this.report('正在加载本地语音');
    }

    speak() {
      clearTimeout(this.timer);
      this.pending = null;
      const options = this.options();
      const voices = this.voices();
      const voice = voices.find(v => v.voiceURI === options.voice) ||
        voices.find(v => /^zh[-_]CN$/i.test(v.lang)) || voices[0];
      if (!voice) return this.finish('未找到本地中文语音，请安装系统中文语音包')
      const { text, spans, hoverTarget, originalText } = this.history[this.index];
      if (hoverTarget && readableText(hoverTarget) !== originalText) {
        return this.finish('正文已变化，请重新朗读')
      }
      if (spans.length) {
        const elements = spans.map(({node}) => node.nodeType === 1 ? node : node.parentElement);
        // Only reuse ancestor checks within this synchronous playback attempt.
        const checked = new Set();
        if (elements.some(el => !allowed(el, checked)) || spans.some(({range,node,original}) =>
            node.nodeType === Node.TEXT_NODE
              ? range.startContainer !== node || range.toString() !== original
              : accessibleName(node) !== original)) {
          return this.finish('正文已变化，请重新朗读')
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
      this.report('正在朗读');
      msg.onend = () => {
        if (this.current !== msg) return
        this.current = null;
        this.move(1);
      };
      msg.onerror = () => {
        if (this.current === msg) this.finish('朗读失败，请检查系统语音设置');
      };
      this.synth.speak(msg);
    }
  }

  function* sentencesOfText(text, hoverTarget) {
    for (const [piece] of text.matchAll(/[^。！？；!?]{1,100}[。！？；!?]?|[。！？；!?]/gu)) {
      yield { text:piece, spans:[], hoverTarget, originalText:text };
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
    const [,bg,fg] = palettes[s.palette];
    if (s.contrast) rules.push(`html,body,${all}{background-color:${bg}!important;color:${fg}!important;text-shadow:none!important;border-color:${fg}!important}
    ${all}:is(a,a *){color:${bg === '#000' ? '#ffed69' : '#003b8e'}!important;text-decoration:underline!important}`);
    if (s.links) rules.push(`${all}:is(a[href],a[href] *){color:#102d48!important;background:#ffe368!important;text-decoration:underline!important}`);
    if (s.spacing) rules.push(`${all}{line-height:${s.line}!important;letter-spacing:${s.letter}em!important;word-spacing:.2em!important}`);
    if (s.motion) rules.push(`${all},${all}::before,${all}::after{animation:none!important;transition:none!important}html{scroll-behavior:auto!important}`);
    rules.push('::highlight(assist-reading){background-color:#ffdf55;color:#102d48}');
    return rules.join('\n')
  }

  const fontTargets = 'p,li,td,dd,blockquote,label,button,a,span,h1,h2,h3,h4,h5,h6,div,summary,pre';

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
          if (record.type === 'characterData') {
            const el = record.target.parentElement;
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
      for (const el of this.marked) el.removeAttribute(this.attr);
      this.marked = [];
      if (this.scale === 1) return
      const sizes = new Map();
      for (const el of document.body.querySelectorAll(fontTargets)) {
        if (el.hasAttribute(this.attr) || !hasText(el)) continue
        const size = parseFloat(getComputedStyle(el).fontSize);
        if (!sizes.has(size)) sizes.set(size, []);
        sizes.get(size).push(el);
      }
      const rules = [];
      for (const [size, elements] of sizes) {
        for (const el of elements) {
          el.setAttribute(this.attr, size);
          this.marked.push(el);
        }
        rules.push(`[${this.attr}="${size}"]{font-size:${size * this.scale}px!important}`);
      }
      this.sheet.textContent = rules.join('\n');
      document.head.append(this.sheet);
      this.observer.observe(document.body, {childList:true, characterData:true, subtree:true});
    }
  }

  var css = ":host {\n  all: initial !important;\n  position: fixed !important;\n  inset: 0 !important;\n  z-index: 2147483647 !important;\n  pointer-events: none !important;\n  font: 16px/1.5 system-ui, \"Microsoft YaHei\", sans-serif !important;\n  color: #102d48 !important;\n  --ink: #102d48;\n  --sea: #006762;\n  --mist: #edf4f6;\n  --edge: 14px;\n}\n* { box-sizing: border-box }\n[hidden] { display: none !important }\naside, [data-id=open] {\n  pointer-events: auto; position: absolute; right: var(--edge); top: var(--edge);\n  border-radius: 16px; background: white; box-shadow: 0 8px 36px #102d4838;\n  border: 1px solid #b5c8d0;\n}\n:host([data-left]) :is(aside,[data-id=open]:not(.launcher)) { right: auto; left: var(--edge) }\naside {\n  width: min(352px, 100% - 2 * var(--edge)); overflow: hidden;\n  display: flex; flex-direction: column; max-height: calc(100% - 2 * var(--edge));\n}\nheader, footer, .step, button { display: flex; align-items: center }\nheader { padding: 6px 10px 6px 18px; background: var(--ink); color: white; flex-wrap: wrap }\nstrong { cursor: grab; touch-action: none; user-select: none; margin-right: auto; font-size: 19px }\nsection { overflow: auto; overscroll-behavior: contain; padding: 14px }\nbutton {\n  font: inherit; font-weight: 600; justify-content: center; gap: 6px; cursor: pointer;\n  border-radius: 9px; border: 1px solid transparent; background: var(--mist);\n  color: inherit; padding: 6px; min-height: 44px; min-width: 44px;\n}\nsvg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round }\nheader button, footer button { background: transparent }\n.grid,.tools { display: grid; grid-template-columns: 2fr 1fr; gap: 8px }\n.tools { grid-template-columns: repeat(2,1fr); margin-top: 12px }\n[data-id=read], [data-id=open], [aria-pressed=true] { color: white; background: var(--sea) }\n[data-id=open] { padding: 10px 15px }\n[aria-pressed=true]::after { content: '✓'; font-weight: bold }\nbutton:hover { box-shadow: inset 0 0 0 2px currentColor }\nbutton:focus-visible { outline: 3px solid #ed8900; outline-offset: 1px }\nbutton:disabled { opacity: .5; cursor: default }\n[role=status] { color: #38536b; font-size: 14px; margin: 9px 0 }\n.step { min-height: 52px; border-top: 1px solid #d3e0e6 }\n.step span { flex: 1 }\n.step button { font-size: 23px; line-height: 1; background: transparent }\noutput { width: 64px; font-weight: bold; text-align: center; font-variant-numeric: tabular-nums }\nfooter { border-top: 1px solid #d3e0e6; justify-content: center }\nfooter button { width: 100% }\n#custom label { display: block; padding: 6px 2px }\n#custom output { float: right; width: auto }\n#custom input { display: block; width: 100%; min-height: 36px; accent-color: var(--sea) }\n#caption.top { top: 0; bottom: auto }\n#caption.light { background: white; color: black }\n#caption:empty { display: none }\n#caption {\n  pointer-events: auto; overscroll-behavior: contain;\n  position: absolute; bottom: 0; left: 0; width: 100%; overflow: auto; max-height: 28%;\n  background: var(--ink); color: white; text-align: center; padding: 8px 16px;\n  font-size: clamp(24px, 3vw, 42px); overflow-wrap: anywhere; border-top: 4px solid #54d8c2;\n}\n#mask { position: absolute; top: calc(var(--y,50%) - var(--height) / 2); height: var(--height); width: 100%; box-shadow: 0 0 0 150vmax rgb(6 23 42 / var(--shade)); border-block: 2px solid #54d8c2 }\n#lines::before, #lines::after { content: ''; position: absolute; background: #cf2525; outline: 1px solid white }\n#lines::before { top: var(--y,50%); width: 100%; height: 2px }\n#lines::after { left: var(--x,50%); height: 100%; width: 2px }\n@media (max-width: 480px) {\n  :host { --edge: 6px }\n  section { padding: 10px }\n  button { gap: 4px; font-size: 15px }\n  aside { max-height: calc(100% - 12px) }\n  .step { min-height: 46px }\n}\n\n.playback { display: grid; grid-template-columns: repeat(3,1fr); gap: 6px }\nsummary { padding: 10px 0; cursor: pointer; font-weight: 600 }\nselect, details button { width: 100%; font: inherit; min-height: 44px; margin-bottom: 8px }\nselect { border: 1px solid #7893a5; color: var(--ink); background: white; border-radius: 6px }\n\n[data-id=open].launcher {\n  --size: 56px;\n  width: var(--size); height: var(--size); padding: 0; border-radius: 50%;\n  top: clamp(var(--edge), (100% - var(--size)) * var(--position), 100% - var(--size) - var(--edge));\n  border: 2px solid white; box-shadow: 0 3px 12px #102d4859;\n  touch-action: none; user-select: none;\n}\n[data-id=open].launcher.dock-left { left: var(--edge); right: auto }\n.launcher svg { width: 34px; height: 34px; pointer-events: none }\n.launcher:hover { background: #004e4b }\n.launcher:active { cursor: grabbing }\n";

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
  function button(id, label, toggle = false) {
    return `<button type="button" data-id="${id}" ${toggle ? 'aria-pressed="false"' : ''}>
    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[id]}"/></svg>${label}</button>`
  }
  function step(id, label) {
    return `<div class="step"><span>${label}</span>
    <button type="button" data-id="${id}-" aria-label="降低${label}">−</button>
    <output id="${id}" aria-label="${label}"></output>
    <button type="button" data-id="${id}+" aria-label="提高${label}">+</button></div>`
  }
  function panel(root, nonce) {
    const style = document.createElement('style');
    if (nonce) style.nonce = nonce;
    style.textContent = css;
    root.innerHTML = `
    <div id="mask" hidden></div><div id="lines" hidden></div>
    <div id="caption" tabindex="0" role="region" aria-label="大字幕" hidden></div>
    <aside aria-label="无障碍阅读" hidden>
      <header><strong title="拖动调整面板位置">无障碍阅读</strong>${button('collapse','收起')}${button('close','退出')}</header>
      <section>
        <div class="grid">${button('read','朗读选区或正文')}${button('stop','停止')}</div>
        <div role="status"></div>
        <div class="playback">
          <button type="button" data-id="previous">上一句</button>
          <button type="button" data-id="pause">暂停</button>
          <button type="button" data-id="next">下一句</button>
        </div>
        <details><summary>语音设置</summary>
          <select id="voice" aria-label="本地中文语音"></select>
          <button type="button" data-id="follow" aria-pressed="false">跟随朗读滚动</button>
        </details>
        ${step('rate','语速')}${step('zoom','页面缩放')}${step('font','字号')}
        <div class="tools">
        ${Object.entries({hover:'指读',bigtext:'大字幕',mask:'阅读遮罩',pointer:'十字线',
          cursor:'大鼠标',spacing:'宽间距',contrast:'高对比度',links:'突出链接',motion:'减少动画',left:'左侧停靠'})
          .map(([id,label]) => button(id,label,true)).join('')}
        </div>
        <details id="custom"></details>
      </section>
      <footer>${button('reset','恢复默认')}</footer>
    </aside>
    ${button('open','阅读设置')}`;
    root.prepend(style);
  }

  const trigger = '#assist-open,[data-assist-open]';
  const hint = '选中文字后朗读，或直接朗读正文';

  class Assist {
    constructor({ namespace = 'wza-assist', content, nonce = document.currentScript?.nonce, disabled = [], shortcuts = true, floating = true } = {}) {
      if (!/^[a-zA-Z][\w-]*$/.test(namespace)) throw new Error('无效的工具条标识')
      this.config = { namespace, content, nonce, shortcuts, floating };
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
      if (document.body) this.mount();
      else this.on(document, 'DOMContentLoaded', () => this.mount());
    }

    on(target, type, fn) {
      target.addEventListener(type, fn, { signal: this.events.signal });
    }

    mount() {
      const { namespace } = this.config;
      if (document.getElementById(namespace)) throw new Error('工具条标识已被使用')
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
        for (const el of root.querySelectorAll('.grid,.playback,details:not(#custom),#rate,[role=status]')) {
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
      this.reader = new Reader(msg => {
        this.status.textContent = msg;
        if (!this.reader.queue) this.continuous = false;
        root.querySelector('[data-id=pause]').textContent = this.reader.paused ? '继续' : '暂停';
      }, text => {
        if (this.state.bigtext && this.continuous) {
          this.caption.textContent = text;
          this.caption.scrollTop = 0;
        }
      }, this.events.signal, () => this.state);
      const voices = root.querySelector('#voice');
      const refreshVoices = () => {
        voices.replaceChildren(new Option('自动选择本地中文语音',''));
        for (const v of this.reader.voices()) voices.add(new Option(v.name, v.voiceURI));
        voices.value = this.state.voice;
        if (voices.selectedIndex < 0) voices.selectedIndex = 0;
      };
      refreshVoices();
      if (this.reader.synth) this.on(this.reader.synth, 'voiceschanged', refreshVoices);
      this.on(voices, 'change', () => {
        this.state.voice = voices.value;
        if (this.reader.queue && !this.reader.paused) this.reader.play();
        this.update();
      });
      this.on(root, 'click', event => {
        const button = event.target.closest('button');
        if (button) this.action(button.dataset.id);
      });
      this.on(root, 'mousedown', e => {
        if (e.target.closest('[data-id=read]')) e.preventDefault();
      });
      this.on(document, 'click', event => {
        const opener = event.target.closest?.(trigger);
        if (!opener) return
        event.preventDefault();
        this.opener = opener;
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
        this.show();
      });
      this.on(document, 'keydown', e => {
        if (e.defaultPrevented || e.isComposing) return
        if (!this.config.shortcuts && (e.key === 'Escape' || e.altKey)) return
        if (e.key === 'Escape' && (e.target.closest?.('input,textarea,select,[contenteditable],[aria-expanded=true]') ||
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
      this.on(document, 'focusin', e => this.inspect(e.target));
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
      this.status.textContent = hint;
      this.render();
      queueMicrotask(() => { if (!this.events.signal.aborted) this.notify(); });
    }

    routeChanged() {
      if (!this.opener?.isConnected) this.opener = null;
      this.stop();
      if (this.caption) this.caption.textContent = '';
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
        const text = readableText(target);
        if (text && text === this.lastText) return
        this.lastText = text;
        if (s.bigtext) {
          this.caption.textContent = text;
          this.caption.scrollTop = 0;
        }
        if (s.hover && text) this.reader.read(text, target);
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
        case 'read': {
          this.stop();
          s.hover = false;
          this.update();
          const selection = window.getSelection();
          const range = selection?.rangeCount && !selection.isCollapsed ? selection.getRangeAt(0).cloneRange() : null;
          this.continuous = true;
          this.reader.read(sentences(this.config.content, range));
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
              if (s.hover) this.status.textContent = '指向文字或用键盘聚焦即可朗读';
            }
            if (id === 'bigtext') this.caption.textContent = s.bigtext ? '指向需要阅读的文字' : '';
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
      root.querySelectorAll('[aria-pressed]').forEach(el => el.setAttribute('aria-pressed', s[el.dataset.id]));
      for (const key of ['rate', 'zoom', 'font']) {
        root.getElementById(key).value = key === 'rate' ? s[key] + '×' : Math.round(s[key] * 100) + '%';
        root.querySelector(`[data-id="${key}-"]`).disabled = s[key] <= (key === 'rate' ? .75 : 1);
        root.querySelector(`[data-id="${key}+"]`).disabled = s[key] >= 2 || (key === 'zoom' && !CSS.supports('zoom', '1.1'));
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

    show() {
      if (this.events.signal.aborted) return
      this.state.show = true;
      this.collapsed = false;
      this.update();
      this.root?.querySelector('[data-id=collapse]').focus();
    }

    stop() {
      clearTimeout(this.delay);
      this.lastText = '';
      this.continuous = false;
      this.reader?.stop();
      if (this.root) this.root.querySelector('[data-id=pause]').textContent = '暂停';
      if (this.status) this.status.textContent = hint;
    }

    reset() {
      if (this.events.signal.aborted) return
      this.stop();
      this.state = { ...defaults, show: this.state.show };
      if (this.root) this.root.querySelector('#voice').value = '';
      if (this.caption) this.caption.textContent = '';
      this.update();
    }

    close() {
      if (this.events.signal.aborted) return
      this.state.show = false;
      this.reset();
      this.opener?.focus({ preventScroll: true });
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
