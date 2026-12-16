/* =========================================================
   壽司郎小遊戲 · 統一頂欄 (Club Bar)
   每個小遊戲載入時最先執行（由 waiting-club/app.js 注入）：
   · 統一紅色頂欄：Logo + 壽司郎小遊戲 + 音效 + 暫停 + 中/EN
   · 音效：全域靜音（攔截 WebAudio / <audio>）
   · 暫停：凍結計時器、動畫幀、CSS 動畫與音訊
   · 中英切換：有內建 i18n 的遊戲直接切換；其餘用字典翻譯畫面文字
   ========================================================= */
(function () {
  'use strict';
  if (window.__clubBar) return;
  const W = window, D = document;
  const GAME = String(W.CLUB_GAME ?? '');
  const LS = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* optional */ } }
  };
  const LANG_KEY = 'sushiro_club_lang';
  const SOUND_KEY = 'sushiro_club_sound';
  let lang = W.CLUB_LANG === 'en' || W.CLUB_LANG === 'zh' ? W.CLUB_LANG : (LS.get(LANG_KEY) === 'en' ? 'en' : 'zh');
  let muted = LS.get(SOUND_KEY) === '0';
  let paused = false;

  /* ---------------------------------------------------------
     1. 虛擬時鐘：暫停時凍結 performance.now / Date.now /
        requestAnimationFrame / setTimeout / setInterval
     --------------------------------------------------------- */
  const realPerf = performance.now.bind(performance);
  const realDate = Date.now;
  const realRAF = W.requestAnimationFrame.bind(W);
  const realCAF = W.cancelAnimationFrame.bind(W);
  const realST = W.setTimeout.bind(W);
  const realCT = W.clearTimeout.bind(W);
  const realCI = W.clearInterval.bind(W);
  const realSI = W.setInterval.bind(W);
  let pausedAt = 0, offset = 0;
  const vnow = () => (paused ? pausedAt : realPerf()) - offset;
  performance.now = vnow;
  Date.now = () => realDate() - (realPerf() - vnow());

  const timers = new Map();
  let timerSeq = 1e8;
  function arm(t) { t.real = realST(() => fire(t), Math.max(0, t.due - vnow())); }
  function fire(t) {
    if (!timers.has(t.id) || paused) return;
    if (t.iv) { t.due = vnow() + t.ms; arm(t); } else timers.delete(t.id);
    t.cb.apply(W, t.args);
  }
  function addTimer(cb, ms, args, iv) {
    const t = { id: ++timerSeq, cb, args, iv, ms: Math.max(iv ? 1 : 0, Number(ms) || 0) };
    t.due = vnow() + t.ms;
    timers.set(t.id, t);
    if (!paused) arm(t);
    return t.id;
  }
  W.setTimeout = function (cb, ms, ...args) {
    return typeof cb === 'function' ? addTimer(cb, ms, args, false) : realST(cb, ms, ...args);
  };
  W.setInterval = function (cb, ms, ...args) {
    return typeof cb === 'function' ? addTimer(cb, ms, args, true) : realSI(cb, ms, ...args);
  };
  W.clearTimeout = W.clearInterval = function (id) {
    const t = timers.get(id);
    if (t) { realCT(t.real); timers.delete(id); } else { realCT(id); realCI(id); }
  };

  const frames = new Map();
  let frameSeq = 0;
  function runFrame(id, ts) {
    const f = frames.get(id);
    if (!f) return;
    if (paused) { f.real = null; return; }
    frames.delete(id);
    f.cb(ts - offset);
  }
  W.requestAnimationFrame = function (cb) {
    const id = ++frameSeq, f = { cb, real: null };
    frames.set(id, f);
    if (!paused) f.real = realRAF((ts) => runFrame(id, ts));
    return id;
  };
  W.cancelAnimationFrame = function (id) {
    const f = frames.get(id);
    if (f) { if (f.real != null) realCAF(f.real); frames.delete(id); }
  };

  /* ---------------------------------------------------------
     2. 音訊：所有 AudioContext 經過一個總音量節點
     --------------------------------------------------------- */
  const NativeAC = W.AudioContext || W.webkitAudioContext;
  const contexts = new Set();
  if (NativeAC) {
    const proto = W.BaseAudioContext ? W.BaseAudioContext.prototype : NativeAC.prototype;
    const destGet = Object.getOwnPropertyDescriptor(proto, 'destination').get;
    const nativeResume = NativeAC.prototype.resume;
    class ClubAudioContext extends NativeAC {
      constructor(...a) {
        super(...a);
        try {
          const g = NativeAC.prototype.createGain.call(this);
          g.gain.value = muted ? 0 : 1;
          g.connect(destGet.call(this));
          this.__clubGain = g;
        } catch (e) { /* fall back to direct output */ }
        contexts.add(this);
        if (paused && this.state === 'running') { this.__clubResume = true; NativeAC.prototype.suspend.call(this); }
      }
      get destination() { return this.__clubGain || destGet.call(this); }
      resume() {
        if (paused) { this.__clubResume = true; return Promise.resolve(); }
        return nativeResume.call(this);
      }
    }
    W.AudioContext = ClubAudioContext;
    if (W.webkitAudioContext) W.webkitAudioContext = ClubAudioContext;
    contexts.nativeResume = nativeResume;
  }
  const media = new Set();
  const realPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    media.add(this);
    this.muted = muted;
    if (paused) { this.__clubResume = true; return Promise.resolve(); }
    return realPlay.call(this);
  };
  function applyMute() {
    contexts.forEach((c) => { if (c.__clubGain) c.__clubGain.gain.value = muted ? 0 : 1; });
    media.forEach((m) => { m.muted = muted; });
  }

  /* ---------------------------------------------------------
     3. 暫停 / 繼續
     --------------------------------------------------------- */
  let frozenAnims = [];
  function setPaused(on) {
    if (on === paused) return;
    if (adapter.nativePause) { adapter.nativePause(); return; }
    if (on) {
      paused = true;
      pausedAt = realPerf();
      timers.forEach((t) => realCT(t.real));
      frames.forEach((f) => { if (f.real != null) realCAF(f.real); f.real = null; });
      try { frozenAnims = D.getAnimations().filter((a) => a.playState === 'running'); frozenAnims.forEach((a) => a.pause()); } catch (e) { frozenAnims = []; }
      D.querySelectorAll('svg').forEach((s) => { try { s.pauseAnimations(); } catch (e) { /* */ } });
      contexts.forEach((c) => { if (c.state === 'running') { c.__clubResume = true; c.suspend(); } });
      media.forEach((m) => { if (!m.paused) { m.__clubResume = true; m.pause(); } });
      showPauseLayer(true);
    } else {
      offset += realPerf() - pausedAt;
      paused = false;
      timers.forEach(arm);
      frames.forEach((f, id) => { f.real = realRAF((ts) => runFrame(id, ts)); });
      frozenAnims.forEach((a) => { try { a.play(); } catch (e) { /* */ } });
      frozenAnims = [];
      D.querySelectorAll('svg').forEach((s) => { try { s.unpauseAnimations(); } catch (e) { /* */ } });
      contexts.forEach((c) => { if (c.__clubResume) { c.__clubResume = false; contexts.nativeResume.call(c).catch(() => {}); } });
      media.forEach((m) => { if (m.__clubResume) { m.__clubResume = false; realPlay.call(m).catch(() => {}); } });
      showPauseLayer(false);
    }
    paintBar();
  }
  // 暫停時攔下遊戲的鍵盤操作；空白鍵 / Enter / Esc / P 直接繼續
  W.addEventListener('keydown', (e) => {
    if (!paused) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    if ([' ', 'Enter', 'Escape', 'p', 'P'].includes(e.key)) setPaused(false);
  }, true);
  ['keyup', 'keypress'].forEach((type) => W.addEventListener(type, (e) => { if (paused) { e.stopImmediatePropagation(); e.preventDefault(); } }, true));

  /* ---------------------------------------------------------
     4. 翻譯引擎（給沒有內建英文的遊戲）
     --------------------------------------------------------- */
  const DICT = new Map();
  let KEYS = [];
  const RULES = [];
  const CJK = /[㐀-鿿぀-ヿ]/;
  const PUNCT = { '，': ', ', '。': '. ', '！': '! ', '？': '? ', '：': ': ', '；': '; ', '、': ', ', '（': ' (', '）': ') ', '「': ' "', '」': '" ', '《': ' "', '》': '" ', '／': '/', '　': ' ', '・': ' · ', '…': '…', '～': '~' };
  function dict(obj) { for (const k in obj) DICT.set(k, obj[k]); KEYS = [...DICT.keys()].sort((a, b) => b.length - a.length); }
  function rule(re, to) { RULES.push([re, to]); }
  function trCore(s) {
    const hit = DICT.get(s);
    if (hit != null) return hit;
    let out = s;
    for (const [re, to] of RULES) out = out.replace(re, to);
    if (CJK.test(out)) {
      for (const k of KEYS) if (out.includes(k)) out = out.split(k).join('\u0001' + DICT.get(k) + '\u0001');
    }
    if (out === s) return s;
    out = out.replace(/[，。！？：；、（）「」《》／　・～]/g, (c) => PUNCT[c]);
    return out.replace(/\u0001+/g, ' ').replace(/ {2,}/g, ' ').replace(/ ([,.!?:;)\]%])/g, '$1').replace(/([(\[]) /g, '$1').trim();
  }
  function tr(s) {
    if (lang !== 'en' || !s || !CJK.test(s)) return s;
    const core = s.trim();
    const lead = s.slice(0, s.indexOf(core)), trail = s.slice(s.indexOf(core) + core.length);
    const out = trCore(core);
    if (CJK.test(out) && missed.size < 200) missed.add(core);
    return out === core ? s : lead + out + trail;
  }
  const missed = new Set();
  W.clubTr = (s) => tr(String(s));
  W.__clubMissed = missed;

  const textMemo = new WeakMap();   // Text node -> {zh, en}
  const attrMemo = new WeakMap();   // Element -> {attr: {zh, en}}
  const ATTRS = ['aria-label', 'title', 'placeholder', 'alt'];
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'NOSCRIPT']);
  function inBar(n) { const e = n.nodeType === 1 ? n : n.parentElement; return !!(e && e.closest && e.closest('.club-bar-ui,.club-pause')); }
  function doText(n) {
    const p = n.parentElement;
    if (!p || SKIP.has(p.nodeName) || inBar(n)) return;
    const m = textMemo.get(n), cur = n.data;
    if (m && cur === m.en) { if (lang === 'zh') { n.data = m.zh; textMemo.delete(n); } return; }
    if (lang === 'en') {
      const en = tr(cur);
      if (en !== cur) { textMemo.set(n, { zh: cur, en }); n.data = en; } else textMemo.delete(n);
    } else textMemo.delete(n);
  }
  function doAttrs(el) {
    if (inBar(el)) return;
    let memo = attrMemo.get(el);
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const cur = el.getAttribute(a), m = memo && memo[a];
      if (m && cur === m.en) { if (lang === 'zh') { el.setAttribute(a, m.zh); delete memo[a]; } continue; }
      if (lang === 'en') {
        const en = tr(cur);
        if (en !== cur) { memo = memo || {}; memo[a] = { zh: cur, en }; attrMemo.set(el, memo); el.setAttribute(a, en); }
      } else if (memo) delete memo[a];
    }
    if (el.tagName === 'INPUT' && /^(button|submit)$/i.test(el.type)) {
      const v = el.value, m = memo && memo.value;
      if (m && v === m.en) { if (lang === 'zh') el.value = m.zh; }
      else if (lang === 'en') { const en = tr(v); if (en !== v) { memo = memo || {}; memo.value = { zh: v, en }; attrMemo.set(el, memo); el.value = en; } }
    }
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { if (SKIP.has(root.nodeName)) return; doAttrs(root); }
    const it = D.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: (n) => (n.nodeType === 1 && SKIP.has(n.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
    });
    let n;
    while ((n = it.nextNode())) n.nodeType === 3 ? doText(n) : doAttrs(n);
  }
  let observer = null;
  function startTranslator() {
    observer = new MutationObserver((list) => {
      for (const r of list) {
        if (r.type === 'characterData') doText(r.target);
        else if (r.type === 'attributes') doAttrs(r.target);
        else r.addedNodes.forEach(walk);
      }
    });
    observer.observe(D.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat('value') });
    const C2D = W.CanvasRenderingContext2D && W.CanvasRenderingContext2D.prototype;
    if (C2D) {
      const realMeasure = C2D.measureText;
      C2D.measureText = function (text) { return realMeasure.call(this, typeof text === 'string' ? tr(text) : text); };
      for (const fn of ['fillText', 'strokeText']) {
        const real = C2D[fn];
        // 英文較長時壓縮到原中文的寬度，避免超出招牌 / 框框
        C2D[fn] = function (text, x, y, maxWidth) {
          if (typeof text !== 'string') return real.apply(this, arguments);
          const en = tr(text);
          if (en !== text && maxWidth === undefined) {
            const room = realMeasure.call(this, text).width * 1.1;
            if (realMeasure.call(this, en).width > room) return real.call(this, en, x, y, room);
          }
          return maxWidth === undefined ? real.call(this, en, x, y) : real.call(this, en, x, y, maxWidth);
        };
      }
    }
  }
  function retranslate() { walk(D.body || D.documentElement); }

  /* ---------------------------------------------------------
     5. 各遊戲設定
     --------------------------------------------------------- */
  const $ = (s) => D.querySelector(s);
  const click = (s) => { const b = $(s); if (b) b.click(); };
  const ADAPTERS = {
    0: { // 芥末剛剛好
      prep() { LS.set('sushiro-wasabi-sound', 'true'); },
      header: '.sr-header', hide: ['.masthead']
    },
    1: { // 壽司大捕撈
      prep() { LS.set('sushiro-sushi-catch-sound', 'true'); },
      header: '.sr-header', hide: ['.masthead']
    },
    2: { // 壽司消消樂（內建中英）
      prep() { LS.set('sushiStack.mute', '0'); LS.set('sushiStack.lang', lang); },
      header: '#app>.sr-header', keep: ['.game-header .level-info'], hide: ['.toolbar', '.game-header'],
      nativeLang(l) { if (D.documentElement.lang.startsWith('en') !== (l === 'en')) click('#btnLang'); },
      nativePause() { click('#btnPause'); }
    },
    3: { header: '.sr-header' }, // 合成大壽司
    4: { header: '.sr-header', hide: ['#btnSound'] }, // Catch the Sushi
    5: { // 迴轉抓壽司 / 小廚房 / 結帳（內建中英）
      prep() {
        LS.set('sushiro.lang', lang);
        let s = {}; try { s = JSON.parse(LS.get('sushiro.v1') || '{}') || {}; } catch (e) { s = {}; }
        s.sound = true; LS.set('sushiro.v1', JSON.stringify(s));
      },
      header: 'header.site-header',
      nativeLang(l) { if (W.I18N && W.I18N.lang !== l) W.I18N.set(l); }
    },
    6: { // 壽司跳一跳
      prep() { LS.set('sushi-hop-muted', '0'); },
      header: '.sr-header', hide: ['#sound']
    },
    7: { // 一日店長
      prep() {
        try {
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i), v = localStorage.getItem(k);
            if (v && v.includes('"sfx"') && v.includes('"music"')) { const p = JSON.parse(v); p.sfx = true; p.music = true; localStorage.setItem(k, JSON.stringify(p)); }
          }
        } catch (e) { /* optional */ }
      },
      header: 'header.top', hide: ['#full']
    }
  };
  const adapter = ADAPTERS[GAME] || { header: '.sr-header' };
  const useDict = !adapter.nativeLang;

  /* ---------------------------------------------------------
     6. 頂欄
     --------------------------------------------------------- */
  const LOGO = new URL('logo.png', D.currentScript ? D.currentScript.src : location.href).href;
  const ICON = {
    on: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
    off: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.5" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1.5" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor"/></svg>'
  };
  const T = {
    zh: { tag: '壽司郎小遊戲', soundOn: '音效：開（按此靜音）', soundOff: '音效：關（按此開啟）', pause: '暫停', resume: '繼續', lang: '切換語言：中文 / English', paused: '遊戲暫停', pausedSub: '休息一下，準備好就繼續。', cont: '繼續遊戲' },
    en: { tag: 'Sushiro Mini Games', soundOn: 'Sound on (tap to mute)', soundOff: 'Sound off (tap to unmute)', pause: 'Pause', resume: 'Resume', lang: 'Switch language: 中文 / English', paused: 'Paused', pausedSub: 'Take a break. Resume when you are ready.', cont: 'Resume game' }
  };
  const CSS = `
.club-bar{position:sticky!important;top:0!important;left:auto!important;right:auto!important;z-index:1000!important;display:flex!important;align-items:center!important;gap:8px!important;
  height:auto!important;min-height:58px!important;margin:0!important;padding:6px 12px!important;box-sizing:border-box!important;width:auto!important;max-width:none!important;
  background:#e60012!important;color:#fff!important;border:0!important;border-bottom:4px solid #b3000e!important;border-radius:0!important;box-shadow:none!important;
  grid-template-columns:none!important;transform:none!important;
  font-family:"PingFang HK","PingFang SC","Noto Sans TC","Microsoft JhengHei",system-ui,-apple-system,sans-serif!important;text-align:left!important}
.club-bar>:not(.club-bar-ui){display:none!important}
.club-bar .club-bar-ui{display:flex!important;align-items:center;gap:8px;width:100%;min-width:0}
.club-bar .cb-logo{width:40px;height:40px;flex:none;border-radius:50%;background:#fff;border:2px solid #b3000e;padding:3px;display:grid;place-items:center;box-sizing:border-box}
.club-bar .cb-logo img{width:100%;height:100%;object-fit:contain;display:block}
.club-bar .cb-tag{font-size:.8rem;font-weight:800;line-height:1.2;background:rgba(255,255,255,.18);padding:4px 10px;border-radius:999px;white-space:nowrap;color:#fff;letter-spacing:0}
.club-bar .cb-slot{flex:1 1 auto;min-width:0;display:flex;justify-content:flex-end;align-items:center}
.club-bar .cb-slot:empty{display:none}
.club-bar .cb-right{display:flex;align-items:center;gap:6px;margin-left:auto;flex:none}
.club-bar .cb-btn{all:unset;box-sizing:border-box!important;height:36px!important;min-width:36px!important;padding:0 8px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;
  border:2px solid rgba(255,255,255,.8)!important;border-radius:999px!important;background:transparent!important;color:#fff!important;cursor:pointer!important;
  font:800 .85rem/1 "PingFang HK","PingFang SC",system-ui,sans-serif!important;box-shadow:none!important;transform:none!important;-webkit-tap-highlight-color:transparent}
.club-bar .cb-btn:active{background:rgba(255,255,255,.22)!important}
.club-bar .cb-btn:focus-visible{outline:3px solid #fff!important;outline-offset:2px!important}
.club-bar .cb-btn[aria-pressed="true"]{background:#fff!important;color:#e60012!important}
.club-bar .cb-lang{padding:0 10px!important;gap:2px}
.club-bar .cb-lang span{opacity:.6}
.club-bar .cb-lang span.on{opacity:1;text-decoration:underline;text-underline-offset:3px}
@media (max-width:360px){.club-bar{padding:6px 8px!important}.club-bar .club-bar-ui{gap:5px}.club-bar .cb-logo{width:34px;height:34px}.club-bar .cb-tag{font-size:.72rem;padding:3px 8px}.club-bar .cb-btn{height:32px!important;min-width:32px!important}}
.club-pause{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:20px;background:rgba(43,29,22,.55);font-family:"PingFang HK","PingFang SC",system-ui,sans-serif;border:0;margin:0;width:100%;height:100%;max-width:none;max-height:none;box-sizing:border-box}
.club-pause::backdrop{background:transparent}
.club-pause .cp-card{width:min(300px,100%);background:#fff;border:3px solid #5b3a29;border-radius:22px;box-shadow:0 4px 0 rgba(91,58,41,.18);padding:22px 20px;text-align:center;color:#2b1d16;box-sizing:border-box}
.club-pause h2{margin:0 0 6px;font-size:1.5rem;font-weight:900;color:#b3000e}
.club-pause p{margin:0 0 16px;font-size:.9rem;color:#7a6355;line-height:1.5}
.club-pause button{all:unset;box-sizing:border-box;display:block;width:100%;padding:12px 0;border:3px solid #5b3a29;border-radius:999px;background:#e60012;color:#fff;font-weight:900;font-size:1.05rem;text-align:center;cursor:pointer;box-shadow:0 5px 0 #b3000e}
.club-pause button:active{transform:translateY(4px);box-shadow:0 1px 0 #b3000e}
/* 消消樂：道具下方顯示一行使用說明 */
body.sr-stack .props-panel .prop-desc{display:block!important;margin-top:2px;font-size:10.5px!important;line-height:1.25;color:#7a6355!important;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
/* 消消樂：關卡資訊放進頂欄 */
.club-bar .cb-slot .level-info{display:flex!important;flex-direction:column;align-items:center;gap:3px;min-width:0;max-width:100%}
.club-bar .cb-slot .level-name{color:#fff!important;font-size:14px!important;font-weight:900;white-space:nowrap;line-height:1.1}
.club-bar .cb-slot .progress{width:72px!important;max-width:100%;height:7px!important;background:rgba(255,255,255,.3)!important;border:1.5px solid #b3000e!important;border-radius:99px;overflow:hidden}
.club-bar .cb-slot .progress i{background:#fff!important}
.club-bar .cb-slot .score-hint{display:none!important}
`;
  let barUI = null, pauseLayer = null;
  function el(tag, cls, html) { const e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function buildBar() {
    if (barUI && barUI.isConnected) return true;
    const h = $(adapter.header);
    if (!h) return false;
    (adapter.hide || []).forEach((s) => D.querySelectorAll(s).forEach((n) => { n.style.setProperty('display', 'none', 'important'); }));
    h.classList.add('club-bar');
    barUI = el('div', 'club-bar-ui');
    const logo = el('span', 'cb-logo');
    const img = el('img'); img.src = LOGO; img.alt = 'Sushiro 壽司郎'; logo.append(img);
    const tag = el('span', 'cb-tag');
    const slot = el('div', 'cb-slot');
    (adapter.keep || []).forEach((s) => { const k = h.querySelector(s) || $(s); if (k) slot.append(k); });
    const right = el('div', 'cb-right');
    const bSound = el('button', 'cb-btn cb-sound'); bSound.type = 'button';
    const bPause = el('button', 'cb-btn cb-pause'); bPause.type = 'button';
    const bLang = el('button', 'cb-btn cb-lang', '<span data-l="zh">中</span>/<span data-l="en">EN</span>'); bLang.type = 'button';
    bSound.addEventListener('click', () => { muted = !muted; LS.set(SOUND_KEY, muted ? '0' : '1'); applyMute(); paintBar(); });
    bPause.addEventListener('click', () => setPaused(!paused));
    bLang.addEventListener('click', () => setLang(lang === 'zh' ? 'en' : 'zh', true));
    right.append(bSound, bPause, bLang);
    barUI.append(logo, tag, slot, right);
    h.prepend(barUI);
    paintBar();
    return true;
  }
  function paintBar() {
    if (!barUI) return;
    const t = T[lang];
    barUI.querySelector('.cb-tag').textContent = t.tag;
    const s = barUI.querySelector('.cb-sound');
    s.innerHTML = muted ? ICON.off : ICON.on;
    s.setAttribute('aria-label', muted ? t.soundOff : t.soundOn); s.title = muted ? t.soundOff : t.soundOn;
    const p = barUI.querySelector('.cb-pause');
    p.innerHTML = paused ? ICON.play : ICON.pause;
    p.setAttribute('aria-label', paused ? t.resume : t.pause); p.title = paused ? t.resume : t.pause;
    p.setAttribute('aria-pressed', String(paused));
    const l = barUI.querySelector('.cb-lang');
    l.setAttribute('aria-label', t.lang); l.title = t.lang;
    l.querySelectorAll('span').forEach((x) => x.classList.toggle('on', x.dataset.l === lang));
  }
  function showPauseLayer(on) {
    if (!on) {
      if (pauseLayer) { try { pauseLayer.close(); } catch (e) { /* */ } pauseLayer.remove(); pauseLayer = null; }
      return;
    }
    const t = T[lang];
    pauseLayer = el('dialog', 'club-pause', `<div class="cp-card"><h2></h2><p></p><button type="button"></button></div>`);
    pauseLayer.querySelector('h2').textContent = t.paused;
    pauseLayer.querySelector('p').textContent = t.pausedSub;
    const b = pauseLayer.querySelector('button');
    b.textContent = t.cont;
    b.addEventListener('click', () => setPaused(false));
    pauseLayer.addEventListener('cancel', (e) => { e.preventDefault(); setPaused(false); });
    pauseLayer.addEventListener('pointerdown', (e) => { if (e.target === pauseLayer) setPaused(false); });
    D.body.append(pauseLayer);
    try { pauseLayer.showModal(); } catch (e) { pauseLayer.setAttribute('open', ''); }
    realST(() => b.focus(), 0);
  }

  /* ---------------------------------------------------------
     7. 語言
     --------------------------------------------------------- */
  function setLang(l, fromUser) {
    lang = l;
    LS.set(LANG_KEY, l);
    if (adapter.nativeLang) adapter.nativeLang(l);
    else { D.documentElement.lang = l === 'en' ? 'en' : 'zh-Hant-HK'; retranslate(); redrawCanvas(); }
    paintBar();
    if (pauseLayer) { const t = T[l]; pauseLayer.querySelector('h2').textContent = t.paused; pauseLayer.querySelector('p').textContent = t.pausedSub; pauseLayer.querySelector('button').textContent = t.cont; }
    if (fromUser) { try { parent.postMessage({ type: 'club-lang', lang: l }, '*'); } catch (e) { /* standalone */ } }
  }
  // 靜止畫面（未在跑動畫的 canvas）切換語言後請遊戲重畫一次
  function redrawCanvas() { try { W.dispatchEvent(new Event('resize')); } catch (e) { /* */ } }
  W.addEventListener('message', (e) => {
    const m = e.data;
    if (!m || e.source !== parent) return;
    if (m.type === 'club-lang' && (m.lang === 'zh' || m.lang === 'en') && m.lang !== lang) setLang(m.lang, false);
    if (m.type === 'club-pause') setPaused(!!m.paused);
  });

  /* ---------------------------------------------------------
     8. 啟動
     --------------------------------------------------------- */
  if (adapter.prep) adapter.prep();
  const style = D.createElement('style');
  style.textContent = CSS;
  (D.head || D.documentElement).append(style);
  if (useDict) startTranslator();
  function boot() {
    if (!buildBar()) {
      const mo = new MutationObserver(() => { if (buildBar()) mo.disconnect(); });
      mo.observe(D.documentElement, { childList: true, subtree: true });
    }
    if (useDict && lang === 'en') { D.documentElement.lang = 'en'; retranslate(); redrawCanvas(); }
    if (adapter.nativeLang) adapter.nativeLang(lang);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
  W.addEventListener('load', () => { if (useDict && lang === 'en') { retranslate(); redrawCanvas(); } });

  W.__clubBar = { setPaused, setLang, get lang() { return lang; }, get paused() { return paused; }, get muted() { return muted; }, tr };

  /* ---------------------------------------------------------
     9. 字典（繁 / 簡都收）
     --------------------------------------------------------- */
  if (!useDict) return;
  // —— 規則：含數字的動態句子 ——
  rule(/剩餘 (\d+) 條生命/g, '$1 lives left');
  rule(/煙霧散去倒數：(\d+) 秒/g, 'Smoke clears in $1 s');
  rule(/本關獲得 (\d+)(?:／(\d+))? 分。/g, (m, a, b) => 'You scored ' + a + (b ? ' / ' + b : '') + ' points this level. ');
  rule(/夾到炸彈！ −(\d+) 秒/g, 'Bomb! −$1 s');
  rule(/煙霧來了！ (\d+) 秒/g, 'Smoke! $1 s');
  rule(/夾到了！ \+(\d+)/g, 'Got it! +$1');
  rule(/跳过 (\d+) 盘 · 本轮 (\d+) 分 · 最高 (\d+) 分/g, '$1 plates hopped · $2 pts this round · Best $3');
  rule(/([\d.]+) 秒后 ([+−-]\d+) 分/g, '$2 pts in $1 s');
  rule(/累計接待 (\d+) 位顧客 · 最高連擊 (\d+)/g, 'Guests served: $1 · Best combo: $2');
  rule(/(\d+) 秒內完成 (\d+) 位顧客的全單，營業額達 (\d+) 即可拿三星。/g, 'Serve $2 guests’ full orders within $1 s and reach $3 in sales for three stars.');
  rule(/第 ?(\d+) ?關解鎖/g, 'Unlocks at level $1');
  rule(/開始第 ?(\d+) ?關/g, 'Start level $1');
  rule(/第 ?(\d+) ?[關关]/g, 'Level $1');
  rule(/第 ?(\d+) ?章/g, 'Chapter $1');
  rule(/第 ?(\d+) ?批/g, 'Wave $1');
  rule(/下一批 (\d+) 秒/g, 'next wave in $1 s');
  rule(/(\d+) 位待出餐/g, '$1 waiting for food');
  rule(/剩 (\d+) 秒/g, '$1 s left');
  rule(/(\d+) 秒耐心/g, '$1 s patience');
  rule(/(\d+) 金幣升級/g, 'Upgrade · $1 coins');
  rule(/(\d+) ?金幣/g, '$1 coins');
  rule(/^目前無法使用「(.+)」$/g, (m, a) => 'Can’t use "' + trCore(a) + '" right now');
  rule(/^把(.+)拖到空餐盤$/g, (m, a) => 'Drag ' + trCore(a) + ' to an empty plate');
  rule(/^(.+)已升級$/g, (m, a) => trCore(a) + ' upgraded');
  rule(/^交付(.+)$/g, (m, a) => 'Deliver ' + trCore(a));
  rule(/(炙燒爐|炸鍋|茶飲機|醋飯|三文魚|吞拿魚|鮮蝦|玉子燒|海苔|魚籽|青瓜|牛油果|蟹柳|捲製|切件|沙律醬|取出炸物|茶杯|湯碗|盛味噌湯|蔥花豆腐)中(?![\u3400-\u9fff])/g, (m, a) => trCore(a) + '…');
  rule(/([+−-]\d+) ?分/g, '$1 pts');
  rule(/(\d+) ?[連连][擊击]?/g, (m, n) => 'Combo ' + n);
  rule(/(\d+(?:\.\d+)?) ?秒/g, '$1 s');

  dict({
    // 共用
    '壽司郎': 'Sushiro', '寿司郎': 'Sushiro', '壽司郎小遊戲': 'Sushiro Mini Games', '寿司郎小游戏': 'Sushiro Mini Games', 'Sushiro 壽司郎': 'Sushiro',
    '试玩版': 'Demo', '試玩版': 'Demo', '開始遊戲': 'Start game', '开始游戏': 'Start game', '再玩一次': 'Play again', '重新開始': 'Restart', '重新开始': 'Restart',
    '本輪完結': 'Round over', '歷史最高': 'All-time best', '最高': 'Best', '最高分': 'Best', '分數': 'Score', '得分': 'Score', '記分': 'Score', '记分': 'Score',
    '音效開': 'Sound on', '音效關': 'Sound off', '音效：开': 'Sound: on', '音效：关': 'Sound: off', '音效': 'Sound', '開啟音效': 'Turn sound on', '關閉音效': 'Turn sound off',
    '遊戲大廳': 'Game lobby', '返回遊戲大廳': 'Back to lobby', '下一關': 'Next level', '關卡': 'Level', '剩餘': 'Left', '秒': 's', '分': 'pts', '空格': 'Space',
    '三文魚': 'Salmon', '玉子': 'Tamago', '赤蝦': 'Red shrimp', '吞拿魚': 'Tuna', '鮮蝦': 'Shrimp',

    // 0 芥末剛剛好
    '芥末剛剛好！｜Wasabi Perfect! 试玩版': 'Wasabi Perfect! Demo', '芥末剛剛好！': 'Wasabi Perfect!', '遊戲分數與生命': 'Score and lives', '生命': 'Lives',
    '指針進入綠色區域時，按「擠芥末！」': 'Tap "Squeeze!" when the needle is inside the green zone', '時機': 'Timing', '綠色區域內命中': 'Hit inside the green zone',
    '最後分數': 'Final score', '傳奇芥末大師': 'Legendary Wasabi Master', '芥末大師': 'Wasabi Master', '壽司達人': 'Sushi Pro', '芥末進階生': 'Wasabi Apprentice',
    '芥末練習生': 'Wasabi Trainee', '擠芥末！': 'Squeeze!', '剛剛好！': 'Perfect!', '擠多了！': 'Too much!', '條生命': 'lives',

    // 1 壽司大捕撈
    '壽司大捕撈！｜Sushi Catch! 试玩版': 'Sushi Catch! Demo', '壽司大捕撈！': 'Sushi Catch!', '本關狀態': 'Level status', '本關分數': 'Level score', '目標': 'Goal',
    '壽司餐枱，筷子在上方擺動，壽司及空碟分布在下方': 'Sushi table: chopsticks swing above, sushi and empty plates below',
    '海獺準備開餐！': 'The otter is ready to eat!', '看準筷子的方向再落筷。高分壽司在最後一排，夾到炸彈會扣 4 秒。': 'Watch where the chopsticks point, then strike. High-value sushi sits in the back row; grabbing a bomb costs 4 seconds.',
    '玩《芥末剛剛好！》': 'Play "Wasabi Perfect!"', '夾壽司！': 'Grab!', '等筷子對準想夾的壽司，再點一下。': 'Wait until the chopsticks line up with a sushi, then tap.',
    '避開重碟和煙霧彈，再瞄準後排。': 'Avoid heavy plates and smoke bombs, then aim for the back row.', '回收中…': 'Retracting…',
    '遊戲暫停': 'Paused', '休息一下': 'Take a break', '倒數已暫停，準備好就繼續。': 'The countdown is paused. Continue when you are ready.', '繼續遊戲': 'Resume',
    '目標達成': 'Goal reached', '通關！': 'Level clear!', '下一關會出現重碟和煙霧彈。': 'Heavy plates and smoke bombs appear next level.', '時間到！': 'Time’s up!',
    '炸彈扣了 4 秒。': 'The bomb cost 4 seconds.', '選一款遊戲開始。': 'Pick a game to start.', '玩《壽司大捕撈！》': 'Play "Sushi Catch!"',
    '累計總分': 'Total score', '到達關卡': 'Level reached', '抓到壽司': 'Sushi caught', '黃金壽司': 'Gold sushi',
    '好重呀！': 'So heavy!', '差一點！': 'So close!', '太幸運了！ +200': 'Lucky! +200', '夾到重空碟！': 'Heavy empty plate!', '白忙一場！': 'All for nothing!',
    '煙霧': 'Smoke', '重碟': 'Heavy', '迷你三文魚': 'Mini salmon', '甜蝦': 'Sweet shrimp', '赤身吞拿魚': 'Lean tuna', '巨型三文魚': 'Giant salmon',
    '限定黃金壽司': 'Limited gold sushi', '空碟': 'Empty plate', '炸彈': 'Bomb', '重空碟': 'Heavy plate', '煙霧彈': 'Smoke bomb',

    // 3 合成大壽司
    '合成大寿司': 'Sushi Merge', '相同的食材碰在一起就会升级': 'Matching ingredients merge into the next tier', '饭粒一路合到大拼盘': 'from a grain of rice all the way to a grand platter',
    '合成大寿司游戏区': 'Sushi Merge play area', '相同食材相撞，就会合成上一级': 'When two identical ingredients touch, they merge into the next tier',
    '食材会': 'Ingredients ', '自动匀速下落': 'fall automatically', '，左右移动把它摆好': ' — move left or right to place them',
    '两个': 'Two ', '相同': 'identical', '的食材碰在一起就升级，越大越值钱': ' ingredients merge when they touch — bigger is worth more',
    '堆过红色虚线就收摊，先挑个火候吧': 'Stack past the red dashed line and the shop closes. Pick a speed first!',
    '轻松': 'Easy', '慢速': 'Slow', '标准': 'Normal', '中速': 'Medium', '高峰': 'Rush', '快速': 'Fast', '开始营业': 'Open shop',
    '下一个': 'Next', '合成路线': 'Merge path', '左移': 'Left', '右移': 'Right', '加速下落': 'Drop faster', '按住加速': 'Hold to speed up',
    '拖动摆位': 'Drag to place', '加速': 'speed up', '微调': 'nudge',
    '玉子鸡': 'Tamago Chick', '玉子蟹柳黑猫': 'Tamago Crab Cat', '鲜虾小兔': 'Shrimp Bunny', '三文鱼白熊': 'Salmon Polar Bear', '三文鱼鱼籽熊猫': 'Salmon Roe Panda',
    '鱿鱼老虎': 'Squid Tiger', '金枪鱼海獭': 'Tuna Otter', '收摊啦': 'Shop closed!', '本局得分': 'Score', '再来一局': 'Play again',

    // 4 Catch the Sushi
    '寫實版 · 三個一樣就消除': 'Photo edition · match three to clear', '點最上層的壽司放進下方托盤，': 'Tap the sushi on top to move it into the tray below. ',
    '湊齊 3 個一樣就會消除；托盤塞滿就輸了。': 'Three of a kind clear; if the tray fills up, you lose.', '托盤滿了！': 'Tray full!', '壽司堆太多了，再試一次吧！': 'Too much sushi piled up. Try again!',
    '已消除': 'Cleared', '回到開始': 'Back to start', '過關！': 'Level clear!', '壽司全部收完，太厲害了！': 'Every sushi cleared. Amazing!', '用時': 'Time',
    '撤回': 'Undo', '配對': 'Match', '洗牌': 'Shuffle', '撤回已用完': 'No undos left', '托盤裡沒有壽司': 'The tray is empty', '已撤回一步': 'Undid one move',
    '配對已用完': 'No matches left', '沒有可配對的壽司': 'Nothing to match', '配對成功！': 'Matched!', '洗牌已用完': 'No shuffles left', '沒有可洗的牌': 'Nothing to shuffle',
    '已洗牌': 'Shuffled', '本關重新開始': 'Level restarted',

    // 6 壽司跳一跳
    '寿司跳盘挑战': 'Sushi Plate Hop', '按住蓄力，松开跳向下一盘。跳中盘心，连击加分！': 'Hold to charge, release to hop to the next plate. Land dead centre for combo points!',
    '计分板': 'Scoreboard', '盘心连击': 'Centre combo', '跳盘游戏区域，按住空格蓄力，松开起跳': 'Plate hop area. Hold Space to charge, release to jump',
    '准备上桌': 'Ready to hop', '长按游戏区域或空格键。蓄力越久，跳得越远。': 'Press and hold the play area or Space. The longer you charge, the farther you jump.',
    '选择角色': 'Choose a character', '鲑鱼籽熊猫': 'Salmon Roe Panda', '甜虾兔': 'Sweet Shrimp Bunny', '玩法说明': 'How to play',
    '按住画面或空格键蓄力，松开起跳。按得越久，跳得越远。': 'Hold the screen or Space to charge, release to jump. Hold longer to jump farther.',
    '瞄准下一叠盘。前 3 跳可参考蓄力条上的浅黄色范围。': 'Aim for the next stack. For the first 3 jumps, the pale yellow band on the charge bar shows a good range.',
    '落盘加 1 分，金盘额外加 3 分。连续命中盘心的奖励依次为 +2、+4、+8、+16、+32，之后每次最多 +32。跳偏会清空连击，掉出餐盘则结算。': 'Landing scores 1 point; gold plates add 3 more. Consecutive centre hits earn +2, +4, +8, +16, +32, then up to +32 each. An off-centre landing resets the combo; falling off ends the round.',
    '从第 10 盘起，后期金盘和旋转盘停够 3 秒分别加 10 或 5 分。落到旋转盘会晕 1 秒，清醒后才能起跳。碎盘停满 1 秒会碎裂并扣 3 分，角色掉到下层后可继续跳。每盘只结算一次。': 'From plate 10, staying 3 seconds on a gold or spinning plate earns 10 or 5 points. Spinning plates make you dizzy for 1 second. Cracked plates break after 1 second (−3 points) and drop you a level, then you can keep jumping. Each plate scores once.',
    '开始挑战': 'Start', '前 3 跳会提示合适的蓄力范围。': 'The first 3 jumps show a suggested charge range.',
    '餐盘 · 落地 +1': 'Plate · landing +1', '金盘 · 额外 +3': 'Gold plate · bonus +3', '茶点盘 · 更小更难跳': 'Dessert plate · smaller and harder',
    '后期旋转盘 · 3 秒 +5': 'Spinning plate (late) · 3 s +5', '后期碎盘 · 1 秒 −3': 'Cracked plate (late) · 1 s −3', '或触屏长按': 'or press and hold on touch',
    '角色素材：': 'Character art: ', '寿司郎「だっこずし」': 'Sushiro "Dakko-zushi"', '同人小游戏': 'fan-made mini game',
    '金盘': 'Gold plate', '旋转盘': 'Spinning plate', '碎盘': 'Cracked plate', '已结算': 'scored', '清醒了 · 可以继续跳': 'Awake · you can jump again',
    '蓄力中 · 松开起跳': 'Charging · release to jump', '继续按住蓄力，松开起跳。': 'Keep holding to charge, release to jump.', '跳跃中…': 'Jumping…',
    '跳出餐盘了': 'Fell off the plate', '盘心命中': 'Dead centre', '稳稳落盘': 'Safe landing', '头晕中 · 1 秒后可以继续跳': 'Dizzy · jump again in 1 s',
    '金盘 +3': 'Gold plate +3', '茶点盘': 'Dessert plate', '金盘 · 可停留': 'Gold plate · stay', '下一盘': 'Next plate', '可以继续跳': 'jump again',
    '本轮结束': 'Round over', '再跳一局': 'Hop again',

    // 7 一日店長
    '壽司郎の一日店長': 'Sushiro: Sushi Master for a Day', '‹ 遊戲大廳': '‹ Game lobby', '音樂及音效設定': 'Music and sound settings', '聲音': 'Sound', '全螢幕': 'Full screen',
    '一日店長': 'Sushi Master', 'の': '', '捏一貫好壽司，招待今天的客人。': 'Make great sushi and serve today’s guests.', '開始營業': 'Open shop',
    '迴轉壽司': 'Conveyor Sushi', '營業中': 'Open', '遊戲功能': 'Game menu', '暫停': 'Pause', '料理台': 'Prep counter', '烹調設備': 'Cooking equipment', '備料區': 'Ingredients',
    '壽司郎 · 7025 遊戲企劃': 'Sushiro · 7025 game project', '迴 轉 壽 司': 'KAITEN SUSHI',
    '三文魚壽司': 'Salmon nigiri', '吞拿魚壽司': 'Tuna nigiri', '鮮蝦壽司': 'Shrimp nigiri', '玉子燒壽司': 'Tamago nigiri', '魚籽軍艦': 'Roe gunkan', '加州卷': 'California roll',
    '炙燒三文魚': 'Seared salmon', '日式炸蝦': 'Shrimp tempura', '抹茶': 'Matcha', '味噌湯': 'Miso soup',
    '醋飯': 'Sushi rice', '玉子燒': 'Tamagoyaki', '海苔': 'Nori', '魚籽': 'Roe', '青瓜': 'Cucumber', '牛油果': 'Avocado', '蟹柳': 'Crab stick', '捲製': 'Roll', '切件': 'Slice',
    '炙燒爐': 'Torch', '沙律醬': 'Mayo', '炸鍋': 'Fryer', '取出炸物': 'Take out', '茶杯': 'Tea cup', '茶飲機': 'Tea brewer', '湯碗': 'Soup bowl', '盛味噌湯': 'Ladle miso',
    '蔥花豆腐': 'Scallion & tofu', '放上傳送帶': 'Onto the belt',
    '三文魚白熊': 'Salmon Polar Bear', '普通客': 'Regular', '玉子小雞': 'Tamago Chick', '上班族': 'Office worker', '赤蝦兔': 'Red Shrimp Bunny', '學生': 'Student',
    '赤蝦兔・雙人席': 'Red Shrimp Bunny · table for two', '情侶': 'Couple', '吞拿魚海獺': 'Tuna Otter', '美食家': 'Foodie', '三文魚白熊・VIP': 'Salmon Polar Bear · VIP',
    '吞拿魚海獺・月見客': 'Tuna Otter · moon-viewing guest', '隱藏客': 'Secret guest',
    '醋飯桶': 'Rice tub', '縮短醋飯備料時間': 'Shorter rice prep time', '每級增加一個製作位置': '+1 prep spot per level', '炙燒設備': 'Torch station',
    '每級縮短炙燒時間': 'Faster searing per level', '每級增加一個炸籃': '+1 fryer basket per level', '每級縮短沖茶時間': 'Faster tea per level',
    '回轉傳送帶': 'Conveyor belt', '每級增加一個成品位置': '+1 belt slot per level', '高級食材': 'Premium ingredients', '每級提高售價 8%': '+8% prices per level',
    '餐廳裝修': 'Renovation', '每級增加顧客 3 秒耐心': '+3 s guest patience per level', '招募助手': 'Hire a helper',
    '清空的空料理台自動備醋飯，優先準備單點握壽司': 'Empty counters get sushi rice automatically, prioritising single nigiri orders',
    '初入壽司郎': 'First day at Sushiro', '午餐高峰': 'Lunch rush', '軍艦與卷物': 'Gunkan & rolls', '炙燒大師': 'Searing master', '晚餐大作戰': 'Dinner battle', '金牌店長': 'Gold-medal manager',
    '初次開店': 'Grand opening', '完成第一位客人的整張訂單': 'Complete your first guest’s full order', '三星店長': 'Three-star manager', '任意關卡獲得三星': 'Get three stars on any level',
    '行雲流水': 'Smooth operator', '最高連擊達到 10': 'Reach a 10 combo', '黃金時段': 'Golden hour', '觸發一次 Fever Time': 'Trigger Fever Time once',
    '月見來客': 'Moon-viewing guest', '通過第 25 關，解鎖吞拿魚海獺・月見客': 'Clear level 25 to unlock Tuna Otter · moon-viewing guest', '通過第 30 關': 'Clear level 30',
    '新手店長': 'Rookie manager', '新人見習': 'Trainee', '握壽司職人': 'Nigiri artisan', '午市掌櫃': 'Lunch-shift lead', '卷物名人': 'Roll expert',
    '靜音': 'Muted', '關閉': 'Close', '聲音設定': 'Sound settings', '背景音樂': 'Music', '遊戲音效': 'Sound effects', '開': 'On', '關': 'Off',
    '此瀏覽器目前無法開啟全螢幕': 'Full screen isn’t available in this browser', '玩家暱稱': 'Nickname', '儲存': 'Save', '設備升級': 'Upgrades', '金幣': 'Coins',
    '已滿級': 'Max level', '已升級': 'upgraded', '關卡選擇': 'Levels', '未解鎖': 'Locked', '可挑戰': 'Available', '我的餐廳': 'My restaurant', '單關最高營業額': 'Best single-level sales',
    '已解鎖料理': 'Dishes unlocked', '未解鎖顧客': 'Guest locked', '壽司圖鑑': 'Recipe book', '成就系統': 'Achievements', '已達成': 'Done', '進行中': 'In progress',
    '看客人頭上的壽司圖示。把醋飯拖到木砧板，再把三文魚拖到同一塊板上。': 'Check the sushi icon above each guest. Drag sushi rice onto a cutting board, then drag salmon onto the same board.',
    '把砧板上的成品拖到空餐盤，再把盤子拖給點餐的客人。拿起料理後，亮起的位置可以放下。': 'Drag the finished dish onto an empty plate, then drag the plate to the guest who ordered it. Highlighted spots show where you can drop.',
    '準時完成整張訂單可獲得小費及連擊。送錯、丟棄料理或超時會影響收入或連擊。': 'Complete full orders on time for tips and combos. Wrong deliveries, discarded food or running late hurt sales or combos.',
    '一星需達到營業額目標。二星需同時完成關卡任務，三星還需達到更高營業額。': 'One star: reach the sales target. Two stars: also complete the level mission. Three stars: reach the higher sales target too.',
    '把料理拖到炙燒爐、炸鍋或茶飲機即可開始烹調。炸蝦煮好後有 4 秒取出時間。也可以點選食材和餐盤操作。': 'Drag food to the torch, fryer or tea brewer to cook. Fried shrimp must be taken out within 4 seconds. You can also tap ingredients and plates.',
    '遊戲說明': 'How to play', '裝盤': 'Plate', '開場食譜': 'Opening recipes', '試玩': 'Practice', '即可拿三星。': 'for three stars.',
    '基礎握壽司的做法相同。看客人的訂單換上對應配料，裝盤後再送餐。': 'All basic nigiri are made the same way. Swap in the topping the guest ordered, plate it and serve.',
    '瀏覽器未允許儲存，這次的進度只能在目前頁面使用': 'Storage is blocked, so progress only lasts on this page',
    '營業暫停': 'Shop paused', '繼續營業': 'Resume', '重新挑戰': 'Retry', '返回首頁': 'Home', '完成訂單': 'Orders done', '最高連擊': 'Best combo', '累計小費': 'Total tips',
    '流失顧客上限': 'Max lost guests', '招待 VIP': 'Serve VIPs', '營業額': 'Sales', '連擊': 'Combo', '星級進度': 'Star progress', '關卡任務': 'Mission', '打烊': 'Closed',
    '入店中': 'Arriving', '備料空檔': 'Prep break', '訂單：': 'Order: ', '丟棄 −5': 'Discard −5', '炸蝦已熟，請立即取出': 'Shrimp is done — take it out now!',
    '製作中': 'Cooking', '炸蝦燒焦了，請丟棄': 'The shrimp burned — discard it', '食材順序不符，請丟棄這份料理': 'Wrong ingredient order — discard this dish',
    '備料中': 'Prepping', '選擇食材或拖到砧板': 'Pick an ingredient or drag it to the board', '燒焦': 'Burned', '待取出': 'Ready to take out', '空料理台': 'Empty counter',
    '可裝盤': 'Ready to plate', '砧板': 'Board', '成品': 'dish', '空餐盤': 'Empty plate', '請先丟棄燒焦的料理': 'Discard the burned dish first', '請先取出炸物': 'Take out the fried food first',
    '設備運作中': 'Equipment busy', '料理尚未完成，請依食譜製作': 'Not finished yet — follow the recipe', '傳送帶已滿，請先交付料理': 'The belt is full — serve some dishes first',
    '設備使用中': 'Equipment in use', '這個組合不符食譜，可丟棄重做': 'That doesn’t match a recipe — discard and try again', '先選取要丟棄的料理': 'Select a dish to discard first',
    '食材成本 −5': 'Ingredient cost −5', '先點選傳送帶上的料理': 'Tap a dish on the belt first', '送錯客人，料理已留在傳送帶': 'Wrong guest — the dish stays on the belt',
    '金幣翻倍': 'double coins', '小費': 'Tip', '打烊結算 · 過關': 'Closing time · Level clear', '打烊結算 · 再挑戰': 'Closing time · Try again', '總營業額': 'Total sales',
    '流失顧客': 'Lost guests', '獲得小費': 'Tips earned', '剩餘時間': 'Time left', '獲得金幣': 'Coins earned', '未達成': 'Not done', '魚籽軍艦食譜': 'Roe gunkan recipe'
  });
})();
