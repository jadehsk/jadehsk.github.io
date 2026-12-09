/* Jade HSK (formerly HSK မြန်မာ) — HSK app (vanilla JS, no build step) */
(function () {
  'use strict';

  const DATA = window.HSK_DATA;
  const HSK1W = DATA.words;
  HSK1W.forEach(w => { w.lv = 1; });
  const LV1_LESSONS = DATA.lessons || [];
  // HSK 2+ words are built from the 生词 lists of the lessons already in the app (data/hskN-words.js), so each
  // level's word tools (cards, quiz, writing, word list) grow lesson by lesson. Ids: level × 1000 + running number.
  // Every level's data loads on demand: hskN-words.js when its words are needed, hskN-lessons.js (课文, grammar,
  // exercises, videos) only when a lesson of that level is opened. data/levels.js says which levels/lessons exist.
  const plainPy = py => py.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ü/g, 'v').replace(/[^a-zA-Z]/g, '').toLowerCase();
  function buildLevel(lv) {
    const V = window['HSK' + lv + '_VOCAB'] || {}, LIST = window['HSK' + lv + '_LIST'] || [], EN = window['HSK' + lv + '_EN'] || {}, EXS = window['HSK' + lv + '_EX'] || {};
    const words = [], lessons = [];
    let k = 0;
    LIST.filter(L => V[L.n]).forEach(L => {
      const ids = [];
      V[L.n].forEach(g => g.words.forEach(v => {
        if (ids.some(id => words.find(w => w.id === id && w.hz === v.hz))) return; // same word twice in one lesson (two meanings) → one card
        const o = v.o || {};
        // our own example (level-bound words); a line from the lesson text is added once that lesson's content is loaded
        const ex = (EXS[v.hz + '#' + L.n] || []).map(e => ({ zh: e.zh, py: e.py, my: e.my, en: '' }));
        const w = { id: lv * 1000 + (++k), lv, hz: v.hz, py: o.py || '', pyPlain: plainPy(o.py || ''), pos: o.pos || '', posMy: o.pos || '', my: o.my || '', en: EN[v.hz + '#' + L.n] || EN[v.hz] || '', ex, lesson: L.n, lessons: [L.n], extra: !!v.star, at: v.at };
        words.push(w); ids.push(w.id);
      }));
      lessons.push({ n: lv * 100 + L.n, no: L.n, lv, zh: L.zh, my: L.my, en: L.en, ids });
    });
    words.sort((a, b) => a.pyPlain.localeCompare(b.pyPlain));
    return { words, lessons };
  }
  // once a level's lesson content is in, each word also gets one line from its lesson's text (context)
  function addTextLines(lv) {
    const C = window['HSK' + lv + '_LESSONS'] || {};
    if (lv === 1 || !LV[lv]) return;
    LV[lv].words.forEach(w => {
      const c = C[w.lesson]; if (!c || w.ex.some(e => e.ctx)) return;
      const lines = [].concat(...c.texts.map(T => T.lines)).concat(...c.grammar.map(G => G.examples));
      const l = lines.find(l => l.zh.includes(w.at || w.hz) && l.my && !w.ex.some(e => e.zh === l.zh));
      if (l) w.ex.push({ zh: l.zh, py: l.py, my: l.my, en: '', ctx: true });
    });
  }
  const LV = { 1: { words: HSK1W, lessons: LV1_LESSONS.map(L => Object.assign(L, { no: L.n, lv: 1 })) } };
  const ALLW = [], BY_ID = {}, DICT = [];
  function reindex() {
    ALLW.length = 0; DICT.length = 0;
    Object.keys(LV).map(Number).sort((a, b) => a - b).forEach(k => LV[k].words.forEach(w => { ALLW.push(w); BY_ID[w.id] = w; DICT.push(Object.assign({ level: w.lv }, w)); }));
  }
  reindex();
  /* ---------- on-demand level data ---------- */
  const LEVEL_INFO = window.HSK_LEVELS || { 1: { total: 15, ready: 15 } };
  const dataLevels = () => Object.keys(LEVEL_INFO).map(Number).sort((a, b) => a - b);
  const lvOfId = id => id >= 2000 ? Math.floor(id / 1000) : 1;
  const scriptP = {};
  function loadScript(src) {
    return scriptP[src] || (scriptP[src] = new Promise((res, rej) => {
      const el = document.createElement('script'); el.src = src;
      el.onload = res; el.onerror = () => { el.remove(); delete scriptP[src]; rej(new Error(src)); };
      document.head.appendChild(el);
    }));
  }
  function ensureWords(lv) {
    if (LV[lv] || !LEVEL_INFO[lv]) return Promise.resolve();
    return loadScript('data/hsk' + lv + '-words.js').then(() => { if (!LV[lv]) { LV[lv] = buildLevel(lv); reindex(); addPeople(lv); } });
  }
  // a lesson's dialogues may use speakers from lower levels, so their word files (with PEOPLE) come along
  const lowerLv = lv => dataLevels().filter(k => k <= lv);
  function ensureLessons(lv) {
    if (!LEVEL_INFO[lv]) return Promise.resolve();
    return Promise.all(lowerLv(lv).map(ensureWords)).then(() => window['HSK' + lv + '_LESSONS'] ? null : loadScript('data/hsk' + lv + '-lessons.js')).then(() => { lowerLv(lv).forEach(addPeople); addTextLines(lv); });
  }
  const wordsReady = lv => !!LV[lv] || !LEVEL_INFO[lv];
  const lessonsReady = lv => !LEVEL_INFO[lv] || (lowerLv(lv).every(wordsReady) && !!window['HSK' + lv + '_LESSONS']);
  // levels this learner already uses (current level, cards, saved words)
  function usedLevels() {
    const s = new Set([1, +S.curLv || 1]);
    Object.keys(S.cards || {}).forEach(id => s.add(lvOfId(+id)));
    (S.saved || []).forEach(id => s.add(lvOfId(+id)));
    return [...s];
  }
  // which level files a page needs before it can be drawn
  function needsFor(path, q) {
    const w = new Set(), l = new Set(), all = () => dataLevels().forEach(x => w.add(x));
    let m;
    if ((m = path.match(/^\/hsk\/(\d+)(\/lessons?\b)?/))) { w.add(+m[1]); if (m[2]) l.add(+m[1]); }
    else if ((m = path.match(/^\/(word|write)\/(\d+)$/))) w.add(lvOfId(+m[2]));
    else if (/^\/(dict|explore|progress|me)$/.test(path) || (path === '/listen' && !q.sc)) all();
    if (q.sc) { if (q.sc === 'all') all(); else w.add(+q.sc); }
    usedLevels().forEach(x => w.add(x));
    return { w: [...w], l: [...l] };
  }
  // tool scope: a level number (that level's words only) or 'all' (Explore: every level together)
  let SC = 1, WORDS = HSK1W, LESSONS = LV[1].lessons;
  function setScope(sc) {
    SC = sc === 'all' ? 'all' : (LV[+sc] ? +sc : 1);
    WORDS = SC === 'all' ? ALLW : LV[SC].words;
    LESSONS = SC === 'all' ? [].concat(...Object.values(LV).map(x => x.lessons)) : LV[SC].lessons;
  }
  const scBack = () => SC === 'all' ? '#/explore' : '#/hsk/' + SC;
  const scQ = () => 'sc=' + SC;
  // all levels in the dictionary: DICT (filled by reindex)
  // book audio + videos live in one GitHub Pages site per level (repo jadehsk/hskN-media), outside the app site,
  // so the app stays small; files keep their old names: audio/<lesson>-<track>.mp3, video/<name>.mp4
  const MEDIA = lv => (location.hostname === 'jadehsk.github.io' ? '/' : 'https://jadehsk.github.io/') + 'hsk' + lv + '-media/';
  const STORE_KEY = 'hskmm.v1';
  const INTERVALS = [0, 1, 2, 4, 7, 15, 30]; // days per box
  const KNOWN_BOX = 4;
  const HW_LOCAL = 'vendor/hanzi-writer.min.js';
  const HW_CDN = 'https://cdn.jsdelivr.net/npm/hanzi-writer@3.5.0/dist/hanzi-writer.min.js';
  const HW_DATA_CDN = 'https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/';
  const $app = document.getElementById('app');
  const $nav = document.getElementById('nav');

  /* ---------- storage ---------- */
  const DEFAULTS = {
    cards: {}, saved: [], days: {}, xp: 0, quizBest: 0,
    settings: { dailyGoal: 20, autoplay: true, showPinyin: true, meaning: 'my', theme: 'light', rate: 1, name: '', lang: 'my', voice: '', strokeNames: true, audioFiles: true }
  };
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY));
      if (s && typeof s === 'object') return Object.assign({}, DEFAULTS, s, { settings: Object.assign({}, DEFAULTS.settings, s.settings || {}) });
    } catch (e) { /* ignore */ }
    return JSON.parse(JSON.stringify(DEFAULTS));
  }
  // language + theme belong to this device: they are never taken from another device through cloud sync
  const DEVICE_KEY = 'hskmm.device';
  const readDevice = () => { try { return JSON.parse(localStorage.getItem(DEVICE_KEY)) || {}; } catch (e) { return {}; } };
  function saveDevice() { try { localStorage.setItem(DEVICE_KEY, JSON.stringify({ lang: S.settings.lang, theme: S.settings.theme })); } catch (e) { } }
  function applyDevice(st) { const d = readDevice(); if (d.lang) st.settings.lang = d.lang; if (d.theme) st.settings.theme = d.theme; return st; }
  let S = applyDevice(load());
  { const old = { 0.65: 0.75, 0.85: 1, 0.9: 1 }[S.settings.rate]; if (old) S.settings.rate = old; if (![0.5, 0.75, 1, 1.3].includes(S.settings.rate)) S.settings.rate = 1; }
  function saveLocal() { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* storage blocked */ } }
  // guest session: progress lives in memory only and is gone when the app is closed
  let GUEST = false;
  function save() { if (GUEST) return; S._mt = Date.now(); saveLocal(); if (window.HSKCloud) HSKCloud.queue(); }
  const shownName = () => GUEST ? 'GUEST' : S.settings.name;

  /* ---------- i18n ---------- */
  const MY_DIGITS = '၀၁၂၃၄၅၆၇၈၉';
  const n = v => S.settings.lang === 'my' ? String(v).replace(/\d/g, d => MY_DIGITS[d]) : String(v);
  function t(key, vars) {
    const L = window.I18N[S.settings.lang] || window.I18N.my;
    let s = L[key]; if (s == null) s = window.I18N.my[key]; if (s == null) return key;
    if (vars && typeof s === 'string') s = s.replace(/\{(\w+)\}/g, (m, k) => vars[k] != null ? (typeof vars[k] === 'number' ? n(vars[k]) : vars[k]) : m);
    return s;
  }
  function applyLang() {
    document.documentElement.lang = { my: 'my', en: 'en', zh: 'zh-CN' }[S.settings.lang] || 'my';
    $nav.querySelectorAll('[data-nav]').forEach(a => { a.querySelector('.nl').textContent = t('nav_' + a.dataset.nav); });
  }

  /* ---------- utils ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = x => String(x).padStart(2, '0');
  const dayStr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => dayStr(new Date());
  const addDays = k => { const d = new Date(); d.setDate(d.getDate() + k); return dayStr(d); };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const plain = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ü/g, 'u').toLowerCase().replace(/v/g, 'u').replace(/[^a-z]/g, '');

  function dayRec(d = today()) { return S.days[d] || (S.days[d] = { learned: 0, reviewed: 0, quiz: 0 }); }
  function card(id) { return S.cards[id]; }
  function status(id) { const c = card(id); if (!c) return 'new'; return c.box >= KNOWN_BOX ? 'known' : 'learning'; }
  function isDue(id) { const c = card(id); return c && c.box > 0 && c.box < 6 && c.due <= today(); }
  function counts(list) {
    const WORDS_ = list || WORDS;
    let known = 0, learning = 0;
    for (const w of WORDS_) { const st = status(w.id); if (st === 'known') known++; else if (st === 'learning') learning++; }
    return { known, learning, fresh: WORDS_.length - known - learning, due: WORDS_.filter(w => isDue(w.id)).length };
  }
  function streak() {
    const active = d => { const r = S.days[d]; return r && (r.learned + r.reviewed + r.quiz) > 0; };
    let k = 0, i = active(today()) ? 0 : -1;
    while (active(addDays(i))) { k++; i--; }
    return k;
  }
  function grade(id, good) {
    const isNew = !S.cards[id];
    const c = S.cards[id] || { box: 0, due: today(), right: 0, wrong: 0 };
    if (good === 'known') { c.box = 5; c.right++; }
    else if (good) { c.box = Math.min(6, c.box + 1); c.right++; }
    else { c.box = 1; c.wrong++; }
    c.due = addDays(INTERVALS[Math.min(c.box, 6)] || 0);
    c.last = today();
    S.cards[id] = c;
    const r = dayRec(); if (isNew) r.learned++; else r.reviewed++;
    save();
  }
  const meaning = w => S.settings.meaning === 'en' ? w.en : w.my;

  /* ---------- audio: recorded mp3 first (audio/<key>.mp3), browser TTS as backup ---------- */
  const AUDIO_KEY = {};
  HSK1W.forEach(w => { AUDIO_KEY[w.hz] = AUDIO_KEY[w.hz] || 'w' + String(w.id).padStart(3, '0'); w.ex.forEach((e, i) => { AUDIO_KEY[e.zh] = 'e' + String(w.id).padStart(3, '0') + '_' + (i + 1); }); });
  AUDIO_KEY['你好，欢迎学习汉语！'] = 'test';
  const audioKey = text => AUDIO_KEY[text] || (/^[横竖撇点捺提钩折弯斜卧]+$/.test(text) ? 'st_' + Array.from(text).map(c => c.codePointAt(0).toString(16).padStart(4, '0')).join('') : null);
  const audioMissing = new Set();
  let curAudio = null;
  let zhVoices = [];
  let BAD_VOICES = []; try { BAD_VOICES = JSON.parse(localStorage.getItem('hskmm.badvoices')) || []; } catch (e) { }
  function markBadVoice(v) { if (!BAD_VOICES.includes(v.voiceURI)) { BAD_VOICES.push(v.voiceURI); try { localStorage.setItem('hskmm.badvoices', JSON.stringify(BAD_VOICES)); } catch (e) { } loadVoices(); } }
  function voiceScore(v) {
    const nm = v.name.toLowerCase(); let s = 0;
    if (/zh[-_]cn/i.test(v.lang)) s += 4; else if (/^zh/i.test(v.lang) && !/hk|tw/i.test(v.lang)) s += 2;
    // online voices (Google / “Natural”) sound better but stay silent where Google is blocked or offline
    if (!v.localService) s -= 30;
    if (BAD_VOICES.includes(v.voiceURI)) s -= 100;
    if (/natural|neural/.test(nm)) s += 6;
    if (/xiaoxiao|yunxi|xiaoyi|tingting|lili|meijia/.test(nm)) s += 3;
    if (/huihui|kangkang|yaoyao/.test(nm)) s -= 1;
    return s;
  }
  function loadVoices() { if ('speechSynthesis' in window) zhVoices = speechSynthesis.getVoices().filter(v => /^zh|cmn/i.test(v.lang)).sort((a, b) => voiceScore(b) - voiceScore(a)); }
  if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = () => { loadVoices(); if (location.hash.startsWith('#/settings/learning')) render(); }; }
  const pickedVoice = () => zhVoices.find(v => v.voiceURI === S.settings.voice) || zhVoices[0] || null;
  let warnedVoice = false;
  function stopAudio() { if (curAudio) { try { curAudio.pause(); } catch (e) { /* ignore */ } curAudio = null; } if ('speechSynthesis' in window) speechSynthesis.cancel(); }
  function tts(text, rate, retry) {
    if (!('speechSynthesis' in window)) { toast(t('no_tts')); return Promise.resolve(); }
    return new Promise(res => {
      const u = new SpeechSynthesisUtterance(text); u.lang = 'zh-CN';
      const v = retry ? zhVoices[0] : pickedVoice(); if (v) u.voice = v; else if (!warnedVoice) { warnedVoice = true; toast(t('no_zh_voice')); }
      u.rate = (S.settings.rate || 1) * (rate || 1);
      let started = false;
      u.onstart = () => { started = true; };
      u.onend = () => res();
      u.onerror = e => { if (e.error !== 'interrupted' && e.error !== 'canceled') toast(t('tts_error') + ' (' + (v ? v.name : '-') + ': ' + e.error + ')'); res(); };
      window._utt = u; // keep a reference: Chromium may drop unreferenced utterances
      // Chromium bug: speak() right after cancel() is sometimes swallowed, so wait a moment
      setTimeout(() => {
        if (speechSynthesis.paused) speechSynthesis.resume();
        speechSynthesis.speak(u);
        // a voice that stays silent (online voice without its server): remember it and retry with the next best
        setTimeout(() => {
          if (started || !v || retry) return;
          markBadVoice(v);
          if (S.settings.voice === v.voiceURI) { S.settings.voice = ''; save(); }
          speechSynthesis.cancel();
          if (zhVoices[0] && zhVoices[0] !== v) tts(text, rate, true).then(res); else { toast(t('tts_online_fail', { v: v.name })); res(); }
        }, 2500);
      }, 80);
    });
  }
  // returns a promise that resolves when playback ends
  function speak(text, rate) {
    stopAudio();
    const key = S.settings.audioFiles !== false ? audioKey(text) : null;
    if (!key || audioMissing.has(key)) return tts(text, rate);
    return new Promise(res => {
      let done = false;
      const fallback = () => { if (done) return; done = true; audioMissing.add(key); tts(text, rate).then(res); };
      const a = new Audio('audio/' + key + '.mp3');
      curAudio = a;
      a.playbackRate = Math.max(0.5, Math.min(2, (S.settings.rate || 1) * (rate || 1)));
      a.onerror = fallback;
      a.onended = () => { if (!done) { done = true; res(); } };
      a.play().catch(err => { if (err && err.name === 'NotAllowedError') { done = true; res(); } else fallback(); });
    });
  }
  /* ---------- toast ---------- */
  let toastT;
  function toast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2600); }

  /* ---------- router ---------- */
  const routes = [];
  function route(pattern, fn, nav) { routes.push({ re: new RegExp('^' + pattern.replace(/:(\w+)/g, '([^/?]+)') + '$'), fn, nav }); }
  function go(hash) { location.hash = hash; }
  let replaceNav = false;
  function goReplace(hash) { replaceNav = true; location.replace('#' + hash.replace(/^#/, '')); }
  const navStack = []; let backNav = false;
  const TRANSIENT = /^#\/(quiz\/run|listen)/;
  function goBack(fallback) {
    // on a transient page (quiz run) the stack top is the page we came from
    if (navStack[navStack.length - 1] === (location.hash || '#/')) navStack.pop();
    const prev = navStack[navStack.length - 1];
    if (prev) { backNav = true; location.hash = prev; } else go((fallback || '#/').replace(/^#/, ''));
  }
  function render() {
    const cur = location.hash || '#/';
    if (backNav) backNav = false;
    else if (replaceNav) { replaceNav = false; if (!TRANSIENT.test(cur)) navStack[Math.max(0, navStack.length - 1)] = cur; }
    else if (!TRANSIENT.test(cur) && navStack[navStack.length - 1] !== cur) {
      // same page with other filters (?f=…&l=…) replaces the top, so back leaves the page instead of undoing filters
      const top = navStack[navStack.length - 1], pathOf = h => h.split('?')[0];
      if (top && pathOf(top) === pathOf(cur)) navStack[navStack.length - 1] = cur;
      else { navStack.push(cur); if (navStack.length > 50) navStack.shift(); }
    }
    const raw = location.hash.slice(1) || '/';
    const [path, qs] = raw.split('?');
    const q = Object.fromEntries(new URLSearchParams(qs || ''));
    if (needWelcome() && path !== '/welcome' && path !== '/settings/account') { goReplace('/welcome'); return; }
    dispatch(path, q, cur);
  }
  // draw the page once the level files it needs are loaded (a short wait the first time a level is opened)
  function dispatch(path, q, cur) {
    const need = needsFor(path, q);
    if (!need.w.every(wordsReady) || !need.l.every(lessonsReady)) {
      $app.innerHTML = `<div class="lvload"><div class="spin"></div><span class="muted">${t('ld_loading')}</span></div>`;
      Promise.all(need.w.map(ensureWords).concat(need.l.map(ensureLessons)))
        .then(() => { if ((location.hash || '#/') === cur) dispatch(path, q, cur); })
        .catch(() => { if ((location.hash || '#/') === cur) $app.innerHTML = `<div class="lvload"><span class="muted">${t('ld_fail')}</span><button class="btn" data-act="ldretry">${t('ld_retry')}</button></div>`; });
      return;
    }
    for (const r of routes) {
      const m = path.match(r.re);
      if (m) {
        stopWriter();
        stopAudio();
        $nav.classList.toggle('hide', !r.nav || !['/', '/learn', '/explore', '/me'].includes(path));
        $nav.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.nav === r.nav));
        r.fn(...m.slice(1), q);
        window.scrollTo(0, 0);
        return;
      }
    }
    go('/');
  }
  window.addEventListener('hashchange', render);
  function applyTheme() {
    document.documentElement.dataset.theme = S.settings.theme;
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = S.settings.theme === 'dark' ? '#0c1512' : '#f4f7f3';
  }

  /* ---------- shared bits ---------- */
  const BACK_SVG = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  const header = (title, back = '#/', right = '') =>
    `<div class="bar"><a class="backbtn" href="${back}" data-back="${back}" aria-label="${t('back')}">${BACK_SVG}</a><h1>${title}</h1>${right || '<span style="width:48px"></span>'}</div>`;
  const pyHtml = w => S.settings.showPinyin ? `<div class="pyl">${esc(w.py)}</div>` : '';
  const brand = () => `<div class="brand" role="img" aria-label="Jade HSK"><img class="logo" src="icons/logo-mark.svg" alt="" width="48" height="48"><span class="bdiv"></span><span class="bword"><span class="bj">Jade</span><span class="bh">HSK</span></span></div>`;

  /* ================= HOME ================= */
  const I = (name, cls = '') => `<span class="msr ${cls}">${name}</span>`;
  const WM = ch => `<span class="wm" aria-hidden="true">${ch}</span>`;
  const go_ = `<div class="go">${I('arrow_forward')}</div>`;
  route('/', () => {
    setScope(S.curLv || 1);
    const c = counts(), r = dayRec(), lvc = LEVELS.find(x => x.lv === SC) || LEVELS[0];
    const doneToday = r.learned + r.reviewed, goal = S.settings.dailyGoal;
    const pct = Math.min(100, Math.round(doneToday / goal * 100));
    const hr = new Date().getHours();
    const hello = t(hr < 12 ? 'hello_m' : hr < 17 ? 'hello_a' : 'hello_e');
    const name = shownName() ? (S.settings.lang === 'my' ? '၊ ' : ', ') + esc(shownName()) : '';
    const totalPct = Math.round(c.known / WORDS.length * 100);
    $app.innerHTML = `
      <div class="top">${brand()}
        <button class="iconbtn" data-act="theme" aria-label="${t('theme')}">${I(S.settings.theme === 'dark' ? 'light_mode' : 'dark_mode')}</button></div>
      <h2 class="greet">${hello}${name}</h2>
      <span class="pill warm">${I('local_fire_department', 'fill')} ${t('streak', { n: streak() }).replace('🔥 ', '')}</span>
      <div class="card quest mt">${WM('学')}
        <div class="row"><span class="section-t" style="margin:0">${t('today_goal')}</span><span class="pill" style="padding:4px 12px">${I('schedule')} ${n(doneToday)} / ${n(goal)}</span></div>
        <h3>${t('goal_title', { n: goal })}</h3>
        <div class="progress"><i style="width:${pct}%"></i></div>
        <div class="trio">
          <a href="#/study?mode=new&${scQ()}">${I('menu_book')}<b>${t('learn')}</b><span>${t('new_n', { n: c.fresh })}</span></a>
          <a href="#/study?mode=review&${scQ()}">${I('autorenew')}<b>${t('review')}</b><span>${c.due ? t('left_n', { n: c.due }) : t('none_yet')}</span></a>
          <a href="#/quiz?${scQ()}">${I('quiz')}<b>${t('quiz')}</b><span>${t('best_n', { n: S.quizBest, m: 10 })}</span></a>
        </div>
        <div class="right"><a class="btn" href="#/study?mode=quest&${scQ()}">${doneToday ? t('continue') : t('start_today')} ${I('arrow_forward')}</a></div>
      </div>
      <div class="section-t">${t('status')}</div>
      <div class="card stats3" style="padding:4px">
        <div class="stat"><b style="color:var(--warm)">${n(c.due)}</b><span>${t('to_review')}</span></div>
        <div class="stat"><b>${n(c.fresh)}</b><span>${t('new_words')}</span></div>
        <div class="stat"><b style="color:var(--good)">${n(c.known)}</b><span>${t('mastered')}</span></div>
      </div>
      <div class="section-t">${t('current_course')}</div>
      <a class="card row-link tinted rose" href="#/hsk/${SC}" style="--b:${lvc.color}">${WM(lvc.ch)}<div class="bubble zh" style="font-size:24px;font-weight:900">${lvc.ch}</div>
        <div class="tx"><b>HSK ${SC}</b><span>${t('course_prog', { a: c.known, b: WORDS.length, p: totalPct })}</span><div class="mini-prog"><i style="width:${totalPct}%"></i></div></div>${go_}</a>`;
  }, 'home');

  /* ================= LEARN: HSK 1–9 book panels ================= */
  // colours follow the HSK 3.0 《新HSK教程》 covers (FLTRP, 2026): 1 red, 2 yellow, 3 orange, 4 green, 5 purple, 6 blue.
  // Levels 7–9 are skill volumes without one cover colour, so they use deep slate tones.
  // HSK 4–6 come in two volumes each (A/B), so they are listed as 4A, 4B … 6B.
  const LEVELS = [
    { lv: 1, id: '1', n: HSK1W.length, color: '#D24A40', deep: '#A8322E', ch: '一' },
    { lv: 2, id: '2', n: 210, color: '#E2B612', deep: '#B88F06', ch: '二' },
    { lv: 3, id: '3', n: 488, color: '#EC8540', deep: '#C9611E', ch: '三' },
    { lv: 4, id: '4A', vol: 'A', n: 1000, color: '#8DBE45', deep: '#1F8E44', ch: '四' },
    { lv: 4, id: '4B', vol: 'B', n: 1000, color: '#6FAE3A', deep: '#17773A', ch: '四' },
    { lv: 5, id: '5A', vol: 'A', n: 1600, color: '#B65597', deep: '#7E3C8C', ch: '五' },
    { lv: 5, id: '5B', vol: 'B', n: 1600, color: '#9C4A86', deep: '#673176', ch: '五' },
    { lv: 6, id: '6A', vol: 'A', n: 1800, color: '#1E9AD3', deep: '#1D4C6F', ch: '六' },
    { lv: 6, id: '6B', vol: 'B', n: 1800, color: '#1A84B6', deep: '#183F5C', ch: '六' },
    { lv: 7, id: '7', n: 0, color: '#56617A', deep: '#3A4357', ch: '七' },
    { lv: 8, id: '8', n: 0, color: '#474E66', deep: '#2E3346', ch: '八' },
    { lv: 9, id: '9', n: 0, color: '#383A4F', deep: '#222333', ch: '九' },
  ];
  // levels that have content in the app (HSK 2: lessons only, filled step by step)
  const READY = Object.fromEntries(dataLevels().map(k => [k, true]));
  const levelSub = L => L.vol ? t('ab_words', { lv: String(L.lv), n: L.n.toLocaleString('en') }) : L.n ? t('new_words_n', { n: L.n.toLocaleString('en') }) : t('lv79_words');
  const lvDone = lv => (LEVEL_INFO[lv] || {}).ready || 0;
  const lvTotal = lv => (LEVEL_INFO[lv] || {}).total || 15;
  // HSK 4–6: one level of data, two books (A = first half of the lessons, B = second half)
  const volRange = (lv, vol) => { const T = lvTotal(lv), h = Math.ceil(T / 2); return vol === 'B' ? [h + 1, T] : [1, h]; };
  const volDone = (lv, vol) => { const [a, b] = volRange(lv, vol); return Math.max(0, Math.min(lvDone(lv), b) - a + 1); };
  const lvReady = L => !!READY[L.lv] && (!L.vol || volDone(L.lv, L.vol) > 0 || L.vol === 'A');
  const lvMeta = L => L.vol ? t('lessons_ready', { a: volDone(L.lv, L.vol), b: volRange(L.lv, L.vol)[1] - volRange(L.lv, L.vol)[0] + 1 }) : t('lessons_ready', { a: lvDone(L.lv), b: lvTotal(L.lv) });
  const lvHref = L => '#/hsk/' + L.lv + (L.vol === 'B' ? '/lessons' : '');
  // book audio/video: a level can be in the app before its media exists (HSK_LEVELS[lv].audio === false) — then no play buttons
  const hasAudio = () => (LEVEL_INFO[CUR] || {}).audio !== false;
  route('/learn', () => {
    setScope(1);
    const c = counts(), seen = c.known + c.learning;
    const pct = Math.round(c.known / WORDS.length * 100);
    const book = L => {
      const ready = lvReady(L);
      const sub = levelSub(L);
      return `<a class="book ${ready ? '' : 'locked'}" ${ready ? `href="${lvHref(L)}"` : `data-act="soon"`} style="--b:${L.color};--bd:${L.deep}">
        <span class="book-tab">${ready ? I('folder_open', 'fill') : I('lock')}</span>
        <span class="wm" aria-hidden="true">${L.ch}</span>
        <span class="book-hsk">HSK</span><span class="book-lv">${L.id}</span>
        <span class="book-sub">${sub}</span>
        ${ready ? `<span class="book-meta">${L.lv === 1 ? t('fc_sub', { a: seen, b: WORDS.length }) : lvMeta(L)}</span>` : `<span class="book-meta">${t('coming_soon')}</span>`}
      </a>`;
    };
    const view = S.settings.learnView === 'grid' ? 'grid' : 'list';
    const lvRow = L => {
      const ready = lvReady(L);
      const words = levelSub(L);
      const meta = ready ? `${words} · ${L.lv === 1 ? t('mastered_n', { n: c.known }) : lvMeta(L)}` : words;
      return `<a class="lvrow ${ready ? '' : 'locked'}" ${ready ? `href="${lvHref(L)}"` : 'data-act="soon"'} style="--b:${L.color};--bd:${L.deep}">
        <span class="wm" aria-hidden="true">${L.ch}</span>
        <span class="lvnum zh">${L.ch}</span>
        <span class="lvtx"><b>HSK ${L.id}${ready ? '' : ` <span class="tag soon">${t('coming_soon')}</span>`}</b><span>${meta}</span>
</span>
        <span class="go">${I(ready ? 'arrow_forward' : 'lock')}</span></a>`;
    };
    const groups = [['band_found', 'band_found_sub', [0, 1, 2]], ['band_mid', 'band_mid_sub', [3, 4, 5, 6, 7, 8]], ['band_adv', 'band_adv_sub', [9, 10, 11]]];
    $app.innerHTML = `
      <div class="page-title title-row"><div><div class="eyebrow">HSK 1–9 · 2025 syllabus</div><h1>${t('levels_title')}</h1></div>
        <div class="viewtoggle" role="group" aria-label="View">
          <button class="${view === 'list' ? 'on' : ''}" data-act="lview" data-v="list" aria-label="${t('view_list')}">${I('view_agenda')}</button>
          <button class="${view === 'grid' ? 'on' : ''}" data-act="lview" data-v="grid" aria-label="${t('view_grid')}">${I('grid_view')}</button></div></div>
      <p class="muted" style="margin:-8px 2px 16px">${t('levels_sub')}</p>
      ${view === 'grid' ? `<div class="books">${LEVELS.map(book).join('')}</div>`
        : '<div class="lvwrap">' + groups.map(([h, sub, idx]) => `<div class="section-h" style="margin-top:22px">${t(h)}</div><div class="muted" style="font-size:13.5px;margin:-10px 2px 10px">${t(sub)}</div>
            <div class="lvlist">${idx.map(i => lvRow(LEVELS[i])).join('')}</div>`).join('') + '</div>'}`;
  }, 'learn');

  /* ================= Placement test (30 questions, 4 skills) ================= */
  let pt = null; Object.defineProperty(window, '__pt', { get: () => pt });
  const PT_LEVELS = [1, 2, 3], PT_PER = 10, PT_PASS = 7, PT_SKILLS = ['listen', 'read', 'write', 'grammar'];
  const PT_ICON = { listen: 'headphones', read: 'menu_book', write: 'edit', grammar: 'account_tree' };
  // new order every attempt: all 30 questions shuffled together (and never the same opening as last time); options shuffled too
  let ptLastOrder = '';
  function ptNew() {
    let items;
    for (let k = 0; k < 8; k++) { items = shuffle(window.PLACEMENT); const sig = items.slice(0, 6).map(x => window.PLACEMENT.indexOf(x)).join(','); if (sig !== ptLastOrder) { ptLastOrder = sig; break; } }
    items = items.map(x => Object.assign({}, x, x.kind === 'order' ? { tokOrder: ptTokOrder(x) } : { order: shuffle(x.opts.map((_, k) => k)) }));
    pt = { i: 0, items, picks: [], sel: null, tok: [], showTx: false, done: false };
  }
  function ptTokOrder(x) { let o = shuffle(x.words.map((_, i) => i)); if (o.map(i => x.words[i]).join('') === x.ans) o.reverse(); return o; }
  function ptConfirm() {
    const x = pt.items[pt.i];
    if (x.kind === 'order') pt.picks[pt.i] = pt.sel === -1 ? -1 : pt.tok.map(i => x.words[i]).join('');
    else pt.picks[pt.i] = pt.sel;
    pt.i++; pt.sel = null; pt.tok = []; pt.showTx = false;
    if (pt.i >= pt.items.length) {
      pt.done = true;
      const sc = ptScores(); let lv = 4;
      for (const L of PT_LEVELS) if (sc.lv[L] < PT_PASS) { lv = L; break; }
      pt.lv = lv; S.placement = { lv, score: sc.total, at: Date.now() }; save();
    }
    render(); window.scrollTo(0, 0);
    const nx = pt.items[pt.i]; if (nx && nx.skill === 'listen' && S.settings.autoplay) setTimeout(() => tts(nx.say), 350);
  }
  const ptOk = (x, p) => x.kind === 'order' ? p === x.ans : p === x.ans;
  function ptScores() {
    const lv = {}, sk = {}, skN = {}; let total = 0;
    pt.items.forEach((x, j) => { const ok = ptOk(x, pt.picks[j]); lv[x.lv] = (lv[x.lv] || 0) + (ok ? 1 : 0); sk[x.skill] = (sk[x.skill] || 0) + (ok ? 1 : 0); skN[x.skill] = (skN[x.skill] || 0) + 1; total += ok ? 1 : 0; });
    return { lv, sk, skN, total };
  }
  route('/placement', () => {
    if (!pt || pt.intro) {
      pt = { intro: true };
      $app.innerHTML = `
        ${header(t('pt_title'), '#/explore')}
        <div class="card">${WM('测')}<p style="margin:0 0 12px;line-height:1.8">${t('pt_intro')}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">${PT_SKILLS.map(k => `<span class="tag" style="background:var(--t-peach);color:var(--c-peach);padding:6px 12px;border-radius:99px;font-size:13px;font-weight:700">${I(PT_ICON[k])} ${t('pt_sk_' + k)}</span>`).join('')}</div>
          <ul class="muted" style="margin:0;padding-left:20px;line-height:1.9;font-size:14.5px">${t('pt_rules').map(r => `<li>${r}</li>`).join('')}</ul>
          <button class="btn block mt" data-act="ptstart">${t('pt_start')}</button></div>
        <a class="card row-link tinted rose mt" href="#/hsk/1/lesson/1">${WM('一')}<div class="bubble">${I('school')}</div>
          <div class="tx"><b>${t('pt_new')}</b><span>${t('pt_new_sub')}</span></div>${go_}</a>`;
      return;
    }
    if (!pt.done) {
      const x = pt.items[pt.i], total = pt.items.length, isZh = s => /[一-鿿]/.test(s);
      let body = '';
      if (x.skill === 'listen') {
        body = `<div class="center" style="margin:18px 0 6px"><button class="btn" data-act="ptplay" style="padding:14px 26px">${I('volume_up')} ${t('pt_play')}</button>
          <div class="mt">${pt.showTx ? `<div class="zh" style="font-size:22px">${esc(x.say)}</div>` : `<button class="linkbtn muted" data-act="pttext" style="background:none;border:0;font-size:13px;text-decoration:underline">${t('pt_no_sound')}</button>`}</div></div>`;
      } else if (x.zh) {
        body = `<div class="center" style="margin:18px 0 6px">${x.py ? `<div class="muted" style="font-size:15px">${esc(x.py)}</div>` : ''}<div class="zh" style="font-size:${x.zh.length <= 3 ? 52 : 25}px;line-height:1.5;font-weight:${x.zh.length <= 3 ? 800 : 500}">${esc(x.zh)}</div></div>`;
      }
      let answer;
      if (x.kind === 'order') {
        const used = pt.tok;
        answer = `<div class="orderbox zh" style="margin-top:16px">${used.length ? used.map((wi, k) => `<button class="tok on" data-act="ptunt" data-k="${k}">${esc(x.words[wi])}</button>`).join('') : `<span class="muted" style="font-size:14px">${t('l_ex_tap')}</span>`}</div>
          <div class="tokpool zh">${x.tokOrder.map(wi => used.includes(wi) ? '' : `<button class="tok" data-act="pttok" data-w="${wi}">${esc(x.words[wi])}</button>`).join('')}</div>
          <div class="opts"><button class="opt ${pt.sel === -1 ? 'sel' : ''}" data-act="ptsel" data-k="-1" style="text-align:center">${t('pt_dunno')}</button></div>`;
      } else {
        answer = `<div class="opts">${x.order.map(j => `<button class="opt ${isZh(x.opts[j]) ? 'zh' : ''} ${pt.sel === j ? 'sel' : ''}" data-act="ptsel" data-k="${j}" style="${isZh(x.opts[j]) ? 'font-size:20px' : ''}">${esc(x.opts[j])}</button>`).join('')}
          <button class="opt ${pt.sel === -1 ? 'sel' : ''}" data-act="ptsel" data-k="-1" style="text-align:center">${t('pt_dunno')}</button></div>`;
      }
      const ready = x.kind === 'order' ? (pt.sel === -1 || pt.tok.length === x.words.length) : pt.sel !== null;
      $app.innerHTML = `
        ${header(t('pt_qn', { a: pt.i + 1, b: total }), '#/explore', `<button class="iconbtn" data-act="ptquit" aria-label="${t('pt_quit')}">${I('close')}</button>`)}
        <div class="toprog"><i style="width:${(pt.i / total) * 100}%"></i></div>
        <div class="card mt">
          <div style="display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:800;color:var(--c-peach);margin-bottom:8px">${I(PT_ICON[x.skill])} ${t('pt_sk_' + x.skill)}</div>
          <div style="font-size:15.5px;font-weight:700">${esc(x.q)}</div>
          ${body}${answer}
          <button class="btn block mt" data-act="ptok" ${ready ? '' : 'disabled style="opacity:.45;pointer-events:none"'}>${t('pt_confirm')}</button>
        </div>`;
      return;
    }
    const lv = pt.lv, sc = ptScores(), beyond = lv > 3;
    const wrong = pt.items.filter((x, j) => !ptOk(x, pt.picks[j]));
    const bar = (label, a, b, good) => `<div style="margin-top:10px"><div style="display:flex;justify-content:space-between;font-size:14px"><span>${label}</span><b>${n(a)}/${n(b)}</b></div>
      <div class="progress" style="margin-top:4px"><i style="width:${a / b * 100}%;${good ? '' : 'background:var(--muted)'}"></i></div></div>`;
    $app.innerHTML = `
      ${header(t('pt_title'), '#/explore')}
      <div class="card center">${WM('测')}
        <div style="font-size:13px;font-weight:800;color:var(--muted)">${t('pt_total')}</div>
        <div style="font-size:44px;font-weight:900;line-height:1.2">${n(sc.total)}<span class="muted" style="font-size:20px"> / ${n(pt.items.length)}</span></div>
        <div style="font-size:21px;font-weight:800;margin-top:8px">${beyond ? t('pt_beyond') : t('pt_result', { lv: String(lv) })}</div>
        <p class="muted" style="margin:10px 0 0;line-height:1.8">${beyond ? t('pt_beyond_sub') : lv === 1 ? t('pt_why1') : t('pt_whyn', { p: String(lv - 1), lv: String(lv) })}</p>
        ${!beyond && lv > 1 && !READY[lv] ? `<p class="muted" style="margin:6px 0 0;line-height:1.8">${t('pt_soon', { lv: String(lv) })}</p>` : ''}
        ${READY[lv] ? `<a class="btn block mt" href="#/hsk/${lv}/lesson/1">${t('pt_go_lv', { lv: String(lv) })}</a>` : ''}
        ${!READY[lv] ? `<a class="btn block mt" href="#/hsk/1">${t('pt_go1')}</a>` : ''}
        <button class="btn ghost block mt" data-act="ptstart">${t('pt_again')}</button>
      </div>
      <div class="card mt"><b>${t('pt_by_level')}</b><div class="muted" style="font-size:13px">${t('pt_rule')}</div>
        ${PT_LEVELS.map(L => bar('HSK ' + L, sc.lv[L] || 0, PT_PER, (sc.lv[L] || 0) >= PT_PASS)).join('')}</div>
      <div class="card mt"><b>${t('pt_by_skill')}</b>
        ${PT_SKILLS.map(k => bar(t('pt_sk_' + k), sc.sk[k] || 0, sc.skN[k] || 1, true)).join('')}</div>
      <div class="section-t">${t('pt_review')}</div>
      ${wrong.length ? wrong.map(x => { const p = pt.picks[pt.items.indexOf(x)]; const your = p === -1 || p == null ? t('pt_dunno') : x.kind === 'order' ? p : x.opts[p]; const right = x.kind === 'order' ? x.ans + '。' : x.opts[x.ans]; return `<div class="card mt" style="padding:14px 16px">
        <div class="muted" style="font-size:12.5px;font-weight:700">HSK ${x.lv} · ${t('pt_sk_' + x.skill)} · ${esc(x.q)}</div>
        ${x.say ? `<div class="zh" style="font-size:19px;margin:6px 0;cursor:pointer" data-act="speak" data-text="${esc(x.say)}">${I('volume_up')} ${esc(x.say)}</div>` : x.zh ? `<div class="zh" style="font-size:19px;margin:6px 0">${esc(x.zh)}</div>` : ''}
        <div style="margin-top:6px;font-size:14.5px"><span class="muted">${t('pt_your')}:</span> <span style="color:var(--bad)">${esc(your)}</span></div>
        <div style="font-size:14.5px"><span class="muted">${t('pt_right')}:</span> <b style="color:var(--good)">${esc(right)}</b></div></div>`; }).join('')
        : `<div class="card muted">${t('pt_none_wrong')}</div>`}`;
  }, 'explore');

  /* ================= HSK 1 folder (course modules) ================= */
  // a level's folder: its lessons plus word tools that only use that level's words
  const LV_HERO = { 1: '你好，汉语！', 2: '一起去旅游吧！', 3: '想吃什么就点什么', 4: '我们来中国学习了' };
  const LV_BOOKN = { 2: 210, 3: 488 };
  const LV_VOLS = lv => LEVELS.filter(x => x.lv === lv && x.vol);
  route('/hsk/:lv', (lv) => {
    if (!READY[+lv]) return go('/learn');
    setLevel(lv); setScope(lv); S.curLv = SC; save();
    const c = counts(), seen = c.known + c.learning, L = LEVELS.find(x => x.lv === SC);
    const row = (href, tint, icon, ch, title, sub, extra = '') => `<a class="card row-link tinted ${tint}" href="${href}">${WM(ch)}<div class="bubble">${I(icon)}</div><div class="tx"><b>${title}</b><span>${sub}</span>${extra}</div>${go_}</a>`;
    const saved = S.saved.filter(id => BY_ID[id] && BY_ID[id].lv === SC).length;
    const total = lvTotal(SC);
    $app.innerHTML = `
      ${header('HSK ' + SC, '#/learn')}
      <div class="card hero-book" style="${lvColor()}">${WM(L.ch)}
        <div style="font-size:12px;opacity:.85;letter-spacing:.1em;font-weight:800">HSK ${SC} · 2025 SYLLABUS</div>
        <div class="zh" style="font-size:${SC === 1 ? 38 : 34}px;font-weight:900;margin:6px 0">${LV_HERO[SC] || ''}</div>
        <div>${SC === 1 ? t('course_meta', { a: WORDS.length, b: WORDS.length * 2 }) : t('h2_meta', { n: LV_BOOKN[SC] || WORDS.length, l: lvTotal(SC) })}</div>
      </div>
      <div class="section-t">${t('modules')}</div>
      <div class="list">
        ${row('#/hsk/' + SC + '/lessons', SC === 1 ? 'rose' : 'butter', 'menu_book', '课', t('lessons_title'), t('lessons_row_sub', { a: lvDone(SC), b: total }))}
        ${row('#/hsk/' + SC + '/cards', 'lav', 'style', '卡', t('fc'), t('fc_sub', { a: seen, b: WORDS.length }), `<div class="mini-prog"><i style="width:${seen / Math.max(1, WORDS.length) * 100}%"></i></div>`)}
        ${row('#/study?mode=review&sc=' + SC, 'peach', 'autorenew', '复', t('rev_title'), c.due ? t('rev_sub_n', { n: c.due }) : t('rev_sub_0'))}
        ${row('#/quiz?sc=' + SC, 'mint', 'quiz', '考', t('quiz_title'), t('quiz_sub'))}
        ${row('#/write?sc=' + SC, 'rose', 'draw', '写', t('write_title'), t('write_sub2'))}
        ${row('#/hsk/' + SC + '/words', 'sky', 'list_alt', '词', t('list_title'), t('list_sub2', { n: WORDS.length, l: LESSONS.length }))}
        ${row('#/saved?sc=' + SC, 'butter', 'bookmark', '藏', t('saved_title'), t('saved_sub', { n: saved }))}
      </div>
      ${SC > 1 && LESSONS.length < total ? `<div class="card tinted peach mt" style="font-size:14px">${WM('新')}<span class="muted">${t('lv_growing', { a: LESSONS.length, b: total })}</span></div>` : ''}`;
  }, 'learn');

  /* ---------- lessons ---------- */
  const lessonName = L => S.settings.lang === 'zh' ? L.zh : S.settings.lang === 'en' ? L.en : L.my;
  const lessonLabel = L => (SC === 'all' ? 'HSK ' + (L.lv || 1) + ' · ' : '') + t('lesson_n', { n: L.no || L.n });
  const lessonLearned = L => L.ids.filter(id => card(id)).length;
  // a native dropdown; opts = [[value, label, disabled?]]; changing it fires data-act with el.dataset.v = value
  // pickers: up to 5 options → a row of pills; more → a button that opens a bottom sheet
  // opts = [[value, label, disabled?, sublabel?]]; choosing fires data-act with el.dataset.v = value
  const PICKS = {}; let pickN = 0;
  const dropdown = (act, opts, cur, label) => {
    if (opts.length <= 5) return `<div class="pills" role="radiogroup">${label ? `<span class="sel-l">${label}</span>` : ''}${opts.map(([v, txt, off]) => `<button class="pill-opt ${String(v) === String(cur) ? 'on' : ''}" role="radio" aria-checked="${String(v) === String(cur)}" data-act="${act}" data-v="${esc(String(v))}" ${off ? 'disabled' : ''}>${String(v) === String(cur) ? I('check') : ''}${esc(txt)}</button>`).join('')}</div>`;
    const id = 'p' + (++pickN); PICKS[id] = { act, opts, cur, label };
    const c = opts.find(o => String(o[0]) === String(cur)) || opts[0];
    return `<button class="pickbtn" data-act="pickopen" data-pick="${id}"><span class="pv"><b>${esc(c[1])}</b>${c[3] ? `<small>${esc(c[3])}</small>` : ''}</span>${I('unfold_more')}</button>`;
  };
  function openPick(id) {
    const P = PICKS[id]; if (!P) return;
    closePick();
    const bg = document.createElement('div'); bg.className = 'sheet-bg'; bg.id = 'sheet';
    bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="sheet-grab"></div>${P.label ? `<div class="sheet-t">${P.label}</div>` : ''}
      <div class="sheet-list">${P.opts.map(([v, txt, off, sub], i) => `<button class="sheet-opt ${String(v) === String(P.cur) ? 'on' : ''}" data-act="picksel" data-pick="${id}" data-i="${i}" ${off ? 'disabled' : ''}><span><b>${esc(txt)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span>${String(v) === String(P.cur) ? I('check_circle', 'fill') : ''}</button>`).join('')}</div></div>`;
    bg.addEventListener('click', ev => { if (ev.target === bg) closePick(); });
    document.body.appendChild(bg);
    requestAnimationFrame(() => { bg.classList.add('open'); const on = bg.querySelector('.sheet-opt.on'); if (on) on.scrollIntoView({ block: 'center' }); });
  }
  function closePick() { const b = document.getElementById('sheet'); if (b) b.remove(); }
  window.addEventListener('hashchange', closePick);
  // lesson dropdown; act = the data-act to fire, sel = selected lesson number
  const lessonChips = (act, sel) => {
    const cur = LESSONS.find(L => L.n === +sel) || LESSONS[0];
    return `${dropdown(act, LESSONS.map(L => [L.n, `${lessonLabel(L)} · ${L.zh}`, false, S.settings.lang === 'zh' ? '' : lessonName(L)]), cur.n, t('pick_lesson'))}
      ${act === 'wlesson' ? '' : `<div class="lcap muted">${t('n_words', { n: cur.ids.length })}</div>`}`;
  };

  /* ================= FLASHCARD OPTIONS ================= */
  route('/hsk/:lv/cards', (lv) => {
    setScope(lv);
    const az = (S.azBy || {})[SC] || 0;
    const lessonRow = L => {
      const k = lessonLearned(L), done = k === L.ids.length;
      return `<a class="lessonrow" href="#/study?mode=lesson&l=${L.n}&${scQ()}">
        <span class="lnum ${done ? 'done' : ''}">${done ? I('check') : n(L.no || L.n)}</span>
        <span class="ltx"><b class="zh">${esc(L.zh)}</b>${S.settings.lang === 'zh' ? '' : `<span class="ltr">${esc(lessonName(L))}</span>`}<span>${lessonLabel(L)} · ${n(k)}/${n(L.ids.length)}</span></span>
        <span class="zh lhz">${esc(BY_ID[L.ids[0]].hz)}</span></a>`;
    };
    $app.innerHTML = `
      ${header(t('fc') + ' · HSK ' + SC, scBack())}
      <div class="grid2">
        <a class="card tile tinted lav" href="#/study?mode=random&fresh=1&${scQ()}">${WM('乱')}<div class="bubble">${I('shuffle')}</div><b>${t('random_words')}</b><span class="sub">${t('random_sub')}</span></a>
        <a class="card tile tinted sky" href="#/study?mode=az&fresh=1&${scQ()}">${WM('序')}<div class="bubble">${I('sort_by_alpha')}</div><b>${t('az_order')}</b><span class="sub">${t('az_sub', { a: az + 1, b: Math.min(az + 20, WORDS.length) })}</span></a>
      </div>
      <div class="section-t">${t('by_lesson')}</div>
      <div class="muted" style="font-size:13.5px;margin:-6px 2px 10px">${t('by_lesson_sub', { lv: String(SC) })}</div>
      <div class="card lessonlist">${LESSONS.map(lessonRow).join('')}</div>`;
  }, 'learn');

  /* ================= STUDY (flashcards) ================= */
  let session = null;
  function buildSession(mode, q = {}) {
    const due = shuffle(WORDS.filter(w => isDue(w.id)).map(w => w.id));
    const fresh = WORDS.filter(w => !card(w.id)).map(w => w.id);
    const r = dayRec();
    const left = Math.max(10, S.settings.dailyGoal - (r.learned + r.reviewed));
    let ids;
    if (mode === 'review') ids = due;
    else if (mode === 'new') ids = fresh.slice(0, 10);
    else if (mode === 'saved') ids = S.saved.filter(id => WORDS.some(w => w.id === id));
    else if (mode === 'lesson') { const L = LESSONS.find(x => x.n === +q.l) || LESSONS[0]; ids = L.ids.slice(); }
    else if (mode === 'random') ids = shuffle(WORDS.map(w => w.id)).slice(0, 20);
    else if (mode === 'az') {
      S.azBy = S.azBy || {};
      const start = (S.azBy[SC] || 0) % WORDS.length;
      ids = WORDS.slice(start, start + 20).map(w => w.id);
      S.azBy[SC] = start + ids.length >= WORDS.length ? 0 : start + ids.length; save();
    }
    else ids = due.concat(fresh).slice(0, left);
    return { mode, key: mode + (q.l || '') + SC, l: +q.l || 0, ids, i: 0, flipped: false, again: [], done: 0, total: ids.length };
  }
  route('/study', (q) => {
    if (q.sc) setScope(q.sc);
    const key = (q.mode || 'quest') + (q.l || '') + SC;
    if (!session || session.key !== key || q.fresh) session = buildSession(q.mode || 'quest', q);
    drawCard();
  }, null);
  function drawCard() {
    const s = session;
    if (s.i >= s.ids.length && s.again.length) { s.ids = s.ids.concat(shuffle(s.again)); s.again = []; }
    if (s.i >= s.ids.length) return drawDone();
    const w = BY_ID[s.ids[s.i]];
    const saved = S.saved.includes(w.id);
    const pct = s.total ? Math.round(s.done / s.total * 100) : 0;
    const titles = { quest: 's_quest', new: 's_new', review: 's_review', saved: 's_saved', random: 'random_words', az: 'az_order' };
    const sL = LESSONS.find(x => x.n === s.l);
    const ttl = s.mode === 'lesson' ? (sL ? (SC !== 'all' && SC > 1 ? 'HSK ' + SC + ' · ' : '') + lessonLabel(sL) : '') : t(titles[s.mode] || 'fc');
    $app.innerHTML = `
      ${header(`${ttl} <span class="muted" style="font-weight:500">· ${n(Math.min(s.done + 1, s.total))}/${n(s.total)}</span>`, '#/', `<button class="iconbtn ${saved ? 'on' : ''}" data-act="save" data-id="${w.id}">${I('bookmark', saved ? 'fill' : '')}</button>`)}
      <div class="toprog"><i style="width:${pct}%"></i></div>
      ${s.flipped ? backHtml(w) : frontHtml(w)}
      ${s.flipped ? `
        <div class="fc-actions">
          <button class="btn bad" data-act="grade" data-g="0">${t('dont_know')}</button>
          <button class="btn good" data-act="grade" data-g="1">${t('know')}</button>
        </div>
        <div class="center"><button class="linkbtn" data-act="grade" data-g="known">${t('already_known')}</button></div>`
      : `<div class="hint">${t('tap_card')}</div>`}`;
    if (!s.flipped && S.settings.autoplay) speak(w.hz);
  }
  const STAR = w => w && w.extra ? `<sup class="star" title="${t('extra_word_sub', { lv: String(w.lv || 1) })}">*</sup>` : '';
  function frontHtml(w) {
    return `<div class="card fc" data-act="flip">${WM(w.hz.slice(0, 1))}
      <span class="tag no">HSK ${w.lv} · ${t('lesson_n', { n: w.lesson })}</span>
      <div class="big">${esc(w.hz)}${STAR(w)}</div>${pyHtml(w)}
      <button class="round" data-act="speak" data-text="${esc(w.hz)}" aria-label="audio">${I('volume_up')}</button>
      <a class="pill mt" href="#/write/${w.id}" data-stop="1">${I('draw')} ${t('write_it').replace('✎ ', '')}</a>
    </div>`;
  }
  function backHtml(w) {
    return `<div class="card fc back">
      <div class="head"><div class="hz">${esc(w.hz)}${STAR(w)}</div>
        <div style="flex:1"><div style="font-size:18px">${esc(w.py)}</div><div class="muted" style="font-size:12px">${[w.posMy, w.pos !== w.posMy ? w.pos : ''].filter(Boolean).map(esc).join(' · ')}</div></div>
        <button class="round sm" data-act="speak" data-text="${esc(w.hz)}">${I('volume_up')}</button></div>
      <div class="meaning">${esc(w.my)}</div><div class="en">${esc(w.en)}</div>
      <div class="section-t" style="margin-top:16px">${t('examples')}</div>
      ${w.ex.map(exHtml).join('')}
    </div>`;
  }
  function exHtml(e) {
    return `<div class="ex"><div class="t"><div class="z">${esc(e.zh)}</div><div class="p">${esc(e.py)}</div>
      <div class="m">${esc(e.my)}</div><div class="e muted">${esc(e.en)}</div></div>
      <button class="round sm" data-act="speak" data-text="${esc(e.zh)}">${I('volume_up')}</button></div>`;
  }
  function drawDone() {
    const s = session, r = dayRec();
    $app.innerHTML = `
      ${header(t('done'), SC === 'all' ? '#/explore' : '#/hsk/' + SC + '/cards')}
      <div class="card score"><div style="font-size:48px">🎉</div><div class="num">${n(s.done)}</div>
        <div class="muted">${t('cards_done')}</div><div class="mt">${t('today_total')} <b>${n(r.learned + r.reviewed)}</b> / ${n(S.settings.dailyGoal)}</div></div>
      <div class="grid2 mt"><a class="btn ghost" href="#/study?mode=${s.mode === 'lesson' || s.mode === 'random' || s.mode === 'az' ? s.mode + (s.l ? '&l=' + s.l : '') : 'new'}&fresh=1&${scQ()}">${t('again_set')}</a><a class="btn" href="#/quiz?${scQ()}${s.mode === 'lesson' ? '&l=' + s.l : ''}">${t('do_quiz')}</a></div>
      <a class="btn ghost block mt" href="#/">${t('to_home')}</a>`;
    session = null;
  }

  /* ================= WORD LIST (one level) / DICTIONARY (all levels) / SAVED ================= */
  let listQuery = '', dictQuery = '', dictLevel = 0;
  const matchQ = (w, q) => { if (!q) return true; const qp = plain(q); return w.hz.includes(q) || (qp && w.pyPlain.replace(/v/g, 'u').includes(qp)) || w.en.toLowerCase().includes(q) || w.my.includes(q); };
  const wordRows = (list, emptyMsg, showLevel) => `<div class="card" style="padding:4px 14px"><div class="words">
      ${list.length ? list.map(w => `<a class="wrow" href="#/word/${w.id}"><span class="hz">${esc(w.hz)}${STAR(w)}</span>
        <span class="mid"><span class="py">${esc(w.py)}${showLevel ? ` · <span class="lvtag">HSK ${w.level}</span>` : ''}</span><div class="mm">${esc(w.my)}</div><div class="en">${esc(w.en)}</div></span>
        ${w.lessons ? `<span class="lnums" title="${t('lesson_n', { n: w.lessons.join(', ') })}">${w.lessons.map(x => `<i>${n(x)}</i>`).join('')}</span>` : ''}${w.extra ? `<span class="xbadge" title="${t('extra_word_sub', { lv: String(w.lv) })}">${t('extra_word')}</span>` : ''}
        <span class="dot ${status(w.id)}"></span></a>`).join('') : `<div class="empty">${emptyMsg}</div>`}
    </div></div>`;
  function bindSearch(id, setter, redraw) {
    const inp = document.getElementById(id);
    inp.addEventListener('input', () => { setter(inp.value); const pos = inp.selectionStart; redraw(); const el = document.getElementById(id); el.focus(); el.setSelectionRange(pos, pos); });
  }
  // HSK 1 word list with filters: a–z / by lesson / learned / new
  route('/hsk/:lv/words', (lv, q) => {
    setScope(lv);
    const f = ['az', 'lesson', 'learned', 'new'].includes(q.f) ? q.f : 'az';
    const l = +q.l || (LESSONS[0] || {}).n;
    const draw = () => {
      const query = listQuery.trim().toLowerCase();
      let list = WORDS;
      if (f === 'lesson') list = (LESSONS.find(x => x.n === l) || LESSONS[0]).ids.map(id => BY_ID[id]);
      if (f === 'learned') list = WORDS.filter(w => status(w.id) !== 'new');
      if (f === 'new') list = WORDS.filter(w => status(w.id) === 'new');
      list = list.filter(w => matchQ(w, query));
      const fl = k => `<a class="chip ${f === k ? 'on' : ''}" href="#/hsk/${SC}/words?f=${k}${k === 'lesson' ? '&l=' + l : ''}">${t('wf_' + k)}</a>`;
      $app.innerHTML = `
        ${header(t('list_title') + ' · HSK ' + SC, scBack())}
        <div class="searchbox">${I('search')}<input class="search" id="q" placeholder="${t('search_ph')}" value="${esc(listQuery)}" autocomplete="off"></div>
        ${dropdown('wfilter', ['az', 'lesson', 'learned', 'new'].map(k => [k, t('wf_' + k)]), f)}
        ${f === 'lesson' ? lessonChips('wlesson', l) : ''}
        <div class="muted" style="font-size:12.5px;margin:8px 4px">${t('n_words', { n: list.length })}</div>
        ${wordRows(list, t('not_found'), false)}`;
      bindSearch('q', v => { listQuery = v; }, draw);
    };
    draw();
  }, 'learn');
  // Dictionary: every word of every level in one place
  route('/dict', () => {
    const draw = () => {
      const query = dictQuery.trim().toLowerCase();
      const list = DICT.filter(w => (!dictLevel || w.level === dictLevel) && matchQ(w, query));
      const lv = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
      $app.innerHTML = `
        ${header(t('dict'), '#/')}
        <div class="card dark" style="margin-bottom:14px">${WM('典')}<div style="font-weight:800;font-size:18px">${t('dict_all')}</div><div class="sub" style="font-size:13.5px">${t('dict_all_sub', { n: DICT.length })}</div></div>
        <div class="searchbox">${I('search')}<input class="search" id="dq" placeholder="${t('search_ph')}" value="${esc(dictQuery)}" autocomplete="off"></div>
        ${dropdown('dlevel', lv.map(k => [k, k ? 'HSK ' + k : t('f_all'), !(!k || DICT.some(w => w.level === k))]), dictLevel)}
        <div class="muted" style="font-size:12.5px;margin:8px 4px">${t('n_words', { n: list.length })}</div>
        ${wordRows(list.slice(0, 400), t('not_found'), true)}`;
      bindSearch('dq', v => { dictQuery = v; }, draw);
    };
    draw();
  }, 'explore');
  route('/words', () => go('/dict'), null);
  route('/saved', (q) => {
    if (q.sc) setScope(q.sc);
    const list = S.saved.map(id => BY_ID[id]).filter(w => w && (SC === 'all' || w.lv === SC));
    $app.innerHTML = `${header(t('saved_title') + (SC === 'all' ? '' : ' · HSK ' + SC), scBack())}<div class="muted" style="font-size:12.5px;margin:0 4px 8px">${t('n_words', { n: list.length })}</div>${wordRows(list, t('save_hint', { i: I('bookmark', 'inl') }), false)}`;
  }, 'learn');

  /* ================= WORD DETAIL ================= */
  route('/word/:id', (id) => {
    const w = BY_ID[id]; if (!w) return go('/dict');
    const LW = LV[w.lv].words, wi = LW.indexOf(w);
    const saved = S.saved.includes(w.id), st = status(w.id);
    $app.innerHTML = `
      ${header(`HSK ${w.lv} · ${t('lesson_n', { n: (w.lessons || [w.lesson]).join(', ') })}${w.extra ? ` <span class="xbadge">${t('extra_word')}</span>` : ''}`, '#/hsk/' + w.lv + '/words', `<button class="iconbtn ${saved ? 'on' : ''}" data-act="save" data-id="${w.id}">${I('bookmark', saved ? 'fill' : '')}</button>`)}
      ${backHtml(w)}
      <div class="grid2 mt"><a class="btn ghost" href="#/write/${w.id}">${I('draw')} ${t('write_btn').replace('✎ ', '')}</a><button class="btn ghost" data-act="speak" data-text="${esc(w.hz)}">${I('volume_up')} ${t('listen_btn').replace('🔊 ', '')}</button></div>
      <div class="center mt"><span class="tag ${st === 'known' ? 'good' : ''}">${t('st_' + st)}</span></div>
      <div class="grid2 mt">
        ${wi > 0 ? `<a class="btn ghost" href="#/word/${LW[wi - 1].id}">${t('prev')}</a>` : '<span></span>'}
        ${wi < LW.length - 1 ? `<a class="btn ghost" href="#/word/${LW[wi + 1].id}">${t('next')}</a>` : '<span></span>'}
      </div>`;
  }, 'learn');

  /* ================= QUIZ ================= */
  const QTYPES = ['meaning', 'reverse', 'listen', 'pinyin', 'type', 'sentence'];
  let quizTypes = ['meaning', 'reverse', 'listen', 'pinyin', 'sentence'];
  let quizPool = 'all', quizLesson = 1, quiz = null, lastTypes = null;
  route('/quiz', (q) => {
    if (q && q.sc) setScope(q.sc);
    if (q && q.l) { quizPool = 'lesson'; quizLesson = +q.l; }
    const c = counts();
    const pools = [['all', WORDS.length], ['seen', c.known + c.learning], ['saved', S.saved.length], ['lesson', null]];
    $app.innerHTML = `
      ${header(t('quiz') + (SC === 'all' ? '' : ' · HSK ' + SC), scBack())}
      <div class="card"><div style="display:flex;justify-content:space-between;align-items:center">
        <div><div class="section-t" style="margin:0">XP</div><div style="font-size:26px;font-weight:800">${n(S.xp)}</div></div>
        <div class="center"><div class="section-t" style="margin:0">${t('best')}</div><div style="font-size:26px;font-weight:800">${n(S.quizBest)}/${n(10)}</div></div></div></div>
      <div class="section-t">${t('q_types')}</div>
      <div class="checks">${QTYPES.map(k => `<label class="check ${quizTypes.includes(k) ? 'on' : ''}" data-act="qtype" data-k="${k}">${I(quizTypes.includes(k) ? 'check_circle' : 'radio_button_unchecked', quizTypes.includes(k) ? 'fill' : '')}<span><b>${t('q_' + k)}</b><br><span class="muted" style="font-size:12.5px">${t('qs_' + k)}</span></span></label>`).join('')}</div>
      <div class="section-t">${t('q_pool')}</div>
      ${dropdown('qpool', pools.map(([k, c2]) => [k, (k === 'all' ? (SC === 'all' ? t('pool_all_any') : t('pool_all', { lv: String(SC) })) : t('pool_' + k)) + (c2 == null ? '' : ` (${n(c2)})`)]), quizPool)}
      ${quizPool === 'lesson' ? lessonChips('qlesson', quizLesson) : ''}
      <button class="btn block mt" data-act="qstart">${t('q_start')}</button>`;
  }, 'learn');
  function poolIds() {
    if (quizPool === 'lesson') return (LESSONS.find(x => x.n === quizLesson) || LESSONS[0]).ids.slice();
    if (quizPool === 'seen') { const ids = WORDS.filter(w => card(w.id)).map(w => w.id); if (ids.length >= 4) return ids; toast(t('pool_few_seen')); }
    if (quizPool === 'saved') { if (S.saved.length >= 4) return S.saved.slice(); toast(t('pool_few_saved')); }
    return WORDS.map(w => w.id);
  }
  function distractors(w, k, key) {
    const seen = new Set([w[key]]), out = [];
    for (const o of shuffle(WORDS)) { if (out.length >= k) break; if (o.id === w.id || seen.has(o[key])) continue; seen.add(o[key]); out.push(o); }
    return out;
  }
  function makeQuestion(id, type) {
    const w = BY_ID[id];
    if (type === 'type') return { type, w, answer: w.pyPlain.replace(/v/g, 'u') };
    if (type === 'sentence') { const e = w.ex.find(x => x.zh.includes(w.hz)) || w.ex[0]; return { type, w, e, opts: shuffle([w].concat(distractors(w, 3, 'hz'))), answer: w.id }; }
    const key = type === 'meaning' ? (S.settings.meaning === 'en' ? 'en' : 'my') : type === 'pinyin' ? 'py' : 'hz';
    return { type, w, key, opts: shuffle([w].concat(distractors(w, 3, key))), answer: w.id };
  }
  function startQuiz(types) {
    types = types || quizTypes;
    if (!types.length) { toast(t('pick_type')); return; }
    lastTypes = types;
    const ids = shuffle(poolIds()).slice(0, 10);
    quiz = { qs: ids.map(id => makeQuestion(id, types[Math.floor(Math.random() * types.length)])), i: 0, score: 0, answered: false, wrong: [] };
    go('/quiz/run');
  }
  route('/quiz/run', () => { if (!quiz) return go('/quiz'); drawQ(); }, null);
  function drawQ(picked) {
    const qz = quiz;
    if (qz.i >= qz.qs.length) return drawQuizEnd();
    const q = qz.qs[qz.i], w = q.w;
    let prompt = '', body = '';
    if (q.type === 'meaning' || q.type === 'pinyin' || q.type === 'type') {
      prompt = `<div class="big">${esc(w.hz)}${STAR(w)}</div>${q.type === 'meaning' && S.settings.showPinyin ? `<div class="muted">${esc(w.py)}</div>` : ''}${q.type === 'type' ? `<div class="muted">${esc(w.my)}</div>` : ''}<div class="mt"><button class="round sm" data-act="speak" data-text="${esc(w.hz)}">${I('volume_up')}</button></div>`;
    } else if (q.type === 'reverse') prompt = `<div class="mmq">${esc(meaning(w))}</div>`;
    else if (q.type === 'listen') prompt = `<button class="round" data-act="speak" data-text="${esc(w.hz)}" style="width:84px;height:84px">${I('volume_up')}</button><div class="muted mt">${t('replay_hint')}</div>`;
    else if (q.type === 'sentence') prompt = `<div class="sent">${esc(q.e.zh).split(esc(w.hz)).join('<b style="color:var(--accent)">＿＿</b>')}</div><div class="muted mt">${esc(q.e.my)}</div>`;
    if (q.type === 'type') {
      body = `<input class="typein mt" id="typein" placeholder="nihao" autocomplete="off" autocapitalize="off" spellcheck="false" ${qz.answered ? 'disabled' : ''} value="${qz.answered ? esc(qz.typed || '') : ''}">
        ${qz.answered ? '' : `<button class="btn block mt" data-act="qtype-check">${t('check')}</button>`}`;
    } else {
      const zhOpt = q.type === 'reverse' || q.type === 'listen' || q.type === 'sentence';
      body = `<div class="opts">${q.opts.map(o => {
        let cls = ''; if (qz.answered) { if (o.id === q.answer) cls = 'is-right'; else if (o.id === picked) cls = 'is-wrong'; }
        const label = q.type === 'meaning' ? o[q.key] : q.type === 'pinyin' ? o.py : o.hz;
        return `<button class="opt ${zhOpt ? 'zhopt' : ''} ${cls}" data-act="qpick" data-id="${o.id}" ${qz.answered ? 'disabled' : ''}>${esc(label)}</button>`;
      }).join('')}</div>`;
    }
    let fb = '';
    if (qz.answered) {
      fb = `<div class="feedback ${qz.lastOk ? 'ok' : 'no'}">${qz.lastOk ? t('correct') : t('answer_is')} <b class="zh">${esc(w.hz)}</b> ${esc(w.py)} — ${esc(w.my)}</div>
        <button class="btn block mt" data-act="qnext">${qz.i + 1 < qz.qs.length ? t('next_q') : t('see_result')}</button>`;
    }
    $app.innerHTML = `
      ${header(`${t('quiz')} <span class="muted" style="font-weight:500">${n(qz.i + 1)}/${n(qz.qs.length)}</span>`, '#/quiz')}
      <div class="toprog"><i style="width:${qz.i / qz.qs.length * 100}%"></i></div>
      <div class="card q-prompt">${WM('考')}<div class="lab">${t('l_' + q.type)}</div>${prompt}</div>${body}${fb}`;
    if (!qz.answered && q.type === 'listen') setTimeout(() => speak(w.hz), 250);
    const ti = document.getElementById('typein');
    if (ti && !qz.answered) { ti.focus(); ti.addEventListener('keydown', e => { if (e.key === 'Enter') answerQ(ti.value); }); }
  }
  function answerQ(val) {
    const qz = quiz, q = qz.qs[qz.i];
    if (qz.answered) return;
    let ok;
    if (q.type === 'type') { qz.typed = val; ok = plain(val) === q.answer && q.answer.length > 0; } else ok = +val === q.answer;
    qz.answered = true; qz.lastOk = ok;
    if (ok) qz.score++; else qz.wrong.push(q.w.id);
    if (!ok && card(q.w.id)) { S.cards[q.w.id].due = today(); S.cards[q.w.id].box = Math.min(S.cards[q.w.id].box, 1); save(); }
    if (ok) speak(q.w.hz);
    drawQ(q.type === 'type' ? null : +val);
  }
  function drawQuizEnd() {
    const qz = quiz, xp = qz.score * 10;
    S.xp += xp; dayRec().quiz++; if (qz.score > S.quizBest) S.quizBest = qz.score; save();
    $app.innerHTML = `
      ${header(t('result'), '#/quiz')}
      <div class="card score"><div class="num">${n(qz.score)}<span class="muted" style="font-size:28px">/${n(qz.qs.length)}</span></div><div class="muted">+${n(xp)} XP</div></div>
      ${qz.wrong.length ? `<div class="section-t">${t('wrong_words')}</div>
        <div class="card" style="padding:4px 14px"><div class="words">${qz.wrong.map(id => { const w = BY_ID[id]; return `<a class="wrow" href="#/word/${id}"><span class="hz">${esc(w.hz)}</span><span class="mid"><span class="py">${esc(w.py)}</span><div class="mm">${esc(w.my)}</div></span></a>`; }).join('')}</div></div>` : ''}
      <div class="grid2 mt"><a class="btn ghost" href="#/">${t('to_home')}</a><button class="btn" data-act="qstart" data-again="1">${t('again')}</button></div>`;
    quiz = null;
  }

  /* ================= WRITING ================= */
  let hwPromise = null, writer = null, writeCtl = null;
  function addScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { s.remove(); rej(); }; document.head.appendChild(s); }); }
  function loadHW() {
    if (window.HanziWriter) return Promise.resolve();
    if (!hwPromise) hwPromise = addScript(HW_LOCAL).catch(() => addScript(HW_CDN)).catch(e => { hwPromise = null; throw e; });
    return hwPromise;
  }
  let strokesPromise = null;
  function loadLocalStrokes() {
    if (window.HW_STROKES) return Promise.resolve();
    if (!strokesPromise) strokesPromise = addScript('vendor/strokes-hsk1.js').catch(() => { /* fall back to CDN per character */ });
    return strokesPromise;
  }
  const charCache = {};
  function charData(ch) {
    if (charCache[ch]) return Promise.resolve(charCache[ch]);
    return loadLocalStrokes().then(() => {
      const local = window.HW_STROKES && window.HW_STROKES[ch];
      if (local) return (charCache[ch] = local);
      // ES-module form works inside sandboxed pages that block fetch(); plain JSON fetch is the fallback
      return import(HW_DATA_CDN + encodeURIComponent(ch) + '.json/+esm').then(m => m.default || m)
        .catch(() => fetch(HW_DATA_CDN + encodeURIComponent(ch) + '.json').then(r => { if (!r.ok) throw new Error('nodata'); return r.json(); }))
        .then(d => (charCache[ch] = d));
    });
  }
  function stopWriter() { if (writer) { try { writer.cancelQuiz(); } catch (e) { /* ignore */ } writer = null; } if (writeCtl) writeCtl.alive = false; }
  function miziSvg(size) {
    const h = size / 2, c = 'var(--grid)';
    return `<svg id="hwsvg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="${size - 2}" height="${size - 2}" fill="none" stroke="var(--grid-strong)" stroke-width="2"/>
      <line x1="0" y1="${h}" x2="${size}" y2="${h}" stroke="${c}" stroke-dasharray="6 6"/>
      <line x1="${h}" y1="0" x2="${h}" y2="${size}" stroke="${c}" stroke-dasharray="6 6"/>
      <line x1="0" y1="0" x2="${size}" y2="${size}" stroke="${c}" stroke-dasharray="6 6"/>
      <line x1="${size}" y1="0" x2="0" y2="${size}" stroke="${c}" stroke-dasharray="6 6"/></svg>`;
  }
  const SN = window.StrokeNames;
  const strokeLabel = nm => `<span class="zh">${nm}</span> <span class="muted">${SN.pinyin(nm)}</span>${S.settings.lang === 'my' ? ` <span class="muted">· ${SN.burmese(nm)}</span>` : ''}`;

  let writeTab = 'random', writeLesson = 1;
  /* ---------- textbook lessons (课文 / grammar / practice) ---------- */
  // lesson engine works per level: CUR picks the level's data (HSK 1 or HSK 2 …)
  let CUR = 1, LCONTENT = window.HSK1_LESSONS || {}, LVOCAB = window.HSK1_VOCAB || {}, LBONUS = window.HSK1_BONUS || {}, LLIST = LV1_LESSONS;
  const PEOPLE = {};
  function addPeople(lv) { Object.assign(PEOPLE, window['HSK' + lv + '_PEOPLE'] || {}); }
  addPeople(1);
  function setLevel(lv) {
    CUR = +lv || 1;
    const g = k => window['HSK' + CUR + '_' + k] || {};
    LCONTENT = g('LESSONS'); LVOCAB = g('VOCAB'); LBONUS = g('BONUS');
    LLIST = CUR === 1 ? LV1_LESSONS : (window['HSK' + CUR + '_LIST'] || []);
  }
  const lvColor = () => { const L = LEVELS.find(x => x.lv === CUR) || LEVELS[0]; return `--b:${L.color};--bd:${L.deep}`; };
  const bestKey = nn => CUR === 1 ? nn : CUR + '-' + nn;
  const lcount = L => L.ids ? L.ids.length : (LVOCAB[L.n] || []).reduce((a, g) => a + g.words.length, 0);
  const BY_HZ = {}; HSK1W.forEach(w => { BY_HZ[w.hz] = BY_HZ[w.hz] || w; });
  let lastLessonN = 0, lessonTab = 'vocab', lessonShowPy = true, lessonShowTr = true, playing = null, lx = null;
  const lnum = i => i < 20 ? String.fromCodePoint(0x2460 + i) : (i + 1) + '.';
  // play a book track; if the file is missing or blocked, read the lines with the browser voice instead
  function playTrack(track, lines, btnKey) {
    if (playing === btnKey) { stopAudio(); playing = null; markPlaying(); return; }
    stopAudio(); playing = btnKey; markPlaying();
    const done = () => { if (playing === btnKey) { playing = null; markPlaying(); } };
    const viaTts = async () => {
      for (let i = 0; i < lines.length; i++) {
        if (playing !== btnKey) return;
        hiLine(btnKey, i); await tts(lines[i].say || lines[i].zh);
      }
      hiLine(btnKey, -1); done();
    };
    if (!track || S.settings.audioFiles === false) return viaTts();
    const a = new Audio(MEDIA(CUR) + 'audio/' + track + '.mp3'); curAudio = a;
    a.playbackRate = Math.max(0.5, Math.min(2, S.settings.rate || 1));
    let fell = false; const fb = () => { if (fell) return; fell = true; if (playing === btnKey) viaTts(); };
    a.onerror = fb; a.onended = done;
    a.play().catch(err => { if (err && err.name === 'NotAllowedError') done(); else fb(); });
  }
  function markPlaying() { document.querySelectorAll('[data-act=ltrack]').forEach(b => { const on = b.dataset.k === playing; b.classList.toggle('on', on); b.innerHTML = I(on ? 'stop_circle' : 'play_circle', 'fill') + `<span>${t(on ? 'l_stop' : 'l_play')}</span>`; }); }
  function hiLine(k, i) { document.querySelectorAll(`[data-blk="${k}"] .dl, [data-blk="${k}"] .vcard`).forEach((el, j) => el.classList.toggle('hi', j === i)); }
  const pyLine = s => lessonShowPy ? `<div class="dpy">${esc(s)}</div>` : '';
  const trLine = s => lessonShowTr && S.settings.lang !== 'zh' ? `<div class="dtr">${esc(s)}</div>` : '';
  const trackBtn = (k) => `<button class="trackbtn" data-act="ltrack" data-k="${k}">${I('play_circle', 'fill')}<span>${t('l_play')}</span></button>`;

  route('/hsk/:lv/lessons', (lv) => {
    setLevel(lv);
    $app.innerHTML = `${header(t('lessons_title'), '#/hsk/' + CUR)}
      <p class="muted" style="margin:0 4px 12px;font-size:13.5px">${t('lessons_sub', { lv: String(CUR) })}</p>
      <div class="lessonlist">${LLIST.map(L => {
        const vols = LV_VOLS(CUR), vh = vols.find(v => volRange(CUR, v.vol)[0] === L.n);
        const ok = !!LCONTENT[L.n], best = (S.lessonBest || {})[bestKey(L.n)];
        return `${vh ? `<div class="section-h" style="margin:${L.n > 1 ? 18 : 4}px 2px 8px">HSK ${vh.id}</div>` : ''}<a class="lessonrow ${ok ? '' : 'dim'}" href="${ok ? '#/hsk/' + CUR + '/lesson/' + L.n : '#/hsk/' + CUR + '/lessons'}" ${ok ? '' : 'data-act="soon"'}>
          <span class="lnum">${n(L.n)}</span>
          <span class="ltx"><b class="zh">${esc(L.zh)}</b>${S.settings.lang === 'zh' ? '' : `<span class="ltr">${esc(lessonName(L))}</span>`}
          <span>${ok ? t('l_parts') + (best != null ? ' · ' + t('l_best', { n: best }) : '') : t('coming_soon')}</span></span>
          ${ok ? I('chevron_right') : I('lock')}</a>`;
      }).join('')}</div>`;
  }, 'learn');

  const LPARTS = [['warmup', 'bolt', '热', 'peach'], ['vocab', 'translate', '词', 'lav'], ['text', 'menu_book', '课', 'sky'], ['grammar', 'lightbulb', '法', 'butter'], ['practice', 'edit_note', '练', 'mint'], ['bonus', 'smart_display', '蛋', 'rose']];
  const partLabel = k => t('l_' + k);
  function lessonRoute(nStr, part) {
    const L = LLIST.find(x => x.n === +nStr), C = LCONTENT[+nStr];
    if (!L || !C) { go('/hsk/' + CUR + '/lessons'); return; }
    playing = null;
    if (lx && (lx.n !== L.n || lx.lv !== CUR)) lx = null;
    if (lastLessonN !== CUR * 100 + L.n) { lastLessonN = CUR * 100 + L.n; wu = null; }
    const has = k => k === 'warmup' ? !!C.warmup : k === 'bonus' ? !!LBONUS[L.n] : true;
    if (part && !has(part)) { go('/hsk/' + CUR + '/lesson/' + L.n); return; }
    if (!part) {
      const V = LVOCAB[L.n] || [], best = (S.lessonBest || {})[bestKey(L.n)];
      const sub = {
        warmup: t('l_warmup_sub'),
        vocab: t('n_words', { n: lcount(L) }),
        text: t(hasAudio() ? 'l_text_sub' : 'l_text_sub_na', { n: C.texts.length }),
        grammar: C.grammar.map(g => S.settings.lang === 'zh' ? g.zh : g.my).join(' · '),
        practice: t('l_practice_n', { n: C.exercises.length }) + (best != null ? ' · ' + t('l_best', { n: best }) : ''),
        bonus: LBONUS[L.n] ? `${LBONUS[L.n].title} · ${LBONUS[L.n].titleMy}` : ''
      };
      $app.innerHTML = `${header((CUR > 1 ? 'HSK ' + CUR + ' · ' : '') + t('lesson_n', { n: L.n }), '#/hsk/' + CUR + '/lessons')}
        <div class="card hero-book lhero" style="${lvColor()}">${WM(['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十'][L.n - 1])}
          <div class="zh" style="font-size:30px;font-weight:900">${esc(L.zh)}</div>
          ${S.settings.lang === 'zh' ? '' : `<div style="opacity:.92">${esc(lessonName(L))}</div>`}</div>
        <div class="card mt"><div class="section-t" style="margin:0 0 6px">${I('flag')} ${t('l_goals')}</div><ul class="goals">${C.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul></div>
        <div class="list mt">${LPARTS.filter(([k]) => has(k)).map(([k, ic, ch, tint]) => `<a class="card row-link tinted ${tint}" href="#/hsk/${CUR}/lesson/${L.n}/${k}">${WM(ch)}<div class="bubble">${I(ic)}</div><div class="tx"><b>${partLabel(k)}</b><span>${esc(sub[k])}</span></div>${go_}</a>`).join('')}</div>`;
      return;
    }
    lessonTab = part;
    const top = header(`${partLabel(part)} <span class="muted" style="font-weight:500">· ${t('lesson_n', { n: L.n })}</span>`, '#/hsk/' + CUR + '/lesson/' + L.n);
    let body = '';
    if (lessonTab === 'warmup') body = warmupHtml(C.warmup);
    else if (lessonTab === 'vocab') body = vocabHtml(L, C);
    else if (lessonTab === 'text') {
      body = `<div class="ltoggles"><button class="chip ${lessonShowPy ? 'on' : ''}" data-act="lpy">Pinyin</button>${S.settings.lang === 'zh' ? '' : `<button class="chip ${lessonShowTr ? 'on' : ''}" data-act="ltr">${t('l_tr')}</button>`}</div>
        ${C.texts.map((T, i) => `<div class="card dlg" data-blk="t${i}">
          <div class="dlg-h"><b>${t('l_tnum', { n: i + 1 })}</b>${hasAudio() ? `<span class="muted">${t('l_track', { k: T.track.replace(/^0/, '') })}</span>${trackBtn('t' + i)}` : ''}</div>
          <p class="scene">${esc(T.scene)}</p>
          ${T.listen ? (hasAudio() ? listenHtml(L.n, i, T.listen) : listenHtml(L.n, i, T.listen, t('l_read_q'), 'menu_book')) : ''}
          ${T.passage ? T.lines.map(ln => `<div class="dl passage" data-act="speak" data-text="${esc(ln.say || ln.zh)}"><div class="bub">${pyLine(ln.py)}<div class="dzh zh">${esc(ln.zh)}</div>${trLine(ln.my)}</div></div>`).join('')
          : T.lines.map((ln, j) => { const p = PEOPLE[ln.sp] || { zh: ln.sp, py: '' }; return `<div class="dl ${ln.sp !== T.lines[0].sp ? 'r' : ''}" data-act="speak" data-text="${esc(ln.say || ln.zh)}">
            <div class="who"><span class="av">${esc(p.zh.slice(-1))}</span><span class="nm zh">${esc(p.zh)}</span></div>
            <div class="bub">${pyLine(ln.py)}<div class="dzh zh">${esc(ln.zh)}</div>${trLine(ln.my)}</div></div>`; }).join('')}
          ${T.read ? listenHtml(L.n, i + 'r', T.read, t('l_read_q'), 'menu_book') : ''}
          ${[].concat(T.tip || []).map(tp => `<div class="tip">${I('tips_and_updates')}<span>${esc(tp)}</span></div>`).join('')}
        </div>`).join('')}
        ${C.twister ? `<div class="card dlg" data-blk="tw"><div class="dlg-h"><b>${t('l_twister')}</b>${hasAudio() ? `<span class="muted">${t('l_track', { k: C.twister.track.replace(/^0/, '') })}</span>${trackBtn('tw')}` : ''}</div>
          ${C.twister.lines.map(ln => `<div class="dl tw" data-act="speak" data-text="${esc(ln.zh)}"><div class="bub">${pyLine(ln.py)}<div class="dzh zh">${esc(ln.zh)}</div></div></div>`).join('')}
          ${trLine(C.twister.my)}</div>` : ''}
        <a class="btn block mt" href="#/study?mode=lesson&l=${CUR === 1 ? L.n : CUR * 100 + L.n}&fresh=1&sc=${CUR}">${I('style')} ${t('l_words_btn', { n: lcount(L) })}</a>`;
    } else if (lessonTab === 'grammar') {
      body = C.grammar.map((G, i) => `<div class="card gram mt">
        <div class="gh"><span class="gnum">${n(i + 1)}</span><div><b class="zh">${esc(G.zh)}</b>${S.settings.lang === 'zh' ? '' : `<div class="muted">${esc(G.my)}</div>`}</div></div>
        <p class="gx">${esc(G.explain).replace(/\n/g, '<br>')}</p>
        <div class="pattern zh">${esc(G.pattern)}</div>
        <div class="gex">${G.examples.map(e => `<div class="exl" data-act="speak" data-text="${esc(e.zh)}">${I('volume_up')}<div>${pyLine(e.py)}<div class="zh dzh">${esc(e.zh)}</div>${trLine(e.my)}</div></div>`).join('')}</div>
        ${G.note ? `<div class="tip warn">${I('info')}<span>${esc(G.note)}</span></div>` : ''}</div>`).join('');
    } else if (lessonTab === 'bonus') {
      body = bonusHtml(LBONUS[L.n]);
    } else {
      body = practiceHtml(L, C);
    }
    $app.innerHTML = top + body;
    if (lessonTab === 'bonus') bindBonus();
  }
  route('/hsk/:lv/lesson/:n', (lv, n) => { setLevel(lv); lessonRoute(n, null); }, 'learn');
  route('/hsk/:lv/lesson/:n/:part', (lv, n, part) => { setLevel(lv); lessonRoute(n, part); }, 'learn');

  // 热身: match the photos with the words (tap a photo, then a word)
  let wu = null;
  function warmupHtml(W) {
    if (!wu) wu = { sel: 0, a: {}, checked: false };
    const L3 = 'ABCDEF';
    const N = (W.imgs || W.clocks).length;
    const done = Object.keys(wu.a).length === N;
    const score = W.ans.filter((x, i) => wu.a[i] === x).length;
    return `<p class="muted vintro">${t('l_warmup_hint')}</p>
      <div class="wugrid">${(W.imgs || W.clocks).map((im, i) => {
        const a = wu.a[i], ok = wu.checked ? a === W.ans[i] : null;
        return `<button class="wucard ${wu.sel === i && !wu.checked ? 'sel' : ''} ${ok === true ? 'is-right' : ok === false ? 'is-wrong' : ''}" data-act="wusel" data-i="${i}" ${wu.checked ? 'disabled' : ''}>
          ${W.clocks ? clockSvg(W.clocks[i]) : `<img src="img/l/${im}.jpg" alt="" loading="lazy">`}<span class="wutag">${a == null ? n(i + 1) : L3[a]}</span>
          ${wu.checked ? `<span class="wuans zh">${esc(W.words[W.ans[i]][0])}</span>` : a != null ? `<span class="wuans zh">${esc(W.words[a][0])}</span>` : ''}</button>`;
      }).join('')}</div>
      <div class="wuwords">${W.words.map(([zh, py], k) => `<button class="wuw ${Object.values(wu.a).includes(k) ? 'used' : ''}" data-act="wuword" data-k="${k}" ${wu.checked ? 'disabled' : ''}><small>${esc(py)}</small><span class="zh">${L3[k]} ${esc(zh)}</span></button>`).join('')}</div>
      ${wu.checked ? `<div class="feedback ${score === N ? 'ok' : 'no'}"><b>${n(score)}/${n(N)}</b> ${t(score === N ? 'l_perfect' : 'l_wu_retry')}</div><button class="btn block mt" data-act="wureset">${t('l_again')}</button>`
        : `<button class="btn block mt" data-act="wucheck" ${done ? '' : 'disabled'}>${t('check')}</button>`}`;
  }
  // an analogue clock face for "HH:MM"
  function clockSvg(hm) {
    const [h, m] = hm.split(':').map(Number), ang = d => (d - 90) * Math.PI / 180;
    const hand = (deg, len, w, c) => `<line x1="100" y1="100" x2="${100 + len * Math.cos(ang(deg))}" y2="${100 + len * Math.sin(ang(deg))}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    let ticks = '', nums = '';
    for (let i = 0; i < 60; i++) { const a = ang(i * 6), r1 = i % 5 ? 82 : 76; ticks += `<line x1="${100 + r1 * Math.cos(a)}" y1="${100 + r1 * Math.sin(a)}" x2="${100 + 88 * Math.cos(a)}" y2="${100 + 88 * Math.sin(a)}" stroke="#c9b9b4" stroke-width="${i % 5 ? 1.5 : 3}"/>`; }
    for (let i = 1; i <= 12; i++) { const a = ang(i * 30); nums += `<text x="${100 + 63 * Math.cos(a)}" y="${100 + 63 * Math.sin(a) + 7}" text-anchor="middle" font-size="19" font-weight="700" fill="#8a6f69">${i}</text>`; }
    return `<svg class="clock" viewBox="0 0 200 200" role="img" aria-label="clock"><rect width="200" height="200" fill="#fdf3f1"/><circle cx="100" cy="100" r="92" fill="#fff" stroke="#d24a40" stroke-width="6"/>${ticks}${nums}
      ${hand((h % 12) * 30 + m / 2, 44, 8, '#3a2e2c')}${hand(m * 6, 68, 5, '#d24a40')}<circle cx="100" cy="100" r="7" fill="#3a2e2c"/></svg>`;
  }
  // the book's 听两遍对话，选择正确答案 questions, answered before reading the text
  const lqAns = {};
  function listenHtml(ln, ti, Q, title, icon) {
    ln = CUR + '_' + ln; const any = Q.some((_, qi) => lqAns[`${ln}-${ti}-${qi}`] != null);
    return `<div class="lq"><div class="lq-h">${I(icon || 'headphones')} <span style="flex:1">${title || t('l_listen')}</span>${any ? `<button class="lqreset" data-act="lqreset" data-key="${ln}-${ti}">${I('restart_alt')} ${t('l_retry')}</button>` : ''}</div>${Q.map((q, qi) => {
      const key = `${ln}-${ti}-${qi}`, a = lqAns[key];
      return `<div class="lqq">${lessonShowPy ? `<div class="dpy">${esc(q.py)}</div>` : ''}<div class="zh lqt">${n(qi + 1)}. ${esc(q.q)}</div>
        <div class="lqo">${q.opts.map(([zh, py], k) => `<button class="lqb ${a == null ? '' : k === q.ans ? 'is-right' : k === a ? 'is-wrong' : ''}" data-act="lq" data-key="${key}" data-k="${k}" data-ans="${q.ans}" ${a == null ? '' : 'disabled'}>${lessonShowPy ? `<small>${esc(py)}</small>` : ''}<span class="zh">${'ABCD'[k]} ${esc(zh)}</span></button>`).join('')}</div></div>`;
    }).join('')}</div>`;
  }
  // 生词: one card per word, grouped by 课文 like the book; example = our own sentence for the word (text line only as a fallback)
  function vocabHtml(L, C) {
    const G = LVOCAB[L.n] || []; let no = 0;
    const mark = (line, hz, at) => at ? esc(line).split(esc(at)).join(esc(at).replace(esc(hz), `<b>${esc(hz)}</b>`)) : esc(line).split(esc(hz)).join(`<b>${esc(hz)}</b>`);
    // the card's example: our own sentence for this word (HSK 1: the one matching this lesson's meaning)
    const ownEx = (n, v) => {
      if (CUR === 1) { const CARD1 = window.HSK1_CARD || {}, c = CARD1[v.hz + '#' + n + '@' + (v.at || '')] || CARD1[v.hz + '#' + n]; if (c) return c; const w = BY_HZ[v.hz]; return w && w.ex && w.ex[0] && w.ex[0].zh.includes(v.hz) ? w.ex[0] : null; }
      const E = (window['HSK' + CUR + '_EX'] || {})[v.hz + '#' + n]; return E && E[0] || null;
    };
    const findLine = (gi, hz) => { const T = C.texts[gi]; const pool = (T ? T.lines : []).concat(...C.texts.map(x => x.lines)); return pool.find(l => l.zh.includes(hz)); };
    const proper = p => { const w = p.hz ? BY_HZ[p.hz] : null; const zh = p.zh || p.hz, py = p.py || (w && w.py), my = p.my || (w && w.my); return `<div class="prow" data-act="speak" data-text="${esc(zh)}"><span class="zh">${esc(zh)}</span><span class="muted">${esc(py || '')}</span><span>${esc(my || '')}</span></div>`; };
    return `<p class="muted vintro">${t('l_vocab_sub')}</p>${G.some(g => g.words.some(v => v.star || (BY_HZ[v.hz] || {}).extra)) ? `<p class="muted vintro"><sup class="star">*</sup> ${t('extra_word_sub', { lv: String(CUR) })}</p>` : ''}` + G.map((g, gi) => `<div class="card dlg" data-blk="v${gi}">
      <div class="dlg-h"><b>${g.title ? t('l_numbers') : t('l_vgroup', { n: gi + 1 })}</b>${g.track && hasAudio() ? `<span class="muted">${t('l_track', { k: g.track.replace(/^0/, '') })}</span>${trackBtn('v' + gi)}` : ''}</div>
      <div class="vgrid">${g.words.map(v => {
        const w = BY_HZ[v.hz] || {}, o = v.o || {}, py = o.py || w.py, my = o.my || w.my, pos = o.pos || w.posMy, own = g.title ? null : ownEx(L.n, v), ex = g.title ? null : own || findLine(gi, v.at || v.hz);
        return `<div class="vcard" data-act="speak" data-text="${esc(v.hz)}">
          <div class="vmain"><span class="vno">${lnum(no++)}</span>
          <div class="vword"><div class="vpy">${esc(py || '')}</div><div class="vhz zh">${esc(v.hz)}${v.star || w.extra ? '<sup class="star">*</sup>' : ''}</div></div>
          <div class="vmy">${pos ? `<span class="vpos">${esc(String(pos).split('、')[0])}</span>` : ''}<div>${esc(my)}</div></div>
          ${v.i ? `<span class="vic">${I(v.i)}</span>` : ''}</div>
          ${ex ? `<div class="vex" data-act="speak" data-text="${esc(ex.zh)}">${lessonShowPy ? `<div class="dpy">${esc(ex.py)}</div>` : ''}<div class="zh">${mark(ex.zh, v.hz, own ? null : v.at)}</div><div class="dtr">${esc(ex.my)}</div></div>` : ''}
          ${v.n ? `<div class="vnote">${I('lightbulb')}<span>${esc(v.n)}</span></div>` : ''}
        </div>`; }).join('')}</div>
      ${g.proper ? `<div class="proper"><div class="section-t" style="margin:6px 0">${t('l_proper')}</div>${g.proper.map(proper).join('')}</div>` : ''}
    </div>`).join('') + `<a class="btn block mt" data-act="ltab" data-v="text">${t('l_to_text')} ${I('arrow_forward')}</a>`;
  }
  // 小语的彩蛋: the book's bonus video with a transcript that follows playback; tap a line to jump there
  function bonusHtml(B) {
    const line = l => `<div class="tl" data-act="seek" data-t="${l.t}"><div class="dpy">${esc(l.py)}</div><div class="zh tzh">${esc(l.zh)}</div><div class="dtr">${esc(l.my)}</div>${l.note ? `<div class="tip">${I('tips_and_updates')}<span>${esc(l.note)}</span></div>` : ''}</div>`;
    const drill = d => `<div class="tdrill"><div class="section-t" style="margin:4px 0 8px"><span class="zh">${esc(d.drill)}</span> · ${esc(d.my)}</div>${d.country
      ? `<div class="tcountries">${d.items.map(([tt, zh, py, my]) => `<div class="tl tc" data-act="seek" data-t="${tt}"><div class="dpy">${esc(py)}</div><div class="zh tzh">${esc(zh)}</div><div class="dtr">${esc(my)}</div></div>`).join('')}</div>`
      : `<div class="tchips">${d.items.map(([tt, sd]) => `<button class="tl tchip" data-act="seek" data-t="${tt}">${esc(sd)}</button>`).join('')}</div>`}</div>`;
    return `<div class="vidwrap mt"><video id="bv" src="${MEDIA(CUR) + B.video}" controls playsinline preload="metadata"></video></div>
      <div class="card mt"><div class="row" style="justify-content:space-between;align-items:center;gap:10px"><div><b class="zh" style="font-size:18px">${esc(B.title)}</b><div class="muted" style="font-size:13.5px">${esc(B.titleMy)}</div></div>
        <div class="ltoggles" style="margin:0"><button class="chip ${lessonShowPy ? 'on' : ''}" data-act="bpy">Pinyin</button><button class="chip ${lessonShowTr ? 'on' : ''}" data-act="btr">${t('l_tr')}</button></div></div>
        <p class="muted" style="font-size:12.5px;margin:8px 0 0">${t('l_bonus_hint')}</p>
        <div id="tscript" class="tscript ${lessonShowPy ? '' : 'nopy'} ${lessonShowTr ? '' : 'notr'}">${B.lines.map(l => l.drill ? drill(l) : line(l)).join('')}</div></div>`;
  }
  let userScroll = 0;
  window.addEventListener('touchmove', () => { userScroll = Date.now(); }, { passive: true });
  window.addEventListener('wheel', () => { userScroll = Date.now(); }, { passive: true });
  function bindBonus() {
    const v = document.getElementById('bv'); if (!v) return;
    const els = Array.from(document.querySelectorAll('#tscript [data-t]')).sort((a, b) => a.dataset.t - b.dataset.t);
    let cur = null;
    v.addEventListener('timeupdate', () => {
      const tm = v.currentTime; let a = null;
      for (const el of els) { if (+el.dataset.t <= tm + 0.05) a = el; else break; }
      if (a === cur) return;
      if (cur) cur.classList.remove('on');
      cur = a; if (!a) return;
      a.classList.add('on');
      if (!v.paused && Date.now() - userScroll > 2500) {
        const vh = document.querySelector('.vidwrap').getBoundingClientRect().bottom, r = a.getBoundingClientRect();
        if (r.top < vh + 8 || r.bottom > window.innerHeight - 20) window.scrollBy({ top: r.top - vh - 40, behavior: 'smooth' });
      }
    });
  }
  function practiceHtml(L, C) {
    const E = C.exercises;
    if (!lx) {
      const best = (S.lessonBest || {})[bestKey(L.n)];
      let sum = '';
      if (C.summary) {
        const chk = (S.reviewChecks || {})[C.summary.range] || {};
        sum = `<div class="card mt"><div class="section-t" style="margin:0 0 4px">${I('fact_check')} ${t('l_summary', { r: C.summary.range })}</div>
          <p class="muted" style="font-size:13px;margin:0 0 8px">${t('l_summary_sub')}</p>
          ${C.summary.items.map((it, i) => `<label class="sumrow">${['u', 'c'].map(k => `<button class="sumck ${chk[i + k] ? 'on' : ''}" data-act="lsum" data-r="${C.summary.range}" data-k="${i + k}">${I(chk[i + k] ? 'check_box' : 'check_box_outline_blank', chk[i + k] ? 'fill' : '')}<small>${t(k === 'u' ? 'l_understand' : 'l_canuse')}</small></button>`).join('')}<span><b>${esc(it.my)}</b><br><span class="zh muted">${esc(it.ex)}</span></span></label>`).join('')}</div>`;
      }
      return `<div class="card mt center"><div class="big" style="font-size:44px">${I('edit_note')}</div>
        <b>${t('l_practice_n', { n: E.length })}</b><p class="muted" style="font-size:13.5px">${t('l_practice_sub')}</p>
        ${best != null ? `<p class="muted">${t('l_best', { n: best })}</p>` : ''}
        <button class="btn block" data-act="lxstart">${t('q_start')}</button></div>${sum}`;
    }
    if (lx.i >= E.length) {
      return `<div class="card mt center"><div style="font-size:42px;font-weight:900">${n(lx.score)}/${n(E.length)}</div>
        <p>${t(lx.score === E.length ? 'l_perfect' : 'l_done')}</p>
        <button class="btn block" data-act="lxstart">${t('l_again')}</button>
        <button class="btn ghost block mt" data-act="ltab" data-v="text">${t('l_back_text')}</button></div>`;
    }
    const x = E[lx.i], ans = lx.answered;
    let prompt = '', opts = '';
    if (x.type === 'order') {
      const picked = lx.picked;
      prompt = `<div class="muted">${t('l_ex_order')}</div>
        <div class="orderbox zh">${picked.length ? picked.map((wi, k) => `<button class="tok on" data-act="lxun" data-k="${k}" ${ans ? 'disabled' : ''}>${esc(x.words[wi])}</button>`).join('') : `<span class="muted" style="font-size:14px">${t('l_ex_tap')}</span>`}</div>
        <div class="tokpool zh">${lx.order.map(wi => picked.includes(wi) ? '' : `<button class="tok" data-act="lxtok" data-w="${wi}" ${ans ? 'disabled' : ''}>${esc(x.words[wi])}</button>`).join('')}</div>`;
      if (!ans) opts = `<button class="btn block mt" data-act="lxcheck" ${picked.length === x.words.length ? '' : 'disabled'}>${t('check')}</button>`;
    } else {
      if (x.type === 'reply') prompt = `<div class="muted">${t('l_ex_reply')}</div><div class="dl pq" style="margin-top:8px" data-act="speak" data-text="${esc(x.a)}"><div class="bub">${pyLine(x.apy)}<div class="dzh zh">${esc(x.a)}</div></div></div>`;
      else if (x.type === 'pic') prompt = `<div class="muted">${t('l_ex_pic')} · <span class="pill" style="padding:2px 8px">${t('l_from_book')}</span></div><img class="picq" src="img/l/${x.img}.jpg" alt=""><div class="zh fillq pq">${esc(x.q).replace(/＿＿/g, '<span class="blank">＿＿</span>')}</div>`;
      else if (x.type === 'fill') prompt = `<div class="muted">${t('l_ex_fill')}${x.book ? ` · <span class="pill" style="padding:2px 8px">${t('l_from_book')}</span>` : ''}</div><div class="zh fillq pq">${esc(x.q).replace(/\n/g, '<br>').replace('＿＿', '<span class="blank">＿＿</span>')}</div>`;
      else prompt = `<div class="fillq pq" style="font-size:17px">${esc(x.q)}</div>`;
      const zhOpts = x.opts.every(o => /[一-鿿]/.test(o));
      opts = `<div class="opts">${(lx.oorder && lx.oorder.length === x.opts.length ? lx.oorder : x.opts.map((_, k) => k)).map(k => [x.opts[k], k]).map(([o, k]) => `<button class="opt ${zhOpts ? 'zh' : ''} ${ans ? (k === x.ans ? 'is-right' : k === lx.pick ? 'is-wrong' : '') : ''}" data-act="lxpick" data-k="${k}" ${ans ? 'disabled' : ''} style="${zhOpts ? 'font-size:21px' : ''}">${esc(o)}</button>`).join('')}</div>`;
    }
    const fb = ans ? `<div class="feedback ${lx.ok ? 'ok' : 'no'}"><b>${t(lx.ok ? 'correct' : 'l_wrong')}</b>${x.type === 'order' ? ` <span class="zh">${esc(x.show)}</span>` : ''}<div style="color:var(--ink-2);margin-top:6px">${esc(x.why)}</div></div>
      <button class="btn block mt" data-act="lxnext">${t('next')}</button>` : '';
    return `<div class="card mt"><div class="row" style="justify-content:space-between"><span class="muted">${n(lx.i + 1)}/${n(E.length)}</span><span class="pill">${n(lx.score)} ✓</span></div>
      <div class="mini-prog" style="margin:8px 0 14px"><i style="width:${lx.i / E.length * 100}%"></i></div>${prompt}${opts}${fb}</div>`;
  }
  function lxStart(C) { lx = { n: currentLessonN(), lv: CUR, i: 0, score: 0, answered: false, picked: [], order: [] }; lxPrep(C); }
  function lxPrep(C) { const x = C.exercises[lx.i]; lx.picked = []; lx.answered = false; lx.pick = -1; lx.oorder = x && x.opts && !x.book ? shuffle(x.opts.map((_, k) => k)) : null; if (x && x.type === 'order') { lx.order = shuffle(x.words.map((_, i) => i)); if (x.words.length > 1 && lx.order.map(i => x.words[i]).join('') === x.ans) lx.order.reverse(); } }
  const currentLessonN = () => +((location.hash.match(/#\/hsk\/\d+\/lesson\/(\d+)/) || [])[1] || 0);
  function lxAnswer(ok, pick) {
    lx.answered = true; lx.ok = ok; lx.pick = pick; if (ok) lx.score++;
    render();
  }
  function rerenderKeep() { const y = window.scrollY; render(); window.scrollTo(0, y); }

  route('/write', (q) => {
    if (q && q.sc) setScope(q.sc);
    const learned = WORDS.filter(w => card(w.id));
    const list = writeTab === 'lesson' ? (LESSONS.find(x => x.n === writeLesson) || LESSONS[0]).ids.map(id => BY_ID[id]) : [];
    $app.innerHTML = `
      ${header(t('write') + (SC === 'all' ? '' : ' · HSK ' + SC), scBack())}
      <div class="card"><b>${t('w_how')}</b><div class="muted" style="font-size:14px">${t('w_how_tx')}</div></div>
      <div class="seg mt" style="display:flex">
        <button style="flex:1" class="${writeTab === 'random' ? 'on' : ''}" data-act="wtab" data-v="random">${I('shuffle')} ${t('w_tab_random')}</button>
        <button style="flex:1" class="${writeTab === 'lesson' ? 'on' : ''}" data-act="wtab" data-v="lesson">${I('menu_book')} ${t('w_tab_lesson')}</button></div>
      ${writeTab === 'random' ? `
        <div class="grid2 mt">
          <button class="card tile tinted rose" data-act="write-random" data-pool="all" style="text-align:left;border:1px solid var(--line)">${WM('写')}<div class="bubble">${I('casino')}</div><b>${t('w_rand_all', { lv: SC === 'all' ? '1–' + Math.max(...Object.keys(LV)) : String(SC) })}</b><span class="sub">${t('n_words', { n: WORDS.length })}</span></button>
          <button class="card tile tinted mint" data-act="write-random" data-pool="learned" style="text-align:left;border:1px solid var(--line)" ${learned.length ? '' : 'disabled'}>${WM('学')}<div class="bubble">${I('task_alt')}</div><b>${t('w_rand_learned')}</b><span class="sub">${t('n_words', { n: learned.length })}</span></button>
        </div>` : `
        <div class="section-t">${t('w_pick_lesson')}</div>
        ${lessonChips('wrlesson', writeLesson)}
        <div class="card mt" style="padding:4px 14px"><div class="words">
          ${list.map(w => `<a class="wrow" href="#/write/${w.id}"><span class="hz">${esc(w.hz)}</span><span class="mid"><span class="py">${esc(w.py)}</span><div class="mm">${esc(w.my)}</div></span><span class="go">${I('draw')}</span></a>`).join('')}
        </div></div>`}`;
  }, 'explore');

  route('/write/:id', (id) => {
    const w = BY_ID[id]; if (!w) return go('/write');
    const chars = Array.from(w.hz).filter(ch => /[一-鿿]/.test(ch));
    const st = { ci: 0, round: 0 }; // 0 watch, 1-2 guided, 3 free
    const size = Math.max(220, Math.min(320, window.innerWidth - 72));
    const ctl = writeCtl = { alive: true, names: [] };
    function draw() {
      const rounds = ['r_watch', 'r_g1', 'r_g2', 'r_free'];
      const nextLabel = st.round < 3 ? t('next_step') : st.ci + 1 < chars.length ? t('next_char') : t('finish');
      $app.innerHTML = `
        ${header(`${t('write')} · <span class="zh">${esc(w.hz)}</span>`, `#/word/${w.id}`)}
        <div class="card center">
          <div class="muted" style="font-size:13px">${esc(w.py)} · ${esc(w.my)}</div>
          <div class="charbar">${chars.map((ch, i) => `<span class="${i === st.ci ? 'on' : i < st.ci ? 'done' : ''}">${ch}</span>`).join('')}</div>
          <div class="tag" style="display:inline-block;margin-top:6px">${t(rounds[st.round])}</div>
          <div class="writer-box">${miziSvg(size)}</div>
          <div id="sname" class="sname">&nbsp;</div>
          <div id="hwmsg" class="muted" style="font-size:13px;min-height:22px">${t('w_loading')}</div>
          <div id="strokelist" class="strokelist"></div>
          <div class="grid2 mt"><button class="btn ghost" data-act="hw-replay">${t('replay')}</button><button class="btn" data-act="hw-next">${nextLabel}</button></div>
        </div>`;
      const msg = document.getElementById('hwmsg'), sname = document.getElementById('sname');
      const ch = chars[st.ci];
      Promise.all([loadHW(), charData(ch)]).then(([, data]) => {
        if (!ctl.alive || !document.getElementById('hwsvg')) return;
        ctl.names = SN.namesFor(ch, data.medians);
        document.getElementById('strokelist').innerHTML = ctl.names.map((nm, i) => `<span data-i="${i}">${n(i + 1)}. <span class="zh">${nm}</span></span>`).join('');
        stopWriterOnly();
        const css = getComputedStyle(document.documentElement);
        writer = window.HanziWriter.create(document.getElementById('hwsvg'), ch, {
          width: size, height: size, padding: 16, showOutline: st.round < 3, showCharacter: false,
          strokeColor: css.getPropertyValue('--ink').trim() || '#14161c', outlineColor: css.getPropertyValue('--outline').trim() || '#dde1ea',
          highlightColor: '#2456f5', drawingColor: css.getPropertyValue('--ink').trim() || '#14161c', radicalColor: null,
          drawingWidth: 22, strokeAnimationSpeed: 0.9, delayBetweenStrokes: 350, showHintAfterMisses: st.round === 3 ? 3 : 1,
          highlightOnComplete: true, charDataLoader: (c, onLoad) => onLoad(data),
        });
        if (st.round === 0) { msg.textContent = ''; playStrokes(); }
        else startQuiz2();
      }).catch(() => { msg.textContent = t('w_fail'); });

      function mark(i) { document.querySelectorAll('#strokelist [data-i]').forEach(el => el.classList.toggle('on', +el.dataset.i === i)); }
      async function playStrokes() {
        const gen = ctl.gen = (ctl.gen || 0) + 1;
        const wr = writer;
        const live = () => ctl.alive && writer === wr && gen === ctl.gen;
        wr.hideCharacter();
        for (let i = 0; i < ctl.names.length; i++) {
          if (!live()) return;
          sname.innerHTML = `${n(i + 1)}/${n(ctl.names.length)} · ${strokeLabel(ctl.names[i])}`; mark(i);
          if (S.settings.strokeNames) speak(ctl.names[i]);
          await wr.animateStroke(i);
          if (!live()) return;
          await new Promise(r => setTimeout(r, 450));
        }
        if (live()) { mark(-1); sname.innerHTML = '&nbsp;'; msg.textContent = t('w_after_watch'); }
      }
      function startQuiz2() {
        const total = ctl.names.length;
        const hintNext = i => { if (i < total) { sname.innerHTML = `${t('w_next_stroke')}: ${st.round < 3 ? strokeLabel(ctl.names[i]) : '…'}`; mark(st.round < 3 ? i : -1); } };
        msg.textContent = t('w_stroke_n', { a: 1, b: total });
        hintNext(0);
        writer.quiz({
          onMistake: () => { msg.textContent = t('w_wrong'); },
          onCorrectStroke: d => {
            if (S.settings.strokeNames) speak(ctl.names[d.strokeNum]);
            msg.textContent = t('w_stroke_n', { a: d.strokeNum + 1, b: total });
            hintNext(d.strokeNum + 1);
          },
          onComplete: d => { mark(-1); sname.innerHTML = '&nbsp;'; msg.textContent = d.totalMistakes ? t('w_done_n', { n: d.totalMistakes }) : t('w_done0'); },
        });
      }
      ctl.replay = () => { if (!writer) return; if (st.round === 0) { ctl.gen = (ctl.gen || 0) + 1; stopAudio(); draw(); } else { writer.cancelQuiz(); writer.showCharacter(); writer.animateCharacter({ onComplete: () => draw() }); } };
    }
    function stopWriterOnly() { if (writer) { try { writer.cancelQuiz(); } catch (e) { /* ignore */ } writer = null; } }
    ctl.next = () => {
      ctl.alive = false; ctl.gen = (ctl.gen || 0) + 1; stopAudio();
      if (writer) { try { writer.pauseAnimation(); } catch (e) { /* ignore */ } }
      if (st.round < 3) st.round++;
      else if (st.ci + 1 < chars.length) { st.ci++; st.round = 0; }
      else { toast(t('w_good')); return go(`/word/${w.id}`); }
      ctl.alive = true; draw();
    };
    draw();
  }, null);

  /* ================= EXPLORE ================= */
  const tile = (href, tint, icon, ch, tag, title, sub) => `<a class="card tile tinted ${tint}" href="${href}">${WM(ch)}<div class="bubble">${I(icon)}</div>${tag ? `<span class="tag">${tag}</span>` : ''}<b>${title}</b><span class="sub">${sub}</span></a>`;
  route('/explore', () => {
    setScope('all');
    const lvs = Object.keys(LV).map(Number).filter(k => LV[k].words.length), lvSpan = 'HSK ' + (lvs.length > 1 ? lvs[0] + '–' + lvs[lvs.length - 1] : lvs[0]);
    $app.innerHTML = `
      <div class="page-title title-row"><div><div class="eyebrow">${t('find_new')}</div><h1>${t('explore')}</h1></div>
        <a class="iconbtn" style="background:var(--t-lav);color:var(--c-lav);border-color:transparent" href="#/progress">${I('insights')}</a></div>
      <div class="section-t">${t('tools_practice')}</div>
      <div class="grid2">
        ${tile('#/dict', 'teal', 'dictionary', '典', 'HSK 1–9', t('dict'), t('dict_sub'))}
        ${tile('#/write?sc=all', 'rose', 'draw', '写', lvSpan, t('write'), t('write_sub2'))}
        ${tile('#/placement', 'peach', 'stairs', '测', 'HSK 1–3', t('pt_title'), S.placement ? t('pt_last', { lv: String(S.placement.lv) }) : t('pt_sub'))}
        ${tile('#/quiz?sc=all', 'mint', 'quiz', '考', lvSpan, t('quiz'), t('quiz_sub2'))}
        ${tile('#/listen?sc=all', 'sky', 'headphones', '听', lvSpan, t('listen_t'), t('listen_sub'))}
        ${tile('#/saved?sc=all', 'butter', 'bookmark', '藏', lvSpan, t('saved_title'), t('saved_sub', { n: S.saved.length }))}
        ${tile('#/progress', 'lav', 'monitoring', '进', '', t('progress'), t('progress_sub'))}
      </div>
      <div class="section-t">${t('tools_cn')}</div>
      <div class="grid2">${(window.HSK_TOOLS || []).map(T => T.locked ? lockedTile(T) : tile('#/tool/' + T.id, T.tint, T.icon, T.ch, '', toolName(T), esc(trSub(T.sub)))).join('')}</div>
      <div class="section-t">${t('soon')}</div>
      <div class="card tinted peach" style="font-size:15px">${WM('新')}<span class="muted">${t('soon_tx')}</span></div>`;
  }, 'explore');
  route('/listen', (q) => { setScope(q.sc || 'all'); startQuiz(['listen']); }, null);

  /* ================= TOOLS: Chinese corner ================= */
  // names: Chinese only in the Chinese UI, otherwise “中文 (translation)”
  const toolName = T => S.settings.lang === 'zh' ? T.zh : `${T.zh} <span class="tn-tr">(${esc(S.settings.lang === 'en' ? T.e : T.m)})</span>`;
  const trSub = o => S.settings.lang === 'zh' ? (o.z || o.m) : S.settings.lang === 'en' ? (o.e || o.m) : (o.m || o.e);
  // content translation: Burmese or English (Chinese UI follows the meaning-language setting)
  const trTx = o => { if (!o) return ''; const en = S.settings.lang === 'en' || (S.settings.lang === 'zh' && S.settings.meaning === 'en'); return en ? (o.e || o.m || '') : (o.m || o.e || ''); };
  const grpTitle = g => !g.t ? '' : S.settings.lang === 'zh' ? g.t.zh : `${esc(g.t.zh)} · ${esc(trTx(g.t))}`;
  const spk = (text, inner, cls = '') => `<button class="tl-say ${cls}" data-act="speak" data-text="${esc(text)}">${inner}</button>`;
  const exLine = x => `<div class="tl-ex">${spk(x.zh, I('volume_up'))}<div><div class="zh">${esc(x.zh)}</div>${x.py ? `<div class="py">${esc(x.py)}</div>` : ''}${trTx(x) ? `<div class="muted">${esc(trTx(x))}</div>` : ''}</div></div>`;
  // locked tools look like the locked HSK levels: dimmed, lock tag, tap → “coming soon”
  const lockedTile = T => `<a class="card tile tinted ${T.tint} locked" data-act="soon_tool">${WM(T.ch)}<div class="bubble">${I(T.icon)}</div><span class="tag">${I('lock')} ${t('coming_soon')}</span><b>${toolName(T)}</b><span class="sub">${esc(trSub(T.sub))}</span></a>`;
  let toolTr = true;
  route('/tool/:id', (id) => {
    const T = (window.HSK_TOOLS || []).find(x => x.id === id); if (!T || T.locked || !T.groups) return goReplace('/explore');
    const body = T.groups.map((g, gi) => {
      const head = `${g.t ? `<div class="section-t">${grpTitle(g)}</div>` : ''}${g.note ? `<div class="tip">${I('lightbulb')}<div>${esc(trTx(g.note))}</div></div>` : ''}`;
      if (g.kind === 'chips') return head + `<div class="tl-chips">${g.items.map(c => spk(c.say, `<b>${esc(c.l)}</b><small class="zh">${esc(c.say)}</small>`, 'tl-chip')).join('')}</div>`;
      if (g.kind === 'poly') return head + g.items.map(c => `<div class="card tl-card"><div class="tl-hz zh">${esc(c.hz)}</div>${c.read.map(r => `
          <div class="tl-read"><div class="tl-rh"><span class="pill">${esc(r.py)}</span> <b>${esc(trTx(r))}</b></div>${exLine(r.ex)}</div>`).join('')}</div>`).join('');
      if (g.kind === 'texts') return head + g.items.map((c, k) => `<a class="card row-link tinted ${T.tint}" href="#/tool/${T.id}/${gi}-${k}"><div class="bubble zh" style="font-size:20px;font-weight:800">${esc(Array.from(c.hz)[0])}</div><div class="tx"><b class="zh">${esc(c.hz)}</b><span>${esc(c.py)}${c.by ? ' · ' + esc(c.by) : ''} · ${esc(trTx(c.tr))}</span></div>${go_}</a>`).join('');
      return head + g.items.map(c => `<div class="card tl-card">
          <div class="tl-top">${spk(c.hz, I('volume_up'))}<div><div class="tl-hz zh">${esc(c.hz)}</div><div class="py">${esc(c.py)}</div></div></div>
          <div class="tl-mean">${esc(trTx(c.tr))}</div>${c.note ? `<div class="muted tl-note">${esc(trTx(c.note))}</div>` : ''}
          ${(c.ex || []).map(x => x.py || trTx(x) ? exLine(x) : `<div class="tl-chars zh">${x.zh.split(' ').map(ch => spk(ch, esc(ch), 'tl-char')).join('')}</div>`).join('')}</div>`).join('');
    }).join('');
    $app.innerHTML = `
      ${header(toolName(T), '#/explore')}
      <div class="card tinted ${T.tint}">${WM(T.ch)}<div style="line-height:1.75;font-size:15px">${esc(trTx(T.intro))}</div></div>
      ${body}`;
  }, null);
  route('/tool/:id/:k', (id, k) => {
    const T = (window.HSK_TOOLS || []).find(x => x.id === id); if (!T || T.locked || !T.groups) return goReplace('/explore');
    const [gi, ii] = k.split('-').map(Number), c = T.groups[gi] && T.groups[gi].items[ii]; if (!c) return go('/tool/' + id);
    const all = c.lines.map(l => l.zh).join('');
    $app.innerHTML = `
      ${header(esc(c.hz), '#/tool/' + id)}
      <div class="center" style="margin:4px 0 14px"><div class="py">${esc(c.py)}</div>${c.by ? `<div class="muted">${esc(c.by)}</div>` : ''}<div class="muted">${esc(trTx(c.tr))}</div></div>
      <div style="display:flex;gap:10px;justify-content:center;margin-bottom:14px">
        <button class="btn" data-act="speak" data-text="${esc(all)}">${I('play_arrow')} ${t('tool_play_all')}</button>
        <button class="btn ghost" data-act="tooltr">${I('translate')} ${toolTr ? t('tool_hide_tr') : t('tool_show_tr')}</button></div>
      ${c.note ? `<div class="tip">${I('lightbulb')}<div>${esc(trTx(c.note))}</div></div>` : ''}
      <div class="card tl-text">${c.lines.map(l => `
        <div class="tl-line" data-act="speak" data-text="${esc(l.zh)}"><div class="py">${esc(l.py)}</div><div class="zh">${esc(l.zh)}</div>${toolTr && trTx(l) ? `<div class="muted">${esc(trTx(l))}</div>` : ''}</div>`).join('')}</div>
      ${c.moral ? `<div class="tip warn">${I('emoji_objects')}<div><b>${t('tool_moral')}:</b> ${esc(trTx(c.moral))}</div></div>` : ''}`;
  }, null);

  /* ================= PROGRESS ================= */
  function weekChart() {
    const dn = t('dow'), days = [];
    for (let i = -6; i <= 0; i++) { const d = new Date(); d.setDate(d.getDate() + i); const r = S.days[dayStr(d)]; days.push({ k: r ? r.learned + r.reviewed : 0, l: dn[d.getDay()] }); }
    const mx = Math.max(1, ...days.map(d => d.k));
    return `<div class="week">${days.map(d => `<div class="col"><em>${d.k ? n(d.k) : ''}</em><div class="b ${d.k ? '' : 'zero'}" style="height:${Math.max(4, d.k / mx * 80)}px"></div><small>${d.l}</small></div>`).join('')}</div>`;
  }
  route('/progress', () => {
    setScope('all');
    const c = counts(), dn = t('dow'), days = [];
    for (let i = -6; i <= 0; i++) { const d = new Date(); d.setDate(d.getDate() + i); const r = S.days[dayStr(d)]; days.push({ k: r ? r.learned + r.reviewed : 0, l: dn[d.getDay()] }); }
    const mx = Math.max(1, ...days.map(d => d.k));
    $app.innerHTML = `
      ${header(t('progress'), '#/explore')}
      <div class="card center"><div class="section-t" style="margin:0">${t('mastered')}</div>
        <div style="font-size:40px;font-weight:800">${n(c.known)} <span class="muted" style="font-size:18px">/ ${n(WORDS.length)}</span></div>
        <div class="progress mt"><i style="width:${c.known / WORDS.length * 100}%"></i></div></div>
      <div class="card stats3 mt" style="padding:4px">
        <div class="stat"><b>${n(c.learning)}</b><span>${t('f_learning')}</span></div>
        <div class="stat"><b>${n(streak())}</b><span>${t('days_streak')}</span></div>
        <div class="stat"><b>${n(S.xp)}</b><span>XP</span></div></div>
      <div class="section-t">${t('week_title')}</div>
      <div class="card"><div class="week">${days.map(d => `<div class="col"><em>${d.k ? n(d.k) : ''}</em><div class="b ${d.k ? '' : 'zero'}" style="height:${Math.max(4, d.k / mx * 80)}px"></div><small>${d.l}</small></div>`).join('')}</div></div>`;
  }, 'explore');

  /* ================= ME ================= */
  const menuRow = (href, tint, icon, title, sub) => `<a class="row-link tinted ${tint}" href="${href}"><div class="bubble">${I(icon)}</div><div class="tx"><b>${title}</b><span>${sub}</span></div>${go_}</a>`;
  route('/me', () => {
    const c = counts(), s = S.settings;
    const initials = (shownName() || t('hello_learner')).trim().split(/\s+/).map(x => Array.from(x)[0]).join('').slice(0, 2).toUpperCase();
    const p = Math.round(c.known / WORDS.length * 100);
    $app.innerHTML = `
      <div class="page-title title-row"><div><div class="eyebrow">${t('your_space')}</div><h1>${t('me')}</h1></div>
        <a class="iconbtn tint" href="#/settings" aria-label="${t('settings')}">${I('settings')}</a></div>
      <div class="card dark">${WM('我')}
        <div class="profile-top"><div class="avatar">${esc(initials)}</div>
          <div class="who"><div class="sub" style="font-size:11.5px;letter-spacing:.1em;font-weight:800">${t('learner').toUpperCase()}</div><b>${esc(shownName() || t('no_name'))}</b></div>
          <a class="ghost-dark" href="#/settings/profile">${t('edit')}</a></div>
        <div class="statbox"><div class="stat"><b>${n(streak())}</b><span>${t('days_streak')}</span></div><div class="stat"><b>${n(S.saved.length)}</b><span>${t('saved_n')}</span></div><div class="stat"><b>${n(c.due)}</b><span>${t('to_review')}</span></div></div>
      </div>
      ${window.HSKCloud && !HSKCloud.status().signedIn ? `<a class="card row-link tinted sky mt" href="#/settings/account"><div class="bubble">${I('cloud_sync')}</div><div class="tx"><b>${t('me_cloud_cta')}</b></div>${go_}</a>` : ''}
      <a class="card mt" href="#/progress" style="display:block">${WM('进')}
        <div style="display:flex;justify-content:space-between;align-items:center"><div>
          <div class="section-t" style="margin:0">${t('learn_progress')}</div>
          <div style="font-size:28px;font-weight:800;line-height:1.3">${t('words_n', { n: c.known })}</div>
          <div class="muted" style="font-size:13.5px">${t('of_hsk1', { p })}</div></div>
          <div class="bubble" style="width:52px;height:52px;border-radius:99px;display:grid;place-items:center;background:var(--t-mint);color:var(--c-mint)">${I('trending_up')}</div></div>
        <div class="progress mt"><i style="width:${p}%"></i></div></a>
      <div class="card stats3 mt" style="padding:4px">
        <div class="stat"><b style="color:var(--c-lav)">${n(c.learning)}</b><span>${t('f_learning')}</span></div>
        <div class="stat"><b style="color:var(--c-peach)">${n(S.xp)}</b><span>XP</span></div>
        <div class="stat"><b style="color:var(--c-mint)">${n(S.quizBest)}/${n(10)}</b><span>${t('best')}</span></div>
      </div>
      <div class="section-t">${t('week_title')}</div>
      <div class="card">${weekChart()}</div>
      <div class="center muted mt" style="font-size:12.5px">${t('footer', { v: DATA.version })}</div>`;
  }, 'me');

  /* ================= SETTINGS ================= */
  route('/settings', () => {
    $app.innerHTML = `
      ${header(t('settings'), '#/me')}
      <div class="card menu">
        ${window.HSKCloud ? menuRow('#/settings/account', 'sky', 'cloud_sync', t('acct_title'), HSKCloud.status().signedIn ? t('acct_sub_in', { email: esc(HSKCloud.status().email) }) : t('acct_sub_out')) : ''}
        ${menuRow('#/settings/profile', 'peach', 'person', t('pf_title'), GUEST ? 'GUEST' : window.HSKCloud && HSKCloud.status().signedIn ? esc(S.settings.name || HSKCloud.status().email) : t('pf_sub'))}
        ${menuRow('#/settings/display', 'lav', 'palette', t('display_settings'), t('display_sub'))}
        ${menuRow('#/settings/learning', 'mint', 'tune', t('learning_settings'), t('learning_sub'))}
        ${menuRow('#/settings/data', 'rose', 'cloud_download', t('data_settings'), t('data_sub'))}
      </div>`;
  }, 'me');
  const sw = k => `<button class="switch ${S.settings[k] !== false && S.settings[k] ? 'on' : ''}" data-act="toggle" data-k="${k}" aria-pressed="${!!S.settings[k]}"></button>`;
  route('/settings/profile', () => {
    const c = window.HSKCloud ? HSKCloud.status() : { signedIn: false };
    const pw = c.provider === 'password';
    $app.innerHTML = `
      ${header(t('pf_title'), '#/settings')}
      <div class="card"><div class="set-row col"><div class="tx"><b>${t('name')}</b></div>
        <input class="search" id="nm" maxlength="30" autocomplete="name" placeholder="${t('name_ph')}" value="${esc(shownName())}" ${GUEST ? 'disabled' : ''}></div></div>
      <div class="section-t">${t('pf_account')}</div>
      <div class="card" style="padding:6px 18px">${c.signedIn ? `
        <div class="set-row"><div class="tx"><b>${t('acct_email')}</b><span>${esc(c.email)}</span></div>${I('mail')}</div>
        <div class="set-row"><div class="tx"><b>${t('pf_method')}</b><span>${pw ? t('pf_m_password') : c.provider ? t('pf_m_google') : '—'}</span></div>${I(pw ? 'password' : 'account_circle')}</div>
        <div class="set-row"><div class="tx"><b>${t('pf_pw')}</b><span>${pw ? t('pf_pw_sub') : t('pf_pw_google')}</span></div>${pw ? `<button class="btn ghost" data-act="pf_pw">${I('send')}</button>` : ''}</div>
        <div class="set-row"><a href="#/settings/account" style="font-weight:800;color:var(--accent)">${t('acct_title')} →</a></div>` : `
        <div class="set-row"><div class="tx"><b>${t('pf_guest')}</b><span>${t('acct_sub_out')}</span></div></div>
        <div class="set-row"><a class="btn block" href="#/settings/account">${I('login')} ${t('pf_guest_go')}</a></div>`}
      </div>`;
    const nm = document.getElementById('nm');
    nm.addEventListener('change', () => { S.settings.name = nm.value.trim().slice(0, 30); save(); if (window.HSKCloud) HSKCloud.setName(S.settings.name); toast(t('name_saved')); });
  }, 'me');
  route('/settings/display', () => {
    const s = S.settings;
    $app.innerHTML = `
      ${header(t('display_settings'), '#/settings')}
      <div class="card" style="padding:6px 18px">
        <div class="set-row col"><div class="tx"><b>${t('ui_lang')}</b><span>${t('ui_lang_sub')}</span></div>
          <div class="seg">${['my', 'zh', 'en'].map(l => `<button class="${s.lang === l ? 'on' : ''}" data-act="lang" data-v="${l}">${window.I18N[l].langName}</button>`).join('')}</div></div>
        <div class="set-row"><div class="tx"><b>${t('theme')}</b><span>${t('theme_sub')}</span></div>
          <div class="seg"><button class="${s.theme === 'light' ? 'on' : ''}" data-act="settheme" data-v="light">${I('light_mode')}</button><button class="${s.theme === 'dark' ? 'on' : ''}" data-act="settheme" data-v="dark">${I('dark_mode')}</button></div></div>
      </div>`;
  }, 'me');
  route('/settings/learning', () => {
    const s = S.settings;
    $app.innerHTML = `
      ${header(t('learning_settings'), '#/settings')}
      <div class="card" style="padding:6px 18px">
        <div class="set-row col"><div class="tx"><b>${t('daily_goal')}</b><span>${t('daily_goal_sub')}</span></div>
          <div class="seg">${[10, 20, 30, 50].map(k => `<button class="${s.dailyGoal === k ? 'on' : ''}" data-act="goal" data-n="${k}">${n(k)}</button>`).join('')}</div></div>
        <div class="set-row"><div class="tx"><b>${t('showpy')}</b><span>${t('showpy_sub')}</span></div>${sw('showPinyin')}</div>
        <div class="set-row"><div class="tx"><b>${t('qlang')}</b><span>${t('qlang_sub')}</span></div>
          <div class="seg"><button class="${s.meaning === 'my' ? 'on' : ''}" data-act="meaning" data-v="my">မြန်မာ</button><button class="${s.meaning === 'en' ? 'on' : ''}" data-act="meaning" data-v="en">English</button></div></div>
        <div class="set-row"><div class="tx"><b>${t('autoplay')}</b><span>${t('autoplay_sub')}</span></div>${sw('autoplay')}</div>
        <div class="set-row"><div class="tx"><b>${t('strokename')}</b><span>${t('strokename_sub')}</span></div>${sw('strokeNames')}</div>
        <div class="set-row"><div class="tx"><b>${t('audio_files')}</b><span>${t('audio_on')}</span></div>${sw('audioFiles')}</div>
        <div class="set-row col"><div class="tx"><b>${t('rate')}</b><span>${t('rate_sub')}</span></div>
          <div class="seg">${[[0.5, 'slower'], [0.75, 'slow'], [1, 'normal'], [1.3, 'fast']].map(([v, l]) => `<button class="${s.rate === v ? 'on' : ''}" data-act="rate" data-v="${v}">${t(l)}</button>`).join('')}</div></div>
        <div class="set-row col"><div class="tx"><b>${t('voice_fallback')}</b><span>${t('voice_sub')}</span></div>
          ${zhVoices.length ? `<select class="search" id="voicesel"><option value="">${t('voice_auto')}${zhVoices[0] ? ' — ' + esc(zhVoices[0].name) : ''}</option>${zhVoices.map(v => `<option value="${esc(v.voiceURI)}" ${v.voiceURI === s.voice ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)}${v.localService ? '' : ' · online'})</option>`).join('')}</select>` : `<span class="muted">${t('voice_none')}</span>`}
          <button class="btn ghost" data-act="speak" data-text="你好，欢迎学习汉语！">${I('volume_up')} ${t('voice_test')}</button></div>
      </div>`;
    const vs = document.getElementById('voicesel');
    if (vs) vs.addEventListener('change', () => { S.settings.voice = vs.value; save(); tts('你好，欢迎学习汉语！'); });
  }, 'me');
  // "save for offline": fetch a level's data files once so the service worker keeps them (videos/audio stream only)
  const OFF_KEY = 'hskmm.offline';
  const offlineSaved = () => { try { return JSON.parse(localStorage.getItem(OFF_KEY)) || []; } catch (e) { return []; } };
  function saveLevelOffline(lv) {
    const files = ['data/hsk' + lv + '-lessons.js'].concat(lv === 1 ? [] : ['data/hsk' + lv + '-words.js']);
    toast(t('ld_loading'));
    return Promise.all(files.map(f => fetch(f, { cache: 'reload' }).then(r => { if (!r.ok) throw new Error(f); })))
      .then(() => { const a = offlineSaved(); if (!a.includes(lv)) a.push(lv); try { localStorage.setItem(OFF_KEY, JSON.stringify(a)); } catch (e) { } toast(t('off_done', { lv: String(lv) })); render(); })
      .catch(() => toast(t('ld_fail')));
  }
  route('/settings/data', () => {
    $app.innerHTML = `
      ${header(t('data_settings'), '#/settings')}
      <div class="card" style="padding:6px 18px">
        <div class="set-row"><div class="tx"><b>${t('export')}</b><span>${t('export_sub')}</span></div><button class="iconbtn" data-act="export">${I('download')}</button></div>
        <div class="set-row"><div class="tx"><b>${t('import')}</b><span>${t('import_sub')}</span></div><label class="iconbtn" style="cursor:pointer">${I('upload')}<input type="file" id="imp" accept=".json,application/json" hidden></label></div>
        <div class="set-row"><div class="tx"><b style="color:var(--bad)">${t('reset')}</b><span>${t('reset_sub')}</span></div><button class="btn bad" data-act="reset">${t('del')}</button></div>
      </div>
      <div class="section-t">${t('off_title')}</div>
      <p class="muted" style="margin:0 4px 10px;font-size:13.5px">${t('off_sub')}</p>
      <div class="card" style="padding:6px 18px">${dataLevels().map(k => {
        const done = offlineSaved().includes(k);
        return `<div class="set-row"><div class="tx"><b>HSK ${k}</b><span>${t('lessons_ready', { a: lvDone(k), b: lvTotal(k) })}</span></div>${done
          ? `<span class="pill" style="padding:4px 12px">${I('check')} ${t('off_saved')}</span>`
          : `<button class="iconbtn" data-act="offlv" data-lv="${k}" aria-label="${t('off_title')} HSK ${k}">${I('download')}</button>`}</div>`;
      }).join('')}</div>`;
    document.getElementById('imp').addEventListener('change', e => {
      const f = e.target.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try { const d = JSON.parse(rd.result); if (!d.cards) throw 0; S = applyDevice(Object.assign({}, DEFAULTS, d, { settings: Object.assign({}, DEFAULTS.settings, d.settings || {}) })); save(); applyTheme(); applyLang(); toast(t('imported')); render(); }
        catch (err) { toast(t('bad_file')); }
      };
      rd.readAsText(f);
    });
  }, 'me');

  /* ---------- first run: sign in / sign up / guest ---------- */
  // every launch without an account starts here (a guest session is not remembered)
  function markWelcome() { GUEST = false; }
  function needWelcome() { return !GUEST && !(window.HSKCloud && HSKCloud.status().signedIn); }
  function startGuest() { GUEST = true; S = applyDevice(JSON.parse(JSON.stringify(DEFAULTS))); goReplace('/'); }
  route('/welcome', () => {
    if (!needWelcome()) { goReplace('/'); return; }
    if (window.HSKCloud) HSKCloud.preload();
    const s = S.settings;
    $app.innerHTML = `
      <div class="welcome">
        <div class="seg wl-lang">${['my', 'zh', 'en'].map(l => `<button class="${s.lang === l ? 'on' : ''}" data-act="lang" data-v="${l}">${window.I18N[l].langName}</button>`).join('')}</div>
        <div class="wl-hero">
          <img class="wl-logo" src="icons/logo-mark.svg" alt="" width="104" height="104">
          <div class="brand wl-brand" role="img" aria-label="Jade HSK"><span class="bword"><span class="bj">Jade</span><span class="bh">HSK</span></span></div>
          <h1>${t('wl_title')}</h1>
          <p class="muted">${t('wl_sub')}</p>
        </div>
        <div class="wl-actions">
          <a class="btn block" href="#/settings/account?first=in">${I('login')} ${t('wl_login')}</a>
          <a class="btn ghost block" href="#/settings/account?first=up">${I('person_add')} ${t('wl_signup')}</a>
          <button class="wl-guest" data-act="wl_guest">${t('wl_guest')}</button>
          <p class="muted wl-note">${t('wl_guest_note')}</p>
        </div>
      </div>`;
  }, null);

  /* ---------- account & cloud sync ---------- */
  const cloudErr = code => { const k = 'cerr_' + code, s = t(k); return s === k ? t('cerr_unknown') : s; };
  const cloudSilent = e => e && ['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'].includes(e.code);
  const fmtTime = ms => { const d = new Date(ms); return `${today() === dayStr(d) ? '' : dayStr(d) + ' '}${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  route('/settings/account', (q) => {
    HSKCloud.preload();
    const first = q && q.first, up = first === 'up' || (q && q.mode === 'up');
    const modeHref = m => '#/settings/account?' + (first ? 'first=' + m : 'mode=' + m);
    const c = HSKCloud.status();
    if (first && c.signedIn) { markWelcome(); goReplace('/'); return; }
    const busy = c.phase === 'busy' || c.phase === 'restoring';
    const tip = (icon, txt, cls = '') => `<div class="tip ${cls}">${I(icon)}<div>${txt}</div></div>`;
    let body;
    if (c.signedIn) {
      const st = c.phase === 'busy' ? t('acct_busy') : c.phase === 'restoring' ? t('acct_restoring') : c.phase === 'error' ? cloudErr(c.err) : c.lastSync ? t('acct_last', { t: fmtTime(c.lastSync) }) : t('acct_never');
      body = `
      <div class="card">
        <div class="set-row"><div class="tx"><b>${t('acct_signed')}</b><span>${esc(c.email || c.name)}</span></div>${I('verified_user')}</div>
        <div class="set-row"><div class="tx"><b>${I(c.phase === 'error' ? 'cloud_off' : busy ? 'cloud_sync' : 'cloud_done')} ${esc(st)}</b></div>
          <button class="btn ghost" data-act="cl_sync" ${busy ? 'disabled' : ''}>${I('sync')} ${t('acct_sync')}</button></div>
        <div class="set-row col"><button class="btn bad block" data-act="cl_out">${I('logout')} ${t('acct_out')}</button>
          <span class="muted" style="font-size:13px">${t('acct_out_note')}</span></div>
      </div>`;
    } else {
      body = `
      <div class="card">
        <p style="margin:0 0 14px;line-height:1.7">${t('acct_intro')}</p>
        <button class="btn ghost block" data-act="cl_google" ${busy ? 'disabled' : ''}><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg> ${t('acct_google')}</button>
        <div class="center muted" style="margin:16px 0 10px;font-size:13.5px">${t('acct_or')}</div>
        ${up ? `<input class="search" id="cl_nm" maxlength="30" autocomplete="name" placeholder="${t('acct_name')}" value="${esc(S.settings.name || '')}">` : ''}
        <input class="search${up ? ' mt' : ''}" id="cl_em" type="email" autocomplete="email" inputmode="email" placeholder="${t('acct_email')}">
        <input class="search mt" id="cl_pw" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" placeholder="${t('acct_pw')}">
        <button class="btn block" style="margin-top:14px" data-act="${up ? 'cl_up' : 'cl_in'}" ${busy ? 'disabled' : ''}>${up ? t('acct_up') : t('acct_in')}</button>
        <div class="center mt" style="font-size:14px"><span class="muted">${up ? t('acct_have') : t('acct_no')}</span> <a href="${modeHref(up ? 'in' : 'up')}" data-replace="1" style="font-weight:800;color:var(--accent)">${up ? t('acct_in') : t('acct_up')}</a></div>
        ${up ? '' : `<div class="center mt"><button class="linkbtn muted" data-act="cl_forgot" style="background:none;border:0;text-decoration:underline;font-size:13.5px">${t('acct_forgot')}</button></div>`}
        ${busy ? `<div class="center mt muted">${t('acct_restoring')}</div>` : c.err ? `<div class="center mt" style="color:var(--bad);font-size:14px">${esc(cloudErr(c.err))}</div>` : ''}
      </div>`;
    }
    $app.innerHTML = `
      ${header(first ? (up ? t('wl_signup') : t('wl_login')) : t('acct_title'), first ? '#/welcome' : '#/settings')}
      ${body}
      ${tip('lock', t('acct_privacy'))}
      ${tip('vpn_lock', t('acct_vpn'), 'warn')}`;
  }, 'me');
  function cloudAct(p, okMsg) {
    render();
    return p.then(() => { if (okMsg) toast(okMsg); adoptName(); if (HSKCloud.status().signedIn && /[?&]first=/.test(location.hash)) { markWelcome(); goReplace('/'); return; } render(); }, e => { if (!cloudSilent(e)) toast(cloudErr(e && e.code)); render(); });
  }
  const clVals = () => ({ em: (document.getElementById('cl_em') || {}).value || '', pw: (document.getElementById('cl_pw') || {}).value || '', nm: ((document.getElementById('cl_nm') || {}).value || '').trim().slice(0, 30) });
  // take the account's name when the app has none yet (Google name, or the name given at sign-up)
  function adoptName() { if (GUEST && HSKCloud.status().signedIn) { GUEST = false; save(); } if (!S.settings.name && window.HSKCloud) { const nm = HSKCloud.status().name; if (nm) { S.settings.name = nm.slice(0, 30); save(); } } }
  if (window.HSKCloud) HSKCloud.init({
    get: () => S,
    set: st => {
      S = applyDevice(Object.assign({}, DEFAULTS, st, { settings: Object.assign({}, DEFAULTS.settings, st.settings || {}) }));
      if (!S.settings.name && HSKCloud.status().name) S.settings.name = HSKCloud.status().name.slice(0, 30);
      saveLocal(); applyTheme(); applyLang();
      // only redraw calm pages, so a running quiz / flashcard session is never interrupted
      if (/^#\/(me|learn|explore|settings(\/.*)?|hsk\/\d+)?$/.test(location.hash || '#/')) render();
    },
    changed: () => { const h = location.hash.split('?')[0]; if (/^#\/(settings(\/account)?|me|welcome)$/.test(h)) { if (/[?&]first=/.test(location.hash) && HSKCloud.status().signedIn && HSKCloud.status().phase !== 'busy') { markWelcome(); goReplace('/'); return; } rerenderKeepSafe(); } }
  });
  function rerenderKeepSafe() {
    const a = document.activeElement, em = clVals(); render();
    const e1 = document.getElementById('cl_em'), p1 = document.getElementById('cl_pw'), n1 = document.getElementById('cl_nm');
    if (e1) e1.value = em.em; if (p1) p1.value = em.pw; if (n1 && em.nm) n1.value = em.nm;
    if (a && a.id) { const b = document.getElementById(a.id); if (b) b.focus(); }
  }

  /* ---------- actions ---------- */
  document.addEventListener('click', e => {
    const bb = e.target.closest('[data-back]');
    if (bb) { e.preventDefault(); goBack(bb.dataset.back); return; }
    if (e.target.closest('[data-stop]')) return;
    const el = e.target.closest('[data-act]'); if (!el) return;
    doAct(el.dataset.act, el, e);
  });
  // dropdowns: <select data-sel="act"> → same actions, value in dataset.v
  document.addEventListener('change', e => {
    const sel = e.target.closest('select[data-sel]'); if (!sel) return;
    doAct(sel.dataset.sel, { dataset: { v: sel.value } }, e);
  });
  function doAct(act, el, e) {
    switch (act) {
      case 'speak': e.stopPropagation(); speak(el.dataset.text); break;
      case 'pickopen': openPick(el.dataset.pick); break;
      case 'picksel': { const P = PICKS[el.dataset.pick]; closePick(); if (P) doAct(P.act, { dataset: { v: String(P.opts[+el.dataset.i][0]) } }, e); break; }
      case 'soon': toast(t('coming_soon_toast')); break;
      case 'ldretry': render(); break;
      case 'offlv': saveLevelOffline(+el.dataset.lv); break;
      case 'lview': S.settings.learnView = el.dataset.v; save(); render(); break;
      case 'flip': if (session) { session.flipped = true; drawCard(); } break;
      case 'grade': {
        const s = session; if (!s) break;
        const id = s.ids[s.i], g = el.dataset.g;
        grade(id, g === 'known' ? 'known' : g === '1');
        if (g === '0') s.again.push(id); else s.done++;
        s.i++; s.flipped = false; drawCard(); break;
      }
      case 'save': {
        const id = +el.dataset.id, i = S.saved.indexOf(id);
        if (i >= 0) { S.saved.splice(i, 1); toast(t('saved_off')); } else { S.saved.push(id); toast(t('saved_on')); }
        S.savedAt = Date.now(); save(); el.classList.toggle('on', i < 0); el.innerHTML = I('bookmark', i < 0 ? 'fill' : ''); break;
      }
      case 'theme': S.settings.theme = S.settings.theme === 'dark' ? 'light' : 'dark'; saveDevice(); save(); applyTheme(); render(); break;
      case 'settheme': S.settings.theme = el.dataset.v; saveDevice(); save(); applyTheme(); render(); break;
      case 'lang': S.settings.lang = el.dataset.v; saveDevice(); save(); applyLang(); render(); break;
      case 'qtype': { const k = el.dataset.k; quizTypes = quizTypes.includes(k) ? quizTypes.filter(x => x !== k) : quizTypes.concat(k); render(); break; }
      case 'qpool': quizPool = el.dataset.v; render(); break;
      case 'qstart': startQuiz(el.dataset.again && lastTypes ? lastTypes : null); break;
      case 'qpick': answerQ(el.dataset.id); break;
      case 'qtype-check': answerQ(document.getElementById('typein').value); break;
      case 'qnext': quiz.i++; quiz.answered = false; drawQ(); break;
      case 'hw-replay': writeCtl && writeCtl.replay && writeCtl.replay(); break;
      case 'hw-next': writeCtl && writeCtl.next && writeCtl.next(); break;
      case 'write-random': { const pool = el.dataset.pool === 'learned' ? WORDS.filter(w => card(w.id)) : WORDS; const p = pool.length ? pool : WORDS; go('/write/' + p[Math.floor(Math.random() * p.length)].id); break; }
      case 'wtab': writeTab = el.dataset.v; render(); break;
      case 'ltab': goReplace('/hsk/' + CUR + '/lesson/' + currentLessonN() + '/' + el.dataset.v); break;
      case 'wusel': wu.sel = +el.dataset.i; rerenderKeep(); break;
      case 'wuword': { const W = LCONTENT[currentLessonN()].warmup; const k = +el.dataset.k; tts(W.words[k][2] || W.words[k][0]); for (const i in wu.a) if (wu.a[i] === k) delete wu.a[i]; wu.a[wu.sel] = k; const nx = (W.imgs || W.clocks).findIndex((_, i) => wu.a[i] == null); if (nx >= 0) wu.sel = nx; rerenderKeep(); break; }
      case 'wucheck': wu.checked = true; rerenderKeep(); break;
      case 'wureset': wu = null; rerenderKeep(); break;
      case 'lqreset': Object.keys(lqAns).forEach(k => { if (k.startsWith(el.dataset.key + '-')) delete lqAns[k]; }); rerenderKeep(); break;
      case 'lq': lqAns[el.dataset.key] = +el.dataset.k; if (+el.dataset.k === +el.dataset.ans) toast(t('correct')); rerenderKeep(); break;
      case 'seek': { const v = document.getElementById('bv'); if (!v) break; stopAudio(); v.currentTime = +el.dataset.t; v.play().catch(() => { }); break; }
      case 'bpy': lessonShowPy = !lessonShowPy; el.classList.toggle('on', lessonShowPy); document.getElementById('tscript').classList.toggle('nopy', !lessonShowPy); break;
      case 'btr': lessonShowTr = !lessonShowTr; el.classList.toggle('on', lessonShowTr); document.getElementById('tscript').classList.toggle('notr', !lessonShowTr); break;
      case 'lpy': lessonShowPy = !lessonShowPy; rerenderKeep(); break;
      case 'ltr': lessonShowTr = !lessonShowTr; rerenderKeep(); break;
      case 'ltrack': { e.stopPropagation(); const C = LCONTENT[currentLessonN()]; if (!C) break; const k = el.dataset.k; let T; if (k === 'tw') T = C.twister; else if (k[0] === 'v') { const g = LVOCAB[currentLessonN()][+k.slice(1)]; T = { track: g.track, lines: g.words.map(v => ({ zh: v.hz })) }; } else T = C.texts[+k.slice(1)]; playTrack(T.track, T.lines, k); break; }
      case 'lsum': { S.reviewChecks = S.reviewChecks || {}; const r = S.reviewChecks[el.dataset.r] = S.reviewChecks[el.dataset.r] || {}; r[el.dataset.k] = !r[el.dataset.k]; save(); rerenderKeep(); break; }
      case 'ptstart': ptNew(); render(); window.scrollTo(0, 0); { const x = pt.items[0]; if (x.skill === 'listen' && S.settings.autoplay) setTimeout(() => tts(x.say), 350); } break;
      case 'ptsel': pt.sel = +el.dataset.k; if (pt.sel === -1) pt.tok = []; rerenderKeep(); break;
      case 'pttok': pt.tok.push(+el.dataset.w); if (pt.sel === -1) pt.sel = null; rerenderKeep(); break;
      case 'ptunt': pt.tok.splice(+el.dataset.k, 1); rerenderKeep(); break;
      case 'ptok': ptConfirm(); break;
      case 'ptplay': tts(pt.items[pt.i].say); break;
      case 'pttext': pt.showTx = true; rerenderKeep(); break;
      case 'ptquit': pt = null; go('#/explore'); break;
      case 'lxstart': lxStart(LCONTENT[currentLessonN()]); render(); break;
      case 'lxpick': { const x = LCONTENT[lx.n].exercises[lx.i]; const k = +el.dataset.k; lxAnswer(k === x.ans, k); if (k === x.ans && x.full) tts(x.full); else if (k === x.ans) tts(x.type === 'fill' ? x.q.split('\n')[0].replace(/^[^：]*：/, '').replace('＿＿', x.opts[k]) : x.opts[k]); break; }
      case 'lxtok': lx.picked.push(+el.dataset.w); rerenderKeep(); break;
      case 'lxun': lx.picked.splice(+el.dataset.k, 1); rerenderKeep(); break;
      case 'lxcheck': { const x = LCONTENT[lx.n].exercises[lx.i]; const ok = lx.picked.map(i => x.words[i]).join('') === x.ans; lxAnswer(ok, -1); tts(x.show); break; }
      case 'lxnext': { const C = LCONTENT[lx.n]; lx.i++; if (lx.i >= C.exercises.length) { S.lessonBest = S.lessonBest || {}; const bk = bestKey(lx.n); S.lessonBest[bk] = Math.max(S.lessonBest[bk] || 0, lx.score); S.xp += lx.score * 2; save(); } else lxPrep(C); render(); break; }
      case 'wrlesson': writeLesson = +el.dataset.v; render(); break;
      case 'qlesson': quizLesson = +el.dataset.v; render(); break;
      case 'wlesson': goReplace('/hsk/' + SC + '/words?f=lesson&l=' + el.dataset.v); break;
      case 'wfilter': goReplace('/hsk/' + SC + '/words?f=' + el.dataset.v); break;
      case 'dlevel': dictLevel = +el.dataset.v; render(); break;
      case 'toggle': S.settings[el.dataset.k] = !(S.settings[el.dataset.k] !== false && S.settings[el.dataset.k]); save(); render(); break;
      case 'goal': S.settings.dailyGoal = +el.dataset.n; save(); render(); break;
      case 'meaning': S.settings.meaning = el.dataset.v; save(); render(); break;
      case 'rate': S.settings.rate = +el.dataset.v; save(); render(); speak('你好，欢迎学习汉语！'); break;
      case 'wl_guest': startGuest(); break;
      case 'soon_tool': toast(t('coming_soon_toast_tool')); break;
      case 'tooltr': toolTr = !toolTr; render(); break;
      case 'cl_google': cloudAct(HSKCloud.google()); break;
      case 'cl_in': { const v = clVals(); cloudAct(HSKCloud.emailIn(v.em.trim(), v.pw)); break; }
      case 'cl_up': { const v = clVals(); if (!v.nm) { toast(t('acct_need_name')); const f = document.getElementById('cl_nm'); if (f) f.focus(); break; } cloudAct(HSKCloud.emailUp(v.em.trim(), v.pw, v.nm).then(() => { S.settings.name = v.nm; save(); })); break; }
      case 'pf_pw': { const e = HSKCloud.status().email; if (e) cloudAct(HSKCloud.resetPw(e), t('acct_reset_sent')); break; }
      case 'cl_forgot': { const v = clVals(); if (!v.em.trim()) { toast(t('acct_need_email')); break; } cloudAct(HSKCloud.resetPw(v.em.trim()), t('acct_reset_sent')); break; }
      case 'cl_sync': cloudAct(HSKCloud.syncNow(), t('acct_ok')); break;
      case 'cl_out': cloudAct(HSKCloud.signOut().then(() => { S = applyDevice(JSON.parse(JSON.stringify(DEFAULTS))); saveLocal(); goReplace('/welcome'); })); break;
      case 'export': {
        const blob = new Blob([JSON.stringify(S)], { type: 'application/json' });
        const url = URL.createObjectURL(blob), lk = document.createElement('a');
        lk.href = url; lk.download = `hsk-myanmar-backup-${today()}.json`; document.body.appendChild(lk); lk.click(); lk.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000); toast(t('exported')); break;
      }
      case 'reset':
        if (el.dataset.armed) { const keep = S.settings; S = JSON.parse(JSON.stringify(DEFAULTS)); S.settings = keep; S.resetAt = Date.now(); save(); toast(t('deleted')); render(); }
        else { el.dataset.armed = '1'; el.textContent = t('sure'); setTimeout(() => { if (el.isConnected) { delete el.dataset.armed; el.textContent = t('del'); } }, 4000); }
        break;
    }
  }

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !/claude|claudeusercontent/.test(location.hostname)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
  }
  if (document.fonts && document.fonts.load) {
    document.fonts.load('24px "Material Symbols Rounded"').then(f => { if (!f.length) document.documentElement.classList.add('noicons'); }).catch(() => document.documentElement.classList.add('noicons'));
  }
  applyTheme(); applyLang(); render();
})();
