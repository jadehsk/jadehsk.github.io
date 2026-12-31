/* 学 Chinese (formerly Jade Chinese, Jade HSK, HSK မြန်မာ) — HSK app (vanilla JS, no build step) */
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
  /* One card per WORD (user 2026-12-11): progress (S.cards) and saved words (S.saved) are keyed by the word itself
     — 汉字 + pinyin letters without tones — not by the book's word number, so a word that comes up in two levels
     or in both courses (Chinese course / HSK 3.0) is learned and reviewed once. Pinyin letters keep 还 hái/huán,
     长 cháng/zhǎng apart, and ignoring tones keeps tone-change spellings (bù/bú) together. Word ids (lv×1000+n)
     stay for pages and routes; old number-keyed progress is moved over by migrateKeys(). */
  const wk = w => w.hz + '|' + String(w.py || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ü/g, 'v').toLowerCase().replace(/[^a-z]/g, '');
  const KEY_OF = {}, BY_KEY = {};
  const CK = id => KEY_OF[id] || String(id);
  function reindex() {
    ALLW.length = 0; DICT.length = 0;
    const seen = new Set();
    Object.keys(LV).map(Number).sort((a, b) => a - b).forEach(k => LV[k].words.forEach(w => { ALLW.push(w); BY_ID[w.id] = w; const key = wk(w); KEY_OF[w.id] = key; seen.add(key); if (!BY_KEY[key] || BY_KEY[key].jade) BY_KEY[key] = w; DICT.push(Object.assign({ level: w.lv }, w)); }));
    // Chinese course words (and its real-life words) — only those the HSK book lists do not already have
    JADE_ALL.forEach(w => { BY_ID[w.id] = w; const key = wk(w); KEY_OF[w.id] = key; if (!seen.has(key)) { seen.add(key); if (!BY_KEY[key]) BY_KEY[key] = w; DICT.push(Object.assign({ level: w.real ? 0 : w.lv }, w)); } });
  }
  /* Chinese course words: data/jadeN.js → word objects like the book's (id 900000+ lesson words, 950000+ real-life
     words; lv = syllabus level; jcode = lesson code). Same word as in the book → same card (wk). */
  const JADE_ALL = [], JW = {};
  let jadeIdx = false;
  function indexJade() {
    JADE_ALL.length = 0; let k = 0, r = 0;
    JADE_LEVELS.forEach(lv => { const D = window['JADE' + lv]; if (!D) return; JW[lv] = [];
      D.lessons.forEach(L => {
        (L.words || []).forEach(v => { if (JW[lv].some(x => x.hz === v.hz && x.py === v.py)) return;
          const w = { id: 900000 + (++k), lv, jade: true, jcode: L.code, hz: v.hz, py: v.py, pyPlain: plainPy(v.py), pos: v.pos || '', posMy: v.pos || '', my: v.my, en: '',
            ex: v.ex ? [{ zh: v.ex.zh, py: v.ex.py, my: v.ex.my, en: '' }] : [] };
          JW[lv].push(w); JADE_ALL.push(w); });
        (L.star || []).concat(L.realw || []).forEach(v => { if (JADE_ALL.some(x => x.hz === v.hz)) return;
          JADE_ALL.push({ id: 950000 + (++r), lv, jade: true, real: true, warn: !!v.warn, jcode: L.code, hz: v.hz, py: v.py || '', pyPlain: plainPy(v.py || ''), pos: '', posMy: '', my: v.my, en: '', ex: [] }); });
      }); });
    jadeIdx = true; reindex();
  }
  const ensureJade = () => Promise.all(JADE_LEVELS.map(lv => loadScript('data/jade' + lv + '.js'))).then(() => { if (!jadeIdx || JADE_LEVELS.some(lv => !JW[lv])) indexJade(); });
  // label of a word's place: "HSK 2 · Lesson 3" or "Chinese course · L1-03"
  const wPlace = w => w.jade ? t('jd_title') + ' · ' + w.jcode : 'HSK ' + w.lv + ' · ' + t('lesson_n', { n: (w.lessons || [w.lesson]).join(', ') });
  // move number-keyed cards/saved words (old app versions, other devices) to word keys once their level is loaded
  function migrateKeys() {
    let ch = false;
    for (const id of Object.keys(S.cards || {})) {
      if (!/^\d+$/.test(id) || !KEY_OF[id]) continue;
      const k = KEY_OF[id], a = S.cards[id], b = S.cards[k], lv = lvOfId(+id);
      const top = !b || (a.box || 0) >= (b.box || 0) ? a : b;
      S.cards[k] = Object.assign({}, top, { right: Math.max(a.right || 0, b ? b.right || 0 : 0), wrong: Math.max(a.wrong || 0, b ? b.wrong || 0 : 0),
        last: String(a.last || '') > String((b && b.last) || '') ? a.last : b && b.last, lv: Math.min(lv, (b && b.lv) || lv) });
      delete S.cards[id]; ch = true;
    }
    if ((S.saved || []).some(x => typeof x === 'number' || /^\d+$/.test(x))) {
      const out = [];
      S.saved.forEach(x => { const k = (typeof x === 'number' || /^\d+$/.test(x)) ? KEY_OF[x] || x : x; if (!out.includes(k)) out.push(k); });
      if (out.join() !== S.saved.join()) { S.saved = out; ch = true; }
    }
    if (ch) save();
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
    Object.entries(S.cards || {}).forEach(([id, c]) => { if (/^\d+$/.test(id)) s.add(lvOfId(+id)); else if (c && c.lv) s.add(c.lv); });
    (S.saved || []).forEach(k => { if (typeof k === 'number' || /^\d+$/.test(k)) s.add(lvOfId(+k)); else if (BY_KEY[k]) s.add(BY_KEY[k].lv); });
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
    if (sc === 'jade') { SC = 'jade'; WORDS = jadeScopeWords(); LESSONS = []; return; }
    SC = sc === 'all' ? 'all' : (LV[+sc] ? +sc : 1);
    WORDS = SC === 'all' ? ALLW : LV[SC].words;
    LESSONS = SC === 'all' ? [].concat(...Object.values(LV).map(x => x.lessons)) : LV[SC].lessons;
  }
  // Chinese course practice: words of the lessons studied so far (up to the furthest lesson started; at least lesson 1)
  function jadeScopeWords() {
    const lvs = JADE_LEVELS.filter(lv => window['JADE' + lv] && JW[lv]); if (!lvs.length) return [];
    const codes = [].concat(...lvs.map(lv => window['JADE' + lv].lessons.filter(L => !L.review).map(L => L.code)));
    let last = 0; codes.forEach((c, i) => { if ((S.jadeBest || {})[c] != null || (S.jadeSeen || {})[c]) last = i; });
    const keep = new Set(codes.slice(0, last + 1));
    return [].concat(...lvs.map(lv => JW[lv])).filter(w => keep.has(w.jcode));
  }
  const SCALL = () => SC === 'all' || SC === 'jade';
  const scTitle = () => SC === 'jade' ? ' · ' + t('jd_title') : SC === 'all' ? '' : ' · HSK ' + SC;
  const scBack = () => SCALL() ? '#/explore' : '#/hsk/' + SC;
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
  function card(id) { return S.cards[CK(id)]; }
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
    const k = CK(id), w = BY_ID[id];
    const isNew = !S.cards[k];
    const c = S.cards[k] || { box: 0, due: today(), right: 0, wrong: 0 };
    if (w && w.lv && (!c.lv || w.lv < c.lv)) c.lv = w.lv;
    if (good === 'known') { c.box = 5; c.right++; }
    else if (good) { c.box = Math.min(6, c.box + 1); c.right++; }
    else { c.box = 1; c.wrong++; }
    c.due = addDays(INTERVALS[Math.min(c.box, 6)] || 0);
    c.last = today();
    S.cards[k] = c;
    const r = dayRec(); if (isNew) r.learned++; else r.reviewed++;
    save();
  }
  const meaning = w => S.settings.meaning === 'en' && w.en ? w.en : w.my;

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
  function stopAudio() { if (jadeEnd) jadeEnd(); if (curAudio) { try { curAudio.pause(); } catch (e) { /* ignore */ } curAudio = null; } pySndStop(); if ('speechSynthesis' in window) speechSynthesis.cancel(); }
  // what the voice should read: 101 = yāo líng yāo; 哪国 sounds like 美国 (něi guó ≈ měi guó) in many voices, so a short pause keeps it nǎ
  const DIG = '零幺二三四五六七八九';
  const sayable = s => String(s).replace(/＿+|_{2,}/g, '，').replace(/哪国/g, '哪、国')
    .replace(/\d{3,}(?![\d百千万块元年个岁分天人公斤米多%])/g, m => m.length >= 7 || /^(12306|10086|1(01|10|14|19|20))$/.test(m) ? [...m].map(c => DIG[+c]).join('') : m);
  function tts(text, rate, retry, who) {
    const jk = !retry && jadeSound(text, who); if (jk) return playJade(jk, text, rate, who); // every caller gets the recorded sound first
    if (jadeNoPhone()) return Promise.resolve();
    text = sayable(text);
    if (!('speechSynthesis' in window)) { toast(t('no_tts'), 'warn'); return Promise.resolve(); }
    return new Promise(res => {
      const u = new SpeechSynthesisUtterance(text); u.lang = 'zh-CN';
      const v = retry ? zhVoices[0] : pickedVoice(); if (v) u.voice = v; else if (!warnedVoice) { warnedVoice = true; toast(t('no_zh_voice'), 'warn'); }
      u.rate = (S.settings.rate || 1) * (rate || 1);
      let started = false;
      u.onstart = () => { started = true; };
      u.onend = () => res();
      u.onerror = e => { if (e.error !== 'interrupted' && e.error !== 'canceled') toast(t('tts_error') + ' (' + (v ? v.name : '-') + ': ' + e.error + ')', 'warn'); res(); };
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
          if (zhVoices[0] && zhVoices[0] !== v) tts(text, rate, true).then(res); else { toast(t('tts_online_fail', { v: v.name }), 'warn'); res(); }
        }, 2500);
      }, 80);
    });
  }
  /* jade-voice: recorded Jade sounds. Index: data/jade-audio.js; files: the jade-media site. who = speaker, or pinyin for a word with two readings */
  const JADE_MEDIA = location.protocol === 'file:' ? '../media/jade-media/' : (location.hostname === 'jadehsk.github.io' ? '/' : 'https://jadehsk.github.io/') + 'jade-media/';
  let jadeSounds = null;
  const addSounds = o => { jadeSounds = new Set([...(jadeSounds || []), ...Object.values(o || {}).join(' ').split(' ')]); };
  loadScript('data/jade-audio.js').then(() => addSounds(window.JADE_AUDIO), () => { });
  loadScript('data/tool-audio.js').then(() => addSounds(window.TOOL_AUDIO), () => { }); // Tools pages, daily saying, level test
  // the HSK (textbook) course keeps its own sound: no recordings of ours on its pages
  const bookPage = () => { const h = location.hash, m = h.match(/^#\/word\/([^?]+)/); if (m) { const w = BY_ID[m[1]]; return !!w && !w.jade; }
    return /^#\/hsk\//.test(h) || (/^#\/(quiz|study|listen|write)/.test(h) && typeof SC === 'number'); };
  function jadeKey(text, who) {
    const s = (who || '') + '|' + text; let a = 0xDEADBEEF, b = 0x41C6CE57;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909);
    b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
    return (a >>> 0).toString(16).padStart(8, '0') + (b & 0xFFFFFF).toString(16).padStart(6, '0');
  }
  const jadeEl = new Audio(); // one element for all: iPhones only let an element the user started go on playing
  function jadeSound(text, who) {
    if (!jadeSounds || bookPage()) return null;
    text = String(text).trim();
    return [jadeKey(text, who), jadeKey(text, '')].find(k => jadeSounds.has(k) && !audioMissing.has(k)) || null;
  }
  // the Chinese course never uses the phone's voice once a level's recordings are complete
  const jadeDone = lv => !!(window.JADE_AUDIO_MB || {})[lv];
  const jadeNoPhone = () => { const h = location.hash, m = h.match(/^#\/jade\/(\d+)/), k = h.match(/^#\/tool\/([a-z]+)/); return m ? jadeDone(+m[1]) : (window.TOOL_AUDIO_DONE || []).includes(k ? k[1] : /^#\/placement/.test(h) ? 'placement' : /^(#\/?)?$/.test(h) ? 'home' : ''); };
  /* recordings saved on the device, one level at a time (Cache Storage; sw.js keeps this cache) */
  const JO_KEY = 'hskmm.jadeoff', JO_CACHE = 'hskmm-jade-audio';
  const jadeUrl = key => JADE_MEDIA + 'audio/' + key.slice(0, 2) + '/' + key + '.mp3';
  const joSaved = () => { try { return JSON.parse(localStorage.getItem(JO_KEY)) || []; } catch (e) { return []; } };
  const joSet = a => { try { localStorage.setItem(JO_KEY, JSON.stringify(a)); } catch (e) { } };
  let joBusy = 0, joBlob = '';
  async function joSrc(key) { // a saved copy if there is one, else the web address
    try { const r = await (await caches.open(JO_CACHE)).match(jadeUrl(key)); if (r) { if (joBlob) URL.revokeObjectURL(joBlob); return joBlob = URL.createObjectURL(await r.blob()); } } catch (e) { }
    return jadeUrl(key);
  }
  const joShow = (lv, tx) => document.querySelectorAll('[data-jo="' + lv + '"]').forEach(b => { b.textContent = tx; });
  async function joSave(lv) {
    if (joBusy) return; if (!('caches' in window)) return toast(t('jo_no'), 'warn');
    joBusy = lv; const ks = window.JADE_AUDIO[lv].split(' '); let i = 0, ok = 0, bad = 0;
    joShow(lv, '0%');
    try {
      const c = await caches.open(JO_CACHE);
      const work = async () => {
        while (i < ks.length && bad < 5) {
          const u = jadeUrl(ks[i++]);
          try { if (!(await c.match(u))) { const r = await fetch(u); if (!r.ok) throw 0; await c.put(u, r); } ok++; } catch (e) { bad++; }
          if (ok % 10 === 0) joShow(lv, Math.floor(ok / ks.length * 100) + '%');
        }
      };
      await Promise.all([fetch('data/jade' + lv + '.js', { cache: 'reload' }).catch(() => { bad++; }), work(), work(), work(), work(), work(), work()]);
    } catch (e) { bad++; }
    joBusy = 0;
    if (!bad) { joSet([...new Set([...joSaved(), lv])]); toast(t('jo_done', { n: n(lv) }), 'ok'); } else toast(t('jo_part'), 'warn');
    if (/^#\/(jade|settings\/data)/.test(location.hash)) rerenderKeep();
  }
  async function joDel(lv) {
    const left = joSaved().filter(k => k !== lv), keep = new Set(left.map(k => window.JADE_AUDIO[k] || '').join(' ').split(' '));
    try { const c = await caches.open(JO_CACHE); await Promise.all(window.JADE_AUDIO[lv].split(' ').filter(k => !keep.has(k)).map(k => c.delete(jadeUrl(k)))); } catch (e) { }
    joSet(left); toast(t('jo_deleted'), 'ok'); rerenderKeep();
  }
  const joRow = lv => !jadeDone(lv) ? '' : `<div class="set-row"><div class="tx"><b>${t('jo_t', { n: n(lv) })}</b><span>${t(joSaved().includes(lv) ? 'jo_on' : 'jo_sub', { mb: n(window.JADE_AUDIO_MB[lv]) })}</span></div>${joSaved().includes(lv)
    ? `<button class="iconbtn" data-act="jodel" data-lv="${lv}" aria-label="${t('del')}">${I('delete')}</button>`
    : `<button class="btn ghost" data-act="josave" data-lv="${lv}" data-jo="${lv}">${joBusy === lv ? '…' : t('jo_btn')}</button>`}</div>`;
  // the same as one line, at the end of a level's lesson list
  const joLine = lv => { if (!jadeDone(lv)) return ''; const on = joSaved().includes(lv);
    return `<div class="joline"><span>${t('jo_line', { n: n(lv) })} (${n(window.JADE_AUDIO_MB[lv])} MB)${on ? ` · ${t('jo_on')}` : ''}</span>${on
      ? `<button data-act="jodel" data-lv="${lv}" aria-label="${t('del')}">${I('delete')}</button>`
      : `<button data-act="josave" data-lv="${lv}" data-jo="${lv}" aria-label="${t('jo_btn')}">${joBusy === lv ? '…' : I('download')}</button>`}</div>`; };
  let jadeEnd = null;
  function playJade(key, text, rate, who) {
    if (jadeEnd) jadeEnd();
    return new Promise(res => {
      let done = false, live = false; const a = jadeEl; curAudio = a;
      const end = () => { if (!done) { done = true; res(); } };
      jadeEnd = end;
      const fallback = () => { if (done) return; if (jadeNoPhone()) { toast(t('jo_net'), 'warn'); return end(); } done = true; audioMissing.add(key); tts(text, rate, false, who).then(res); };
      a.onerror = fallback; a.onended = end; a.onpause = () => { if (live && a.paused && !a.ended) end(); }; // only a real stop from outside: 'pause' also arrives late from the line before, and just before 'ended'
      // every file ends in at least 0.6 s of silence: in a dialogue played through, go on a little earlier, as people do
      a.onplaying = playing ? () => { const left = (a.duration - a.currentTime) / a.playbackRate - 0.5; if (left > 0 && left < 60) setTimeout(end, left * 1000); } : null;
      const start = src => {
        if (done) return;
        live = true; a.src = src; a.playbackRate = Math.max(0.5, Math.min(2, (S.settings.rate || 1) * (rate || 1)));
        a.play().catch(err => { if (err && (err.name === 'NotAllowedError' || err.name === 'AbortError')) end(); else fallback(); });
      };
      if (joSaved().length) joSrc(key).then(start); else start(jadeUrl(key));
    });
  }
  // returns a promise that resolves when playback ends
  function speak(text, rate, who) {
    stopAudio();
    const jk = jadeSound(text, who); if (jk) return playJade(jk, text, rate, who);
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
  // toast: small card above the tab bar — icon + message. kind: info | ok | warn | lock | soon
  const TOAST_ICON = { info: 'info', ok: 'check_circle', warn: 'error', lock: 'lock', soon: 'auto_awesome' };
  /* index.html asks browsers not to translate the page, but some (Edge, Samsung Internet, an "always translate" menu choice)
     may do it anyway. Then lessons turn into wrong text, so say how to switch it off. Texts are fixed in two languages on purpose. */
  (() => {
    let off = false;
    const on = () => /\btranslated-(ltr|rtl)\b/.test(document.documentElement.className) || !!document.querySelector('#app [_msttexthash], #nav [_msttexthash], #app font > font');
    const check = () => {
      const old = document.getElementById('trwarn');
      if (off || !on()) { if (old) old.remove(); return; }
      if (old) return;
      const d = document.createElement('div'); d.id = 'trwarn'; d.className = 'trwarn notranslate'; d.setAttribute('translate', 'no'); d.setAttribute('role', 'alert');
      d.innerHTML = `<div><b>Browser ရဲ့ အလိုအလျောက် ဘာသာပြန်စနစ် ပွင့်နေပါတယ်</b><p>တရုတ်စာနဲ့ မြန်မာစာတွေ မှားပြနေနိုင်ပါတယ်။ Browser menu (⋮) › Translate › <b>Show original</b> ကို ရွေးပါ။ ဘာသာစကားကို app ရဲ့ Settings ထဲမှာ ပြောင်းလို့ရပါတယ်။</p>
        <p>Your browser is translating this app. Open the menu (⋮) › Translate › <b>Show original</b>. You can change the language in the app's Settings.</p></div><button type="button">OK</button>`;
      d.querySelector('button').onclick = () => { off = true; d.remove(); };
      document.body.appendChild(d);
    };
    new MutationObserver(check).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    [3000, 8000, 20000].forEach(ms => setTimeout(check, ms)); addEventListener('hashchange', () => setTimeout(check, 2500));
  })();
  function toast(msg, kind = 'info') {
    const el = document.getElementById('toast');
    el.className = 'toast ' + kind;
    el.innerHTML = `<span class="ti">${I(TOAST_ICON[kind] || 'info', 'fill')}</span><span class="tm">${esc(msg)}</span>`;
    void el.offsetWidth; el.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), msg.length > 40 ? 3600 : 2600);
  }

  /* ---------- router ---------- */
  const routes = [];
  function route(pattern, fn, nav) { routes.push({ re: new RegExp('^' + pattern.replace(/:(\w+)/g, '([^/?]+)') + '$'), fn, nav }); }
  function go(hash) { location.hash = hash; }
  let replaceNav = false;
  function goReplace(hash) { replaceNav = true; location.replace('#' + hash.replace(/^#/, '')); }
  const navStack = []; let backNav = false;
  const TRANSIENT = /^#\/(quiz\/run|listen\/run)/;
  function goBack(fallback) {
    // on a transient page (quiz run) the stack top is the page we came from
    if (navStack[navStack.length - 1] === (location.hash || '#/')) navStack.pop();
    const prev = navStack[navStack.length - 1];
    if (prev) { backNav = true; location.hash = prev; } else go((fallback || '#/').replace(/^#/, ''));
  }
  function render() {
    migrateKeys();
    const cur = location.hash || '#/';
    document.documentElement.classList.toggle('jplus', PREM());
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
    jadeTheme(path);
    if (needWelcome() && path !== '/welcome' && path !== '/settings/account') { goReplace('/welcome'); return; }
    dispatch(path, q, cur);
  }
  // draw the page once the level files it needs are loaded (a short wait the first time a level is opened)
  function dispatch(path, q, cur) {
    const need = needsFor(path, q);
    const needJ = !jadeIdx && (q.sc === 'jade' || (path === '/' && !(S.lastCourse === 'hsk' && hskOpen())) || q.mode === 'weak' || /^\/(dict|saved|explore|me|progress)$/.test(path) || /^\/(word|write)\/9\d{5}$/.test(path) || (S.saved || []).some(k => typeof k === 'string' && !BY_KEY[k]));
    if (!need.w.every(wordsReady) || !need.l.every(lessonsReady) || needJ) {
      $app.innerHTML = `<div class="lvload"><div class="spin"></div><span class="muted">${t('ld_loading')}</span></div>`;
      Promise.all(need.w.map(ensureWords).concat(need.l.map(ensureLessons), needJ ? [ensureJade()] : []))
        .then(() => { if ((location.hash || '#/') === cur) dispatch(path, q, cur); })
        .catch(() => { if ((location.hash || '#/') === cur) $app.innerHTML = `<div class="lvload"><span class="muted">${t('ld_fail')}</span><button class="btn" data-act="ldretry">${t('ld_retry')}</button></div>`; });
      return;
    }
    for (const r of routes) {
      const m = path.match(r.re);
      if (m) {
        stopWriter();
        stopAudio();
        rkLeave();
        if (GUEST && !OPEN_ALL && guestBlocked(path, q)) { $nav.classList.add('hide'); $app.innerHTML = guestLockHtml(); window.scrollTo(0, 0); return; }
        if (!GUEST && !ACC() && premBlocked(path, q)) { $nav.classList.add('hide'); $app.innerHTML = premLockHtml(); window.scrollTo(0, 0); return; }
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
  // Guest (test phase): only HSK 1 and its own tools; every other level and the Tools tab need an account.
  // Later this becomes the Jade+ gate.
  function guestBlocked(path, q) {
    if (/^\/(dict|placement|progress|listen|tool|game)(\/|$)/.test(path)) return true;
    let m = path.match(/^\/hsk\/(\d+)/); if (m && +m[1] !== 1) return true;
    m = path.match(/^\/(word|write)\/(\d+)$/); if (m && lvOfId(+m[2]) !== 1) return true;
    return /^\/(quiz|write|saved|study)/.test(path) && q.sc != null && String(q.sc) !== '1';
  }
  // Free account: every Tool, and (for HSK 2+) the level-wide word tools; a lesson's own flashcards/quiz stay open
  function premBlocked(path, q) {
    if (/^\/(dict|placement|listen|tool|game)(\/|$)/.test(path)) return true;
    const m = path.match(/^\/hsk\/(\d+)\/(cards|words)$/); if (m && +m[1] >= 2) return true;
    if (/^\/(quiz|write|saved)$/.test(path) || (path === '/study' && q.mode !== 'review')) {
      const sc = q.sc == null ? String(S.curLv || 1) : String(q.sc);
      if (sc === 'all') return true;
      if (+sc >= 2) { const l = +q.l || 0; return !(l && l % 100 === 1); }
    }
    return false;
  }
  const PSTATE = () => !GUEST && window.HSKCloud && HSKCloud.status().signedIn ? HSKCloud.premium() : { active: false, full: false, src: '', devs: [], trialUntil: 0 };
  const daysLeft = ms => Math.max(0, Math.ceil((ms - Date.now()) / 864e5));
  // Jade+ is live on this account but both device slots are taken by other devices
  const fullHtml = () => `<div class="card tinted butter jpfull mt"><div class="row"><span class="bubble">${I('devices')}</span>
      <div class="tx"><b>${t('dv_full_h')}</b><small>${t('dv_full_tx', { n: 2 })}</small></div></div>
      <button class="btn block mt" data-act="dv_take">${I('smartphone')} ${t('dv_take')}</button></div>`;
  const premLockHtml = (back = '#/') => `${header(t('pl_title'), back)}
    ${PSTATE().full ? fullHtml() : ''}
    <div class="card glock prem">${WM('会')}<span class="glicon">${I('workspace_premium', 'fill')}</span>
      <h3>${t('pl_head')}</h3><p>${t('pl_tx')}</p>
      <a class="btn block" href="#/settings/premium">${I('redeem')} ${t('pl_go')}</a>
      <a class="btn ghost block mt" href="#/settings/contact">${I('support_agent')} ${t('pl_ask')}</a></div>`;
  const guestLockHtml = () => `${header(t('gl_title'), '#/')}
    <div class="card glock">${WM('锁')}<span class="glicon">${I('lock', 'fill')}</span>
      <h3>${t('gl_head')}</h3><p>${t('gl_tx')}</p>
      <a class="btn block" href="#/settings/account">${I('person_add')} ${t('gl_go')}</a>
      <a class="btn ghost block mt" href="#/hsk/1">${t('gl_hsk1')}</a></div>`;
  // thin line under the sticky page header once the page is scrolled
  const onScroll = () => document.documentElement.classList.toggle('scrolled', window.scrollY > 4);
  window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('hashchange', () => setTimeout(onScroll, 0));
  function applyTheme() {
    document.documentElement.dataset.theme = S.settings.theme;
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = S.settings.theme === 'dark' ? '#0c1512' : '#f4f7f3';
  }

  /* ---------- shared bits ---------- */
  const BACK_SVG = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  const header = (title, back = '#/', right = '') =>
    `<div class="bar"><a class="backbtn" href="${back}" data-back="${back}" aria-label="${t('back')}">${BACK_SVG}</a><h1>${title}</h1>${right || ''}${fbHere() ? `<button class="iconbtn fbbtn" data-act="fbopen" aria-label="${t('fb_title')}">${I('rate_review')}</button>` : right ? '' : '<span style="width:48px"></span>'}</div>`;
  // quick feedback button: on every page except the five main tabs, the welcome/sign-in screens and the feedback page itself
  const fbHere = () => !/^#?\/?(learn|explore|me|welcome|settings\/feedback|settings\/account|admin)?$/.test((location.hash || '').split('?')[0]);
  /* bookmarks of the tools (成语, 名言, 俗语 …): S.marks['tool:route'] = [time, 汉字, pinyin, meaning]; minus time = taken off again (needed for merging devices).
     The text is kept too, so the saved page works without loading the tool's data. */
  const markOn = k => { const m = (S.marks || {})[k]; return !!m && m[0] > 0; };
  const mkBtn = (tool, k, z, p, m) => { const key = tool + ':' + k, on = markOn(key), cut = s => { s = String(s || '').replace(/\*\*/g, ''); return s.length > 90 ? s.slice(0, 88) + '…' : s; };
    return `<button class="iconbtn ${on ? 'on' : ''}" data-act="mark" data-k="${esc(key)}" data-z="${esc(cut(z))}" data-p="${esc(cut(p))}" data-m="${esc(cut(m))}" aria-label="${t('saved_title')}">${I('bookmark', on ? 'fill' : '')}</button>`; };
  const marksOf = tool => Object.entries(S.marks || {}).filter(([k, v]) => v[0] > 0 && k.startsWith(tool + ':')).sort((a, b) => b[1][0] - a[1][0]);
  const pyHtml = w => S.settings.showPinyin ? `<div class="pyl">${esc(w.py)}</div>` : '';
  // clipboard: async API first, then the old textarea + execCommand way (works where the API is refused)
  function copyOld(v) { const ta = document.createElement('textarea'); ta.value = v; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
    document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, v.length); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } ta.remove(); return ok; }
  const copyText = v => navigator.clipboard && window.isSecureContext ? navigator.clipboard.writeText(v).catch(() => copyOld(v) ? 0 : Promise.reject()) : (copyOld(v) ? Promise.resolve() : Promise.reject());
  const LOGO_WORD = `<svg class="bword" viewBox="0 0 663 152" aria-hidden="true"><g class="wd"><g transform="translate(0,2) scale(0.07378)"><path d="M938 681Q935 684 934 687Q933 691 935 695Q936 699 944 707Q952 716 966 730Q981 744 990 754Q1000 765 1007 774Q1014 783 1024 799Q1035 815 1040 826Q1046 837 1048 844Q1051 850 1051 854Q1051 858 1049 863Q1047 869 1047 871Q1048 873 1056 875Q1064 877 1076 883Q1089 889 1100 893Q1112 897 1125 899Q1138 900 1150 899Q1161 898 1169 895Q1177 892 1182 889Q1188 885 1193 880Q1198 874 1203 866Q1208 857 1213 844Q1218 831 1218 825Q1219 819 1218 808Q1218 797 1212 782Q1207 768 1202 758Q1197 749 1189 740Q1181 731 1172 724Q1163 716 1152 709Q1141 703 1120 693Q1098 684 1078 680Q1059 675 1044 674Q1029 674 1016 671Q1002 668 995 668Q988 668 970 672Q951 675 946 677Q941 679 938 681Z"/><path d="M1114 75Q1103 65 1096 60Q1090 54 1076 47Q1062 40 1038 30Q1013 20 985 15Q957 10 942 11Q926 11 907 16Q888 21 864 33Q841 46 833 49Q825 52 808 61Q790 71 767 81Q744 92 678 118Q612 145 572 158Q532 172 476 187Q421 203 404 206Q387 210 360 214Q333 218 308 219Q283 220 266 218Q249 217 232 214Q214 211 192 202Q171 193 167 193Q163 193 160 195Q158 197 156 199Q154 202 153 208Q151 213 151 218Q151 224 152 232Q153 241 158 252Q162 264 173 280Q183 297 192 308Q202 319 217 330Q232 342 242 348Q253 355 269 362Q285 368 305 373Q325 378 339 378Q353 379 386 374Q419 370 451 361Q483 353 502 347Q522 341 538 337Q554 333 559 333Q564 333 568 337Q572 341 578 359Q585 377 587 400Q588 424 588 462Q588 501 587 520Q586 540 584 544Q581 548 570 554Q559 560 515 575Q471 591 426 604Q380 617 366 620Q352 623 348 624Q343 624 324 624Q305 624 296 622Q287 619 284 620Q281 620 278 622Q274 624 272 626Q269 629 268 633Q266 637 266 640Q266 644 268 652Q270 661 276 672Q281 682 287 690Q294 698 304 708Q315 719 321 723Q326 727 334 732Q342 736 352 741Q362 745 372 749Q383 752 394 753Q406 755 420 753Q433 752 458 744Q482 736 528 718Q573 701 576 701Q579 701 581 702Q583 703 585 707Q587 710 587 721Q587 732 587 740Q586 748 586 794Q586 841 585 852Q584 862 584 884Q584 905 582 922Q580 938 580 948Q580 958 579 962Q578 966 575 969Q573 972 560 976Q547 981 532 983Q518 986 508 989Q497 991 486 993Q476 994 414 1008Q351 1023 339 1025Q327 1027 320 1029Q312 1031 265 1039Q218 1048 210 1048Q201 1048 188 1050Q175 1052 161 1053Q147 1053 134 1053Q122 1052 100 1050Q78 1047 58 1039Q37 1031 34 1030Q30 1029 26 1030Q23 1031 19 1034Q15 1037 13 1043Q10 1048 10 1057Q10 1066 12 1076Q14 1086 21 1100Q27 1115 33 1125Q39 1135 44 1142Q49 1149 62 1164Q75 1179 90 1191Q104 1203 118 1211Q132 1220 151 1227Q170 1234 179 1235Q188 1237 201 1237Q214 1237 230 1233Q245 1230 332 1200Q420 1169 446 1162Q471 1154 524 1142Q578 1129 588 1127Q598 1126 610 1123Q623 1120 682 1113Q741 1105 758 1104Q776 1103 792 1103Q807 1103 818 1102Q828 1101 872 1101Q915 1101 926 1102Q936 1103 952 1103Q969 1103 988 1106Q1006 1109 1020 1110Q1035 1111 1064 1116Q1094 1120 1136 1130Q1178 1140 1230 1157Q1281 1174 1296 1176Q1312 1179 1320 1178Q1329 1178 1340 1175Q1351 1173 1360 1168Q1369 1163 1376 1157Q1384 1151 1388 1144Q1392 1137 1396 1127Q1400 1117 1400 1100Q1401 1084 1400 1078Q1399 1072 1396 1065Q1394 1058 1387 1046Q1380 1034 1363 1014Q1346 995 1332 984Q1318 973 1294 960Q1269 947 1246 938Q1223 929 1216 928Q1210 926 1198 926Q1187 926 1169 923Q1151 920 1076 920Q1000 920 980 923Q961 926 942 926Q924 926 908 927Q893 928 877 931Q861 934 840 935Q818 937 810 939Q801 941 789 943Q777 944 772 943Q767 941 765 938Q763 935 762 921Q761 907 762 896Q763 885 763 846Q763 806 764 796Q765 785 766 720Q767 655 768 650Q770 644 773 641Q776 638 780 637Q784 635 829 623Q874 610 902 605Q929 600 948 599Q966 598 978 594Q990 590 998 585Q1006 580 1011 574Q1016 567 1019 558Q1022 550 1022 540Q1023 531 1022 526Q1020 521 1017 512Q1014 504 1011 500Q1009 495 1004 490Q1000 485 996 481Q992 477 982 471Q973 464 963 458Q953 453 946 450Q940 448 921 444Q902 440 890 441Q877 441 870 443Q864 445 826 461Q787 477 784 477Q780 478 777 477Q775 477 774 475Q772 473 772 470Q771 468 771 457Q771 446 772 430Q773 413 777 386Q782 360 781 354Q780 349 778 344Q775 338 770 333Q766 328 759 323Q753 318 736 308Q719 298 718 296Q716 294 716 292Q716 289 720 286Q723 283 746 276Q768 268 802 259Q835 250 882 238Q930 226 952 222Q973 218 1010 214Q1046 209 1070 209Q1095 208 1104 205Q1113 203 1119 200Q1125 197 1130 193Q1136 189 1141 182Q1146 176 1150 164Q1154 153 1154 148Q1154 142 1151 130Q1148 119 1143 110Q1138 102 1132 94Q1125 85 1114 75Z"/></g><path d="M167.6 88.7Q159.6 88.7 152.7 85.6Q145.7 82.4 140.4 77Q135.1 71.5 132.1 64.3Q129.1 57.1 129.1 49Q129.1 40.4 132.2 32.8Q135.2 25.3 140.6 19.5Q146.1 13.8 153.3 10.5Q160.6 7.2 169 7.2Q182.7 7.2 197.5 10.5Q197.8 10.5 198 12.9Q198.2 15.2 198.3 18.4Q198.4 21.6 198.5 24.4Q198.6 27.2 198.6 28.2Q198.6 30 195.7 30Q194.9 30 194 29.5Q193.5 27.3 192.3 25Q191 22.7 188.5 19.8Q185.9 16.9 181 15Q176 13.2 169.5 13.2Q161.6 13.2 155.9 17.7Q150.3 22.2 147.4 29.8Q144.4 37.3 144.4 46.5Q144.4 56.6 147.7 64.9Q151 73.1 157.5 78Q163.9 82.9 172.8 82.9Q183.5 82.9 189.9 76.1Q191.9 74.1 192.9 71.5Q193.9 68.9 194.5 66.9Q195.1 64.9 195.6 64.9Q199.8 64.9 200.3 66Q200.3 66.7 199.8 69.4Q199.2 72.1 198.5 75.3Q197.8 78.6 197 81Q196.2 83.4 195.7 83.6Q185.2 88.7 167.6 88.7ZM214.1 88.4Q213.6 87.9 213.6 86.7Q213.6 84.4 214.1 84.4Q215.1 84.4 216.9 84Q218.7 83.6 220.3 83Q221.9 82.3 222.1 81.7Q222.6 79.8 222.8 77.2Q223.1 74.7 223.1 71.5V24.8Q223.1 17.8 222.1 14.6Q221.9 13.9 220.3 13.3Q218.8 12.7 217.1 12.3Q215.3 11.8 214.4 11.8Q213.9 11.8 213.9 10Q213.9 8.1 214.1 7.8L220.9 8.2Q226.9 8.6 230.2 8.6L245.7 7.8Q246.1 8.9 246.1 9.8Q246.1 11.8 245.6 11.8Q244.9 11.8 243.1 12.3Q241.2 12.8 239.6 13.4Q238 14 237.7 14.6Q237.2 16.6 237 19.2Q236.8 21.8 236.8 25.3V43L237 43.3Q242.9 43.4 247 43.5Q251.2 43.6 253.5 43.6Q256 43.6 260 43.5Q264 43.4 269.5 43.3Q269.7 43.1 269.7 42.8V24.8Q269.7 17.8 268.7 14.6Q268.5 13.9 267 13.3Q265.5 12.7 263.7 12.3Q261.9 11.8 261 11.8Q260.5 11.8 260.5 10Q260.5 8.1 260.7 7.8L267.5 8.2Q273.6 8.6 276.8 8.6L292.3 7.8Q292.7 8.9 292.7 9.8Q292.7 11.8 292.2 11.8Q291.5 11.8 289.7 12.3Q287.9 12.8 286.2 13.4Q284.6 14 284.3 14.6Q283.9 16.6 283.6 19.2Q283.4 21.8 283.4 25.3V70.8Q283.4 77.5 284.5 81.7Q284.7 82.2 286.2 82.9Q287.7 83.5 289.5 83.9Q291.2 84.4 292 84.4Q292.5 84.4 292.5 86.7Q292.5 87.4 292.2 88.4L276.8 87.6Q272.6 87.6 268.1 87.9Q263.6 88.1 260.7 88.4Q260.2 87.9 260.2 86.7Q260.2 84.4 260.7 84.4Q261.7 84.4 263.5 84Q265.3 83.6 266.9 83Q268.5 82.3 268.7 81.7Q269.2 79.8 269.5 77.2Q269.7 74.7 269.7 71.5V50.7L269.5 50.2Q263.8 50.1 259.8 50Q255.8 50 253.5 50Q236.8 50.1 236.8 50.6V70.8Q236.8 77.5 237.8 81.7Q238.1 82.2 239.6 82.9Q241.1 83.5 242.9 83.9Q244.6 84.4 245.4 84.4Q245.8 84.4 245.8 86.7Q245.8 87.4 245.6 88.4L230.2 87.6Q226 87.6 221.5 87.9Q217 88.1 214.1 88.4ZM306.8 88.4Q306.4 87.9 306.4 86.7Q306.4 84.4 306.8 84.4Q307.8 84.4 309.6 84Q311.4 83.6 313 83Q314.6 82.3 314.8 81.7Q315.3 79.8 315.6 77.2Q315.8 74.7 315.8 71.5V24.8Q315.8 17.8 314.8 14.6Q314.6 13.9 313.1 13.3Q311.6 12.7 309.8 12.3Q308.1 11.8 307.1 11.8Q306.6 11.8 306.6 10Q306.6 8.1 306.8 7.8L313.6 8.2Q316.7 8.3 319 8.5Q321.4 8.7 323 8.6L338.5 7.8Q338.8 8.9 338.8 9.8Q338.8 11.8 338.3 11.8Q337.6 11.8 335.8 12.3Q334 12.8 332.3 13.4Q330.7 14 330.5 14.6Q330 16.6 329.7 19.2Q329.5 21.8 329.5 25.3V70.8Q329.5 77.5 330.6 81.7Q330.8 82.2 332.3 82.9Q333.8 83.5 335.6 83.9Q337.4 84.4 338.1 84.4Q338.6 84.4 338.6 86.7Q338.6 87.4 338.3 88.4L323 87.6Q318.7 87.4 314.2 87.8Q309.8 88.1 306.8 88.4ZM423.6 88.6Q421.7 88.6 419.7 85.8L371.5 21.9V70.9Q371.5 77.9 372.5 80.9Q372.9 81.8 374.9 82.6Q376.9 83.4 379.2 83.9Q381.4 84.4 382.4 84.4Q382.7 84.4 382.8 86.1Q382.9 87.8 382.6 88.4L367.5 87.6Q365.3 87.6 362.3 87.8Q359.4 88 356.8 88.1Q354.2 88.2 353.1 88.4Q352.6 87.9 352.6 86.3Q352.6 84.4 353.1 84.4Q354.5 84.4 356.6 83.9Q358.7 83.5 360.5 82.7Q362.4 81.9 363 80.7Q364.2 78.3 364.2 70.6V23.1Q364.2 16.7 362.9 14.3Q362.6 13.6 360.7 13.2Q358.8 12.7 356.7 12.3Q354.5 12 353.3 12Q352.8 12 352.8 10.1Q352.7 8.3 353.2 7.8Q359.6 8.1 363.2 8.3Q366.8 8.4 367.6 8.4Q369.7 8.4 372.4 8.3Q375.1 8.1 378.5 7.8Q381.2 12.7 387.1 20.8Q393 28.9 401.2 39.5Q409.3 50.1 418.2 62.6Q418.3 61.8 418.4 60.6Q418.5 59.3 418.5 57.6V24.7Q418.5 18.1 417.3 15Q416.9 14 415.1 13.3Q413.3 12.6 411.2 12.2Q409.1 11.8 407.8 11.8Q407.3 11.8 407.3 10.1Q407.2 8.3 407.6 7.8Q414 8.3 417.8 8.5Q421.6 8.7 422.8 8.7Q424.4 8.7 426.5 8.6Q428.5 8.4 430.9 8.2Q435.9 7.8 437.1 7.8Q437.4 8.6 437.4 9.8Q437.4 11.8 436.9 11.8Q435.8 11.8 433.7 12.3Q431.7 12.7 429.7 13.4Q427.8 14.1 427.1 15.2Q425.7 18.6 425.7 25.3V71.2Q425.7 73.3 425.9 77.6Q426 81.8 426.2 88.1Q425.7 88.6 423.6 88.6ZM451.1 88.4Q450.8 88 450.8 86.4Q450.8 84.4 451.1 84.4Q452.2 84.4 454 84Q455.7 83.6 457.4 83Q459 82.4 459.3 81.7Q460.1 79.3 460.1 70.7V24.9Q460.1 17.5 459.3 15Q459 14 457.5 13.3Q456 12.7 454.1 12.3Q452.2 12 451 12Q450.5 12 450.5 10.1Q450.5 8.4 451 8Q455 8.2 459 8.4Q463 8.6 467.1 8.6Q469.8 8.6 474.5 8.4Q479.2 8.2 485.9 8Q499.3 7.6 506.2 7.6Q506.5 9.4 507 12Q507.5 14.5 508.2 17.6L509.8 24.8Q509.1 25.4 507.2 25.4Q505.9 25.4 505.5 24.5Q501.5 13.8 490 13.8H483.7Q474.6 13.8 474.5 15.3Q473.8 18.7 473.8 25.2V44.2Q473.8 44.9 479.1 44.9H485.9Q492.8 44.9 494.3 44.3Q495.6 43.7 496.3 40Q496.7 38.5 497 37Q497.2 36.2 499 36.2Q500.7 36.2 501.3 36.8V59.7Q500.8 60.1 499 60.1Q497.4 60.1 497 59.2Q496.6 57.5 496.2 56.3Q495.8 55.2 495.6 54.3Q495 53 494.9 52.8Q494.7 52.6 493.6 51.9Q492 50.9 482.5 50.9Q473.8 50.9 473.8 51.9V70.7Q473.8 77.3 474.9 80.5Q475.4 82.1 483.1 82.1H487.6Q497.2 82.1 502 79.5Q503.9 78.6 506.4 75.3Q508.8 72 510.1 67.9Q510.4 67.2 511.8 67.2Q514.5 67.2 515.2 67.9L511.3 78.7Q510.6 80.6 509.8 83.6Q508.9 86.5 508.7 88.4Q503.8 88.4 488.7 88Q481.1 87.8 475.7 87.8Q470.4 87.8 467.2 87.9ZM554.7 89.2Q547.1 89.2 532.4 85.8Q531.6 82.9 531 78.9Q530.3 74.8 529.9 71.2Q529.5 67.5 529.5 66.2Q529.7 65.2 531.4 65.2Q534.6 65.2 534.9 66.2Q535.4 68.4 536.6 71Q537.8 73.6 540 76.5Q542.1 79.5 545.6 81.4Q549.2 83.3 553.7 83.3Q559.4 83.3 563.1 79.9Q566.9 76.5 566.9 69.7Q566.9 64.9 564 62.1Q561.2 59.4 557.9 57.1Q557.1 56.6 555.3 55.5Q553.4 54.5 551.7 53.3Q549.9 52.2 549 51.7Q546.7 50.2 545.1 49.2Q543.6 48.3 542.3 47.3Q541 46.2 539 44.6Q535.2 41.5 533 37.5Q530.9 33.5 530.9 28.7Q530.9 22.6 534.5 17.7Q538.1 12.8 543.8 10Q549.4 7.1 555.7 7.1Q559.1 7.1 561.7 7.5Q564.2 7.8 565.6 8.2Q566.9 8.6 568.8 9Q570.8 9.5 575 10.5Q576.5 18.6 576.5 29.1Q576.3 30.2 575 30.2Q571.7 30.2 571.5 29.1Q571 25.4 568.8 21.7Q566.6 18 563.2 15.5Q559.7 12.9 555.4 12.9Q549.8 12.9 546.8 16.1Q543.9 19.2 543.9 24.5Q543.9 27.9 545.1 29.8Q546.3 31.7 548.2 33.9Q549.6 35.3 552.6 37.5Q555.6 39.7 559.4 42Q563.1 44.4 566.6 46.5Q573.3 50.3 576.9 54.9Q580.6 59.4 580.6 66.9Q580.6 73.3 576.9 78.4Q573.3 83.5 567.4 86.4Q561.6 89.2 554.7 89.2ZM595.4 88.4Q595.1 88 595.1 86.4Q595.1 84.4 595.4 84.4Q596.5 84.4 598.3 84Q600 83.6 601.7 83Q603.3 82.4 603.6 81.7Q604.4 79.3 604.4 70.7V24.9Q604.4 17.5 603.6 15Q603.3 14 601.8 13.3Q600.3 12.7 598.4 12.3Q596.5 12 595.3 12Q594.8 12 594.8 10.1Q594.8 8.4 595.3 8Q599.3 8.2 603.3 8.4Q607.3 8.6 611.4 8.6Q614.1 8.6 618.8 8.4Q623.5 8.2 630.2 8Q643.6 7.6 650.5 7.6Q650.8 9.4 651.3 12Q651.7 14.5 652.5 17.6L654 24.8Q653.4 25.4 651.5 25.4Q650.2 25.4 649.8 24.5Q645.8 13.8 634.3 13.8H628Q618.9 13.8 618.8 15.3Q618.1 18.7 618.1 25.2V44.2Q618.1 44.9 623.4 44.9H630.2Q637.1 44.9 638.5 44.3Q639.9 43.7 640.6 40Q641 38.5 641.3 37Q641.5 36.2 643.3 36.2Q645 36.2 645.6 36.8V59.7Q645.1 60.1 643.3 60.1Q641.7 60.1 641.3 59.2Q640.8 57.5 640.5 56.3Q640.1 55.2 639.9 54.3Q639.3 53 639.2 52.8Q639 52.6 637.9 51.9Q636.2 50.9 626.8 50.9Q618.1 50.9 618.1 51.9V70.7Q618.1 77.3 619.2 80.5Q619.7 82.1 627.4 82.1H631.9Q641.5 82.1 646.3 79.5Q648.2 78.6 650.7 75.3Q653.1 72 654.4 67.9Q654.7 67.2 656.1 67.2Q658.8 67.2 659.5 67.9L655.6 78.7Q654.9 80.6 654 83.6Q653.2 86.5 653 88.4Q648.1 88.4 633 88Q625.3 87.8 620 87.8Q614.7 87.8 611.5 87.9Z"/></g><g class="wg"><path d="M167.6 145.2H177.2V149H162.9V120.5H167.6ZM206.8 124.3V132.6H216.6V136.5H206.8V145.2H217.9V149H202.1V120.5H217.9V124.3ZM261.8 143.2H249.9L247.8 149H242.9L253.1 120.5H258.6L268.8 149H263.8ZM260.5 139.4 255.9 126.1 251.2 139.4ZM309 149 302.4 137.6H298.9V149H294.2V120.5H304Q307.3 120.5 309.6 121.7Q311.9 122.8 313 124.7Q314.1 126.7 314.1 129Q314.1 131.8 312.5 134.1Q310.9 136.4 307.5 137.2L314.6 149ZM298.9 133.9H304Q306.7 133.9 308 132.6Q309.3 131.2 309.3 129Q309.3 126.8 308 125.6Q306.7 124.3 304 124.3H298.9ZM364.5 149H359.8L345.8 127.7V149H341.1V120.5H345.8L359.8 141.7V120.5H364.5ZM396.3 120.5V149H391.7V120.5ZM446.9 149H442.2L428.2 127.7V149H423.5V120.5H428.2L442.2 141.7V120.5H446.9ZM494.7 128.7Q493.6 126.6 491.6 125.5Q489.6 124.4 487 124.4Q484.2 124.4 482 125.7Q479.8 126.9 478.5 129.3Q477.3 131.6 477.3 134.7Q477.3 137.8 478.5 140.1Q479.8 142.5 482 143.8Q484.2 145 487 145Q490.9 145 493.2 142.9Q495.6 140.8 496.2 137.1H485.5V133.4H501.2V137Q500.7 140.3 498.8 143.1Q496.9 145.9 493.8 147.6Q490.8 149.2 487 149.2Q483 149.2 479.7 147.4Q476.4 145.5 474.4 142.2Q472.5 138.9 472.5 134.7Q472.5 130.5 474.4 127.2Q476.4 123.9 479.7 122Q483.1 120.1 487 120.1Q491.6 120.1 495.1 122.4Q498.7 124.6 500.3 128.7Z"/><rect x="0.0" y="133" width="133.9" height="2.6"/><rect x="528.7" y="133" width="133.9" height="2.6"/></g></svg>`;
  const APP_VER = 'app-98'; // goes with every feedback message; same number as CACHE in sw.js
  const brand = () => `<div class="brand" role="img" aria-label="学 Chinese"><span class="bwrap"><img class="blogo lg-l" src="icons/logo-horizontal.png" alt="学 Chinese"><img class="blogo lg-d" src="icons/logo-horizontal-dark.png" alt="学 Chinese"><i class="jp">+</i></span></div>`;

  /* ================= HOME ================= */
  const I = (name, cls = '') => `<span class="msr ${cls}">${name}</span>`;
  // quiet ink painting behind a card (img/art/*.webp used as a mask, so it takes the card's own colour). No characters.
  const WM_ART = { 典: 'mt', 名: 'mt', 测: 'mt', 法: 'mt', 一: 'mt', 九: 'mt', 听: 'cloud', 拼: 'cloud', 导: 'cloud', 课: 'cloud', 诗: 'cloud', 云: 'cloud', 八: 'cloud', 格: 'cloud', 反: 'wave', 潮: 'wave', 戏: 'wave', 卡: 'wave', 乱: 'wave', 说: 'wave', 六: 'wave', 量: 'bamboo', 绕: 'bamboo', 练: 'bamboo', 二: 'bamboo', 写: 'plum', 笔: 'plum', 俗: 'plum', 热: 'plum', 三: 'plum', 音: 'wisteria', 故: 'wisteria', 词: 'wisteria', 四: 'wisteria', 新: 'wisteria', 藏: 'lotus', 叠: 'lotus', 复: 'lotus', 蛋: 'lotus', 七: 'lotus', 考: 'pine', 成: 'pine', 序: 'pine', 书: 'pine', 五: 'pine' };
  // full-colour painting of a level (img/level/*.webp): own course = l1–l9 like the level logos, HSK course = the picture that suits the book colour
  const LART = n => `<span class="lv-art" aria-hidden="true" style="background-image:url(img/level/${n}.webp)"></span>`;
  // the HSK textbook course has pictures of its own (img/level/h1–h9, art.css .t-h1–.t-h9), never the ones of our course (l1–l9)
  const HSK_ART = ['', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'h8', 'h9'];
  // Tools page + Home: one picture for each tool (art.css .t-*), none of them used twice
  const TOOL_ART = { 典: 'books', 藏: 'pouch', 写: 'rack', 考: 'lantern', 听: 'guqin', 拼: 'oriole', 笔: 'brush', 部: 'eave', 量: 'abacus', 音: 'pipa', 叠: 'ducks', 反: 'masks', 成: 'horse', 俗: 'tea', 名: 'orchid', 潮: 'lion', 故: 'puppets', 诗: 'gate', 绕: 'rattle', 戏: 'go', 测: 'wall', 导: 'compass' };
  const TWM = ch => TOOL_ART[ch] ? `<span class="wm t-${TOOL_ART[ch]}" aria-hidden="true"></span>` : WM(ch);
  // '~name' = one of the pictures in art.css (.t-name), used for the parts of a lesson so that no two rows look alike
  const WM = ch => ch[0] === '~' ? `<span class="wm t-${ch.slice(1)}" aria-hidden="true"></span>` : `<span class="wm a-${WM_ART[ch] || 'mt'}" aria-hidden="true"></span>`;
  // course icons = our own logos (0 = the main one)
  const CLOGO = n => `<span class="lvnum clogo">${['', '-d'].map(d => `<img class="lg-${d ? 'd' : 'l'}" src="icons/course/${n ? 'lv' + n : 'main'}${d}.webp" alt="">`).join('')}</span>`;
  const go_ = `<div class="go">${I('arrow_forward')}</div>`;
  // words of the day (data/sayings.js): changes at 00:00 China time (UTC+8), in a shuffled order that every user shares;
  // the whole list is shown once before a new shuffle starts. The meaning is always Burmese.
  function dayPick(len, seed) {
    const day = Math.floor((Date.now() + 8 * 3600e3) / 864e5), cyc = Math.floor(day / len);
    let a = cyc * 2654435761 + seed >>> 0;
    const rnd = () => { a = a + 0x6D2B79F5 >>> 0; let x = a; x = Math.imul(x ^ x >>> 15, x | 1); x ^= x + Math.imul(x ^ x >>> 7, x | 61); return ((x ^ x >>> 14) >>> 0) / 4294967296; };
    const ord = Array.from({ length: len }, (_, i) => i); for (let i = ord.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [ord[i], ord[k]] = [ord[k], ord[i]]; }
    return ord[day % len];
  }
  const sayingOfDay = () => { const L = window.HSK_SAYINGS || []; return L.length ? L[dayPick(L.length, 12345)] : null; };
  const DAY_ART = 20; // colour paintings img/daily/1–20.webp, one per day in their own shuffled order
  function sayingCard() {
    const x = sayingOfDay(); if (!x) return '';
    const who = x.by ? x.by + (x.bym ? ` <span class="my">(${esc(x.bym)})</span>` : '') : '';
    const src = [who, x.book || ''].filter(Boolean).join(' ');
    return `<div class="card saying mt" role="link" tabindex="0" data-act="sayopen"><span class="say-art" aria-hidden="true" style="background-image:url(img/daily/${dayPick(DAY_ART, 777) + 1}.webp)"></span>
      <div class="row"><span class="say-lab">${t('say_today')} <span class="say-type zh">${x.t}</span></span>
        <button class="say-play" data-act="speak" data-text="${esc(x.zh)}" aria-label="${t('l_play')}">${I('volume_up')}</button></div>
      <div class="say-py">${esc(x.py)}</div>
      <div class="say-zh zh">${esc(x.zh)}</div>
      <div class="say-tr" lang="my">${esc(x.m)}</div>
      ${src ? `<div class="say-foot"><span class="say-src zh">${src}</span></div>` : ''}</div>`;
  }
  // tap on the box: the full card of this saying in Tools › 名言 / 俗语 (or, if the tool does not have it, the topic list)
  function sayingOpen() {
    const x = sayingOfDay(); if (!x) return;
    const bare = s => s.replace(/[^\u4e00-\u9fff]/g, ''), z = bare(x.zh);
    const tools = (x.t === '俗语' ? ['sayings', 'quotes'] : ['quotes', 'sayings']).map(id => (window.HSK_TOOLS || []).find(T => T.id === id));
    Promise.all(tools.map(T => SAY[T.id].data() ? 0 : loadScript(T.groups[0].src))).then(() => {
      for (const same of [y => y === z, y => y.length > 3 && z.includes(y)]) for (const T of tools) {
        const i = SAY[T.id].data().findIndex(c => same(bare(c.zh)));
        if (i >= 0) { syG[T.id] = SAY[T.id].data()[i].th ? 'th-' + SAY[T.id].data()[i].th : 'all'; go(`/tool/${T.id}/${i}`); return; }
      }
      go('/tool/quotes/g-th-study');
    }, () => toast(t('ld_fail'), 'warn'));
  }
  // shared bits for Home + Me
  const ring = (pct, inner, cls = '') => { const r = 42, c = 2 * Math.PI * r; return `<div class="ring ${cls}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${r}" class="rt"/><circle cx="50" cy="50" r="${r}" class="rf" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.min(1, pct / 100))}"/></svg><div class="ri">${inner}</div></div>`; };
  const dayActive = d => { const r = S.days[d]; return !!r && (r.learned + r.reviewed + r.quiz) > 0; };
  // last 7 days as dots (today last)
  function weekDots() {
    const dn = t('dow'); let out = '';
    for (let i = -6; i <= 0; i++) { const d = new Date(); d.setDate(d.getDate() + i); const on = dayActive(dayStr(d)); out += `<span class="wd ${on ? 'on' : ''} ${i === 0 ? 'now' : ''}"><i>${on ? I('check', 'fill') : ''}</i><small>${dn[d.getDay()]}</small></span>`; }
    return out;
  }
  const lsKey = (lv, nn) => lv === 1 ? nn : lv + '-' + nn;
  /* lesson progress = the lesson's practice score (best / number of exercises, S.lessonBest / S.lessonTot).
     The next lesson opens at 80% or more. When a lesson (2+) opens for the first time, a 15-question review of the
     earlier lessons comes first (S.lrev); wrong answers are asked again at the end until they are all right. */
  const PASS = 0.8;
  const bookNo = x => x.no || x.n;
  const lessonObj = (lv, no) => ((LV[lv] || {}).lessons || []).find(x => bookNo(x) === no);
  function lessonState(lv, no) {
    const key = lsKey(lv, no), best = (S.lessonBest || {})[key], C = lv === CUR && LCONTENT ? LCONTENT[no] : null;
    const tot = (S.lessonTot || {})[key] || (C ? C.exercises.length : 0), noPractice = !!C && !C.exercises.length;
    const r = noPractice ? 1 : best == null ? 0 : tot ? Math.min(1, best / tot) : 1;
    return { pct: Math.round(r * 100), passed: r >= PASS, started: best != null };
  }
  const lessonDone = (lv, no) => lessonState(lv, no).passed;
  /* Free vs Jade+ (redeem code, see cloud.js). Free: all of HSK 1, lesson 1 of every other level, no Tools.
     Jade+: every lesson open (no 80% rule), the review can be skipped, Tools, own daily goals. */
  const PREM = () => !GUEST && !!window.HSKCloud && HSKCloud.premium().active;
  /* TEST PHASE (user 2026-12-11): JADE_LIVE (cloud.js) = false → every lock open and Jade+ hidden.
     Rules: project doc claude/access-rules.md. PREM() = Jade+ (look/status), ACC() = open or not. */
  const OPEN_ALL = !window.JADE_LIVE, JPLUS = !!window.JADE_LIVE;
  const ACC = () => OPEN_ALL || PREM();
  // why a lesson is closed: '' open · 'prem' needs Jade+ · 'score' previous lesson under 80%
  const lessonLock = (lv, no) => {
    if (ACC() || no <= 1) return '';
    if (lv >= 2) return 'prem';
    return lessonDone(lv, no - 1) || lessonState(lv, no).started ? '' : 'score';
  };
  const lessonOpen = (lv, no) => !lessonLock(lv, no);
  const lessonsDone = lv => ((LV[lv] || {}).lessons || []).filter(L => lessonDone(lv, bookNo(L))).length;
  // the lesson to continue with: the first one of the current level without a lesson score yet
  const nextLesson = lv => { const L = (LV[lv] || {}).lessons || []; return L.find(x => lessonOpen(lv, bookNo(x)) && !lessonDone(lv, bookNo(x))) || L[L.length - 1]; };
  // daily goals: words for everyone; Jade+ can add minutes of study, lessons finished and quizzes
  const PGOALS = { min: [0, 10, 20, 30, 60], les: [0, 1, 2, 3], quiz: [0, 1, 2, 3] };
  function goalParts() {
    const r = dayRec(), G = S.settings.goals || {};
    const out = [{ k: 'words', done: r.learned + r.reviewed, target: S.settings.dailyGoal }];
    if (ACC()) {
      if (G.min) out.push({ k: 'min', done: Math.floor((r.sec || 0) / 60), target: G.min });
      if (G.les) out.push({ k: 'les', done: r.lessons || 0, target: G.les });
      if (G.quiz) out.push({ k: 'quiz', done: r.quiz || 0, target: G.quiz });
    }
    return out;
  }
  const goalPct = () => { const P = goalParts(); return Math.round(P.reduce((a, g) => a + Math.min(1, g.done / g.target), 0) / P.length * 100); };
  // time spent studying today (lesson, flashcards, quiz, listening, writing — only while the app is on screen)
  let studyTick = 0;
  setInterval(() => {
    if (document.visibilityState !== 'visible' || !/^#\/(study|quiz|listen|write|placement|hsk\/\d+\/lesson\/|jade\/\d+\/)/.test(location.hash)) return;
    const r = dayRec(); r.sec = (r.sec || 0) + 15; if (++studyTick % 4 === 0) save();
  }, 15000);
  // today's goal ring + learn/review/quiz (shown on Me; Home has a one-line version)
  function todayCard() {
    const c = counts(), r = dayRec(), doneToday = r.learned + r.reviewed, goal = S.settings.dailyGoal;
    const P = goalParts(), pct = goalPct();
    const multi = P.length > 1 ? `<div class="goals">${P.map(g => `<div class="grow"><span>${t('g_' + g.k)}</span><span class="mini-prog"><i style="width:${Math.min(100, g.done / g.target * 100)}%"></i></span><b>${n(g.done)}/${n(g.target)}</b></div>`).join('')}</div>` : '';
    return `<div class="card today">
        <div class="today-top">${ring(pct, P.length > 1 ? `<b>${n(pct)}%</b>` : `<b>${n(doneToday)}</b><small>/ ${n(goal)}</small>`)}
          <div class="today-tx"><div class="section-t" style="margin:0">${t('today_goal')}</div><h3>${t('goal_title', { n: goal })}</h3>
            <a class="btn sm" href="#/study?mode=quest&${scQ()}">${doneToday ? t('continue') : t('start_today')} ${I('arrow_forward')}</a></div></div>
        ${multi}
        <div class="acts">
          <a href="#/study?mode=new&${scQ()}">${I('menu_book')}<span><b>${t('learn')}</b><small>${t('new_n', { n: c.fresh })}</small></span></a>
          <a href="#/study?mode=review&${scQ()}">${I('autorenew')}<span><b>${t('review')}</b><small>${c.due ? t('left_n', { n: c.due }) : t('none_yet')}</small></span></a>
          <a href="#/quiz?${scQ()}">${I('quiz')}<span><b>${t('quiz')}</b><small>${t('best_n', { n: S.quizBest, m: 10 })}</small></span></a>
        </div></div>`;
  }
  // free-trial reminders on Home: the last 3 days, and for two weeks after it ended (if no code was added)
  function trialBanner() {
    if (!JPLUS) return '';
    const P = PSTATE(); if (P.full) return fullHtml();
    if (!P.trialUntil || P.src === 'code') return '';
    const left = daysLeft(P.trialUntil), ended = P.trialUntil <= Date.now();
    if (!ended && left > 3) return '';
    if (ended && Date.now() - P.trialUntil > 14 * 864e5) return '';
    return `<a class="card jpcard ${ended ? 'off' : ''} mt" href="#/settings/premium"><span class="jpgem">${I('diamond', 'fill')}</span>
      <span class="tx"><b>${ended ? t('tr_ended') : t('tr_left', { n: left })}</b><small>${t('tr_sub')}</small></span>${I('chevron_right')}</a>`;
  }
  route('/', () => {
    // Home follows one course: the HSK book course only when it was used last and is open, else the Chinese course
    const homeHsk = S.lastCourse === 'hsk' && hskOpen();
    setScope(homeHsk ? S.curLv || 1 : 'jade');
    const c = counts(), r = dayRec(), lvc = LEVELS.find(x => x.lv === SC) || LEVELS[0];
    const doneToday = r.learned + r.reviewed, goal = S.settings.dailyGoal;
    const multiG = goalParts().length > 1, pct = multiG ? goalPct() : Math.min(100, Math.round(doneToday / goal * 100));
    const hr = new Date().getHours();
    const hello = t(hr < 12 ? 'hello_m' : hr < 17 ? 'hello_a' : 'hello_e');
    const name = shownName() ? esc(shownName()) : '';
    const NL = homeHsk ? nextLesson(SC) : null, nno = NL ? bookNo(NL) : 0, st = NL ? lessonState(SC, nno) : null;
    const useHsk = !!NL && homeHsk;
    const boxes = [];
    if (ACC()) boxes.push(`<a class="trow tinted peach" href="#/placement">${TWM('测')}<span class="bubble">${I('stairs')}</span><span class="ttx"><b>${t('pt_title')}</b><small>${t('home_pt_sub')}</small></span><span class="go">${I('arrow_forward')}</span></a>`);
    boxes.push(`<a class="trow tinted sky" href="#/guide">${TWM('导')}<span class="bubble">${I('explore')}</span><span class="ttx"><b>${t('guide_title')}</b><small>${t('guide_sub')}</small></span><span class="go">${I('arrow_forward')}</span></a>`);
    $app.innerHTML = `
      <div class="top">${brand()}
        <button class="iconbtn" data-act="theme" aria-label="${t('theme')}">${I(S.settings.theme === 'dark' ? 'light_mode' : 'dark_mode')}</button></div>
      <div class="hello"><div><div class="hello-s">${hello}</div><div class="hello-n">${name || t('hello_learner')}${PREM() ? '<span class="jpchip">Jade+</span>' : ''}</div></div>
        <div class="streakbadge" title="${t('days_streak')}">${I('local_fire_department', 'fill')}<b>${n(streak())}</b></div></div>
      ${trialBanner()}
      ${sayingCard()}
      <a class="card goalrow mt" href="#/study?mode=${c.due ? 'review' : 'quest'}&${scQ()}">${ring(pct, '', 'sm')}
        <span class="tx"><b>${t('today_goal')} · ${multiG ? n(pct) + '%' : n(doneToday) + '/' + n(goal)}</b><small>${c.due ? t('home_due', { n: c.due }) : t('home_no_due')}</small></span>
        <span class="playbtn">${I('play_arrow', 'fill')}</span></a>
      ${useHsk ? '' : jadeCont()}
      ${useHsk ? `<a class="card cont sm lvcard mt" href="#/hsk/${SC}/lesson/${nno}" style="--b:${lvc.color};--bd:${lvc.deep}">${LART(HSK_ART[SC])}
        <div class="cont-row"><div class="cont-main"><div class="cont-eb">HSK ${SC} · ${t('lesson_n', { n: nno })}</div>
          <div class="cont-zh zh">${esc(NL.zh)}</div>${S.settings.lang === 'zh' ? '' : `<div class="cont-tr">${esc(lessonName(NL))}</div>`}</div>
          <span class="cont-go">${I('play_arrow', 'fill')}</span></div>
        <div class="cont-prog"><div class="mini-prog"><i style="width:${st.pct}%"></i></div><span>${st.pct}%</span></div></a>` : ''}
      <div class="tgrid mt one">${boxes.join('')}</div>`;
  }, 'home');

  // Home "continue" for the Chinese course (the HSK 3.0 book course is students-only)
  // Home shows "continue" for one course only: the one the learner opened a lesson of last
  function lastCourse(c) { if (S.lastCourse !== c) { S.lastCourse = c; save(); } }
  function jadeCont() {
    // the level the learner is on: the highest one with a lesson opened (Level 1 for a newcomer)
    const seen = Object.keys(S.jadeSeen || {}).concat(Object.keys(S.jadeBest || {}));
    const lv = Math.max(1, ...JADE_LEVELS.filter(l => seen.some(c => c.startsWith('L' + l + '-'))));
    const D = jadeD(lv);
    if (!D) { if (jadeCont.ld !== lv) { jadeCont.ld = lv; loadScript('data/jade' + lv + '.js').then(() => { if (/^#\/?$/.test(location.hash || '#/')) render(); }, () => {}); } return ''; }
    const P = D.plan.filter(p => jLesson(D, p.code));
    const p = P.find(x => !jLocked(D, x.code) && !jState(x.code, jLesson(D, x.code)).passed) || P[P.length - 1];
    const L = jLesson(D, p.code), st = jState(p.code, L);
    return `<a class="card cont sm lvcard mt" href="#/jade/${lv}/${p.code}" style="${jcolCss(lv)}">${LART('l' + lv)}
        <div class="cont-row"><div class="cont-main"><div class="cont-eb">${t('jd_title')} · ${p.test ? t('jd_test') : p.review ? t('jd_review') : t('lesson_n', { n: +p.code.slice(3) })}</div>
          <div class="cont-zh zh">${esc(p.zh)}</div>${S.settings.lang === 'zh' ? '' : `<div class="cont-tr">${esc(p.my)}</div>`}</div>
          <span class="cont-go">${I('play_arrow', 'fill')}</span></div>
        <div class="cont-prog"><div class="mini-prog"><i style="width:${st.pct}%"></i></div><span>${st.pct}%</span></div></a>`;
  }

  /* ================= LEARN: HSK 1–9 book panels ================= */
  // colours follow the HSK 3.0 《新HSK教程》 covers (FLTRP, 2026): 1 red, 2 yellow, 3 orange, 4 green, 5 purple, 6 blue.
  // Levels 7–9 are skill volumes without one cover colour, so they use deep slate tones.
  // HSK 4–6 come in two books each (A/B); Learn shows each as one level, "HSK 4 (A+B)" — the lesson list still marks where B starts.
  const LEVELS = [
    { lv: 1, id: '1', n: 300, color: '#D24A40', deep: '#A8322E', ch: '一' },
    { lv: 2, id: '2', n: 200, color: '#E2B612', deep: '#B88F06', ch: '二' },
    { lv: 3, id: '3', n: 500, color: '#EC8540', deep: '#C9611E', ch: '三' },
    { lv: 4, id: '4', ab: true, n: 1000, color: '#8DBE45', deep: '#1F8E44', ch: '四' },
    { lv: 5, id: '5', ab: true, n: 1600, color: '#B65597', deep: '#7E3C8C', ch: '五' },
    { lv: 6, id: '6', ab: true, n: 1800, color: '#1E9AD3', deep: '#1D4C6F', ch: '六' },
    { lv: 7, id: '7', n: 5600, color: '#56617A', deep: '#3A4357', ch: '七' },
    { lv: 8, id: '8', n: 5600, color: '#474E66', deep: '#2E3346', ch: '八' },
    { lv: 9, id: '9', n: 5600, color: '#383A4F', deep: '#222333', ch: '九' },
  ];
  // our own course: one colour per level, the same as the printed coursebooks (project doc book-cover.md): [deep, main, light, pale]
  const JCOL = [['#155A43', '#1F7A57', '#BFE2CF', '#DCEFE4'], ['#005385', '#006CA9', '#B3D6F4', '#D6E7F7'], ['#823126', '#A54436', '#F9C6BB', '#FCDFD9'],
    ['#5C3E78', '#785399', '#DECBEC', '#ECE2F3'], ['#6A4300', '#895900', '#ECCCA7', '#F5E2CE'], ['#005869', '#007387', '#A5DBE3', '#CFEAEE'],
    ['#842A4D', '#A93B65', '#F8C4D2', '#FBDEE6'], ['#5D3A25', '#70462D', '#E6CDBF', '#F0E3DC'], ['#3E454E', '#4E5560', '#CED2D7', '#E3E5E8']];
  const jcolCss = lv => `--b:${JCOL[lv - 1][1]};--bd:${JCOL[lv - 1][0]}`;
  // inside a level the whole page takes its colour (style.css, html[data-jlv])
  function jadeTheme(path) {
    const m = path.match(/^\/jade\/([1-9])(\/|$)/), el = document.documentElement;
    if (!m) { if (el.dataset.jlv) { delete el.dataset.jlv; ['deep', 'main', 'light', 'pale'].forEach(k => el.style.removeProperty('--lv-' + k)); } return; }
    if (el.dataset.jlv === m[1]) return;
    el.dataset.jlv = m[1];
    ['deep', 'main', 'light', 'pale'].forEach((k, i) => el.style.setProperty('--lv-' + k, JCOL[m[1] - 1][i]));
  }
  // levels that have content in the app (HSK 2: lessons only, filled step by step)
  const READY = Object.fromEntries(dataLevels().map(k => [k, true]));
  const lvDone = lv => (LEVEL_INFO[lv] || {}).ready || 0;
  const lvTotal = lv => (LEVEL_INFO[lv] || {}).total || 15;
  // HSK 4–6: one level of data, two books (A = first half of the lessons, B = second half)
  const volRange = (lv, vol) => { const T = lvTotal(lv), h = Math.ceil(T / 2); return vol === 'B' ? [h + 1, T] : [1, h]; };
  const lvReady = L => !!READY[L.lv];
  const lvHref = L => '#/hsk/' + L.lv;
  // level name: "4 (A+B)" for the two-book levels
  const lvName = L => L.ab ? `${L.id} (A+B)` : L.id;
  // under the level name, always in English: syllabus new-word count (HSK 7–9 share one list) + the book's lesson total if known
  const lvInfo = L => { const T = (LEVEL_INFO[L.lv] || {}).total; return `${L.n.toLocaleString('en')} words` + (T ? ` · ${T} lessons` : ''); };
  // book audio/video: a level can be in the app before its media exists (HSK_LEVELS[lv].audio === false) — then no play buttons
  const hasAudio = () => (LEVEL_INFO[CUR] || {}).audio !== false;
  // HSK 3.0 (book) course: for our classroom students only. Until class codes exist, only the admin opens it —
  // the flag is set on a device once the admin page loads the code list (the Firestore rules let only the admin do that).
  const hskOpen = () => { if (OPEN_ALL) return true; try { return localStorage.getItem('hskmm.hskopen') === '1'; } catch (e) { return false; } };
  route('/learn', () => {
    setScope(1);
    const row = (href, act, ch, b, bd, title, sub, locked) => `<a class="lvrow crsrow ${locked ? 'locked' : ''}" ${href ? `href="${href}"` : `data-act="${act}"`} style="--b:${b};--bd:${bd}">
        ${WM(ch === '书' ? '~hsk' : ch)}${ch === '学' ? CLOGO(0) : `<span class="lvnum zh">${ch}</span>`}
        <span class="lvtx"><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}</span><span class="go">${I(locked ? 'lock' : 'arrow_forward')}</span></a>`;
    const open = hskOpen();
    $app.innerHTML = `
      <div class="page-title"><h1>${t('crs_title')}</h1></div>
      <p class="muted" style="margin:-8px 2px 16px">${t('crs_sub')}</p>
      <div class="lvlist">
        ${row('#/jade', '', '学', '#2f9a70', '#17664a', t('jd_title'), '', false)}
        ${row(open ? '#/hsk' : '', 'hsk_locked', '书', '#8a6a3c', '#5e4524', t('crs_hsk'), t(open ? 'crs_hsk_sub' : 'hsk_students_only'), !open)}
      </div>`;
  }, 'learn');
  route('/jade', () => {
    const lvRow = L => { const ok = JADE_LEVELS.includes(L.lv);
      return `<a class="lvrow ${ok ? '' : 'locked'}" ${ok ? `href="#/jade/${L.lv}"` : 'data-act="soon"'} style="${jcolCss(L.lv)}">
        ${WM(L.ch)}${CLOGO(L.lv)}
        <span class="lvtx"><b>${t('jd_level', { n: L.lv })}${ok ? '' : ` <span class="tag soon">${t('coming_soon')}</span>`}</b><span>${L.n.toLocaleString('en')} words · ${[20, 20, 20, 40, 40, 40, 50, 50, 50][L.lv - 1]} lessons</span></span>
        <span class="go">${I(ok ? 'arrow_forward' : 'lock')}</span></a>`; };
    const seen = new Set(), lv = LEVELS.filter(L => !seen.has(L.lv) && seen.add(L.lv));
    $app.innerHTML = `${header(t('jd_title'), '#/learn')}
      <div class="lvlist">${lv.map(lvRow).join('')}</div>`;
  }, 'learn');
  route('/hsk', () => {
    if (!hskOpen()) { toast(t('hsk_students_only'), 'lock'); return goReplace('/learn'); }
    setScope(1);
    const book = L => {
      const ready = lvReady(L);
      return `<a class="book ${ready ? '' : 'locked'}" ${ready ? `href="${lvHref(L)}"` : `data-act="soon"`} style="--b:${L.color};--bd:${L.deep}">
        <span class="book-tab">${ready ? I('folder_open', 'fill') : I('lock')}</span>
        ${WM('~h' + L.lv)}
        <span class="book-hsk">HSK</span><span class="book-lv">${L.id}${L.ab ? '<small>A+B</small>' : ''}</span>
        <span class="book-sub">${lvInfo(L)}</span>
        ${ready ? '' : `<span class="book-meta">${t('coming_soon')}</span>`}
      </a>`;
    };
    const view = S.settings.learnView === 'grid' ? 'grid' : 'list';
    const lvRow = L => {
      const ready = lvReady(L);
      return `<a class="lvrow ${ready ? '' : 'locked'}" ${ready ? `href="${lvHref(L)}"` : 'data-act="soon"'} style="--b:${L.color};--bd:${L.deep}">
        ${WM('~h' + L.lv)}
        <span class="lvnum zh">${L.ch}</span>
        <span class="lvtx"><b>HSK ${lvName(L)}${ready ? '' : ` <span class="tag soon">${t('coming_soon')}</span>`}</b><span>${lvInfo(L)}</span></span>
        <span class="go">${I(ready && !(GUEST && !OPEN_ALL && L.lv !== 1) ? 'arrow_forward' : 'lock')}</span></a>`;
    };
    const groups = [['band_found', 'band_found_sub', [0, 1, 2]], ['band_mid', 'band_mid_sub', [3, 4, 5]], ['band_adv', 'band_adv_sub', [6, 7, 8]]];
    $app.innerHTML = `
      ${header(t('crs_hsk'), '#/learn')}
      <div class="page-title title-row"><div><div class="eyebrow">《新HSK教程》</div><h1>${t('levels_title')}</h1></div>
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
        ${header(t('pt_title'), '#/')}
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
        ${header(t('pt_qn', { a: pt.i + 1, b: total }), '#/', `<button class="iconbtn" data-act="ptquit" aria-label="${t('pt_quit')}">${I('close')}</button>`)}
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
      ${header(t('pt_title'), '#/')}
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
  }, 'home');

  /* ================= HSK 1 folder (course modules) ================= */
  // a level's folder: its lessons plus word tools that only use that level's words
  const LV_HERO = { 1: '你好，汉语！', 2: '一起去旅游吧！', 3: '想吃什么就点什么', 4: '我们来中国学习了' };
  const LV_BOOKN = { 2: 210, 3: 488 };
  const LV_VOLS = lv => (LEVELS.find(x => x.lv === lv) || {}).ab ? [{ vol: 'A', id: lv + 'A' }, { vol: 'B', id: lv + 'B' }] : [];
  route('/hsk/:lv', (lv) => {
    if (!READY[+lv]) return go('/hsk');
    setLevel(lv); setScope(lv); S.curLv = SC; save();
    const c = counts(), seen = c.known + c.learning, L = LEVELS.find(x => x.lv === SC);
    const row = (href, tint, icon, ch, title, sub, extra = '') => `<a class="card row-link tinted ${tint}" href="${href}">${WM(ch)}<div class="bubble">${I(icon)}</div><div class="tx"><b>${title}</b><span>${sub}</span>${extra}</div>${go_}</a>`;
    const saved = S.saved.filter(k => BY_KEY[k] && BY_KEY[k].lv === SC).length;
    const total = lvTotal(SC);
    const pl = SC >= 2 && !ACC() && !GUEST, pr = (html, on) => on && pl ? html.replace('<a class="card row-link', '<a class="card row-link plocked').replace(go_, `<span class="crown">${I('workspace_premium', 'fill')}</span>`) : html;
    $app.innerHTML = `
      ${header('HSK ' + SC, '#/hsk')}
      <div class="card hero-book lvcard" style="${lvColor()}">${LART(HSK_ART[SC])}
        <div style="font-size:12px;opacity:.85;letter-spacing:.1em;font-weight:800">HSK ${SC} · 2025 SYLLABUS</div>
        <div class="zh" style="font-size:28px;line-height:1.35;font-weight:900;margin:6px 0">${LV_HERO[SC] || ''}</div>
        <div>${SC === 1 ? t('course_meta', { a: WORDS.length, b: WORDS.length * 2 }) : t('h2_meta', { n: LV_BOOKN[SC] || WORDS.length, l: lvTotal(SC) })}</div>
      </div>
      <div class="section-t">${t('modules')}</div>
      <div class="list">
        ${row('#/hsk/' + SC + '/lessons', SC === 1 ? 'rose' : 'butter', 'menu_book', '~steps', t('lessons_title'), t('lessons_row_sub', { a: lvDone(SC), b: total }))}
        ${pr(row('#/hsk/' + SC + '/cards', 'lav', 'style', '~fans', t('fc'), t('fc_sub', { a: seen, b: WORDS.length }), `<div class="mini-prog"><i style="width:${seen / Math.max(1, WORDS.length) * 100}%"></i></div>`), true)}
        ${row('#/study?mode=review&sc=' + SC, 'peach', 'autorenew', '~wheel', t('rev_title'), c.due ? t('rev_sub_n', { n: c.due }) : t('rev_sub_0'))}
        ${pr(row('#/quiz?sc=' + SC, 'mint', 'quiz', '~lantern', t('quiz_title'), t('quiz_sub')), true)}
        ${pr(row('#/write?sc=' + SC, 'rose', 'draw', '~rack', t('write_title'), t('write_sub2')), true)}
        ${pr(row('#/hsk/' + SC + '/words', 'sky', 'list_alt', '~hawthorn', t('list_title'), t('list_sub2', { n: WORDS.length, l: LESSONS.length })), true)}
        ${pr(row('#/saved?sc=' + SC, 'butter', 'bookmark', '~pouch', t('saved_title'), t('saved_sub', { n: saved })), true)}
      </div>
      ${SC > 1 && LESSONS.length < total ? `<div class="card tinted peach mt" style="font-size:14px">${WM('新')}<span class="muted">${t('lv_growing', { a: LESSONS.length, b: total })}</span></div>` : ''}`;
  }, 'learn');

  /* ---------- lessons ---------- */
  const lessonName = L => S.settings.lang === 'zh' ? L.zh : S.settings.lang === 'en' ? L.en : L.my;
  const lessonLabel = L => (SCALL() ? 'HSK ' + (L.lv || 1) + ' · ' : '') + t('lesson_n', { n: L.no || L.n });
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
        <a class="card tile tinted lav" href="#/study?mode=random&fresh=1&${scQ()}">${WM('~pinwheel')}<div class="bubble">${I('shuffle')}</div><b>${t('random_words')}</b><span class="sub">${t('random_sub')}</span></a>
        <a class="card tile tinted sky" href="#/study?mode=az&fresh=1&${scQ()}">${WM('序')}<div class="bubble">${I('sort_by_alpha')}</div><b>${t('az_order')}</b><span class="sub">${t('az_sub', { a: az + 1, b: Math.min(az + 20, WORDS.length) })}</span></a>
      </div>
      <div class="section-t">${t('by_lesson')}</div>
      <div class="muted" style="font-size:13.5px;margin:-6px 2px 10px">${t('by_lesson_sub', { lv: String(SC) })}</div>
      <div class="card lessonlist">${LESSONS.map(lessonRow).join('')}</div>`;
  }, 'learn');

  // words answered wrong and not remembered yet, the hardest first (all courses)
  const weakWords = () => Object.keys(S.cards).map(k => [BY_KEY[k], S.cards[k]]).filter(([w, c]) => w && c.wrong > 0 && c.box < KNOWN_BOX).sort((a, b) => (b[1].wrong - b[1].right / 2) - (a[1].wrong - a[1].right / 2) || (b[1].last || '').localeCompare(a[1].last || '')).map(x => x[0]);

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
    else if (mode === 'weak') ids = weakWords().slice(0, 20).map(w => w.id);
    else if (mode === 'saved') ids = WORDS.filter(w => S.saved.includes(wk(w))).map(w => w.id);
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
    const saved = S.saved.includes(wk(w));
    const pct = s.total ? Math.round(s.done / s.total * 100) : 0;
    const titles = { weak: 'mw_t', quest: 's_quest', new: 's_new', review: 's_review', saved: 's_saved', random: 'random_words', az: 'az_order' };
    const sL = LESSONS.find(x => x.n === s.l);
    const ttl = s.mode === 'lesson' ? (sL ? (!SCALL() && SC > 1 ? 'HSK ' + SC + ' · ' : '') + lessonLabel(sL) : '') : t(titles[s.mode] || 'fc');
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
    if (!s.flipped && S.settings.autoplay) speak(w.hz, 1, w.py);
  }
  const STAR = w => w && w.extra ? `<sup class="star" title="${t('extra_word_sub', { lv: String(w.lv || 1) })}">*</sup>` : '';
  function frontHtml(w) {
    return `<div class="card fc" data-act="flip">${WM('云')}
      <span class="tag no">${esc(wPlace(w))}</span>
      <div class="big">${esc(w.hz)}${STAR(w)}</div>${pyHtml(w)}
      <button class="round" data-act="speak" data-text="${esc(w.hz)}" data-who="${esc(w.py)}" aria-label="audio">${I('volume_up')}</button>
      <a class="pill mt" href="#/write/${w.id}" data-stop="1">${I('draw')} ${t('write_it').replace('✎ ', '')}</a>
    </div>`;
  }
  function backHtml(w) {
    return `<div class="card fc back">
      <div class="head"><div class="hz">${esc(w.hz)}${STAR(w)}</div>
        <div style="flex:1"><div style="font-size:18px">${esc(w.py)}</div><div class="muted" style="font-size:12px">${[w.posMy, w.pos !== w.posMy ? w.pos : ''].filter(Boolean).map(esc).join(' · ')}</div></div>
        <button class="round sm" data-act="speak" data-text="${esc(w.hz)}" data-who="${esc(w.py)}">${I('volume_up')}</button></div>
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
      ${header(t('done'), SCALL() ? '#/explore' : '#/hsk/' + SC + '/cards')}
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
        <span class="mid"><span class="py">${esc(w.py)}${showLevel ? ` · <span class="lvtag">${w.real ? t('jd_real_tag') : w.jade ? t('jd_title') + ' ' + t('jd_level', { n: w.lv }) : 'HSK ' + (w.level || w.lv)}</span>` : ''}</span><div class="mm">${esc(w.my)}</div><div class="en">${esc(w.en)}</div></span>
        ${w.lessons ? `<span class="lnums" title="${t('lesson_n', { n: w.lessons.join(', ') })}">${w.lessons.map(x => `<i>${n(x)}</i>`).join('')}</span>` : ''}${w.extra ? `<span class="xbadge" title="${t('extra_word_sub', { lv: String(w.lv) })}">${t('extra_word')}</span>` : ''}
        <span class="dot ${status(w.id)}"></span></a>`).join('') : `<div class="empty">${emptyMsg}</div>`}
    </div></div>`;
  // Search box: typing only refreshes the results under it (#sres) — the input itself is never re-created, so the
  // phone/PC keyboard stays open and IME typing (Chinese pinyin, Burmese) is not broken. While an IME is still
  // composing (pinyin letters not yet turned into 汉字) nothing is searched.
  function bindSearch(id, setter, results) {
    const inp = document.getElementById(id), out = document.getElementById('sres');
    let composing = false, tm = 0;
    const run = () => { clearTimeout(tm); tm = setTimeout(() => { setter(inp.value); out.innerHTML = results(); }, 120); };
    inp.addEventListener('compositionstart', () => { composing = true; });
    inp.addEventListener('compositionend', () => { composing = false; run(); });
    inp.addEventListener('input', e => { if (composing || e.isComposing) return; run(); });
  }
  // HSK 1 word list with filters: a–z / by lesson / learned / new
  route('/hsk/:lv/words', (lv, q) => {
    setScope(lv);
    const f = ['az', 'lesson', 'learned', 'new'].includes(q.f) ? q.f : 'az';
    const l = +q.l || (LESSONS[0] || {}).n;
    const draw = () => {
      const results = () => {
        const query = listQuery.trim().toLowerCase();
        let list = WORDS;
        if (f === 'lesson') list = (LESSONS.find(x => x.n === l) || LESSONS[0]).ids.map(id => BY_ID[id]);
        if (f === 'learned') list = WORDS.filter(w => status(w.id) !== 'new');
        if (f === 'new') list = WORDS.filter(w => status(w.id) === 'new');
        list = list.filter(w => matchQ(w, query));
        return `<div class="muted" style="font-size:12.5px;margin:8px 4px">${t('n_words', { n: list.length })}</div>${wordRows(list, t('not_found'), false)}`;
      };
      const fl = k => `<a class="chip ${f === k ? 'on' : ''}" href="#/hsk/${SC}/words?f=${k}${k === 'lesson' ? '&l=' + l : ''}">${t('wf_' + k)}</a>`;
      $app.innerHTML = `
        ${header(t('list_title') + ' · HSK ' + SC, scBack())}
        <div class="searchbox">${I('search')}<input class="search" id="q" placeholder="${t('search_ph')}" value="${esc(listQuery)}" autocomplete="off"></div>
        ${dropdown('wfilter', ['az', 'lesson', 'learned', 'new'].map(k => [k, t('wf_' + k)]), f)}
        ${f === 'lesson' ? lessonChips('wlesson', l) : ''}
        <div id="sres">${results()}</div>`;
      bindSearch('q', v => { listQuery = v; }, results);
    };
    draw();
  }, 'learn');
  // Dictionary: every word of every level in one place
  route('/dict', () => {
    const draw = () => {
      const results = () => {
        const query = dictQuery.trim().toLowerCase();
        const list = DICT.filter(w => (!dictLevel || w.level === dictLevel) && matchQ(w, query));
        return `<div class="muted" style="font-size:12.5px;margin:8px 4px">${t('n_words', { n: list.length })}</div>${wordRows(list.slice(0, 400), t('not_found'), true)}`;
      };
      const lv = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
      $app.innerHTML = `
        ${header(t('dict'), '#/')}
        <div class="card lvcard" style="margin-bottom:14px;--b:#1F7A57;--bd:#155A43">${LART('jade')}<div style="font-weight:800;font-size:18px">${t('dict_all')}</div><div class="sub" style="font-size:13.5px">${t('dict_all_sub', { n: DICT.length })}</div></div>
        <div class="searchbox">${I('search')}<input class="search" id="dq" placeholder="${t('search_ph')}" value="${esc(dictQuery)}" autocomplete="off"></div>
        ${dropdown('dlevel', lv.map(k => [k, k ? 'HSK ' + k : t('f_all'), !(!k || DICT.some(w => w.level === k))]), dictLevel)}
        <div id="sres">${results()}</div>`;
      bindSearch('dq', v => { dictQuery = v; }, results);
    };
    draw();
  }, 'explore');
  route('/words', () => go('/dict'), null);
  // saved things by kind: words, then every tool that has a bookmark button. #/saved?sc=N (from a course page) = only that level's words
  const MARK_TOOLS = ['idioms', 'sayings', 'quotes', 'slang', 'poems', 'twisters', 'measure', 'polyphone', 'redup', 'jinfan', 'radicals'];
  const markRow = ([k, v]) => { const c = k.indexOf(':'); return `<a class="wrow" href="#/tool/${k.slice(0, c)}/${k.slice(c + 1).split('/').map(x => /%[0-9A-F]{2}/i.test(x) ? x : encodeURIComponent(x)).join('/')}"><span class="mid"><span class="mkz zh">${esc(v[1])}</span><span class="py">${esc(v[2])}</span><div class="mm">${esc(v[3])}</div></span></a>`; };
  const savedWords = () => S.saved.map(k => BY_KEY[k]).filter(Boolean).reverse();
  route('/saved', (q) => {
    if (q.sc) setScope(q.sc);
    if (SC !== 'all') {
      const list = S.saved.map(k => BY_KEY[k]).filter(w => w && (SC === 'jade' ? w.jade : w.lv === SC && !w.jade));
      $app.innerHTML = `${header(t('saved_title') + scTitle(), scBack())}<div class="muted" style="font-size:12.5px;margin:0 4px 8px">${t('n_words', { n: list.length })}</div>${wordRows(list, t('save_hint', { i: I('bookmark', 'inl') }), false)}`;
      return;
    }
    const words = savedWords(), name = id => { const T = (window.HSK_TOOLS || []).find(x => x.id === id); return T ? toolName(T) : id; };
    const G = [['words', t('sv_words'), words.length, () => wordRows(words, '', true)]].concat(MARK_TOOLS.map(id => { const L = marksOf(id); return [id, name(id), L.length, () => `<div class="card" style="padding:4px 14px"><div class="words">${L.map(markRow).join('')}</div></div>`]; }))
      .filter(g => g[2] || ['words', 'idioms', 'sayings', 'quotes'].includes(g[0]));
    const cur = G.some(g => g[0] === q.c) ? q.c : 'all', all = G.reduce((a, g) => a + g[2], 0);
    const chip = (id, nm, c) => `<a class="chip ${cur === id ? 'on' : ''}" href="#/saved?sc=all&c=${id}" data-act="svcat">${nm} <b>${n(c)}</b></a>`;
    const show = G.filter(g => g[2] && (cur === 'all' || cur === g[0]));
    $app.innerHTML = `${header(t('sv_title'), '#/explore')}
      <div class="chips svchips">${chip('all', t('f_all'), all)}${G.map(g => chip(g[0], g[0] === 'words' ? g[1] : `<span class="zh">${esc((window.HSK_TOOLS.find(T => T.id === g[0]) || {}).zh || g[0])}</span>`, g[2])).join('')}</div>
      ${show.map(g => `${cur === 'all' ? `<div class="section-t cysec">${g[1]} · ${n(g[2])}</div>` : '<div style="height:12px"></div>'}${g[3]()}`).join('') || `<div class="card empty mt">${t('sv_none', { i: I('bookmark', 'inl') })}</div>`}`;
  }, 'learn');

  /* ================= WORD DETAIL ================= */
  route('/word/:id', (id) => {
    const w = BY_ID[id]; if (!w) return go('/dict');
    const LW = w.real ? JADE_ALL.filter(x => x.real) : w.jade ? JW[w.lv] : LV[w.lv].words, wi = LW.indexOf(w);
    const saved = S.saved.includes(wk(w)), st = status(w.id);
    $app.innerHTML = `
      ${header(`${esc(wPlace(w))}${w.real ? ` <span class="xbadge">${t('jd_real_tag')}</span>` : ''}${w.extra ? ` <span class="xbadge">${t('extra_word')}</span>` : ''}`, '#/hsk/' + w.lv + '/words', `<button class="iconbtn ${saved ? 'on' : ''}" data-act="save" data-id="${w.id}">${I('bookmark', saved ? 'fill' : '')}</button>`)}
      ${w.warn ? `<div class="tip warn mt">${I('error')}<span>${t('jd_rude')}</span></div>` : ''}
      ${backHtml(w)}
      <div class="grid2 mt"><a class="btn ghost" href="#/write/${w.id}">${I('draw')} ${t('write_btn').replace('✎ ', '')}</a><button class="btn ghost" data-act="speak" data-text="${esc(w.hz)}" data-who="${esc(w.py)}">${I('volume_up')} ${t('listen_btn').replace('🔊 ', '')}</button></div>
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
    // came here through the lesson path (text → flashcards → quiz): the result screen offers "next" to the grammar part
    quizFlow = q && q.l && !SCALL() ? { lv: +SC, n: +SC === 1 ? +q.l : +q.l % 100 } : null;
    const c = counts();
    const pools = [['all', WORDS.length], ['seen', c.known + c.learning], ['saved', S.saved.length]].concat(SC === 'jade' ? [] : [['lesson', null]]);
    $app.innerHTML = `
      ${header(t('quiz') + scTitle(), scBack())}
      <div class="card"><div style="display:flex;justify-content:space-between;align-items:center">
        <div><div class="section-t" style="margin:0">${t('ink')}</div><div style="font-size:26px;font-weight:800">${n(S.xp)}</div></div>
        <div class="center"><div class="section-t" style="margin:0">${t('best')}</div><div style="font-size:26px;font-weight:800">${n(S.quizBest)}/${n(10)}</div></div></div></div>
      ${quizPool === 'lesson' ? `<div class="card tinted mint mt" style="font-size:14px">${I('checklist')} ${t('q_lesson_all')}</div>` : `<div class="section-t">${t('q_types')}</div>
      <div class="checks">${QTYPES.map(k => `<label class="check ${quizTypes.includes(k) ? 'on' : ''}" data-act="qtype" data-k="${k}">${I(quizTypes.includes(k) ? 'check_circle' : 'radio_button_unchecked', quizTypes.includes(k) ? 'fill' : '')}<span><b>${t('q_' + k)}</b><br><span class="muted" style="font-size:12.5px">${t('qs_' + k)}</span></span></label>`).join('')}</div>`}
      <div class="section-t">${t('q_pool')}</div>
      ${dropdown('qpool', pools.map(([k, c2]) => [k, (k === 'all' ? (SCALL() ? t('pool_all_any') : t('pool_all', { lv: String(SC) })) : t('pool_' + k)) + (c2 == null ? '' : ` (${n(c2)})`)]), quizPool)}
      ${quizPool === 'lesson' ? lessonChips('qlesson', quizLesson) : ''}
      <button class="btn block mt" data-act="qstart">${t('q_start')}</button>`;
  }, 'learn');
  function poolIds() {
    if (quizPool === 'lesson') return (LESSONS.find(x => x.n === quizLesson) || LESSONS[0]).ids.slice();
    if (quizPool === 'seen') { const ids = WORDS.filter(w => card(w.id)).map(w => w.id); if (ids.length >= 4) return ids; toast(t('pool_few_seen'), 'warn'); }
    if (quizPool === 'saved') { const sv = S.saved.map(k => BY_KEY[k]).filter(Boolean).map(w => w.id); if (sv.length >= 4) return sv; toast(t('pool_few_saved'), 'warn'); }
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
  let quizFlow = null;
  function startQuiz(types) {
    types = types || quizTypes;
    if (!types.length) { toast(t('pick_type'), 'warn'); return; }
    lastTypes = types;
    const ids = shuffle(poolIds()).slice(0, 10);
    quiz = { qs: ids.map(id => makeQuestion(id, types[Math.floor(Math.random() * types.length)])), i: 0, score: 0, answered: false, wrong: [] };
    runQuiz();
  }
  // "try again" starts from the run page itself: the hash does not change, so draw directly
  function runQuiz() { if (location.hash === '#/quiz/run') render(); else go('/quiz/run'); }
  route('/quiz/run', () => { if (!quiz) return go('/quiz'); drawQ(); }, null);
  function drawQ(picked) {
    const qz = quiz;
    if (qz.i >= qz.qs.length) {
      // review: a new round with the questions answered wrong in the last round, until every one is right
      if (qz.rev && qz.redo && qz.redo.length) { qz.qs = qz.qs.concat(shuffle(qz.redo).map(x => makeQuestion(x.id, x.type))); qz.redo = []; qz.fixing = true; }
      else return drawQuizEnd();
    }
    const q = qz.qs[qz.i], w = q.w;
    let prompt = '', body = '';
    if (q.type === 'meaning' || q.type === 'pinyin' || q.type === 'type') {
      prompt = `<div class="big">${esc(w.hz)}${STAR(w)}</div>${q.type === 'meaning' && S.settings.showPinyin ? `<div class="muted">${esc(w.py)}</div>` : ''}${q.type === 'type' ? `<div class="muted">${esc(w.my)}</div>` : ''}<div class="mt"><button class="round sm" data-act="speak" data-text="${esc(w.hz)}" data-who="${esc(w.py)}">${I('volume_up')}</button></div>`;
    } else if (q.type === 'reverse') prompt = `<div class="mmq">${esc(meaning(w))}</div>`;
    else if (q.type === 'listen') prompt = `<button class="round" data-act="speak" data-text="${esc(w.hz)}" data-who="${esc(w.py)}" style="width:84px;height:84px">${I('volume_up')}</button><div class="muted mt">${t('replay_hint')}</div>`;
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
      ${header(`${qz.rev ? t('rv_title') : t('quiz')} <span class="muted" style="font-weight:500">${qz.rev && qz.i >= qz.firstN ? t('rv_fix') : n(qz.i + 1) + '/' + n(qz.qs.length)}</span>`, qz.rev ? '#/hsk/' + CUR + '/lessons' : '#/quiz')}
      <div class="toprog"><i style="width:${qz.rev && qz.i >= qz.firstN ? 100 : qz.i / qz.qs.length * 100}%"></i></div>
      ${qz.rev && qz.i >= qz.firstN && !qz.answered && qz.i === qz.firstN ? `<div class="fixnote">${I('replay')} ${t('rv_fix_tx')}</div>` : ''}
      <div class="card q-prompt">${WM('考')}<div class="lab">${t('l_' + q.type)}</div>${prompt}</div>${body}${fb}`;
    if (!qz.answered && q.type === 'listen') setTimeout(() => speak(w.hz, 1, w.py), 250);
    const ti = document.getElementById('typein');
    if (ti && !qz.answered) { ti.focus(); ti.addEventListener('keydown', e => { if (e.key === 'Enter') answerQ(ti.value); }); }
  }
  function answerQ(val) {
    const qz = quiz, q = qz.qs[qz.i];
    if (qz.answered) return;
    let ok;
    if (q.type === 'type') { qz.typed = val; ok = plain(val) === q.answer && q.answer.length > 0; } else ok = +val === q.answer;
    qz.answered = true; qz.lastOk = ok;
    const first = !qz.rev || qz.i < qz.firstN;
    if (ok && first) qz.score++; else if (!ok && first) qz.wrong.push(q.w.id);
    if (!ok && qz.rev) (qz.redo = qz.redo || []).push({ id: q.w.id, type: q.type });
    { const qc = card(q.w.id); if (!ok && qc) { qc.due = today(); qc.box = Math.min(qc.box, 1); save(); } }
    if (ok) speak(q.w.hz, 1, q.w.py);
    drawQ(q.type === 'type' ? null : +val);
  }
  // result buttons. Lesson path: full marks → next + home; half or more → again + next + home; under half → again + home.
  // Anywhere else (level page, Tools): again + home.
  function quizEndBtns(qz) {
    const tot = qz.qs.length, F = quizFlow;
    const home = `<a class="btn ghost" href="#/">${I('home')} ${t('to_home')}</a>`, again = cls => `<button class="btn ${cls}" data-act="qstart" data-again="1">${I('replay')} ${t('again')}</button>`;
    if (!F) return `<div class="grid2 mt">${home}${again('')}</div>`;
    const next = `<a class="btn block mt" href="#/hsk/${F.lv}/lesson/${F.n}/grammar" data-replace="1">${t('q_go_next')} · ${partLabel('grammar')} ${I('arrow_forward')}</a>`;
    if (qz.score >= tot) return next + `<div class="mt">${home.replace('btn ghost', 'btn ghost block')}</div>`;
    if (qz.score * 2 >= tot) return next + `<div class="grid2 mt">${home}${again('ghost')}</div>`;
    return `<div class="grid2 mt">${home}${again('')}</div>`;
  }
  function drawQuizEnd() {
    const qz = quiz, xp = qz.score * 10;
    S.xp += xp; dayRec().quiz++;
    if (qz.rev) { S.lrev = S.lrev || {}; S.lrev[qz.rev.key] = Date.now(); } else if (qz.score > S.quizBest) S.quizBest = qz.score;
    save();
    $app.innerHTML = `
      ${header(t('result'), '#/quiz')}
      <div class="card score"><div class="num">${n(qz.score)}<span class="muted" style="font-size:28px">/${n(qz.rev ? qz.firstN : qz.qs.length)}</span></div><div class="muted">+${n(xp)} ${t('ink')}</div></div>
      ${qz.wrong.length ? `<div class="section-t">${t('wrong_words')}</div>
        <div class="card" style="padding:4px 14px"><div class="words">${qz.wrong.map(id => { const w = BY_ID[id]; return `<a class="wrow" href="#/word/${id}"><span class="hz">${esc(w.hz)}</span><span class="mid"><span class="py">${esc(w.py)}</span><div class="mm">${esc(w.my)}</div></span></a>`; }).join('')}</div></div>` : ''}
      ${qz.rev ? `<a class="btn block mt" href="${qz.rev.href}" data-replace="1">${I('arrow_forward')} ${t('rv_next')}</a>`
        : quizEndBtns(qz)}`;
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
        const ok = !!LCONTENT[L.n], lk = ok ? lessonLock(CUR, L.n) : '', open = ok && !lk, st = ok ? lessonState(CUR, L.n) : null;
        return `${vh ? `<div class="section-h" style="margin:${L.n > 1 ? 18 : 4}px 2px 8px">HSK ${vh.id}</div>` : ''}<a class="lessonrow ${ok ? '' : 'dim'} ${ok && !open ? 'locked' : ''} ${lk === 'prem' ? 'plocked' : ''}" ${open ? `href="#/hsk/${CUR}/lesson/${L.n}"` : lk === 'prem' ? 'href="#/premium"' : `data-act="${ok ? 'lesson_locked' : 'soon'}"`}>
          <span class="lnum">${n(L.n)}</span>
          <span class="ltx"><b class="zh">${esc(L.zh)}</b>${S.settings.lang === 'zh' ? '' : `<span class="ltr">${esc(lessonName(L))}</span>`}
          ${ok ? `<span class="lprog"><span class="mini-prog"><i style="width:${st.pct}%"></i></span><em>${st.pct}%</em></span>` : `<span>${t('coming_soon')}</span>`}</span>
          ${open ? I('chevron_right') : lk === 'prem' ? `<span class="crown">${I('workspace_premium', 'fill')}</span>` : I('lock')}</a>`;
      }).join('')}</div>`;
  }, 'learn');

  const LPARTS = [['warmup', 'bolt', '~rooster', 'peach'], ['vocab', 'translate', '~drawers', 'lav'], ['text', 'menu_book', '~desk', 'sky'], ['grammar', 'lightbulb', '~joint', 'butter'], ['practice', 'edit_note', '~target', 'mint'], ['bonus', 'smart_display', '~skylamp', 'rose']];
  const partLabel = k => t('l_' + k);
  // review of the earlier lessons of this level (about half from the lesson just before), once per lesson
  function reviewIds(lv, no) {
    const prev = (lessonObj(lv, no - 1) || {}).ids || [], older = [];
    for (let k = 1; k < no - 1; k++) older.push(...((lessonObj(lv, k) || {}).ids || []));
    const a = shuffle(prev).slice(0, 8), b = shuffle(older).slice(0, 15 - a.length);
    return shuffle(a.concat(b, shuffle(prev).slice(8, 8 + Math.max(0, 15 - a.length - b.length))));
  }
  function drawReviewIntro(L) {
    $nav.classList.add('hide');
    $app.innerHTML = `${header(t('rv_title'), '#/hsk/' + CUR + '/lessons')}
      <div class="card glock">${WM('复')}<span class="glicon">${I('history_edu', 'fill')}</span>
        <h3>${t('rv_head', { n: L.n })}</h3><p>${t('rv_tx', { n: Math.min(15, reviewIds(CUR, L.n).length) })}</p>
        <button class="btn block" data-act="rv_start" data-n="${L.n}">${I('play_arrow', 'fill')} ${t('rv_go')}</button>
        ${ACC() ? `<button class="btn ghost block mt" data-act="rv_skip" data-n="${L.n}">${JPLUS ? I('workspace_premium', 'fill') + ' ' + t('rv_skip') : t('rv_skip_test')}</button>` : ''}</div>`;
  }
  function startReview(no) {
    const ids = reviewIds(CUR, no).slice(0, 15), types = ['meaning', 'reverse', 'listen', 'pinyin'];
    quiz = { qs: ids.map(id => makeQuestion(id, types[Math.floor(Math.random() * types.length)])), i: 0, score: 0, answered: false, wrong: [],
      rev: { key: bestKey(no), href: '#/hsk/' + CUR + '/lesson/' + no }, firstN: ids.length, redo: [] };
    go('/quiz/run');
  }
  function lessonRoute(nStr, part) {
    const L = LLIST.find(x => x.n === +nStr), C = LCONTENT[+nStr];
    if (!L || !C) { go('/hsk/' + CUR + '/lessons'); return; }
    const lk = lessonLock(CUR, L.n);
    if (lk === 'prem') { $nav.classList.add('hide'); $app.innerHTML = premLockHtml('#/hsk/' + CUR + '/lessons'); return; }
    if (lk) { toast(t('l_locked'), 'lock'); goReplace('/hsk/' + CUR + '/lessons'); return; }
    if (L.n > 1 && !(S.lrev || {})[bestKey(L.n)] && reviewIds(CUR, L.n).length >= 4) { drawReviewIntro(L); return; }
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
        <div class="card hero-book lhero lvcard" style="${lvColor()}">${LART(HSK_ART[CUR])}
          <div class="zh" style="font-size:26px;line-height:1.35;font-weight:900">${esc(L.zh)}</div>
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
  route('/hsk/:lv/lesson/:n', (lv, n) => { setLevel(lv); lastCourse('hsk'); lessonRoute(n, null); }, 'learn');
  route('/hsk/:lv/lesson/:n/:part', (lv, n, part) => { setLevel(lv); lastCourse('hsk'); lessonRoute(n, part); }, 'learn');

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
        <div id="tscript" class="tscript ${lessonShowPy ? '' : 'nopy'} ${lessonShowTr ? '' : 'notr'}">${B.lines.map(l => l.drill ? drill(l) : line(l)).join('')}</div></div>
      ${CUR === 1 && B === LBONUS[1] ? `<div class="card mt tinted sky">${WM('拼')}<div class="section-t" style="margin:0 0 6px">${I('record_voice_over')} ${t('jd_pinyin_more_h')}</div><p style="margin:0;line-height:1.7">${t('jd_pinyin_more')}</p>${jPinyinBtn()}</div>` : ''}`;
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


  /* ================= Jade 课程 — the app's own curriculum (Level 1–9, 2025 syllabus) =================
     Data: data/jadeN.js (window.JADEN = { plan, lessons, people }) loads when a Jade page opens.
     Scores: S.jadeBest / S.jadeTot keyed by lesson code (L1-01 …). Same 80% rule as the book lessons;
     Jade+ opens every lesson. Not tied to the book's word lists or tools (yet). */
  const JADE_LEVELS = [1, 2, 3, 4, 5, 6];
  const jadeD = lv => window['JADE' + lv];
  // a level page needs that level's data and the levels before it (the first lesson of a level waits on the last level's test)
  function jadeNeed(lv) {
    const need = JADE_LEVELS.filter(l => l <= lv && !jadeD(l));
    if (!need.length) return true;
    const cur = location.hash;
    $app.innerHTML = `<div class="lvload"><div class="spin"></div><span class="muted">${t('ld_loading')}</span></div>`;
    Promise.all(need.map(l => loadScript('data/jade' + l + '.js'))).then(() => { if (location.hash === cur) render(); },
      () => { if (location.hash === cur) $app.innerHTML = `<div class="lvload"><span class="muted">${t('ld_fail')}</span><button class="btn" data-act="ldretry">${t('ld_retry')}</button></div>`; });
    return false;
  }
  const jLesson = (D, code) => D.lessons.find(x => x.code === code);
  function jState(code, L) {
    const best = (S.jadeBest || {})[code], tot = (S.jadeTot || {})[code] || (L ? L.exercises.length : 0);
    const r = best == null ? 0 : tot ? Math.min(1, best / tot) : 1;
    return { pct: Math.round(r * 100), passed: r >= PASS, started: best != null };
  }
  // a lesson opens when the one before it (in plan order) is passed with 80%+, or with Jade+
  function jLocked(D, code) {
    if (ACC()) return false;
    const P = D.plan.filter(p => jLesson(D, p.code)), i = P.findIndex(p => p.code === code);
    if (i < 0) return false;
    if (i === 0) {   // first lesson of Level 2+: open once the level before is passed (its test) or this lesson was started
      const PD = jadeD(D.level - 1); if (!PD) return false;
      const PP = PD.plan.filter(p => jLesson(PD, p.code)), last = PP.length && jLesson(PD, PP[PP.length - 1].code);
      return !!last && !jState(last.code, last).passed && !jState(code, jLesson(D, code)).started;
    }
    const prev = jLesson(D, P[i - 1].code);
    return !jState(prev.code, prev).passed && !jState(code, jLesson(D, code)).started;
  }
  const jPinyinBtn = () => { const T = (window.HSK_TOOLS || []).find(x => x.id === 'pinyin');
    return T && !T.locked ? `<a class="btn ghost block mt" href="#/tool/pinyin">${I('record_voice_over')} ${t('jd_pinyin_tool')}</a>`
      : `<button class="btn ghost block mt" data-act="soon_tool">${I('record_voice_over')} ${t('jd_pinyin_tool')}</button>`; };

  route('/jade/:lv', (lv) => {
    lv = +lv; if (!JADE_LEVELS.includes(lv)) return goReplace('/learn');
    if (!jadeNeed(lv)) return;
    const D = jadeD(lv);
    $app.innerHTML = `${header(t('jd_title') + ' · ' + t('jd_level', { n: lv }), '#/jade')}
      <div class="lessonlist">${D.plan.map((p, k) => {
        const L = jLesson(D, p.code), ok = !!L, lk = ok && jLocked(D, p.code), open = ok && !lk, st = ok ? jState(p.code, L) : null;
        const ph = p.part && (k === 0 || D.plan[k - 1].part !== p.part) ? `<div class="section-h" style="margin:${k ? 18 : 4}px 2px 8px">${esc(t('jd_level', { n: p.part }))}</div>` : '';
        const num = p.test ? I('emoji_events') : p.review ? I('replay') : n(+p.code.slice(3));
        return `${ph}<a class="lessonrow ${ok ? '' : 'dim'} ${ok && !open ? 'locked' : ''}" ${open ? `href="#/jade/${lv}/${p.code}"` : `data-act="${ok ? 'lesson_locked' : 'soon'}"`}>
          <span class="lnum">${num}</span>
          <span class="ltx"><b class="zh">${esc(p.zh)}</b></span>
          ${ok ? `<span class="lprog side"><span class="mini-prog"><i style="width:${st.pct}%"></i></span><em>${st.pct}%</em></span>` : `<span class="muted" style="font-size:12.5px">${t('coming_soon')}</span>`}
          ${open ? I('chevron_right') : I('lock')}</a>`;
      }).join('')}</div>${joLine(lv)}`;
  }, 'learn');
  const JPARTS = [['vocab', 'translate', '~drawers', 'lav'], ['text', 'menu_book', '~desk', 'sky'], ['grammar', 'lightbulb', '~joint', 'butter'], ['talk', 'forum', '~bridge', 'peach'], ['hanzi', 'draw', '~inkstone', 'rose'], ['practice', 'edit_note', '~target', 'mint'], ['book', 'auto_stories', '~casket', 'lav']];
  let jx = null, jxShowPy = true, jxShowTr = true;
  const jErr = (e, my) => `<div class="tip warn errbox">${I('error')}<div><div class="errl no"><i>✗ ${t('jd_wrong')}</i><s class="zh">${esc(e.wrong)}</s></div><div class="errl ok"><i>✓ ${t('jd_right')}</i><b class="zh">${esc(e.right)}</b></div><p>${my}</p></div></div>`;
  /* Level 1 grammar = the printed coursebook's own explanations (jade-src/book1.json, made by tools/mkbook.py): blocks
     p / html (tables) / ex / err / snd / q (try it). p, html, snd, my hold our own markup, so they are not escaped. */
  function jGramBook(G, i) {
    const tr = S.settings.lang !== 'zh' && jxShowTr;
    const blk = b => b.p ? `<p class="gx">${b.p}</p>`
      : b.html ? `<div class="jscr">${b.html}</div>`
      : b.ex ? `<div class="gex">${b.ex.map(e => `<div class="exl" data-act="speak" data-text="${esc(e.zh)}">${I('volume_up')}<div>${jxShowPy && e.py ? `<div class="dpy">${esc(e.py)}</div>` : ''}<div class="zh dzh">${esc(e.zh)}</div>${tr && e.my ? `<div class="dtr">${esc(e.my)}</div>` : ''}</div></div>`).join('')}</div>`
      : b.err ? b.err.map(e => jErr(e, e.my)).join('')
      : b.snd ? `<div class="tip">${I('record_voice_over')}<span>${b.snd}</span></div>`
      : b.q ? `<div class="jtry"><div class="jtryh">${I('edit')} <b>${t('jd_try')}</b></div><p>${b.q}</p><ol>${b.it.map(x => `<li>${x}</li>`).join('')}</ol>
          <details><summary>${t('jd_try_ans')}</summary>${b.ans.length === 1 ? `<div class="zh">${esc(b.ans[0])}</div>` : `<ol>${b.ans.map(a => `<li class="zh">${esc(a)}</li>`).join('')}</ol>`}</details></div>` : '';
    return `<div class="card gram mt jb ${jxShowPy ? '' : 'nopy'}"><div class="gh"><span class="gnum">${n(i + 1)}</span><div><b>${esc(G.t)}</b></div></div>${G.b.map(blk).join('')}</div>`;
  }
  function jadeLesson(lv, code, part) {
    lv = +lv; if (!JADE_LEVELS.includes(lv)) return goReplace('/learn');
    if (!jadeNeed(lv)) return;
    const D = jadeD(lv), L = jLesson(D, code);
    if (!L) return goReplace('/jade/' + lv);
    lastCourse('jade'); if (!(S.jadeSeen || {})[code]) { S.jadeSeen = Object.assign({}, S.jadeSeen, { [code]: 1 }); save(); }
    if (jLocked(D, code)) { toast(t('l_locked'), 'lock'); return goReplace('/jade/' + lv); }
    const base = '#/jade/' + lv + '/' + code;
    const has = k => k === 'vocab' ? L.words.length : k === 'grammar' ? L.grammar.length : k === 'talk' ? ((L.real && L.real.length) || L.swap.length || (L.talk && L.talk.length)) : k === 'text' ? L.texts.length : k === 'hanzi' ? (L.hanzi && L.hanzi.length) : k === 'book' ? !!L.book : true;
    if (jx && jx.code !== code) jx = null;
    const title = L.test ? t('jd_test') : L.review ? t('jd_review') : t('lesson_n', { n: +code.slice(3) });
    if (!part) {
      const intro = L.intro ? `<div class="card mt">${WM('~oriole')}<p class="muted" style="margin:0;font-size:14px;line-height:1.7">${esc(L.intro.more)}</p>${jPinyinBtn()}</div>` : '';
      $app.innerHTML = `${header(t('jd_title') + ' · ' + title, '#/jade/' + lv)}
        <div class="card hero-book lhero lvcard" style="${jcolCss(lv)}">${LART('l' + lv)}
          <div class="zh" style="font-size:26px;line-height:1.35;font-weight:900">${esc(L.zh)}</div>
          <div style="opacity:.92">${esc(L.py)}</div>${L.mm && S.settings.lang !== 'zh' ? `<div style="opacity:.92;font-size:14.5px;margin-top:4px">${esc(L.mm)}</div>` : ''}</div>
        <div class="card mt"><div class="section-t" style="margin:0 0 6px">${I('flag')} ${t('l_goals')}</div><ul class="goals">${(L.goals || [L.cando]).map(g => `<li>${esc(g)}</li>`).join('')}</ul></div>
        <div class="list mt">${JPARTS.filter(([k]) => has(k)).map(([k, ic, ch, tint]) => `<a class="card row-link tinted ${tint}" href="${base}/${k}">${WM(ch)}<div class="bubble">${I(ic)}</div><div class="tx"><b>${t(k === 'talk' ? 'jd_talk' : 'l_' + k)}</b></div>${go_}</a>`).join('')}</div>
        ${intro}`;
      return;
    }
    if (!has(part)) return goReplace(base.slice(1));
    const top = header(`${t(part === 'talk' ? 'jd_talk' : 'l_' + part)} <span class="muted" style="font-weight:500">· ${title}</span>`, base);
    const pyL = s => jxShowPy ? `<div class="dpy">${esc(s)}</div>` : '';
    const trL = s => jxShowTr && S.settings.lang !== 'zh' ? `<div class="dtr">${esc(s)}</div>` : '';
    const toggles = `<div class="ltoggles"><button class="chip ${jxShowPy ? 'on' : ''}" data-act="jpy">Pinyin</button>${S.settings.lang === 'zh' ? '' : `<button class="chip ${jxShowTr ? 'on' : ''}" data-act="jtr">${t('l_tr')}</button>`}</div>`;
    let body = '';
    if (part === 'vocab') {
      body = `<p class="muted vintro">${t('l_vocab_sub')}</p>${toggles}<div class="card dlg"><div class="vgrid">${L.words.map((v, i) => `<div class="vcard" data-act="speak" data-text="${esc(v.hz)}" data-who="${esc(v.py)}">
          <div class="vmain"><span class="vno">${lnum(i)}</span>
          <div class="vword"><div class="vpy">${esc(v.py)}</div><div class="vhz zh">${esc(v.hz)}</div></div>
          <div class="vmy"><span class="vpos">${esc(v.pos)}</span><div>${esc(v.my)}</div></div></div>
          <div class="vex" data-act="speak" data-text="${esc(v.ex.zh)}">${pyL(v.ex.py)}<div class="zh">${esc(v.ex.zh).split(esc(v.hz)).join(`<b>${esc(v.hz)}</b>`)}</div>${trL(v.ex.my)}</div></div>`).join('')}</div></div>
        ${L.star && L.star.length ? `<div class="card mt"><div class="section-t" style="margin:0 0 4px">★ ${t('jd_star')}</div><p class="muted" style="font-size:13px;margin:0 0 8px">${t('jd_star_sub')}</p>
          ${L.star.map(s => `<div class="prow" data-act="speak" data-text="${esc(s.hz)}" data-who="${esc(s.py)}"><span class="zh">${esc(s.hz)}</span><span class="muted">${esc(s.py)}</span><span>${esc(s.my)}</span></div>`).join('')}</div>` : ''}
        <a class="btn block mt" href="${base}/text">${t('l_to_text')} ${I('arrow_forward')}</a>`;
    } else if (part === 'text') {
      const P = D.people || {};
      body = toggles + L.texts.map((T, i) => `<div class="card dlg" data-blk="j${i}">
          <div class="dlg-h"><b>${esc(T.title.split(' · ')[0])}</b><span class="muted">${esc(T.title.split(' · ')[1] || '')}</span><button class="trackbtn" data-act="jplay" data-i="${i}">${I('play_circle', 'fill')}<span>${t('l_play')}</span></button></div>
          <p class="scene">${esc(T.scene)}</p>
          ${T.lines.map(ln => { const p = P[ln.sp] || [ln.sp]; return `<div class="dl ${ln.sp !== T.lines[0].sp ? 'r' : ''}" data-act="speak" data-text="${esc(ln.zh)}" data-who="${esc(ln.sp)}">
            <div class="who"><span class="av">${esc(p[0].slice(-1))}</span><span class="nm zh">${esc(p[0])}</span></div>
            <div class="bub">${pyL(ln.py)}<div class="dzh zh">${esc(ln.zh)}</div>${trL(ln.my)}</div></div>`; }).join('')}${T.note ? `<div class="jb jbn">${T.note}</div>` : ''}</div>`).join('')
        + `<a class="btn block mt" href="${base}/${has('grammar') ? 'grammar' : 'practice'}">${t('next')} ${I('arrow_forward')}</a>`;
    } else if (part === 'grammar') {
      body = toggles + L.grammar.map((G, i) => G.b ? jGramBook(G, i) : `<div class="card gram mt">
        <div class="gh"><span class="gnum">${n(i + 1)}</span><div><b>${esc(G.t)}</b></div></div>
        <div class="pattern zh">${esc(G.pattern)}${G.patmy ? `<div class="patmy">${esc(G.patmy)}</div>` : ''}</div>
        ${G.explain.map(p => `<p class="gx">${esc(p)}</p>`).join('')}
        <div class="gex">${G.ex.map(e => `<div class="exl" data-act="speak" data-text="${esc(e.zh)}">${I('volume_up')}<div>${pyL(e.py)}<div class="zh dzh">${esc(e.zh)}</div>${trL(e.my)}</div></div>`).join('')}</div>
        ${G.cmp ? `<div class="tip">${I('compare_arrows')}<span>${esc(G.cmp)}</span></div>` : ''}
        ${G.err.map(e => jErr(e, esc(e.my))).join('')}</div>`).join('')
        + `<a class="btn block mt" href="${base}/talk">${t('next')} ${I('arrow_forward')}</a>`;
    } else if (part === 'talk') {
      const P = D.people || {};
      const talkDlg = (L.talk || []).map((T, i) => `<div class="card dlg mt" data-blk="t${i}">
          <div class="dlg-h"><b>${esc(T.title)}</b>${T.lines.length ? `<button class="trackbtn" data-act="jplay" data-i="${i}" data-src="talk">${I('play_circle', 'fill')}<span>${t('l_play')}</span></button>` : ''}</div>
          ${T.note && !T.html ? `<p class="scene">${esc(T.note)}</p>` : ''}
          ${T.lines.map(ln => { const p = P[ln.sp] || [ln.sp]; return `<div class="dl ${ln.sp !== T.lines[0].sp ? 'r' : ''}" data-act="speak" data-text="${esc(ln.zh)}" data-who="${esc(ln.sp)}">
            <div class="who"><span class="av">${esc(p[0].slice(-1))}</span><span class="nm zh">${esc(p[0])}</span></div>
            <div class="bub">${pyL(ln.py)}<div class="dzh zh">${esc(ln.zh)}</div>${trL(ln.my)}</div></div>`; }).join('')}${T.note && T.html ? `<div class="jb jbn">${T.note}</div>` : ''}${T.img ? `<img class="talkimg" src="${esc(T.img)}" alt="" loading="lazy">` : ''}</div>`).join('');
      body = toggles + (L.swap.length ? `<div class="card mt"><div class="section-t" style="margin:0 0 8px">${I('swap_horiz')} ${t('jd_swap')}</div>
          ${L.swap.map(s => `<div class="exl" data-act="speak" data-text="${esc(s.b.split(' / ')[0])}">${I('volume_up')}<div><div class="zh dzh">${esc(s.a)} → ${esc(s.b)}</div>${s.my ? `<div class="dtr">${esc(s.my)}</div>` : ''}</div></div>`).join('')}</div>` : '')
        + (L.real && L.real.length ? `<div class="card mt"><div class="section-t" style="margin:0 0 4px">${I('forum')} ${t('jd_talk')}</div><p class="muted" style="font-size:13px;margin:0 0 8px">${t('jd_talk_note')}</p>
          ${L.real.map(r => `<div class="exl" ${/[က-႟]/.test(r.zh) ? `>${I('info')}` : `data-act="speak" data-text="${esc(r.zh.replace(/[（(][^）)]*[）)]/g, ''))}">${I('volume_up')}`}<div><b class="zh dzh">${esc(r.zh)}</b><div class="dtr">${esc(r.my)}</div></div></div>`).join('')}</div>` : '')
        + (talkDlg ? `<div class="section-t" style="margin:18px 4px 0">${I('chat')} ${t('jd_talk_dlg')}</div>${L.talkIntro ? `<div class="jb jbn" style="margin:8px 4px 0">${L.talkIntro}</div>` : ''}${talkDlg}` : '')
        + (L.tip ? `<div class="tip mt">${I('record_voice_over')}<span><b>${t('jd_pron')}:</b> ${esc(L.tip)}</span></div>` : '')
        + `<a class="btn block mt" href="${base}/${has('hanzi') ? 'hanzi' : 'practice'}">${t(has('hanzi') ? 'l_hanzi' : 'l_practice')} ${I('arrow_forward')}</a>`;
    } else if (part === 'book') {
      const P = D.people || {}, B = Object.assign({ texts: L.texts.map(T => ({ t: T.title.split(' · ')[0], my: T.title.split(' · ')[1], lines: T.lines })), talks: (L.talk || []).filter(T => T.lines.length).map(T => ({ t: T.title, lines: T.lines })) }, L.book);
      const bk = ln => { const p = P[ln.sp] || [ln.sp]; return `<div class="dl" data-act="speak" data-text="${esc(ln.zh)}" data-who="${esc(ln.sp)}">
            <div class="who"><span class="av">${esc(p[0].slice(-1))}</span><span class="nm zh">${esc(p[0])}</span></div>
            <div class="bub">${pyL(ln.py)}<div class="dzh zh">${esc(ln.zh)}</div><div class="dtr">${esc(ln.my)}</div></div></div>`; };
      body = `<p class="muted vintro">${t('l_book_intro')}</p><div class="ltoggles"><button class="chip ${jxShowPy ? 'on' : ''}" data-act="jpy">Pinyin</button></div>`
        + B.texts.map(T => `<div class="card dlg mt"><div class="dlg-h"><b class="zh">${esc(T.t)}</b><span class="muted">${esc(T.my || '')}</span></div>${T.lines.map(bk).join('')}</div>`).join('')
        + (B.talks.length ? `<div class="section-t" style="margin:18px 4px 0">${I('forum')} 真实口语 · ${t('jd_talk')}</div>` + B.talks.map(T => `<div class="card dlg mt"><div class="dlg-h"><b>${esc(T.t)}</b></div>${T.lines.map(bk).join('')}</div>`).join('') : '')
        + (B.read ? `<div class="section-t" style="margin:18px 4px 0">${I('menu_book')} ${t('l_book_read')}</div><div class="card mt" data-act="speak" data-text="${esc(B.read.zh)}">${pyL(B.read.py)}<div class="zh dzh" style="font-size:18px;line-height:1.8">${esc(B.read.zh)}</div><div class="dtr" style="margin-top:8px">${esc(B.read.my)}</div></div>` : '')
        + (B.ans && B.ans.length ? `<div class="section-t" style="margin:18px 4px 0">${I('task_alt')} ${t('l_book_ans')}</div><div class="card mt bkans">${B.ans.map(a => `<div class="bka"><b>${esc(a.t)}</b>${a.v.split(/\s{2,}/).map(x => `<div>${esc(x)}</div>`).join('')}</div>`).join('')}</div>` : '')
        + `<a class="btn ghost block mt" href="${base}">${t('back')}</a>`;
    } else if (part === 'hanzi') {
      body = `<p class="muted vintro">${t('l_hanzi_sub')}</p>
        <div class="hzgrid">${L.hanzi.map(h => `<a class="card hzcard" href="${base}/hanzi/${encodeURIComponent(h.ch)}">${hzDone[code + h.ch] ? I('check_circle', 'fill') : ''}<span class="vpy">${esc(h.py)}</span><span class="hzbox zh">${esc(h.ch)}</span><span class="hzw">${h.w === h.ch ? '' : `<b class="zh">${esc(h.w)}</b> `}${esc(h.my)}</span></a>`).join('')}</div>
        <a class="btn ghost block mt" href="${base}/hanzi/all">${I('draw')} ${t('l_hanzi_all')}</a>
        <a class="btn block mt" href="${base}/practice">${t('l_practice')} ${I('arrow_forward')}</a>`;
    } else body = jxHtml(L, base);
    $app.innerHTML = top + body;
  }
  route('/jade/:lv/:code', (lv, code) => jadeLesson(lv, code, null), 'learn');
  route('/jade/:lv/:code/:part', (lv, code, part) => jadeLesson(lv, code, part), 'learn');
  // write one character of the lesson (or all of them, one after another) with the writing tool
  const hzDone = {};
  route('/jade/:lv/:code/hanzi/:ch', (lv, code, ch) => {
    lv = +lv; if (!JADE_LEVELS.includes(lv)) return goReplace('/learn');
    if (!jadeNeed(lv)) return;
    const D = jadeD(lv), L = jLesson(D, code); ch = decodeURIComponent(ch);
    if (!L || !L.hanzi || jLocked(D, code)) return goReplace('/jade/' + lv);
    const list = ch === 'all' ? L.hanzi : L.hanzi.filter(h => h.ch === ch); if (!list.length) return goReplace(`/jade/${lv}/${code}/hanzi`);
    writePage({ chars: list.map(h => h.ch), title: ch === 'all' ? t('lesson_n', { n: +code.slice(3) }) : `<span class="zh">${esc(ch)}</span>`,
      sub: i => `${list[i].w === list[i].ch ? '' : `<span class="zh">${esc(list[i].w)}</span> · `}${esc(list[i].py)} · ${esc(list[i].my)}`,
      back: `/jade/${lv}/${code}/hanzi`, onChar: i => { hzDone[code + list[i].ch] = 1; } });
  }, null);
  function jxHtml(L, base) {
    const E = L.exercises;
    if (!jx) {
      const best = (S.jadeBest || {})[L.code];
      return `<div class="card mt center"><div class="big" style="font-size:44px">${I('edit_note')}</div>
        <b>${t('l_practice_n', { n: E.length })}</b><p class="muted" style="font-size:13.5px">${t('jd_practice_sub')}</p>
        ${best != null ? `<p class="muted">${t('l_best', { n: best })}</p>` : ''}
        <button class="btn block" data-act="jxstart">${t('q_start')}</button></div>`;
    }
    if (jx.i >= E.length) {
      const pass = jx.score / E.length >= PASS, D = jadeD(+L.code[1]), P = D.plan.filter(p => jLesson(D, p.code)), k = P.findIndex(p => p.code === L.code), nx = P[k + 1];
      return `<div class="card mt center"><div style="font-size:42px;font-weight:900">${n(jx.score)}/${n(E.length)}</div>
        <p>${t(jx.score === E.length ? 'l_perfect' : pass ? 'l_done' : 'jd_need90')}</p>
        ${pass && nx ? `<a class="btn block" href="#/jade/${L.code[1]}/${nx.code}">${t('jd_next_lesson')} ${I('arrow_forward')}</a>` : pass && JADE_LEVELS.includes(+L.code[1] + 1) ? `<a class="btn block" href="#/jade/${+L.code[1] + 1}">${t('jd_title')} · ${t('jd_level', { n: +L.code[1] + 1 })} ${I('arrow_forward')}</a>` : ''}
        <button class="btn ${pass && nx ? 'ghost' : ''} block mt" data-act="jxstart">${t('l_again')}</button>
        <a class="btn ghost block mt" href="#/jade/${L.code[1]}">${t('jd_to_list')}</a></div>`;
    }
    const x = E[jx.i], ans = jx.answered;
    let prompt = '', opts = '';
    if (x.type === 'order') {
      prompt = `<div class="muted">${t('l_ex_order')}</div><div class="fillq pq" style="font-size:17px">${esc(x.q)}</div>
        <div class="orderbox zh">${jx.picked.length ? jx.picked.map((wi, k) => `<button class="tok on" data-act="jxun" data-k="${k}" ${ans ? 'disabled' : ''}>${esc(x.words[wi])}</button>`).join('') : `<span class="muted" style="font-size:14px">${t('l_ex_tap')}</span>`}</div>
        <div class="tokpool zh">${jx.order.map(wi => jx.picked.includes(wi) ? '' : `<button class="tok" data-act="jxtok" data-w="${wi}" ${ans ? 'disabled' : ''}>${esc(x.words[wi])}</button>`).join('')}</div>`;
      if (!ans) opts = `<button class="btn block mt" data-act="jxcheck" ${jx.picked.length === x.words.length ? '' : 'disabled'}>${t('check')}</button>`;
    } else {
      if (x.type === 'listen') prompt = `<div class="muted">${t('jd_ex_listen')}</div><button class="btn ghost mt" data-act="speak" data-text="${esc(x.q)}" style="margin:10px auto;display:flex">${I('volume_up', 'fill')} ${t('l_play')}</button>`;
      else if (x.type === 'fill') prompt = `<div class="muted">${t('l_ex_fill')}</div><div class="zh fillq pq">${esc(x.q).replace(/＿＿/g, '<span class="blank">＿＿</span>')}</div>`;
      else prompt = `<div class="fillq pq" style="font-size:17px">${esc(x.q)}</div>`;
      const zhOpts = x.opts.every(o => /[一-鿿]/.test(o));
      opts = `<div class="opts">${jx.oorder.map(k => `<button class="opt ${zhOpts ? 'zh' : ''} ${ans ? (k === x.ans ? 'is-right' : k === jx.pick ? 'is-wrong' : '') : ''}" data-act="jxpick" data-k="${k}" ${ans ? 'disabled' : ''} style="${zhOpts ? 'font-size:20px' : ''}">${esc(x.opts[k])}</button>`).join('')}</div>`;
    }
    const right = x.type === 'order' ? x.ans : x.type === 'listen' ? x.q + ' — ' + x.opts[x.ans] : x.opts[x.ans];
    const fb = ans ? `<div class="feedback ${jx.ok ? 'ok' : 'no'}"><b>${t(jx.ok ? 'correct' : 'l_wrong')}</b>${jx.ok && x.type !== 'listen' ? '' : ` <span class="zh">${esc(right)}</span>`}</div>
      <button class="btn block mt" data-act="jxnext">${t('next')}</button>` : '';
    return `<div class="card mt"><div class="row" style="justify-content:space-between"><span class="muted">${n(jx.i + 1)}/${n(E.length)}</span><span class="pill">${n(jx.score)} ✓</span></div>
      <div class="mini-prog" style="margin:8px 0 14px"><i style="width:${jx.i / E.length * 100}%"></i></div>${prompt}${opts}${fb}</div>`;
  }
  const jxCur = () => { const m = location.hash.match(/#\/jade\/(\d+)\/([^/]+)/); return m && jadeD(+m[1]) ? jLesson(jadeD(+m[1]), m[2]) : null; };
  function jxPrep(L) {
    const x = L.exercises[jx.i]; jx.picked = []; jx.answered = false; jx.pick = -1;
    if (!x) return;
    jx.oorder = x.opts ? shuffle(x.opts.map((_, k) => k)) : null;
    if (x.type === 'order') { jx.order = shuffle(x.words.map((_, i) => i)); if (x.words.length > 1 && jx.order.map(i => x.words[i]).join('') === x.ans) jx.order.reverse(); }
    if (x.type === 'listen' && S.settings.autoplay !== false) setTimeout(() => tts(x.q), 300);
  }
  function jxAct(a, el) {
    const L = jxCur(); if (!L) return;
    if (a === 'jxstart') { jx = { code: L.code, i: 0, score: 0 }; jxPrep(L); render(); return; }
    if (!jx) return;
    const x = L.exercises[jx.i];
    const answer = ok => { jx.answered = true; jx.ok = ok; if (ok) jx.score++; };
    if (a === 'jxpick') { const k = +el.dataset.k; jx.pick = k; answer(k === x.ans); if (k === x.ans && x.type !== 'listen' && /[一-鿿]/.test(x.opts[k])) tts(x.type === 'fill' ? x.q.replace('＿＿', x.opts[k]).split('(')[0] : x.opts[k]); rerenderKeep(); }
    else if (a === 'jxtok') { jx.picked.push(+el.dataset.w); rerenderKeep(); }
    else if (a === 'jxun') { jx.picked.splice(+el.dataset.k, 1); rerenderKeep(); }
    else if (a === 'jxcheck') { answer(jx.picked.map(i => x.words[i]).join('') === x.ans); tts(x.ans); rerenderKeep(); }
    else if (a === 'jxnext') {
      jx.i++;
      if (jx.i >= L.exercises.length) {
        S.jadeBest = S.jadeBest || {}; S.jadeBest[L.code] = Math.max(S.jadeBest[L.code] || 0, jx.score);
        S.jadeTot = S.jadeTot || {}; S.jadeTot[L.code] = L.exercises.length;
        dayRec().lessons = (dayRec().lessons || 0) + 1; S.xp += jx.score * 2; save();
      } else jxPrep(L);
      render();
    }
  }
  // read a whole 课文 with the device voice (Jade has no book recordings)
  async function jPlay(i, btn) {
    const L = jxCur(); if (!L) return; const tk = btn && btn.dataset.src === 'talk', T = (tk ? L.talk : L.texts)[i], id = (tk ? 't' : 'j') + i;
    if (playing === id) { playing = null; stopAudio(); markJ(); return; }
    stopAudio(); playing = id; markJ();
    for (let k = 0; k < T.lines.length; k++) { if (playing !== id) return; hiLine(id, k); await speak(T.lines[k].zh, 1, T.lines[k].sp); }
    hiLine(id, -1); if (playing === id) { playing = null; markJ(); }
  }
  function markJ() { document.querySelectorAll('[data-act=jplay]').forEach(b => { const on = (b.dataset.src === 'talk' ? 't' : 'j') + b.dataset.i === playing; b.classList.toggle('on', on); b.innerHTML = I(on ? 'stop_circle' : 'play_circle', 'fill') + `<span>${t(on ? 'l_stop' : 'l_play')}</span>`; }); }

  let wjLv = 1, wjCode = ''; // writing tool, Chinese course: level + lesson picked under "by lesson"
  route('/write', (q) => {
    if (q && q.sc) setScope(q.sc);
    const learned = WORDS.filter(w => card(w.id));
    const J = SC === 'jade', jlv = J && JADE_LEVELS.includes(wjLv) && JW[wjLv] ? wjLv : 1;
    const jls = J && jadeD(jlv) ? jadeD(jlv).lessons.filter(L => !L.review && L.words.length) : [], jl = jls.find(L => L.code === wjCode) || jls[0];
    const list = writeTab !== 'lesson' ? [] : J ? (jl ? JW[jlv].filter(w => w.jcode === jl.code) : []) : (LESSONS.find(x => x.n === writeLesson) || LESSONS[0]).ids.map(id => BY_ID[id]);
    $app.innerHTML = `
      ${header(t('write') + scTitle(), scBack())}
      <div class="card"><b>${t('w_how')}</b><div class="muted" style="font-size:14px">${t('w_how_tx')}</div></div>
      <div class="seg mt" style="display:flex">
        <button style="flex:1" class="${writeTab === 'random' ? 'on' : ''}" data-act="wtab" data-v="random">${I('shuffle')} ${t('w_tab_random')}</button>
        <button style="flex:1" class="${writeTab === 'lesson' ? 'on' : ''}" data-act="wtab" data-v="lesson">${I('menu_book')} ${t('w_tab_lesson')}</button></div>
      ${writeTab === 'random' ? `
        <div class="grid2 mt">
          <button class="card tile tinted rose" data-act="write-random" data-pool="all" style="text-align:left;border:1px solid var(--line)">${WM('写')}<div class="bubble">${I('casino')}</div><b>${SC === 'jade' ? t('jd_rand_studied') : t('w_rand_all', { lv: SCALL() ? '1–' + Math.max(...Object.keys(LV)) : String(SC) })}</b><span class="sub">${t('n_words', { n: WORDS.length })}</span></button>
          <button class="card tile tinted mint" data-act="write-random" data-pool="learned" style="text-align:left;border:1px solid var(--line)" ${learned.length ? '' : 'disabled'}>${WM('学')}<div class="bubble">${I('task_alt')}</div><b>${t('w_rand_learned')}</b><span class="sub">${t('n_words', { n: learned.length })}</span></button>
        </div>` : `
        <div class="section-t">${t('w_pick_lesson')}</div>
        ${J ? `<div class="pills" role="radiogroup">${JADE_LEVELS.filter(l => JW[l]).map(l => `<button class="pill-opt ${l === jlv ? 'on' : ''}" role="radio" aria-checked="${l === jlv}" data-act="wjlv" data-v="${l}">Level ${l}</button>`).join('')}</div>
        <div class="mt">${dropdown('wjles', jls.map(L => [L.code, `${L.code} · ${L.zh}`, false, S.settings.lang === 'zh' ? '' : L.cando]), jl && jl.code, t('pick_lesson'))}</div>` : lessonChips('wrlesson', writeLesson)}
        <div class="card mt" style="padding:4px 14px"><div class="words">
          ${list.map(w => `<a class="wrow" href="#/write/${w.id}"><span class="hz">${esc(w.hz)}</span><span class="mid"><span class="py">${esc(w.py)}</span><div class="mm">${esc(w.my)}</div></span><span class="go">${I('draw')}</span></a>`).join('')}
        </div></div>`}`;
  }, 'explore');

  route('/write/:id', (id) => {
    const w = BY_ID[id]; if (!w) return go('/write');
    writePage({ chars: Array.from(w.hz).filter(ch => /[一-鿿]/.test(ch)), title: `<span class="zh">${esc(w.hz)}</span>`, sub: () => `${esc(w.py)} · ${esc(w.my)}`, back: `/word/${w.id}` });
  }, null);
  // stroke order → guided writing → free writing, for each character of W.chars; then back to W.back
  // optional (笔画 tool): W.data = shapes from our own files, W.names = stroke names, W.say = recorded names instead of the device voice
  function writePage(W) {
    const chars = W.chars;
    const st = { ci: 0, round: 0 }; // 0 watch, 1-2 guided, 3 free
    const size = Math.max(220, Math.min(320, window.innerWidth - 72));
    const ctl = writeCtl = { alive: true, names: [] };
    function draw() {
      const rounds = ['r_watch', 'r_g1', 'r_g2', 'r_free'];
      const nextLabel = st.round < 3 ? t('next_step') : st.ci + 1 < chars.length ? t('next_char') : t('finish');
      $app.innerHTML = `
        ${header(`${t('write')} · ${W.title}`, `#${W.back}`)}
        <div class="card center">
          <div class="muted" style="font-size:13px">${W.sub(st.ci)}</div>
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
      Promise.all([loadHW(), (W.data || charData)(ch)]).then(([, data]) => {
        if (!ctl.alive || !document.getElementById('hwsvg')) return;
        ctl.names = W.names || SN.namesFor(ch, data.medians);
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
          if (S.settings.strokeNames) (W.say || speak)(ctl.names[i]);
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
            if (S.settings.strokeNames) (W.say || speak)(ctl.names[d.strokeNum]);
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
      else {
        if (W.onChar) W.onChar(st.ci);
        if (st.ci + 1 < chars.length) { st.ci++; st.round = 0; } else { toast(t('w_good'), 'ok'); return go(W.back); }
      }
      ctl.alive = true; draw();
    };
    draw();
  }

  /* ================= EXPLORE ================= */
  // Tools page: short rows, two side by side (icon + name only)
  const trow = (href, tint, icon, ch, title, locked = false) => { const g = !locked && !OPEN_ALL && (GUEST || !PREM()); return `<a class="trow tinted ${tint}${locked ? ' locked' : ''}${g ? ' glocked' : ''}" ${locked ? 'data-act="soon_tool"' : `href="${href}"`}>${TWM(ch)}<span class="bubble">${I(icon)}${locked || g ? `<span class="tlock">${I('lock')}</span>` : ''}</span><b>${title}</b>${locked ? '' : `<span class="go">${I('arrow_forward')}</span>`}</a>`; };
  route('/explore', () => {
    setScope('all');
    const tc = S.toolCourse === 'hsk' ? 'hsk' : S.toolCourse === 'jade' ? 'jade' : (S.lastCourse === 'hsk' && hskOpen() ? 'hsk' : 'jade');
    $app.innerHTML = `
      <div class="page-title title-row"><div><div class="eyebrow">${t('find_new')}</div><h1>${t('explore')}</h1></div>
        <a class="iconbtn" style="background:var(--t-lav);color:var(--c-lav);border-color:transparent" href="#/progress">${I('insights')}</a></div>
      <div class="tgrid one">
        ${trow('#/dict', 'teal', 'dictionary', '典', t('dict'))}
        ${trow('#/saved?sc=all', 'butter', 'bookmark', '藏', t('sv_title'))}
      </div>
      <div class="seg mt" style="display:flex;margin:18px 0 6px">
        <button style="flex:1" class="${tc === 'jade' ? 'on' : ''}" data-act="tcourse" data-v="jade">${I('school')} ${t('jd_title')}</button>
        <button style="flex:1" class="${tc === 'hsk' ? 'on' : ''}" data-act="tcourse" data-v="hsk">${I(hskOpen() ? 'menu_book' : 'lock')} HSK 3.0</button></div>
      <div class="section-t">${t('tools_practice')}</div>
      ${tc === 'jade' ? `<div class="tgrid one">
        ${trow('#/write?sc=jade', 'rose', 'draw', '写', t('write'))}
        ${trow('#/quiz?sc=jade', 'mint', 'quiz', '考', t('quiz'))}
        ${trow('#/listen?sc=jade', 'sky', 'headphones', '听', t('listen_t'))}
      </div><p class="muted" style="font-size:13px;margin:8px 4px 0">${t('jd_tools_sub')}</p>` : `<div class="tgrid one">
        ${trow('#/write?sc=all', 'rose', 'draw', '写', t('write'))}
        ${trow('#/quiz?sc=all', 'mint', 'quiz', '考', t('quiz'))}
        ${trow('#/listen?sc=all', 'sky', 'headphones', '听', t('listen_t'))}
      </div>`}
      <div class="section-t">${t('tools_cn')}</div>
      <div class="tgrid one">${(window.HSK_TOOLS || []).map(T => trow(T.href || '#/tool/' + T.id, T.tint, T.icon, T.ch, toolName(T), !!T.locked)).join('')}</div>
`;
  }, 'explore');
  /* ================= LISTENING PRACTICE (pick question types, like Quiz) ================= */
  // hz/mean/tone/sound: one word · sent/tf: one example sentence · reply: a line from a lesson dialogue → its answer
  // text: the book's own listening questions on a lesson text (book audio when the level has it, else the device voice)
  const LTYPES = ['hz', 'mean', 'tone', 'sound', 'sent', 'tf', 'reply', 'text'];
  const LT_ICON = { hz: 'translate', mean: 'lightbulb', tone: 'music_note', sound: 'hearing', sent: 'chat', tf: 'rule', reply: 'forum', text: 'record_voice_over' };
  const SOUND_PAIRS = ['zh-z', 'ch-c', 'sh-s', 'an-ang', 'en-eng', 'in-ing'];
  let lsTypes = ['hz', 'mean', 'sent', 'tf'], lsPairs = SOUND_PAIRS.slice(), ls = null, lsTok = 0;
  const TONE_V = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' };
  const TONE_OF = {}; Object.entries(TONE_V).forEach(([b, s]) => [...s].forEach((c, k) => { TONE_OF[c] = [b, k]; }));
  // other pinyin spellings of the same word with different tones (one syllable changed at a time)
  function toneVariants(py) {
    const ch = [...py], out = new Set();
    ch.forEach((c, i) => { const m = TONE_OF[c]; if (!m) return; [...TONE_V[m[0]]].forEach((v, k) => { if (k !== m[1]) { const x = ch.slice(); x[i] = v; out.add(x.join('')); } }); });
    return shuffle([...out]);
  }
  const VW = 'aāáǎàeēéěèiīíǐìoōóǒòuūúǔùüǖǘǚǜ';
  const ENDS = `(?![${VW}])`;
  // the same pinyin with one sound swapped (zh→z, an→ang …); null if the word has neither sound
  function soundSwap(py, pair) {
    const [x, y] = pair.split('-');
    if (x.length === 2 && x[1] === 'h') { // zh/z, ch/c, sh/s (initials)
      if (py.includes(x)) return { from: x, alt: py.replace(x, y) };
      const m = py.match(new RegExp(y + '(?!h)')); if (m) return { from: y, alt: py.slice(0, m.index) + x + py.slice(m.index + 1) };
      return null;
    }
    const v = TONE_V[x[0]] ? `[${x[0]}${TONE_V[x[0]]}]` : x[0];
    let m = py.match(new RegExp(`${v}ng${ENDS}`));
    if (m) return { from: y, alt: py.slice(0, m.index + 1) + 'n' + py.slice(m.index + 3) };
    m = py.match(new RegExp(`${v}n${ENDS}`));
    if (m && !(x === 'an' && /[jqxy]u$|[jqxy]ü$/.test(py.slice(0, m.index)))) return { from: x, alt: py.slice(0, m.index + 2) + 'g' + py.slice(m.index + 2) };
    return null;
  }
  const lsLevels = () => SC === 'jade' ? [] : SC === 'all' ? dataLevels() : [SC];
  function lsSentences() {
    const seen = new Set(), out = [];
    WORDS.forEach(w => (w.ex || []).forEach(e => { if (e.zh && e.my && !seen.has(e.zh)) { seen.add(e.zh); out.push(e); } }));
    return shuffle(out);
  }
  function lsTexts() {
    const out = [];
    if (SC === 'jade') { const keep = new Set(WORDS.map(w => w.jcode)); [].concat(...JADE_LEVELS.map(lv => (window['JADE' + lv] || {}).lessons || [])).filter(L => keep.has(L.code)).forEach((L, i) => L.texts.concat((L.talk || []).filter(T => T.lines.length)).forEach(T => out.push({ lv: 1, n: i + 1, T }))); }
    lsLevels().forEach(lv => { const L = window['HSK' + lv + '_LESSONS'] || {}; Object.keys(L).forEach(k => (L[k].texts || []).forEach(T => out.push({ lv, n: +k, T }))); });
    return out;
  }
  function makeLs(type, P) {
    const pick = arr => arr.length ? arr.pop() : null;
    if (type === 'hz' || type === 'mean' || type === 'tone' || type === 'sound') {
      for (let tries = 0; tries < 40; tries++) {
        const w = pick(P.words); if (!w) return null;
        if (type === 'hz') return { type, say: w.hz, w, opts: shuffle([w].concat(distractors(w, 3, 'hz'))).map(o => ({ zh: o.hz, ok: o === w })) };
        if (type === 'mean') return { type, say: w.hz, w, opts: shuffle([w].concat(distractors(w, 3, 'my'))).map(o => ({ tx: meaning(o), ok: o === w })) };
        const py = w.py.toLowerCase();
        if (type === 'tone') { const v = toneVariants(py).slice(0, 3); if (!v.length) continue; return { type, say: w.hz, w, opts: shuffle([py].concat(v)).map(p => ({ py: p, ok: p === py })) }; }
        const pairs = shuffle(lsPairs); for (const pr of pairs) { const s = soundSwap(py, pr); if (s && s.alt !== py) return { type, say: w.hz, w, pair: pr, opts: shuffle([py, s.alt]).map(p => ({ py: p, ok: p === py })) }; }
      }
      return null;
    }
    if (type === 'sent' || type === 'tf') {
      const e = pick(P.sents); if (!e) return null;
      const others = shuffle(P.allSents.filter(o => o !== e && o.my !== e.my)).slice(0, 3);
      if (type === 'sent') { if (others.length < 2) return null; return { type, say: e.zh, e, opts: shuffle([e].concat(others)).map(o => ({ tx: o.my, ok: o === e })) }; }
      const right = Math.random() < .5 || !others.length;
      return { type, say: e.zh, e, shown: right ? e.my : others[0].my, opts: [{ tf: 1, ok: right }, { tf: 0, ok: !right }] };
    }
    if (type === 'reply') {
      const r = pick(P.replies); if (!r) return null;
      const others = shuffle(P.allReplies.filter(o => o.b.zh !== r.b.zh)).slice(0, 2);
      if (others.length < 2) return null;
      return { type, say: r.a.zh, r, lv: r.lv, opts: shuffle([r].concat(others)).map(o => ({ zh: o.b.zh, py: o.b.py, ok: o === r })) };
    }
    if (type === 'text') {
      const x = pick(P.textQs); if (!x) return null;
      return { type, x, lv: x.lv, opts: x.q.opts.map((o, k) => ({ zh: o[0], py: o[1], ok: k === x.q.ans })) };
    }
    return null;
  }
  function buildLs(types) {
    const texts = lsTexts(), allSents = lsSentences();
    const allReplies = [];
    texts.forEach(({ lv, T }) => { if (T.passage || !T.lines) return; T.lines.forEach((a, i) => { const b = T.lines[i + 1]; if (b && a.sp && b.sp && a.sp !== b.sp && /[？?]/.test(a.zh) && !/[？?]$/.test(b.zh)) allReplies.push({ lv, a, b }); }); });
    const textQs = [];
    texts.forEach(({ lv, n: ln, T }) => (T.listen || []).forEach(q => textQs.push({ lv, ln, T, q })));
    const P = { words: shuffle(WORDS.filter(w => w.hz && w.py)), sents: allSents.slice(), allSents, replies: shuffle(allReplies), allReplies, textQs: shuffle(textQs) };
    const qs = [];
    for (let i = 0; i < 10; i++) {
      let q = null;
      for (const ty of [types[Math.floor(Math.random() * types.length)]].concat(shuffle(types))) { q = makeLs(ty, P); if (q) break; }
      if (!q) break; qs.push(q);
    }
    return qs;
  }
  function startLs(again) {
    const types = again && ls && ls.types ? ls.types : lsTypes.slice();
    if (!types.length) { toast(t('pick_type'), 'warn'); return; }
    if (types.includes('sound') && !lsPairs.length) { toast(t('ls_pick_pair'), 'warn'); return; }
    const need = types.some(x => x === 'reply' || x === 'text') ? lsLevels().filter(lv => !lessonsReady(lv)) : [];
    const begin = () => {
      const qs = buildLs(types);
      if (qs.length < 3) { toast(t('ls_none'), 'warn'); return; }
      ls = { types, qs, i: 0, score: 0, answered: false, picked: -1, back: location.hash }; go('/listen/run');
    };
    if (!need.length) return begin();
    toast(t('ld_loading'));
    Promise.all(need.map(ensureLessons)).then(begin, () => toast(t('ld_fail'), 'warn'));
  }
  route('/listen', (q) => {
    setScope(q.sc || 'all');
    const lvChips = SC !== 'jade' && (Object.keys(LV).length > 1 || dataLevels().length > 1) ? `<div class="section-t">${t('ls_level')}</div>
      <div class="chips">${['all'].concat(dataLevels()).map(k => `<a class="chip ${String(SC) === String(k) ? 'on' : ''}" href="#/listen?sc=${k}" data-replace="1">${k === 'all' ? t('ls_all') : 'HSK ' + k}</a>`).join('')}</div>` : '';
    $app.innerHTML = `
      ${header(t('listen_t') + scTitle(), SCALL() ? '#/explore' : '#/hsk/' + SC)}
      ${lvChips}
      <div class="section-t">${t('q_types')}</div>
      <div class="checks lschecks">${LTYPES.filter(k => SC !== 'jade' || k !== 'text').map(k => { const on = lsTypes.includes(k); return `<label class="check ${on ? 'on' : ''}" data-act="lstype" data-k="${k}">${I(on ? 'check_circle' : 'radio_button_unchecked', on ? 'fill' : '')}<span><b>${t('lt_' + k)}</b><br><span class="muted" style="font-size:12.5px">${t('lts_' + k)}</span></span></label>`; }).join('')}</div>
      ${lsTypes.includes('sound') ? `<div class="section-t">${t('ls_pairs')}</div>
        <div class="chips">${SOUND_PAIRS.map(p => `<button class="chip ${lsPairs.includes(p) ? 'on' : ''}" data-act="lspair" data-k="${p}">${p.replace('-', ' · ')}</button>`).join('')}</div>` : ''}
      <button class="btn block mt" data-act="lsstart">${t('q_start')}</button>`;
  }, 'explore');
  // play what the question is about: a word/sentence with the device voice, a lesson text with the book audio
  function lsPlay(rate) {
    const q = ls && ls.qs[ls.i]; if (!q) return;
    if (q.type !== 'text') { speak(q.say, rate); return; }
    const tok = ++lsTok, T = q.x.T, lines = T.lines || [];
    stopAudio(); markLs(true);
    const end = () => { if (tok === lsTok) markLs(false); };
    const viaTts = async () => { for (const l of lines) { if (tok !== lsTok) return; await tts(l.say || l.zh, rate); } end(); };
    if (!T.track || (LEVEL_INFO[q.lv] || {}).audio === false || S.settings.audioFiles === false) return viaTts();
    const a = new Audio(MEDIA(q.lv) + 'audio/' + T.track + '.mp3'); curAudio = a;
    a.playbackRate = Math.max(0.5, Math.min(2, (S.settings.rate || 1) * (rate || 1)));
    let fell = false; const fb = () => { if (fell || tok !== lsTok) return; fell = true; viaTts(); };
    a.onerror = fb; a.onended = end;
    a.play().catch(err => { if (err && err.name === 'NotAllowedError') end(); else fb(); });
  }
  function lsStop() { lsTok++; stopAudio(); markLs(false); }
  function markLs(on) { const b = document.querySelector('[data-act=lsplay]'); if (b && ls && ls.qs[ls.i] && ls.qs[ls.i].type === 'text') { b.classList.toggle('on', on); b.innerHTML = I(on ? 'stop' : 'volume_up', 'fill'); b.dataset.on = on ? '1' : ''; } }
  route('/listen/run', () => { if (!ls) return go('/listen'); drawLs(); }, null);
  function drawLs() {
    const L = ls; if (L.i >= L.qs.length) return drawLsEnd();
    const q = L.qs[L.i], lvq = q.lv || (SCALL() ? 1 : SC), showPy = S.settings.showPinyin !== false && lvq <= 2; // HSK 3+: pinyin only after answering
    const play = `<div class="lsplay"><button class="round" data-act="lsplay" style="width:84px;height:84px">${I('volume_up', 'fill')}</button>${q.type === 'text' ? '' : `<button class="round sm ghostround" data-act="lsslow" aria-label="${t('ls_slow')}">${I('slow_motion_video')}</button>`}</div>`;
    let ask = '';
    if (q.type === 'tf') ask = `<div class="ls-ask">${t('ls_q_tf')}</div><div class="ls-shown" lang="my">${esc(q.shown)}</div>`;
    else if (q.type === 'reply') ask = `<div class="ls-ask">${t('ls_q_reply')}</div>`;
    else if (q.type === 'sound') ask = `<div class="ls-ask">${t('ls_q_sound')} <span class="pill" style="padding:2px 10px">${q.pair.replace('-', ' · ')}</span></div>`;
    else if (q.type === 'tone') ask = `<div class="ls-ask">${t('lts_tone')}</div>`;
    else if (q.type === 'text') ask = `<div class="ls-ask">${t('ls_q_text')} <span class="muted">· HSK ${q.lv} · ${t('lesson_n', { n: q.x.ln })}</span></div>
      <div class="ls-tq zh">${esc(q.x.q.q)}</div>${showPy ? `<div class="py">${esc(q.x.q.py)}</div>` : ''}`;
    const optHtml = (o, k) => {
      let cls = ''; if (L.answered) { if (o.ok) cls = 'is-right'; else if (k === L.picked) cls = 'is-wrong'; }
      const inner = o.tf != null ? `${I(o.tf ? 'check' : 'close')} ${t(o.tf ? 'ls_true' : 'ls_false')}`
        : o.zh != null ? `<span class="zh">${esc(o.zh)}</span>${o.py && (showPy || L.answered) ? `<small class="py">${esc(o.py)}</small>` : ''}`
        : o.py != null ? `<span class="pyopt">${esc(o.py)}</span>` : esc(o.tx);
      return `<button class="opt ${o.zh != null && !o.py ? 'zhopt' : ''} ${o.tf != null ? 'tfopt' : ''} ${cls}" data-act="lspick" data-k="${k}" ${L.answered ? 'disabled' : ''}>${inner}</button>`;
    };
    let fb = '';
    if (L.answered) {
      const ok = q.opts[L.picked] && q.opts[L.picked].ok;
      const heard = q.w ? `<b class="zh">${esc(q.w.hz)}</b> ${esc(q.w.py)} — ${esc(meaning(q.w))}`
        : q.e ? `<b class="zh">${esc(q.e.zh)}</b><br>${esc(q.e.py || '')}<br>${esc(q.e.my)}`
        : q.r ? `<b class="zh">${esc(q.r.a.zh)}</b> ${esc(q.r.a.my || '')}<br><b class="zh">${esc(q.r.b.zh)}</b> ${esc(q.r.b.my || '')}`
        : q.x ? (q.x.T.lines || []).map(l => `<span class="zh">${esc(l.zh)}</span>`).join('<br>') : '';
      fb = `<div class="feedback ${ok ? 'ok' : 'no'}"><b>${ok ? t('correct') : t('ls_wrong')}</b><div class="ls-heard"><span class="muted">${t('ls_heard')}</span><br>${heard}</div></div>
        <button class="btn block mt" data-act="lsnext">${L.i + 1 < L.qs.length ? t('next_q') : t('see_result')}</button>`;
    }
    $app.innerHTML = `
      ${header(`${t('listen_t')} <span class="muted" style="font-weight:500">${n(L.i + 1)}/${n(L.qs.length)}</span>`, '#/listen')}
      <div class="toprog"><i style="width:${L.i / L.qs.length * 100}%"></i></div>
      <div class="card q-prompt">${WM('听')}<div class="lab">${t('lt_' + q.type)}</div>${play}${ask}</div>
      <div class="opts ${q.type === 'tf' ? 'tfopts' : ''}">${q.opts.map(optHtml).join('')}</div>${fb}`;
    if (!L.answered) setTimeout(() => { if (ls === L && L.qs[L.i] === q) lsPlay(); }, 300);
  }
  function lsAnswer(k) {
    const L = ls; if (!L || L.answered) return;
    const q = L.qs[L.i]; L.answered = true; L.picked = k;
    if (q.opts[k] && q.opts[k].ok) L.score++;
    if (q.type === 'text') lsStop();
    drawLs();
  }
  function drawLsEnd() {
    const L = ls, xp = L.score * 10;
    S.xp += xp; dayRec().quiz++; save();
    $app.innerHTML = `
      ${header(t('result'), '#/listen')}
      <div class="card score"><div class="num">${n(L.score)}<span class="muted" style="font-size:28px">/${n(L.qs.length)}</span></div><div class="muted">+${n(xp)} ${t('ink')}</div></div>
      <div class="grid2 mt"><a class="btn ghost" href="#/listen">${t('ls_change')}</a><button class="btn" data-act="lsagain">${t('again')}</button></div>`;
  }

  /* ================= TOOLS: Chinese corner ================= */
  // names: Chinese only in the Chinese UI, otherwise “中文 (translation)”
  const toolName = T => S.settings.lang === 'zh' ? T.zh : `${T.zh} <span class="tn-tr">(${esc(S.settings.lang === 'en' ? T.e : T.m)})</span>`;
  const trSub = o => S.settings.lang === 'zh' ? (o.z || o.m) : S.settings.lang === 'en' ? (o.e || o.m) : (o.m || o.e);
  // content translation: Burmese or English (Chinese UI follows the meaning-language setting)
  const trTx = o => { if (!o) return ''; const en = S.settings.lang === 'en' || (S.settings.lang === 'zh' && S.settings.meaning === 'en'); return en ? (o.e || o.m || '') : (o.m || o.e || ''); };
  const grpTitle = g => !g.t ? '' : S.settings.lang === 'zh' ? g.t.zh : `${esc(g.t.zh)} · ${esc(trTx(g.t))}`;
  const spk = (text, inner, cls = '', who = '') => `<button class="tl-say ${cls}" data-act="speak" data-text="${esc(text)}"${who ? ` data-who="${esc(who)}"` : ''}>${inner}</button>`;
  const exLine = x => `<div class="tl-ex">${spk(x.zh, I('volume_up'))}<div><div class="zh">${esc(x.zh)}</div>${x.py ? `<div class="py">${esc(x.py)}</div>` : ''}${trTx(x) ? `<div class="muted">${esc(trTx(x))}</div>` : ''}</div></div>`;
  // 成语 card: characters one by one, meaning, how Burmese says it, usage pattern, examples, tip, similar/opposite idioms
  const CY_TAG = { b: '褒义', p: '贬义', n: '中性' };
  const cyLink = hz => { const j = cyIdx()[hz]; return j != null ? `<a class="chip cylink" href="#/tool/idioms/${j}"><span class="zh">${esc(hz)}</span></a>` : `<span class="chip cylink off2"><span class="zh">${esc(hz)}</span></span>`; };
  // "how to use": a list of {p: pattern, m: meaning, e: {zh, m}} rows, or an older single string with patterns split by ' · '
  const cyUse = u => Array.isArray(u) ? u : trTx(u).split(' · ').map(p => ({ p }));
  // story (last on the card): Chinese paragraphs; pinyin and translation stay hidden until their button is pressed
  let cyShowPy = false, cyShowTr = false, cyTok = 0;
  const cyStory = st => `<div class="cy-st ${cyShowPy ? '' : 'nopy'} ${cyShowTr ? '' : 'notr'}" id="cyst">
      <div class="cy-st-h">${I('auto_stories')}<b>${t('cy_st_' + st.k)}</b><button class="trackbtn" data-act="cyplay">${I('play_circle', 'fill')}<span>${t('l_play')}</span></button></div>
      <div class="ltoggles"><button class="chip ${cyShowPy ? 'on' : ''}" data-act="cypy">Pinyin</button>${S.settings.lang === 'zh' ? '' : `<button class="chip ${cyShowTr ? 'on' : ''}" data-act="cytr">${t('l_tr')}</button>`}</div>
      ${st.p.map(x => `<div class="cy-sp" data-act="speak" data-text="${esc(x.zh)}"><div class="dpy">${esc(x.py)}</div><div class="zh">${esc(x.zh)}</div>${S.settings.lang === 'zh' ? '' : `<div class="dtr">${esc(trTx(x))}</div>`}</div>`).join('')}</div>`;
  // read the whole story paragraph by paragraph; stops when the card is left or the button is pressed again
  async function cyPlay() {
    const box = document.getElementById('cyst'); if (!box) return;
    const btn = box.querySelector('[data-act=cyplay]'), ps = [...box.querySelectorAll('.cy-sp')];
    const mark = on => { btn.classList.toggle('on', on); btn.innerHTML = I(on ? 'stop_circle' : 'play_circle', 'fill') + `<span>${t(on ? 'l_stop' : 'l_play')}</span>`; };
    const hi = k => ps.forEach((el, j) => el.classList.toggle('hi', j === k));
    if (playing === 'cyst' && btn.classList.contains('on')) { playing = null; stopAudio(); mark(false); hi(-1); return; }
    const tok = ++cyTok, on = () => tok === cyTok && playing === 'cyst' && box.isConnected;
    stopAudio(); playing = 'cyst'; mark(true);
    for (let k = 0; k < ps.length && on(); k++) { hi(k); await tts(ps[k].dataset.text); }
    if (on()) { playing = null; mark(false); hi(-1); }
  }
  function cyStop() { if (playing === 'cyst') { playing = null; stopAudio(); } }
  window.addEventListener('hashchange', cyStop);
  const idiomCard = c => `<div class="card tl-card cy">
      <div class="tl-top">${spk(c.hz, I('volume_up'))}<div style="flex:1;min-width:0"><div class="tl-hz zh">${esc(c.hz)}</div><div class="py">${esc(c.py)}</div>
        <div class="cy-tags"><span class="cy-lv">${esc(c.lv)}</span><span class="cy-tag ${c.tag}">${S.settings.lang === 'zh' ? CY_TAG[c.tag] : `${CY_TAG[c.tag]} · ${t('cy_' + c.tag)}`}</span></div></div></div>
      <div class="cy-lb">${t('cy_lit')}</div>
      <div class="cy-lit">${c.lit.map(x => `<span class="cy-ch"><b class="zh">${esc(x.c)}</b><small>${esc(x.m)}</small></span>`).join('')}</div>
      ${c.sl ? `<div class="cy-sl"><span class="cy-lb">${t('cy_sl')}</span><span>${esc(trTx(c.sl))}</span></div>` : ''}
      <div class="tl-mean">${esc(trTx(c.tr))}</div>
      ${c.my ? `<div class="cy-row"><span class="cy-lb">${t('cy_my')}</span><span>${esc(trTx(c.my))}</span></div>` : ''}
      ${c.use ? `<div class="cy-lb">${t('cy_use')}</div><div class="cy-use">${cyUse(c.use).map(u => `<div class="cy-u"><b class="zh">${esc(u.p)}</b>${u.m ? `<span>${esc(u.m)}</span>` : ''}${u.ex ? exLine(u.ex) : ''}</div>`).join('')}</div>` : ''}
      ${(c.ex || []).map(exLine).join('')}
      ${c.tip ? `<div class="tip cy-tip">${I('lightbulb')}<div>${esc(trTx(c.tip))}</div></div>` : ''}
      ${c.syn ? `<div class="cy-rel"><span class="cy-lb">${t('cy_syn')}</span><div class="cy-relc">${c.syn.map(cyLink).join('')}</div></div>` : ''}
      ${c.ant ? `<div class="cy-rel"><span class="cy-lb">${t('cy_ant')}</span><div class="cy-relc">${c.ant.map(cyLink).join('')}</div></div>` : ''}
      ${c.st && c.st.p ? cyStory(c.st) : ''}</div>`;
  // 成语 index page works like a book's table of contents: guide + group tiles (all / HSK level / topic / pattern);
  // a group opens its own list page (#/tool/idioms/g-<key>); a card's prev/next follows the group it was opened from
  let cyG = 'all', cyNum = '', cyIdxM = null;
  const CY_TH_P = ['quality', 'action', 'wisdom', 'talk', 'look', 'appear'];
  const CY_TH_O = ['effort', 'time', 'work', 'animal', 'nature', 'color', 'rare', 'life', 'desc'];
  const CY_PAT = ['yi', 'bu', 'num', 'pair', 'ru', 'axax', 'er', 'other'];
  const CY_NUM = '一二两三四五六七八九十百千万';
  const CY_LV = { lv5: 'HSK 5', lv6: 'HSK 6', lv79: 'HSK 7–9', lv0: '' };
  const cyIdx = () => cyIdxM || (cyIdxM = Object.fromEntries((window.HSK_CHENGYU || []).map((c, i) => [c.hz, i])));
  function cyNeed(T) {
    if (window.HSK_CHENGYU) return true;
    const cur = location.hash;
    $app.innerHTML = `${header(toolName(T), '#/explore')}<div class="lvload"><div class="spin"></div><span class="muted">${t('ld_loading')}</span></div>`;
    loadScript(T.groups[0].src).then(() => { if (location.hash === cur) render(); },
      () => { if (location.hash === cur) $app.innerHTML = `${header(toolName(T), '#/explore')}<div class="lvload"><span class="muted">${t('ld_fail')}</span><button class="btn" data-act="ldretry">${t('ld_retry')}</button></div>`; });
    return false;
  }
  const cyLvName = lv => lv || t('cy_out');
  // group key → [title, test]
  function cyGroup(g) {
    if (g in CY_LV) return [cyLvName(CY_LV[g]), c => c.lv === CY_LV[g]];
    if (g.startsWith('th-')) { const v = g.slice(3); return [t('cy_th_' + v), c => c.ths.includes(v)]; }
    if (g.startsWith('pat-')) { const v = g.slice(4); return [t('cy_pat_' + v), c => c.pats.includes(v)]; }
    if (g.startsWith('st-')) { const v = g.slice(3); return [t('cy_st_' + v), c => c.st && c.st.k === v]; }
    return [t('cy_all'), () => true];
  }
  // indices in the current group (and digit filter inside “numbers”)
  const cyList = () => { const f = cyGroup(cyG)[1]; return window.HSK_CHENGYU.map((c, i) => [c, i]).filter(([c]) => f(c) && (cyG !== 'pat-num' || !cyNum || c.hz.includes(cyNum))); };
  const cyRow = (c, i) => `<a class="card row-link cyrow" href="#/tool/idioms/${i}">
      <div class="tx"><b class="zh cyhz">${esc(c.hz)}</b><span class="py">${esc(c.py)}</span><span class="cymy">${esc(trTx(c.my) || trTx(c.tr))}</span></div>
      <span class="cy-dot ${c.tag}"></span>${go_}</a>`;
  function idiomList(T) {
    if (!cyNeed(T)) return;
    const L = window.HSK_CHENGYU;
    const tile = g => { const [title, f] = cyGroup(g); const k = L.filter(f).length; return k ? `<a class="card cytile" href="#/tool/${T.id}/g-${g}"><span>${esc(title)}</span><b>${n(k)}</b></a>` : ''; };
    const sec = (title, keys) => `<div class="section-t cysec">${title}</div><div class="cytiles">${keys.map(tile).join('')}</div>`;
    $app.innerHTML = `
      ${header(toolName(T), '#/explore')}
      <a class="card row-link cyguide" href="#/tool/${T.id}/guide"><span class="bubble ${T.tint}">${I('menu_book')}</span><div class="tx"><b>${t('cy_guide')}</b><span class="muted">${t('cy_guide_sub')}</span></div>${go_}</a>
      <a class="card row-link cyall" href="#/tool/${T.id}/g-all"><span class="bubble ${T.tint}"><b class="zh cybub">成</b></span><div class="tx"><b>${t('cy_all')}</b><span class="muted">${t('cy_all_sub', { n: n(L.length) })}</span></div>${go_}</a>
      ${sec(t('cy_g_story'), ['st-yy', 'st-ls', 'st-sh'])}
      ${sec(t('cy_g_people'), CY_TH_P.map(v => 'th-' + v))}
      ${sec(t('cy_g_other'), CY_TH_O.map(v => 'th-' + v))}
      ${sec(t('cy_v_pat'), CY_PAT.map(v => 'pat-' + v))}`;
  }
  function idiomGroup(T, g) {
    if (cyG !== g) { cyG = g; cyNum = ''; }
    const L = window.HSK_CHENGYU, list = cyList();
    const chip = (v, label, k) => `<button class="chip ${cyNum === v ? 'on' : ''}" data-act="cynum" data-v="${v}">${label} <small class="cycnt">${n(k)}</small></button>`;
    const digits = g === 'pat-num' ? `<div class="chips cychips cynum">${chip('', t('cy_all'), L.filter(c => c.pats.includes('num')).length)}${[...CY_NUM].filter(d => L.some(c => c.hz.includes(d))).map(d => chip(d, `<span class="zh">${d}</span>`, L.filter(c => c.hz.includes(d)).length)).join('')}</div>` : '';
    $app.innerHTML = `
      ${header(esc(cyGroup(g)[0]), '#/tool/' + T.id)}
      <div class="cy-legend"><span><i class="cy-dot b"></i>${t('cy_b')}</span><span><i class="cy-dot p"></i>${t('cy_p')}</span><span><i class="cy-dot n"></i>${t('cy_n')}</span><span class="cy-legn">${n(list.length)}</span></div>
      ${digits}
      ${list.map(([c, i]) => cyRow(c, i)).join('')}`;
  }
  const idiomGuide = T => guidePage(T, window.HSK_CHENGYU_GUIDE || [], t('cy_guide'), t('cy_guide_go'));
  // “what is …” reading page shared by 成语, 俗语 and 名言
  function guidePage(T, G, title, goLabel) {
    const gx = x => x.ok === false
      ? `<div class="cy-gx bad">${I('close')}<div><div class="zh"><s>${esc(x.zh)}</s></div><div class="muted">${esc(x.m)}</div></div></div>`
      : x.ok === true ? `<div class="cy-gx good">${I('check')}<div><div class="zh">${esc(x.zh)}</div>${x.py ? `<div class="py">${esc(x.py)}</div>` : ''}</div></div>` : exLine(x);
    $app.innerHTML = `
      ${header(title, '#/tool/' + T.id)}
      ${G.map(s => `<div class="card tl-card cyg"><div class="cyg-t">${esc(s.t)}</div>${s.p.map(p => `<p>${esc(p)}</p>`).join('')}${s.ex.map(gx).join('')}</div>`).join('')}
      <a class="btn" style="width:100%;margin-top:14px" href="#/tool/${T.id}">${goLabel}</a>`;
  }
  function idiomPage(T, k) {
    if (!cyNeed(T)) return;
    if (k === 'guide') return idiomGuide(T);
    if (k.startsWith('g-')) return idiomGroup(T, k.slice(2));
    if (/^h-/.test(k)) { const j = window.HSK_CHENGYU.findIndex(x => x.hz === decodeURIComponent(k.slice(2))); return goReplace('/tool/' + T.id + (j < 0 ? '' : '/' + j)); }
    const L = window.HSK_CHENGYU, i = +k, c = L[i];
    if (!c) return goReplace('/tool/' + T.id);
    const ord = cyList().map(x => x[1]), p = ord.indexOf(i), prv = ord[p - 1], nxt = ord[p + 1];
    const nav = (j, icon, label) => j != null && L[j] ? `<button class="btn ghost" style="flex:1" data-act="cygo" data-h="/tool/${T.id}/${j}">${icon === 'chevron_left' ? I(icon) + ' ' : ''}<span class="zh">${esc(label)}</span>${icon === 'chevron_right' ? ' ' + I(icon) : ''}</button>` : '<span style="flex:1"></span>';
    $app.innerHTML = `
      ${header(toolName(T), '#/tool/' + T.id, mkBtn(T.id, 'h-' + c.hz, c.hz, c.py, trTx(c.my || c.tr)))}
      <div class="cytopinfo muted">${p >= 0 ? `${n(p + 1)} / ${n(ord.length)} · ` : ''}${c.ths.map(v => t('cy_th_' + v)).join(' · ')}</div>
      ${idiomCard(Object.assign({}, c, { lv: cyLvName(c.lv) }))}
      ${p >= 0 ? `<div style="display:flex;gap:10px;margin-top:14px">${nav(prv, 'chevron_left', L[prv] ? L[prv].hz : '')}${nav(nxt, 'chevron_right', L[nxt] ? L[nxt].hz : '')}</div>` : ''}`;
  }
  /* ---------- 俗语 + 名言: one set of pages for both tools — content in data/suyu.js and data/mingyan.js ----------
     index (guide + group tiles) → group list (#/tool/<id>/g-<key>) → card (#/tool/<id>/<n>); prev/next follows the group */
  const SAY = {
    sayings: { data: () => window.HSK_SUYU, guide: () => window.HSK_SUYU_GUIDE, ch: '俗', sec: [['sy_g_kind', ['k-su', 'k-yan', 'k-guan', 'k-xie', 'k-cy']], ['sy_g_topic', ['th-work', 'th-people', 'th-life', 'th-family', 'th-money', 'th-body', 'th-sky']]] },
    quotes: { data: () => window.HSK_MINGYAN, guide: () => window.HSK_MINGYAN_GUIDE, ch: '名', sec: [['sy_g_kind', ['k-ming', 'k-ge']], ['sy_g_topic', ['th-study', 'th-effort', 'th-self', 'th-life', 'th-time', 'th-wisdom', 'th-friend', 'th-love', 'th-home', 'th-nature']]] }
  };
  const SY_K = { su: '俗语', yan: '谚语', guan: '惯用语', xie: '歇后语', cy: '成语', ming: '名言', ge: '格言' };
  const syG = { sayings: 'all', quotes: 'all' };
  // text for the voice: “——” is a pause, the pun note in （） is not read
  const sySay = z => z.replace(/（.*?）/g, '').replace(/——/g, '，');
  const syEx = x => `<div class="tl-ex">${spk(sySay(x.zh), I('volume_up'))}<div><div class="zh">${esc(x.zh)}</div>${x.py ? `<div class="py">${esc(x.py)}</div>` : ''}${x.m ? `<div class="muted">${esc(x.m)}</div>` : ''}</div></div>`;
  const syBy = () => window.HSK_MINGYAN_BY || {};
  function syNeed(T) {
    if (SAY[T.id].data()) return true;
    const cur = location.hash;
    $app.innerHTML = `${header(toolName(T), '#/explore')}<div class="lvload"><div class="spin"></div><span class="muted">${t('ld_loading')}</span></div>`;
    loadScript(T.groups[0].src).then(() => { if (location.hash === cur) render(); },
      () => { if (location.hash === cur) $app.innerHTML = `${header(toolName(T), '#/explore')}<div class="lvload"><span class="muted">${t('ld_fail')}</span><button class="btn" data-act="ldretry">${t('ld_retry')}</button></div>`; });
    return false;
  }
  // group key → [title (html), test]
  function syGroup(g) {
    if (g === 'mm') return [t('sy_mm'), c => c.mm];
    if (g.startsWith('k-')) { const v = g.slice(2); return [`<span class="zh">${SY_K[v]}</span>${S.settings.lang === 'zh' ? '' : ' · ' + t('sy_k_' + v)}`, c => c.k === v]; }
    if (g.startsWith('th-')) { const v = g.slice(3); return [t('sy_th_' + v), c => c.th === v]; }
    if (g.startsWith('by-')) { const v = g.slice(3), a = syBy()[v]; return [`<span class="zh">${esc(v)}</span>${a && a.m && S.settings.lang === 'my' ? ' · ' + esc(a.m) : ''}`, c => c.by === v]; }
    return [t('cy_all'), () => true];
  }
  // inside a topic the kinds (俗语, 惯用语, 歇后语 …) are spread evenly instead of one kind after another
  const syList = T => {
    const g = syG[T.id], f = syGroup(g)[1], L = SAY[T.id].data().map((c, i) => [c, i]).filter(([c]) => f(c));
    if (g === 'mm') return L.sort((a, b) => a[0].mm.localeCompare(b[0].mm, 'my')); // in Burmese alphabetical order
    if (!g.startsWith('th-')) return L;
    const tot = {}, seen = {}; L.forEach(([c]) => { tot[c.k] = (tot[c.k] || 0) + 1; });
    return L.map(x => { const k = x[0].k; seen[k] = (seen[k] || 0) + 1; return [(seen[k] - .5) / tot[k], x]; }).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  };
  function syIndex(T) {
    const D = SAY[T.id], L = D.data();
    const tile = g => { const [title, f] = syGroup(g), k = L.filter(f).length; return k ? `<a class="card cytile" href="#/tool/${T.id}/g-${encodeURIComponent(g)}"><span>${title}</span><b>${n(k)}</b></a>` : ''; };
    const sec = (title, keys) => `<div class="section-t cysec">${title}</div><div class="cytiles">${keys.map(tile).join('')}</div>`;
    // authors with two or more quotes get their own tile; the others are found through the topics
    const cnt = {}; L.forEach(c => { if (c.by) cnt[c.by] = (cnt[c.by] || 0) + 1; });
    const by = Object.keys(cnt).filter(k => cnt[k] > 1).sort((a, b) => cnt[b] - cnt[a]);
    $app.innerHTML = `
      ${header(toolName(T), '#/explore')}
      <a class="card row-link cyguide" href="#/tool/${T.id}/guide"><span class="bubble ${T.tint}">${I('menu_book')}</span><div class="tx"><b>${t('sy_guide_' + T.id)}</b><span class="muted">${t('sy_guide_sub')}</span></div>${go_}</a>
      <a class="card row-link cyall" href="#/tool/${T.id}/g-all"><span class="bubble ${T.tint}"><b class="zh cybub">${D.ch}</b></span><div class="tx"><b>${t('cy_all')}</b><span class="muted">${t('sy_all_sub', { n: n(L.length) })}</span></div>${go_}</a>
      ${L.some(c => c.mm) ? `<a class="card row-link cyall" href="#/tool/${T.id}/g-mm"><span class="bubble ${T.tint}">${I('translate')}</span><div class="tx"><b>${t('sy_mm')}</b><span class="muted">${t('sy_mm_sub', { n: n(L.filter(c => c.mm).length) })}</span></div>${go_}</a>` : ''}
      ${D.sec.map(([h, keys]) => sec(t(h), keys)).join('')}
      ${by.length ? sec(t('sy_g_by'), by.map(v => 'by-' + v)) : ''}`;
  }
  function syGroupPage(T, g) {
    syG[T.id] = g;
    const list = syList(T); if (!list.length) return goReplace('/tool/' + T.id);
    $app.innerHTML = `
      ${header(syGroup(g)[0], '#/tool/' + T.id)}
      <div class="searchbox sysearch">${I('search')}<input class="search" id="syq" placeholder="${t('sy_find')}" autocomplete="off"></div>
      ${list.map(([c, i]) => `<a class="card row-link cyrow syrow" href="#/tool/${T.id}/${i}" data-q="${esc([c.zh, pyPlain(c.py)[0], c.tr, c.my, c.mm, c.by].filter(Boolean).join(' ').toLowerCase())}">
        <div class="tx">${g === 'mm' ? `<b class="symm">${esc(c.mm)}</b>` : ''}<b class="zh cyhz">${esc(c.zh)}</b><span class="cymy">${esc(g === 'mm' ? c.tr : c.mm || c.my || c.tr)}</span>${c.by ? `<span class="sysrc zh">${esc(c.by)}</span>` : c.book ? `<span class="sysrc zh">${esc(c.book)}</span>` : T.id === 'sayings' && !g.startsWith('k-') ? `<span class="sysrc zh">${SY_K[c.k]}</span>` : ''}</div>${go_}</a>`).join('')}
      <div class="muted center" id="synone" hidden style="padding:24px 0">${t('sy_none')}</div>`;
    // the rows are only hidden and shown while typing, so Burmese / Chinese input is never interrupted
    const q = document.getElementById('syq'), rows = [...document.querySelectorAll('.syrow')], none = document.getElementById('synone');
    q.addEventListener('input', () => { const v = q.value.trim().toLowerCase(); let k = 0; rows.forEach(r => { const ok = !v || r.dataset.q.includes(v); r.hidden = !ok; if (ok) k++; }); none.hidden = k > 0; });
  }
  function syCard(T, c) {
    const a = c.by && syBy()[c.by], row = (k, v) => `<div class="cy-row"><span class="cy-lb">${t(k)}</span><span>${v}</span></div>`;
    return `<div class="card tl-card cy sy">
      <div class="tl-top">${spk(sySay(c.zh), I('volume_up'))}<div style="flex:1;min-width:0">${c.pt.map(([z, p], i) => `<div class="syl ${c.k === 'xie' && i === c.pt.length - 1 ? 'ans' : ''}"><div class="py">${esc(p)}</div><div class="tl-hz zh">${c.k === 'xie' && i === c.pt.length - 1 ? '<i>——</i>' : ''}${esc(z)}</div></div>`).join('')}
        <div class="cy-tags"><span class="cy-tag n"><span class="zh">${SY_K[c.k]}</span>${S.settings.lang === 'zh' ? '' : ` · ${t('sy_k_' + c.k)}`}</span>${c.book ? `<span class="cy-tag n zh">${esc(c.book)}</span>` : ''}</div></div></div>
      <div class="cy-lb">${t('sy_words')}</div>
      <div class="cy-lit">${c.w.map(x => `<span class="cy-ch"><b class="zh">${esc(x.c)}</b><small>${esc(x.m)}</small></span>`).join('')}</div>
      ${c.now ? `<div class="cy-lb">${t('sy_now')}</div><div class="cy-use"><div class="cy-u">${syEx(c.now)}</div></div>` : ''}
      ${c.sl ? `<div class="cy-sl"><span class="cy-lb">${t('cy_sl')}</span><span>${esc(c.sl)}</span></div>` : ''}
      <div class="tl-mean">${esc(c.tr)}</div>
      ${c.mm ? `<div class="sy-mm">${I('translate')}<div><small>${t('sy_mm')}</small><b>${esc(c.mm)}</b></div></div>` : ''}
      ${c.my ? row('cy_my', esc(c.my)) : ''}
      <div class="cy-lb">${t(c.use ? 'cy_use' : 'sy_when')}</div>
      <div class="cy-use"><div class="cy-u">${c.use ? `<b class="zh">${esc(c.use)}</b><span>${esc(c.um)}</span>` : `<span>${esc(c.when)}</span>`}${syEx(c.ex)}</div></div>
      ${c.tip ? `<div class="tip cy-tip">${I('lightbulb')}<div>${esc(c.tip)}</div></div>` : ''}
      ${a ? `<div class="sy-by"><div><b class="zh">${esc(c.by)}</b> <span class="py">${esc(a.py)}</span>${a.m ? ` · ${esc(a.m)}` : ''}</div><small>${esc(a.era)}</small><p>${esc(a.bio)}</p></div>` : ''}</div>`;
  }
  function syPage(T, k) {
    if (!syNeed(T)) return;
    if (!k) return syIndex(T);
    if (k === 'guide') return guidePage(T, SAY[T.id].guide(), t('sy_guide_' + T.id), t('sy_guide_go'));
    if (k.startsWith('g-')) return syGroupPage(T, decodeURIComponent(k.slice(2)));
    if (/^h-/.test(k)) { const j = SAY[T.id].data().findIndex(x => x.zh === decodeURIComponent(k.slice(2))); return goReplace('/tool/' + T.id + (j < 0 ? '' : '/' + j)); }
    const L = SAY[T.id].data(), i = +k, c = L[i];
    if (!c) return goReplace('/tool/' + T.id);
    let ord = syList(T).map(x => x[1]);
    if (!ord.includes(i)) { syG[T.id] = 'all'; ord = L.map((_, j) => j); }
    const p = ord.indexOf(i), nav = (j, dir) => j == null ? '<span style="flex:1"></span>' : `<button class="btn ghost" style="flex:1;min-width:0" data-act="cygo" data-h="/tool/${T.id}/${j}">${dir < 0 ? I('chevron_left') + ' ' + t('sy_prev') : t('sy_next') + ' ' + I('chevron_right')}</button>`;
    $app.innerHTML = `
      ${header(toolName(T), '#/tool/' + T.id, mkBtn(T.id, 'h-' + c.zh, c.zh, c.pt.map(x => x[1]).join(' '), c.my || c.tr))}
      <div class="cytopinfo muted">${n(p + 1)} / ${n(ord.length)}${c.th ? ' · ' + t('sy_th_' + c.th) : ''}</div>
      ${syCard(T, c)}
      <div style="display:flex;gap:10px;margin-top:14px">${nav(ord[p - 1], -1)}${nav(ord[p + 1], 1)}</div>
      ${syMore(T, c)}`;
  }
  // under a card: the same topic, the same speaker, everything
  function syMore(T, c) {
    const L = SAY[T.id].data(), row = (g, ic) => { const [title, f] = syGroup(g), k = L.filter(f).length;
      return k > 1 ? `<a class="card row-link" href="#/tool/${T.id}/g-${encodeURIComponent(g)}"><span class="bubble ${T.tint}">${I(ic)}</span><div class="tx"><b>${title}</b><span>${t('sy_all_sub', { n: n(k) })}</span></div>${go_}</a>` : ''; };
    return `<div class="section-t" style="margin:22px 4px 8px">${t('sy_more')}</div><div class="list">${c.th ? row('th-' + c.th, 'category') : ''}${c.by ? row('by-' + c.by, 'person') : ''}
      <a class="card row-link" href="#/tool/${T.id}"><span class="bubble ${T.tint}">${I('apps')}</span><div class="tx"><b>${toolName(T)}</b></div>${go_}</a></div>`;
  }
  /* ---------- 拼音 (pinyin course): guide, lesson pages, syllable chart, practice — content in data/pinyin.js ---------- */
  const PY = () => window.HSK_PINYIN;
  const pyF = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/[\u4e00-\u9fff]+/g, '<span class="zh">$&</span>');
  const pySay = z => z.replace(/ \/ /g, '，');
  const pyPg = P => S.settings.lang === 'zh' ? esc(P.zh) : esc(S.settings.lang === 'en' ? P.e : P.m);
  const PY_SEC = ['snd', 'rule', 'chg', 'use'];
  const PY_MARK = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' };
  // position of the tone mark: a, then o/e, then the last of i/u/ü
  const pyPos = s => { let k = s.search('a'); if (k < 0) k = s.search(/[oe]/); if (k < 0) k = Math.max(s.lastIndexOf('i'), s.lastIndexOf('u'), s.lastIndexOf('ü')); return k; };
  const pyTone = (s, tn, at) => { const k = at == null ? pyPos(s) : at; return s.slice(0, k) + PY_MARK[s[k]][tn - 1] + s.slice(k + 1); };
  const PY_INI = ['b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'zh', 'ch', 'sh', 'r', 'z', 'c', 's', 'y', 'w', ''];
  const PY_YW = { yi: 'i', ya: 'ia', ye: 'ie', yao: 'iao', you: 'iu', yan: 'ian', yin: 'in', yang: 'iang', ying: 'ing', yong: 'iong', yu: 'ü', yuan: 'üan', yue: 'üe', yun: 'ün', wu: 'u', wa: 'ua', wo: 'uo', wai: 'uai', wan: 'uan', wang: 'uang', wei: 'ui', wen: 'un', weng: 'ueng' };
  /* recorded syllables (data/pysnd-<initial>.js, one mp3 per initial, base64 so it also works from a local folder).
     A sound id = syllable + tone: ba1, lv4, ong2. Packs load when first needed. */
  const PY_IS = { b: 'bo', p: 'po', m: 'mo', f: 'fo', d: 'de', t: 'te', n: 'ne', l: 'le', g: 'ge', k: 'ke', h: 'he', j: 'ji', q: 'qi', x: 'xi', zh: 'zhi', ch: 'chi', sh: 'shi', r: 'ri', z: 'zi', c: 'ci', s: 'si', y: 'yi', w: 'wu' };
  const PY_FS = { i: 'yi', u: 'wu', 'ü': 'yu', ui: 'wei', iu: 'you', ie: 'ye', 'üe': 'yue', in: 'yin', un: 'wen', 'ün': 'yun', ing: 'ying', ia: 'ya', iao: 'yao', ian: 'yan', iang: 'yang', iong: 'yong', ua: 'wa', uo: 'wo', uai: 'wai', uan: 'wan', uang: 'wang', 'üan': 'yuan' };
  const pyPlain = s => { let tn = 0; const b = [...s.toLowerCase()].map(c => { for (const v in PY_MARK) { const k = PY_MARK[v].indexOf(c); if (k >= 0) { tn = k + 1; return v; } } return c; }).join(''); return [b, tn]; };
  const pySylId = s => { const [b, tn] = pyPlain(s); return b.replace('ü', 'v') + (tn || 1); };
  const pyFinId = s => { const [b, tn] = pyPlain(s); return (PY_FS[b] || b) + (tn || 1); };
  // a label on a card: b → bō, ai → āi, mā → mā
  const pyLabId = l => PY_IS[l] ? PY_IS[l] + '1' : pyPlain(l)[1] ? pySylId(l) : pyFinId(l);
  const pyPack = id => id[0] === '@' ? 'dy' : (/^ong/.test(id) ? '' : (id.match(/^(?:[zcs]h|[bpmfdtnlgkhjqxrzcs])/) || [''])[0]) || '0';
  let pyCtx = null, pyRun = null; const pyBuf = {};
  function pySndStop() { const R = pyRun; pyRun = null; if (R) { R.off = true; R.t.forEach(clearTimeout); R.n.forEach(x => { try { x.stop(); } catch (e) { /* not started */ } }); document.querySelectorAll('.pyon').forEach(e => e.classList.remove('pyon')); R.res(false); } }
  function pyLoad(k) {
    return pyBuf[k] || (pyBuf[k] = loadScript('data/pysnd-' + k + '.js').then(() => {
      const b = atob(window.PY_SND[k].d), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
      window.PY_SND[k].d = '';
      return new Promise((res, rej) => pyCtx.decodeAudioData(u.buffer, res, rej));
    }).catch(e => { delete pyBuf[k]; throw e; }));
  }
  // play a list of { id, max?, gap?, el? } one after another; el (selector) is lit while its sound plays. Resolves true when finished, false when stopped.
  function pyPlay(seq, fb) {
    stopAudio();
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) { if (fb) speak(fb); return Promise.resolve(false); }
    if (!pyCtx) { pyCtx = new C(); try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* older iOS */ } }
    if (pyCtx.state !== 'running') pyCtx.resume();
    let done; const P = new Promise(res => { done = res; }), R = pyRun = { t: [], n: [], res: done };
    Promise.all(seq.map(x => pyLoad(pyPack(x.id)))).then(B => {
      if (R.off) return;
      let at = pyCtx.currentTime + .04; const t0 = at, hit = seq.map(x => window.PY_SND[pyPack(x.id)].i[x.id]);
      if (hit.some(h => !h)) { pyRun = null; if (fb) speak(fb); done(false); return; }
      seq.forEach((x, i) => {
        const [s, d0] = hit[i], d = Math.min(d0 + .05, x.max || 9), n = pyCtx.createBufferSource(), g = pyCtx.createGain();
        n.buffer = B[i]; n.connect(g); g.connect(pyCtx.destination);
        if (d < d0) { g.gain.setValueAtTime(1, at + d - .09); g.gain.linearRampToValueAtTime(0, at + d); }
        n.start(at, s, d); R.n.push(n);
        const ms = (at - t0) * 1000;
        if (x.el) { R.t.push(setTimeout(() => { document.querySelectorAll('.pyon').forEach(e => e.classList.remove('pyon')); const e = document.querySelector(x.el); if (e) { e.classList.add('pyon'); if (x.scroll) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }, ms)); R.t.push(setTimeout(() => { const e = document.querySelector(x.el); if (e) e.classList.remove('pyon'); }, ms + d * 1000)); }
        at += d + (x.gap == null ? .12 : x.gap);
      });
      R.t.push(setTimeout(() => { if (pyRun === R) pyRun = null; done(true); }, (at - t0) * 1000));
    }).catch(() => { if (R.off) return; pyRun = null; if (fb) speak(fb); else toast(t('ld_fail'), 'warn'); done(false); });
    return P;
  }
  // b + ā → bā: the parts of a syllable; null when it is read whole (zhi, yi, yuan…) or has no initial
  const PY_WHOLE = ['zhi', 'chi', 'shi', 'ri', 'zi', 'ci', 'si', 'yi', 'wu', 'yu', 'ye', 'yue', 'yuan', 'yin', 'yun', 'ying'];
  function pyParts(r, tn) {
    if (!r.i || PY_WHOLE.includes(r.s)) return null;
    let f = r.s.slice(r.i.length); if ('jqx'.includes(r.i) && f[0] === 'u') f = 'ü' + f.slice(1);
    const mid = !'yw'.includes(r.i) && /^(ia|iao|ian|iang|iong|ua|uo|uai|uan|uang|üan)$/.test(f);
    return mid ? [r.i, f[0], pyTone(f.slice(1), tn)] : [r.i, pyTone(f, tn)];
  }
  // sounds for parts + whole; pre = selector prefix of the chips to light
  function pyBlendSeq(parts, whole, pre) {
    const L = parts.map((x, i) => ({ id: i === 0 ? PY_IS[x] + '1' : pyFinId(x), max: i === 0 ? .45 : i < parts.length - 1 ? .4 : .75, gap: i === parts.length - 1 ? .3 : .1, el: pre && `${pre}[data-p="${i}"]` }));
    return L.concat({ id: pySylId(whole), gap: .5, el: pre && `${pre}[data-p="w"]` });
  }
  const pyAct = (ids, fb) => `data-act="pysnd" data-ids="${ids}" data-fb="${esc(fb || '')}"`;
  // chart rows: { s: 'ma', c: ['妈','麻','马','骂'], i: 'm', f: 'a' } (f = the final by sound: ju → ü, wo → uo)
  let pyRowsC = null;
  function pyRows() {
    if (pyRowsC) return pyRowsC;
    return pyRowsC = PY().chart.trim().split(/[\n|]/).map(x => {
      const [s, ...c] = x.trim().split(' '), i = /^[zcs]h/.test(s) ? s.slice(0, 2) : /^[aoe]/.test(s) ? '' : s[0];
      let f = PY_YW[s] || s.slice(i.length);
      if ('jqx'.includes(i) && i && f[0] === 'u') f = 'ü' + f.slice(1);
      return { s, c: c.map(z => z === '-' ? '' : z), i, f };
    });
  }
  function pyNeed(T) {
    if (PY()) return true;
    const cur = location.hash;
    $app.innerHTML = `${header(toolName(T), '#/explore')}<div class="lvload"><div class="spin"></div><span class="muted">${t('ld_loading')}</span></div>`;
    loadScript(T.groups[0].src).then(() => { if (location.hash === cur) render(); },
      () => { if (location.hash === cur) $app.innerHTML = `${header(toolName(T), '#/explore')}<div class="lvload"><span class="muted">${t('ld_fail')}</span><button class="btn" data-act="ldretry">${t('ld_retry')}</button></div>`; });
    return false;
  }
  // tone contours on the 5-level scale
  const pyTones = () => {
    const y = v => 92 - (v - 1) * 18, one = (k, pts, lab) => { const x0 = 26 + k * 76, d = pts.map(([x, v], j) => `${j ? 'L' : 'M'}${x0 + x * 48} ${y(v)}`).join(' ');
      return `<g><path d="${d}" fill="none" stroke="var(--accent)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x0 + pts[0][0] * 48}" cy="${y(pts[0][1])}" r="5" fill="var(--accent)"/><text x="${x0 + 24}" y="118" text-anchor="middle" class="pt-l">${lab}</text></g>`; };
    return `<svg class="pytones" viewBox="0 0 324 124" role="img" aria-label="Tone 1–4">
      ${[1, 2, 3, 4, 5].map(v => `<line x1="18" x2="320" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="6" y="${y(v) + 4}" class="pt-n">${v}</text>`).join('')}
      ${one(0, [[0, 5], [1, 5]], 'mā')}${one(1, [[0, 3], [1, 5]], 'má')}${one(2, [[0, 2], [.42, 1], [1, 4]], 'mǎ')}${one(3, [[0, 5], [1, 1]], 'mà')}</svg>`;
  };
  const pyEx = x => { const [z, py, m] = x.split('|'); return `<div class="tl-ex">${spk(pySay(z), I('volume_up'))}<div><div class="zh">${esc(z)}</div><div class="py">${esc(py)}</div><div class="muted">${pyF(m)}</div></div></div>`; };
  const pyHalf = x => { const [z, py, m] = x.split('|'); return `<button class="pyv" ${z.length === 1 ? pyAct(pySylId(py), z) : `data-act="speak" data-text="${esc(z)}"`}><span class="pyv-p">${esc(py)}</span><span class="zh">${esc(z)}</span><small>${pyF(m)}</small></button>`; };
  const PYB = {
    p: x => `<p>${pyF(x[1])}</p>`,
    h: x => `<div class="pyh">${pyF(x[1])}</div>`,
    tip: x => `<div class="tip">${I('lightbulb')}<div>${pyF(x[1])}</div></div>`,
    warn: x => `<div class="tip warn">${I('priority_high')}<div>${pyF(x[1])}</div></div>`,
    tones: () => pyTones(),
    snd: x => `<div class="tl-chips">${x[1].map(c => { const [l, z] = c.split('|'); return `<button class="tl-say tl-chip" ${pyAct(PY_WHOLE.includes(l) ? l + '1' : pyLabId(l), z)}><b>${esc(l)}</b></button>`; }).join('')}</div>`,
    s: x => `<div class="pys"><div class="pys-h"><button class="tl-say" ${pyAct(pyLabId(x[1]), x[2])} aria-label="${esc(x[1])}">${I('volume_up')}</button><b class="pys-l">${esc(x[1])}</b>${pyPlain(x[1])[1] ? `<span class="zh pys-z">${esc(x[2])}</span>` : ''}</div><p>${pyF(x[3])}</p>
      <div class="pyw${x[4].length === 3 ? ' c3' : ''}">${x[4].map(pyHalf).join('')}</div></div>`,
    ex: x => x[1].map(pyEx).join(''),
    good: x => x[1].map(e => { const [z, py, m] = e.split('|'); return `<div class="cy-gx good">${I('check')}<div><div><b class="pyok">${esc(py)}</b> <span class="zh">${esc(z)}</span></div><div class="muted">${pyF(m)}</div></div></div>`; }).join(''),
    bad: x => x[1].map(e => { const [z, , m] = e.split('|'); return `<div class="cy-gx bad">${I('close')}<div><div><s>${esc(z)}</s></div><div class="muted">${pyF(m)}</div></div></div>`; }).join(''),
    tbl: x => `<div class="pytw"><table class="pyt"><thead><tr>${x[1].map(c => `<th>${pyF(c)}</th>`).join('')}</tr></thead><tbody>${x[2].map(r => `<tr>${r.map(c => `<td>${pyF(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
    blend: x => `<div class="pybl">${x[1].map(e => { const a = e.split('|'), z = a.pop(), w = a.pop(); return `<button class="pyb" data-act="pybl" data-parts="${a.map(esc).join(',')}" data-w="${esc(w)}" data-fb="${esc(z)}"><span>${a.map(esc).join(' + ')}</span>${I('arrow_forward')}<b>${esc(w)}</b><span class="zh">${esc(z)}</span></button>`; }).join('')}</div>`,
    vs: x => x[1].map(p => `<div class="pyvs">${pyHalf(p[0])}${pyHalf(p[1])}</div>`).join(''),
    try: x => `<div class="pytry"><div class="pyh">${I('edit')} ${t('py_try')}</div>${x[1].map(e => { const [q, a] = e.split('|'); return `<details><summary>${pyF(q)}</summary><div>${pyF(a)}</div></details>`; }).join('')}</div>`
  };
  const pyBlocks = b => b.map(x => PYB[x[0]](x)).join('');
  function pyIndex(T) {
    const row = (h, icon, x, b) => `<a class="card row-link cyall" href="#/tool/${T.id}/${h}"><span class="bubble ${T.tint}">${I(icon)}</span><div class="tx"><b>${x}</b><span class="muted">${b}</span></div>${go_}</a>`;
    $app.innerHTML = `
      ${header(toolName(T), '#/explore')}
      ${row('guide', 'menu_book', t('py_guide'), t('py_guide_sub'))}
      ${row('lessons', 'school', t('py_less'), t('py_less_sub', { n: n(PY().pages.length) }))}
      ${row('chart', 'grid_view', t('py_chart'), t('py_chart_sub'))}
      ${row('practice', 'hearing', t('py_prac'), t('py_prac_sub'))}`;
  }
  function pyLessons(T) {
    let k = 0;
    $app.innerHTML = `
      ${header(t('py_less'), '#/tool/' + T.id)}
      ${PY_SEC.map(s => `<div class="section-t cysec">${t('py_s_' + s)}</div><div class="cytiles">${PY().pages.filter(P => P.sec === s).map(P => `<a class="card cytile pytile" href="#/tool/${T.id}/${P.id}"><i>${n(++k)}</i><div><b>${pyF(P.l)}</b><small>${pyPg(P)}</small></div></a>`).join('')}</div>`).join('')}`;
  }
  function pyGuide(T) {
    $app.innerHTML = `
      ${header(t('py_guide'), '#/tool/' + T.id)}
      ${PY().guide.map(s => `<div class="card tl-card cyg pyc"><div class="cyg-t">${pyF(s.t)}</div>${pyBlocks(s.b)}</div>`).join('')}
      <a class="btn block" style="margin-top:14px" href="#/tool/${T.id}/${PY().pages[0].id}">${t('py_start')}</a>`;
  }
  function pyLesson(T, P) {
    const A = PY().pages, i = A.indexOf(P), prv = A[i - 1], nxt = A[i + 1];
    const nav = (X, dir) => X ? `<button class="btn ghost" style="flex:1;min-width:0" data-act="cygo" data-h="/tool/${T.id}/${X.id}">${dir < 0 ? I('chevron_left') : ''}<span class="pynav">${pyF(X.l)}</span>${dir > 0 ? I('chevron_right') : ''}</button>` : '<span style="flex:1"></span>';
    $app.innerHTML = `
      ${header(`<span class="zh">${esc(P.zh)}</span>`, '#/tool/' + T.id + '/lessons')}
      <div class="cytopinfo muted">${n(i + 1)} / ${n(A.length)} · ${t('py_s_' + P.sec)}</div>
      <div class="card tl-card cyg pyc"><div class="pyhero">${pyF(P.l)}</div>${S.settings.lang === 'zh' ? '' : `<div class="pysub">${pyPg(P)}</div>`}${pyBlocks(P.b)}</div>
      ${P.quiz ? `<a class="btn block" style="margin-top:14px" href="#/tool/${T.id}/q-${P.quiz}-${P.id}">${I('quiz')} ${t('py_do')}</a>` : ''}
      <div style="display:flex;gap:10px;margin-top:12px">${nav(prv, -1)}${nav(nxt, 1)}</div>`;
  }
  /* sound chart: 声母表 · 韵母表 · 整体认读 · 声调 · 拼读 */
  const PY_FT = { a: ['a', 'o', 'e', 'i', 'u', 'ü'], b: ['ai', 'ei', 'ui', 'ao', 'ou', 'iu', 'ie', 'üe', 'er'], c: ['an', 'en', 'in', 'un', 'ün', 'ang', 'eng', 'ing', 'ong'] };
  const PY_CH = [['ini', '声母表', 'b p m f'], ['fin', '韵母表', 'a o e i'], ['whole', '整体认读', 'zhi chi shi'], ['tone', '声调', 'ā á ǎ à'], ['blend', '拼读', 'b + ā → bā']];
  let pyI = 'b', pyS = 'ba', pyT = 1, pyMode = 'blend', pyTab = 'a', pyLoop = false, pyGap = 1, pyAuto = false;
  function pyChart(T) {
    $app.innerHTML = `
      ${header(t('py_chart'), '#/tool/' + T.id)}
      <div class="cytiles pych">${PY_CH.map(([k, zh, ex]) => `<a class="card cytile pytile" href="#/tool/${T.id}/c-${k}"><div><b class="zh">${zh}</b>${S.settings.lang === 'zh' ? '' : `<small>${t('pc_' + k)}</small>`}<span class="pych-e">${ex}</span></div></a>`).join('')}</div>
      <p class="muted pynote">${t('py_credit')}</p>`;
  }
  // cells: [label, sound id]
  function pyCells(k) {
    if (k === 'ini') return Object.keys(PY_IS).map(x => [x, PY_IS[x] + '1']);
    if (k === 'fin') return Object.values(PY_FT).flat().map(x => [x, pyFinId(x)]);
    if (k === 'whole') return PY_WHOLE.map(x => [x, x + '1']);
    return (pyTab === 'd' ? PY_WHOLE : PY_FT[pyTab]).flatMap(x => [1, 2, 3, 4].map(tn => [pyTone(x, tn), pyTab === 'd' ? x + tn : pyFinId(pyTone(x, tn))]));
  }
  function pyTable(T, k) {
    $app.innerHTML = `
      ${header(`<span class="zh">${PY_CH.find(x => x[0] === k)[1]}</span>`, '#/tool/' + T.id + '/chart')}
      ${k === 'tone' ? `<div class="seg pytabs">${['a', 'b', 'c', 'd'].map(x => `<button class="${pyTab === x ? 'on' : ''}" data-act="pytab" data-v="${x}">${t('pt_' + x)}</button>`).join('')}</div>` : ''}
      <div class="pygrid">${pyCells(k).map(([l, id], i) => `<button class="card pycell" data-i="${i}" data-act="pycell" data-ids="${id}"><b>${esc(l)}</b>${I('volume_up')}</button>`).join('')}</div>
      <div class="card pyctl"><button class="btn block" data-act="pyauto">${I(pyAuto ? 'stop_circle' : 'play_circle', 'fill')} ${t(pyAuto ? 'py_stop' : 'py_auto')}</button>
        <div class="pyctl-r"><span>${t('py_loop')}</span><div class="seg">${[false, true].map(v => `<button class="${pyLoop === v ? 'on' : ''}" data-act="pyloop" data-v="${v ? 1 : ''}">${t(v ? 'py_on' : 'py_off')}</button>`).join('')}</div></div>
        <div class="pyctl-r"><span>${t('py_gap')}</span><div class="seg">${[.3, 1, 2, 3].map(v => `<button class="${pyGap === v ? 'on' : ''}" data-act="pygap" data-v="${v}">${v}s</button>`).join('')}</div></div></div>`;
  }
  async function pyAutoRun() {
    const h = location.hash, k = h.split('/c-')[1], mine = pyAuto = {}, from = pyTab;
    rerenderKeep();
    const live = () => pyAuto === mine && location.hash === h && pyTab === from;
    do { const L = pyCells(k); for (let i = 0; i < L.length && live(); i++) if (!await pyPlay([{ id: L[i][1], gap: pyGap, el: `.pycell[data-i="${i}"]`, scroll: true }])) { if (pyAuto === mine) pyAuto = false; break; } } while (pyLoop && live());
    if (pyAuto === mine) pyAuto = false;
    if (location.hash === h) rerenderKeep();
  }
  // 拼读: pick an initial, pick a syllable, hear it put together
  const pyCur = () => { const list = pyRows().filter(r => r.i === pyI); return list.find(r => r.s === pyS) || list[0]; };
  function pySayCur(all) {
    const r = pyCur(), one = tn => { const w = pyTone(r.s, tn), P = pyMode === 'blend' && pyParts(r, tn); return P ? pyBlendSeq(P, w, all ? '' : '.pyeq ') : [{ id: pySylId(w), gap: .5, el: all ? '' : '.pyeq [data-p="w"]' }]; };
    const L = all ? r.c.flatMap((c, k) => c ? one(k + 1).map(x => ({ ...x, el: `.py4 [data-v="${k + 1}"]` })) : []) : one(pyT);
    return pyPlay(L, all ? r.c.filter(Boolean).join('，') : r.c[pyT - 1]);
  }
  function pyBlendPage(T) {
    const list = pyRows().filter(r => r.i === pyI), cur = pyCur();
    pyS = cur.s; if (!cur.c[pyT - 1]) pyT = cur.c.findIndex(Boolean) + 1;
    const w = pyTone(cur.s, pyT), P = pyParts(cur, pyT);
    $app.innerHTML = `
      ${header('<span class="zh">拼读</span>', '#/tool/' + T.id + '/chart')}
      <div class="card pycur"><div class="pycur-h"><b>${esc(cur.s)}</b><button class="trackbtn" data-act="pyall4">${I('play_circle', 'fill')}<span>${t('py_all4')}</span></button></div>
        <div class="py4">${cur.c.map((c, k) => `<button data-act="pytn" data-v="${k + 1}" class="${pyT === k + 1 ? 'on' : ''}" ${c ? '' : 'disabled'}><b>${esc(pyTone(cur.s, k + 1))}</b><span class="zh">${esc(c || '–')}</span></button>`).join('')}</div>
        <div class="pyeq">${P ? P.map((x, i) => `${i ? '<i>+</i>' : ''}<button data-p="${i}" ${pyAct(i === 0 ? PY_IS[x] + '1' : pyFinId(x))}>${esc(x)}</button>`).join('') + '<i>→</i>' : ''}<button data-p="w" class="w" ${pyAct(pySylId(w), cur.c[pyT - 1])}>${esc(w)}</button></div>
        ${P ? '' : `<p class="muted pynote" style="text-align:center;margin-top:6px">${t(cur.i ? 'py_whole' : 'py_noini')}</p>`}
        <div class="seg pymode">${['blend', 'whole'].map(m => `<button class="${pyMode === m ? 'on' : ''}" data-act="pymode" data-v="${m}">${t('py_m_' + m)}</button>`).join('')}</div></div>
      <div class="cychl">${t('py_pick_i')}</div>
      <div class="pyini">${PY_INI.map(x => `<button class="${x === pyI ? 'on' : ''}" data-act="pyini" data-v="${x}">${x || 'a o e'}</button>`).join('')}</div>
      <div class="cychl">${t('py_pick_s')}</div>
      <div class="pysyl">${list.map(r => `<button class="${r.s === pyS ? 'on' : ''}" data-act="pysyl" data-v="${r.s}">${esc(r.s)}</button>`).join('')}</div>
      <p class="muted pynote">${t('py_chart_note')}</p>`;
  }
  const PY_QT = [['tone', 'graphic_eq'], ['ini', 'hearing'], ['fin', 'hearing'], ['mark', 'edit'], ['rule', 'rule'], ['sandhi', 'swap_horiz'], ['mix', 'shuffle']];
  function pyPractice(T) {
    $app.innerHTML = `
      ${header(t('py_prac'), '#/tool/' + T.id)}
      ${PY_QT.map(([k, ic]) => `<a class="card row-link cyall" href="#/tool/${T.id}/q-${k}"><span class="bubble ${T.tint}">${I(ic)}</span><div class="tx"><b>${t('pq_' + k)}</b><span class="muted">${t('pqs_' + k)}</span></div>${go_}</a>`).join('')}`;
  }
  /* practice questions: { say?: text to play, q: prompt, opts: [{x, ok}], heard } */
  const PY_ISET = [['b', 'p'], ['d', 't'], ['g', 'k'], ['m', 'f', 'b'], ['g', 'k', 'h'], ['j', 'q', 'x'], ['zh', 'ch', 'sh', 'r'], ['z', 'c', 's'], ['zh', 'z', 'j'], ['ch', 'c', 'q'], ['sh', 's', 'x'], ['n', 'l'], ['f', 'h'], ['f', 'p'], ['r', 'l']];
  const PY_FSET = { v1: [['i', 'ü'], ['u', 'ü'], ['a', 'e'], ['u', 'e']], v2: [['ai', 'ei'], ['ao', 'ou'], ['ui', 'uo'], ['ou', 'uo'], ['iu', 'iao'], ['ai', 'ao']], v3: [['ie', 'üe'], ['ie', 'i'], ['üe', 'ü']], vn: [['an', 'en'], ['in', 'ün'], ['an', 'ang'], ['en', 'eng'], ['un', 'en']],
    vng: [['an', 'ang'], ['en', 'eng'], ['in', 'ing'], ['un', 'ong'], ['eng', 'ong'], ['uan', 'uang']], v4: [['ian', 'iang'], ['uan', 'uang'], ['uan', 'üan'], ['ia', 'iao'], ['ua', 'uo'], ['ian', 'üan'], ['uai', 'ui']] };
  const PY_IOF = { bpmf: ['b', 'p', 'm', 'f'], dtnl: ['d', 't', 'n', 'l'], gkh: ['g', 'k', 'h'], jqx: ['j', 'q', 'x'], zcs: ['z', 'c', 's'], zhchshr: ['zh', 'ch', 'sh', 'r'] };
  const pyRand = a => a[Math.floor(Math.random() * a.length)];
  const pyShuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pySyls = () => pyRows().flatMap(r => r.c.map((c, k) => ({ r, c, k: k + 1 })).filter(x => x.c));
  const PYQ = {
    tone() { const x = pyRand(pySyls()); return { id: x.r.s + x.k, say: x.r.s.replace('ü', 'v') + x.k, q: t('pq_hear'), opts: [1, 2, 3, 4].map(k => ({ x: pyTone(x.r.s, k), ok: k === x.k })), keep: true, z: x.c, py: pyTone(x.r.s, x.k) }; },
    pair(sets, key) { // same syllable except its initial (key i) or its final (key f)
      const other = key === 'i' ? 'f' : 'i', all = pySyls();
      for (let g = 0; g < 200; g++) {
        const set = pyRand(sets), x = pyRand(all.filter(y => set.includes(y.r[key]))); if (!x) continue;
        const alt = pyRows().filter(r => r !== x.r && set.includes(r[key]) && r[other] === x.r[other]);
        // y/w and “no initial” count as the same start, so yan–yang and wan–wang can be compared
        if (!alt.length) continue;
        return { id: x.r.s + x.k, say: x.r.s.replace('ü', 'v') + x.k, q: t('pq_hear'), opts: pyShuf([{ x: pyTone(x.r.s, x.k), ok: true }].concat(alt.map(r => ({ x: pyTone(r.s, x.k), ok: false })))), z: x.c, py: pyTone(x.r.s, x.k) };
      }
      return PYQ.tone();
    },
    ini(pg) { const L = PY_IOF[pg]; return PYQ.pair(L ? PY_ISET.filter(s => L.includes(s[0]) || (s.length === 2 && L.includes(s[1]))) : PY_ISET, 'i'); },
    fin(pg) { return PYQ.pair(PY_FSET[pg] || Object.values(PY_FSET).flat(), 'f'); },
    mark() {
      const x = pyRand(pySyls().filter(y => (y.r.s.match(/[aeiouü]/g) || []).length > 1)), at = [...x.r.s].map((c, i) => 'aeiouü'.includes(c) ? i : -1).filter(i => i >= 0);
      return { id: x.r.s, q: t('pq_markq', { z: x.c, k: x.k }), opts: pyShuf(at.map(i => ({ x: pyTone(x.r.s, x.k, i), ok: i === pyPos(x.r.s) }))), z: x.c, py: pyTone(x.r.s, x.k), xp: t('pq_markx') };
    },
    book(k) { const R = PY().rules.map((r, i) => [r, i]).filter(([r]) => r.k === k), [r, i] = pyRand(R); return { id: 'r' + i, q: r.q, opts: pyShuf([{ x: r.a, ok: true }].concat(r.w.map(w => ({ x: w, ok: false })))), xp: r.x }; },
    rule() { return PYQ.book('rule'); }, sandhi() { return PYQ.book('sandhi'); }
  };
  let pq = null;
  function pyQuiz(T, k) {
    const [, type, pg] = k.split('-');
    if (!PY_QT.some(x => x[0] === type)) return goReplace('/tool/' + T.id);
    if (!pq || pq.k !== k) {
      const qs = [], seen = new Set(), kinds = type === 'mix' ? ['tone', 'ini', 'fin', 'tone', 'ini', 'fin', 'mark', 'rule', 'sandhi', 'tone'] : Array(10).fill(type);
      for (const kind of kinds) for (let g = 0; g < 40; g++) { const q = PYQ[kind](pg); if (seen.has(q.id) && g < 39) continue; seen.add(q.id); qs.push(q); break; }
      pq = { k, qs, i: 0, score: 0, ans: null };
    }
    pyDrawQ(T);
  }
  function pyDrawQ(T) {
    const L = pq, back = '#/tool/' + T.id + '/practice';
    if (L.i >= L.qs.length) {
      if (!L.done) { L.done = true; S.xp += L.score * 10; dayRec().quiz++; save(); }
      $app.innerHTML = `${header(t('result'), back)}
        <div class="card score"><div class="num">${n(L.score)}<span class="muted" style="font-size:28px">/${n(L.qs.length)}</span></div><div class="muted">+${n(L.score * 10)} ${t('ink')}</div></div>
        <div class="grid2 mt"><a class="btn ghost" href="#/tool/${T.id}">${t('py_index')}</a><button class="btn" data-act="pqagain">${t('again')}</button></div>`;
      return;
    }
    const q = L.qs[L.i], done = L.ans != null, ok = done && q.opts[L.ans].ok, long = q.opts.some(o => o.x.length > 12);
    $app.innerHTML = `
      ${header(`${t('pq_' + L.k.split('-')[1])} <span class="muted" style="font-weight:500">${n(L.i + 1)}/${n(L.qs.length)}</span>`, back)}
      <div class="toprog"><i style="width:${L.i / L.qs.length * 100}%"></i></div>
      <div class="card q-prompt">${WM('拼')}${q.say ? `<div class="lsplay"><button class="round" ${pyAct(q.say, q.z)} style="width:84px;height:84px">${I('volume_up', 'fill')}</button></div>` : ''}<div class="ls-ask">${pyF(q.q)}</div></div>
      <div class="opts ${long ? '' : 'pyopts'}">${q.opts.map((o, k) => `<button class="opt ${done ? (o.ok ? 'is-right' : k === L.ans ? 'is-wrong' : '') : ''}" data-act="pqpick" data-k="${k}" ${done ? 'disabled' : ''}><span class="pyopt">${pyF(o.x)}</span></button>`).join('')}</div>
      ${done ? `<div class="feedback ${ok ? 'ok' : 'no'}"><b>${ok ? t('correct') : t('ls_wrong')}</b>${q.py ? `<div class="ls-heard"><b>${esc(q.py)}</b> <span class="zh">${esc(q.z)}</span></div>` : ''}${q.xp ? `<div class="ls-heard">${pyF(q.xp)}</div>` : ''}</div>
        <button class="btn block mt" data-act="pqnext">${L.i + 1 < L.qs.length ? t('next_q') : t('see_result')}</button>` : ''}`;
    if (q.say && !done) setTimeout(() => { if (pq === L && L.qs[L.i] === q && L.ans == null && location.hash.endsWith('/' + L.k)) pyPlay([{ id: q.say }], q.z); }, 300);
  }
  const pyTool = () => (window.HSK_TOOLS || []).find(x => x.id === 'pinyin');
  function pinyinPage(T, k) {
    if (!pyNeed(T)) return;
    if (/^q-/.test(k)) return pyQuiz(T, k);
    pq = null;
    if (!k) return pyIndex(T);
    if (k === 'guide') return pyGuide(T);
    if (k === 'lessons') return pyLessons(T);
    if (k === 'chart') return pyChart(T);
    if (k === 'c-blend') return pyBlendPage(T);
    if (/^c-(ini|fin|whole|tone)$/.test(k)) return pyTable(T, k.slice(2));
    if (k === 'practice') return pyPractice(T);
    const P = PY().pages.find(x => x.id === k); return P ? pyLesson(T, P) : goReplace('/tool/' + T.id);
  }
  /* ---------- 量词 (measure words): data/liangci.js, built from tools/liangci ----------
     item: { hz, py, ty: n noun | v verb | b container | m unit | t time, lv, m, u: [{ t topic, h heading, x: [[phrase, pinyin, my, noun?]] }], ex: [[zh, py, my]], tip, rel } */
  const LC = () => window.HSK_LIANGCI;
  const LC_TOP = ['ren', 'dong', 'shi', 'yi', 'jia', 'ju', 'shen', 'zhi', 'nat', 'che', 'fang', 'wen', 'ev', 'qian', 'time', 'du', 'act'];
  const LC_LV = ['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6', 'HSK 7–9', ''];
  const lcList = () => LC().ord || (LC().ord = LC_LV.flatMap(v => LC().items.filter(c => c.lv === v)));
  // every phrase with its measure word; q = text to search in
  function lcPhr() {
    if (LC().phr) return LC().phr;
    return LC().phr = lcList().flatMap(c => c.u.flatMap(u => u.x.map(x => {
      const k = x[3] && x[2].replace(/ *\(.*?\)$/, '').match(/တစ်(\S+)$/);
      return { c, t: u.t, x, b: k ? k[1] : '', q: [x[0], pyPlain(x[1])[0], x[2]].join(' ').toLowerCase() };
    })));
  }
  const lcCls = () => { const m = {}; lcPhr().forEach(p => { if (p.b) (m[p.b] = m[p.b] || []).push(p); }); return Object.entries(m).filter(([, l]) => l.length > 2).sort((a, b) => b[1].length - a[1].length); };
  const lcTop = k => lcPhr().filter(p => k === 'du' ? p.c.ty === 'm' && p.t !== 'qian' : p.t === k);
  const lcMark = (z, hz) => { const i = z.indexOf(hz); return i < 0 ? esc(z) : `${esc(z.slice(0, i))}<em>${esc(hz)}</em>${esc(z.slice(i + hz.length))}`; };
  const lcTile = (x, hz) => `<button class="lcp" data-act="speak" data-text="${esc(x[0])}"><span class="py">${esc(x[1])}</span><span class="zh">${lcMark(x[0], hz)}</span><small>${esc(x[2])}</small></button>`;
  const lcGrid = (l, hz) => `<div class="lcg">${l.map(x => lcTile(x, hz)).join('')}</div>`;
  // phrases under one heading per measure word, the most frequent first
  const lcBy = L => { const m = new Map(); L.forEach(p => { if (!m.has(p.c)) m.set(p.c, []); m.get(p.c).push(p.x); });
    return [...m].sort((a, b) => b[1].length - a[1].length).map(([c, l]) => `<div class="card lcb"><a class="lcb-h" href="#/tool/measure/c-${encodeURIComponent(c.hz)}"><b class="zh">${esc(c.hz)}</b><span class="py">${esc(c.py)}</span>${I('chevron_right')}</a>${lcGrid(l, c.hz)}</div>`).join(''); };
  const lcRow = c => `<a class="card row-link cyrow lcrow" href="#/tool/measure/c-${encodeURIComponent(c.hz)}"><b class="zh lchz">${esc(c.hz)}</b><div class="tx"><span class="py">${esc(c.py)}</span><span class="cymy">${esc(c.m)}</span></div>${go_}</a>`;
  function lcIndex(T) {
    const row = (h, icon, x, b) => `<a class="card row-link cyall" href="#/tool/${T.id}/${h}"><span class="bubble ${T.tint}">${I(icon)}</span><div class="tx"><b>${x}</b><span class="muted">${b}</span></div>${go_}</a>`;
    $app.innerHTML = `
      ${header(toolName(T), '#/explore')}
      ${row('guide', 'menu_book', t('lc_guide'), t('lc_guide_sub'))}
      ${row('list', 'search', t('lc_all'), t('lc_all_sub', { n: n(LC().items.length) }))}
      ${row('burmese', 'translate', t('lc_my'), t('lc_my_sub'))}
      ${row('pairs', 'compare_arrows', t('lc_pairs'), t('lc_pairs_sub', { n: n(LC().pairs.length) }))}
      ${row('practice', 'quiz', t('py_prac'), t('lc_prac_sub'))}
      <div class="section-t cysec">${t('lc_top')}</div>
      <div class="cytiles">${LC_TOP.map(k => `<a class="card cytile" href="#/tool/${T.id}/t-${k}"><span>${t('lct_' + k)}</span><b>${n(lcTop(k).length)}</b></a>`).join('')}</div>
      <div class="section-t cysec">${t('lc_more')}</div>
      ${row('say', 'format_quote', t('lc_say'), t('lc_say_sub'))}`;
  }
  function lcGuide(T) {
    $app.innerHTML = `
      ${header(t('lc_guide'), '#/tool/' + T.id)}
      ${LC().guide.map(s => `<div class="card tl-card cyg pyc"><div class="cyg-t">${pyF(s.t)}</div>${pyBlocks(s.b)}</div>`).join('')}
      <a class="btn block" style="margin-top:14px" href="#/tool/${T.id}/list">${t('lc_go')}</a>`;
  }
  function lcAll(T) {
    $app.innerHTML = `
      ${header(t('lc_all'), '#/tool/' + T.id)}
      <div class="searchbox sysearch">${I('search')}<input class="search" id="lcq" placeholder="${t('lc_find')}" autocomplete="off"></div>
      <div id="lchit"></div>
      <div id="lcl">${LC_LV.map(v => { const l = LC().items.filter(c => c.lv === v); return l.length ? `<div class="section-t cysec">${v || t('cy_out')} <span class="muted">· ${n(l.length)}</span></div>${l.map(lcRow).join('')}` : ''; }).join('')}</div>`;
    const q = document.getElementById('lcq'), hit = document.getElementById('lchit'), all = document.getElementById('lcl');
    const run = () => {
      const v = q.value.trim().toLowerCase(); lcQ = q.value; all.hidden = !!v; if (!v) { hit.innerHTML = ''; return; }
      const w = LC().items.filter(c => c.hz.includes(v) || pyPlain(c.py)[0] === v), p = lcPhr().filter(x => !w.includes(x.c) && x.q.includes(v)).slice(0, 60);
      hit.innerHTML = w.map(lcRow).join('') + lcBy(p) || `<div class="muted center" style="padding:24px 0">${t('sy_none')}</div>`;
    };
    q.value = lcQ; q.addEventListener('input', run); if (lcQ) run();
  }
  let lcQ = '';
  function lcCard(T, c) {
    const L = lcList(), i = L.indexOf(c), nav = (x, d) => x ? `<button class="btn ghost" style="flex:1;min-width:0" data-act="cygo" data-h="/tool/${T.id}/c-${encodeURIComponent(x.hz)}">${d < 0 ? I('chevron_left') : ''} <span class="zh">${esc(x.hz)}</span> ${d > 0 ? I('chevron_right') : ''}</button>` : '<span style="flex:1"></span>';
    const pr = LC().pairs.filter(p => p.t.split(/ · | /).includes(c.hz));
    $app.innerHTML = `
      ${header(toolName(T), '#/tool/' + T.id, mkBtn(T.id, 'c-' + c.hz, c.hz, c.py, c.m))}
      <div class="cytopinfo muted">${n(i + 1)} / ${n(L.length)}</div>
      <div class="card tl-card cy">
        <div class="tl-top">${spk('行只种打扇卷通场'.includes(c.hz) ? c.u[0].x[0][0] : c.hz, I('volume_up'))}<div><div class="py">${esc(c.py)}</div><div class="tl-hz zh">${esc(c.hz)}</div>
          <div class="cy-tags">${c.lv ? `<span class="cy-lv">${c.lv}</span>` : ''}<span class="cy-tag n">${t('lck_' + c.ty)}</span></div></div></div>
        <div class="tl-mean">${pyF(c.m)}</div>
        ${c.u.map(u => `<div class="cy-lb">${pyF(u.h)}</div>${lcGrid(u.x, c.hz)}`).join('')}
        <div class="cy-lb">${t('examples')}</div>${c.ex.map(x => syEx({ zh: x[0], py: x[1], m: x[2] })).join('')}
        ${c.tip ? `<div class="tip cy-tip">${I('lightbulb')}<div>${pyF(c.tip)}</div></div>` : ''}
        ${c.rel.length ? `<div class="cy-rel"><span class="cy-lb">${t('lc_rel')}</span><div class="cy-relc">${c.rel.map(r => `<a class="chip cylink zh" href="#/tool/${T.id}/c-${encodeURIComponent(r)}">${esc(r)}</a>`).join('')}</div></div>` : ''}
      </div>
      ${pr.map(p => `<a class="card row-link cyall" href="#/tool/${T.id}/p-${p.id}"><span class="bubble ${T.tint}">${I('compare_arrows')}</span><div class="tx"><b class="zh">${esc(p.t)}</b><span class="muted">${t('lc_diff')}</span></div>${go_}</a>`).join('')}
      <div style="display:flex;gap:10px;margin-top:14px">${nav(L[i - 1], -1)}${nav(L[i + 1], 1)}</div>`;
  }
  const lcTopic = (T, title, back, L) => { $app.innerHTML = `${header(title, back)}<p class="muted pynote">${t('lc_tap')}</p>${lcBy(L)}`; };
  function lcBurmese(T) {
    $app.innerHTML = `
      ${header(t('lc_my'), '#/tool/' + T.id)}
      <p class="muted pynote">${t('lc_my_note')}</p>
      <div class="cytiles">${lcCls().map(([k, l]) => `<a class="card cytile lcmy" href="#/tool/${T.id}/b-${encodeURIComponent(k)}"><span>${esc(k)}</span><b class="zh">${[...new Set(lcBySize(l))].slice(0, 4).map(esc).join(' ')}${new Set(l.map(p => p.c.hz)).size > 4 ? ' …' : ''}</b></a>`).join('')}</div>`;
  }
  const lcBySize = l => { const m = {}; l.forEach(p => { m[p.c.hz] = (m[p.c.hz] || 0) + 1; }); return Object.keys(m).sort((a, b) => m[b] - m[a]); };
  function lcPairs(T) {
    $app.innerHTML = `
      ${header(t('lc_pairs'), '#/tool/' + T.id)}
      ${LC().pairs.map(p => `<a class="card row-link cyrow" href="#/tool/${T.id}/p-${p.id}"><div class="tx"><b class="zh cyhz">${esc(p.t)}</b><span class="cymy">${esc(p.s)}</span></div>${go_}</a>`).join('')}`;
  }
  function lcPair(T, p) {
    const A = LC().pairs, i = A.indexOf(p), nav = (x, d) => x ? `<button class="btn ghost" style="flex:1;min-width:0" data-act="cygo" data-h="/tool/${T.id}/p-${x.id}">${d < 0 ? I('chevron_left') + ' ' + t('sy_prev') : t('sy_next') + ' ' + I('chevron_right')}</button>` : '<span style="flex:1"></span>';
    $app.innerHTML = `
      ${header(t('lc_pairs'), '#/tool/' + T.id + '/pairs')}
      <div class="cytopinfo muted">${n(i + 1)} / ${n(A.length)}</div>
      <div class="card tl-card cyg pyc lcpair"><div class="pyhero zh">${esc(p.t)}</div><div class="pysub">${esc(p.s)}</div>${pyBlocks(p.b)}</div>
      <div style="display:flex;gap:10px;margin-top:14px">${nav(A[i - 1], -1)}${nav(A[i + 1], 1)}</div>`;
  }
  function lcSay(T) {
    $app.innerHTML = `
      ${header(t('lc_say'), '#/tool/' + T.id)}
      ${LC().say.map(s => `<div class="card tl-card lcsay"><div class="tl-top">${spk(s.zh, I('volume_up'))}<div><div class="py">${esc(s.py)}</div><div class="zh lcs-z">${lcMark(s.zh, s.l)}</div><div class="cy-tags"><span class="cy-tag n zh">${esc(s.src)}</span></div></div></div>
        <div class="tl-mean">${esc(s.m)}</div><p class="muted">${pyF(s.n)}</p></div>`).join('')}`;
  }
  /* practice: easy / mid / hard = noun → measure word, verb, pair = in a sentence, wrong = find the wrong phrase, rule = word order */
  const LC_QT = [['easy', 'looks_one'], ['mid', 'looks_two'], ['hard', 'looks_3'], ['verb', 'directions_run'], ['pair', 'compare_arrows'], ['wrong', 'close'], ['rule', 'rule'], ['mix', 'shuffle']];
  function lcPractice(T) {
    $app.innerHTML = `
      ${header(t('py_prac'), '#/tool/' + T.id)}
      ${LC_QT.map(([k, ic]) => `<a class="card row-link cyall" href="#/tool/${T.id}/q-${k}"><span class="bubble ${T.tint}">${I(ic)}</span><div class="tx"><b>${t('lcq_' + k)}</b><span class="muted">${t('lcqs_' + k)}</span></div>${go_}</a>`).join('')}`;
  }
  let lq = null;
  function lcQuiz(T, k) {
    const type = k.slice(2), Q = LC().quiz; if (!LC_QT.some(x => x[0] === type)) return goReplace('/tool/' + T.id);
    if (!lq || lq.k !== k) {
      const pool = type === 'mix' ? ['easy', 'mid', 'mid', 'hard', 'verb', 'verb', 'pair', 'pair', 'wrong', 'rule'].reduce((r, s) => r.concat(pyRand(Q.filter(q => q.k === s && !r.includes(q)))), []) : pyShuf(Q.filter(q => q.k === type)).slice(0, 10);
      lq = { k, i: 0, score: 0, ans: null, qs: pool.map(q => ({ q, o: pyShuf([q.a].concat(q.w)) })) };
    }
    lcDrawQ(T);
  }
  function lcDrawQ(T) {
    const L = lq, back = '#/tool/' + T.id + '/practice';
    if (L.i >= L.qs.length) {
      if (!L.done) { L.done = true; S.xp += L.score * 10; dayRec().quiz++; save(); }
      $app.innerHTML = `${header(t('result'), back)}
        <div class="card score"><div class="num">${n(L.score)}<span class="muted" style="font-size:28px">/${n(L.qs.length)}</span></div><div class="muted">+${n(L.score * 10)} ${t('ink')}</div></div>
        <div class="grid2 mt"><a class="btn ghost" href="#/tool/${T.id}">${t('py_index')}</a><button class="btn" data-act="lqagain">${t('again')}</button></div>`;
      return;
    }
    const { q, o } = L.qs[L.i], done = L.ans != null, ok = done && o[L.ans] === q.a, fill = q.q && q.q.includes('_');
    const ask = fill ? `<div class="zh lcq-z">${esc(q.q).replace('_', `<i class="${done ? 'on' : ''}">${done ? esc(q.a) : '?'}</i>`)}</div><div class="muted">${esc(q.m)}</div>` : `<div class="ls-ask">${q.k === 'wrong' ? t('lc_which') : pyF(q.q)}</div>`;
    $app.innerHTML = `
      ${header(`${t('lcq_' + L.k.slice(2))} <span class="muted" style="font-weight:500">${n(L.i + 1)}/${n(L.qs.length)}</span>`, back)}
      <div class="toprog"><i style="width:${L.i / L.qs.length * 100}%"></i></div>
      <div class="card q-prompt">${WM('量')}${ask}</div>
      <div class="opts pyopts">${o.map((x, k) => `<button class="opt ${done ? (x === q.a ? 'is-right' : k === L.ans ? 'is-wrong' : '') : ''}" data-act="lqpick" data-k="${k}" ${done ? 'disabled' : ''}><span class="zh ${fill ? 'lcq-o' : ''}">${esc(x)}</span></button>`).join('')}</div>
      ${done ? `<div class="feedback ${ok ? 'ok' : 'no'}"><b>${ok ? t('correct') : t('ls_wrong')}</b>
          <div class="lcq-r">${spk(q.r[0], I('volume_up'))}<div><div class="zh">${q.k === 'wrong' ? `<s>${esc(q.a)}</s> → ` : ''}<b>${esc(q.r[0])}</b></div><div class="py">${esc(q.r[1])}</div></div></div>${q.x ? `<div class="ls-heard">${pyF(q.x)}</div>` : ''}</div>
        <button class="btn block mt" data-act="lqnext">${L.i + 1 < L.qs.length ? t('next_q') : t('see_result')}</button>` : ''}`;
  }
  const lcTool = () => (window.HSK_TOOLS || []).find(x => x.id === 'measure');
  function lcPage(T, k) {
    if (!LC()) {
      const cur = location.hash, h = header(toolName(T), '#/explore');
      $app.innerHTML = `${h}<div class="lvload"><div class="spin"></div><span class="muted">${t('ld_loading')}</span></div>`;
      loadScript(T.groups[0].src).then(() => { if (location.hash === cur) render(); },
        () => { if (location.hash === cur) $app.innerHTML = `${h}<div class="lvload"><span class="muted">${t('ld_fail')}</span><button class="btn" data-act="ldretry">${t('ld_retry')}</button></div>`; });
      return;
    }
    if (/^q-/.test(k)) return lcQuiz(T, k);
    lq = null; if (k !== 'list' && !/^c-/.test(k)) lcQ = '';
    const base = '#/tool/' + T.id, v = decodeURIComponent(k.slice(2));
    if (!k) return lcIndex(T);
    if (k === 'guide') return lcGuide(T);
    if (k === 'list') return lcAll(T);
    if (k === 'burmese') return lcBurmese(T);
    if (k === 'pairs') return lcPairs(T);
    if (k === 'practice') return lcPractice(T);
    if (k === 'say') return lcSay(T);
    if (/^t-/.test(k) && LC_TOP.includes(v)) return lcTopic(T, t('lct_' + v), base, lcTop(v));
    if (/^b-/.test(k)) { const g = lcCls().find(x => x[0] === v); if (g) return lcTopic(T, t('lc_my_t', { x: esc(v) }), base + '/burmese', g[1]); }
    if (/^p-/.test(k)) { const p = LC().pairs.find(x => x.id === v); if (p) return lcPair(T, p); }
    if (/^c-/.test(k)) { const c = LC().items.find(x => x.hz === v); if (c) return lcCard(T, c); }
    goReplace('/tool/' + T.id);
  }
  /* ---------- 笔画 (strokes): data/bihua.js (texts + the ~250 characters used on the pages), data/bihua-find.js (search list),
     data/bihua/NN.js (shapes, meaning, words of ~3,100 characters; NN = code point % 24) — all built by tools/bihua/build.js ----------
     a character = { n: [stroke names], s: [svg paths], m: [[[x,y],…]] (centre lines), py, my, w: [[词,pinyin,မြန်မာ]] } */
  const BH = () => window.HSK_BIHUA;
  const bhParse = a => ({ n: [...a[0]].map(k => BH().names[BH().k.indexOf(k)]), s: a[1].split('|'), m: a[2].split('|').map(l => l.split(',').map(p => p.split(' ').map(Number))), py: a[3] || '', my: a[4] || '', w: a[5] || [] });
  const bhCore = {}; const bhGet = c => bhCore[c] || (BH().ch[c] ? (bhCore[c] = bhParse(BH().ch[c])) : null);
  // full record (shape + pinyin, meaning, words); resolves null when we have no data
  function bhLoad(c) {
    const k = c.codePointAt(0) % 24;
    return loadScript('data/bihua/' + pad(k) + '.js').then(() => { const r = window.BIHUA_S[k][c]; return r ? bhParse(r) : null; });
  }
  // stroke names are spoken with the recorded syllables of the pinyin tool: 横折钩 → héng · zhé · gōu
  const BH_SND = { 横: 'heng2', 竖: 'shu4', 撇: 'pie3', 捺: 'na4', 点: 'dian3', 提: 'ti2', 折: 'zhe2', 钩: 'gou1', 弯: 'wan1', 斜: 'xie2', 卧: 'wo4', 长: 'chang2', 短: 'duan3', 悬: 'xuan2', 针: 'zhen1', 垂: 'chui2', 露: 'lu4', 右: 'you4', 左: 'zuo3', 平: 'ping2' };
  const BH_PY = { 横: 'héng', 竖: 'shù', 撇: 'piě', 捺: 'nà', 点: 'diǎn', 提: 'tí', 折: 'zhé', 钩: 'gōu', 弯: 'wān', 斜: 'xié', 卧: 'wò' };
  const bhNamePy = nm => [...nm].map(c => BH_PY[c]).join(' ');
  const bhSay = nm => pyPlay([...nm].map(c => ({ id: BH_SND[c], max: .55, gap: .02 })));
  const bhSayBtn = nm => `<button class="tl-say" data-act="bhsay" data-v="${nm}" aria-label="${nm}">${I('volume_up')}</button>`;
  let bhUid = 0;
  const BH_GRID = '<g class="bhg"><path d="M0 0H1024V1024H0Z"/><path d="M512 0V1024M0 512H1024" stroke-dasharray="26 22"/></g>';
  // hi = stroke indexes in colour, upto = strokes already written (the others stay pale), grid = 田字格
  const bhSvg = (d, o = {}) => `<svg class="bhs ${o.cls || ''}" viewBox="0 0 1024 1024" aria-hidden="true">${o.grid ? BH_GRID : ''}<g transform="translate(0,900) scale(1,-1)">${d.s.map((p, i) => `<path d="${p}" class="${o.hi && o.hi.includes(i) ? 'h' : o.upto != null && i >= o.upto ? 'o' : ''}"/>`).join('')}</g></svg>`;
  // draw the character stroke by stroke inside el; onStroke(i) may return a promise (the spoken name). A new run on the same el stops the old one.
  function bhPlay(el, d, onStroke) {
    const run = el._run = {}, id = 'bh' + (++bhUid), len = m => m.reduce((s, p, i) => i ? s + Math.hypot(p[0] - m[i - 1][0], p[1] - m[i - 1][1]) : 0, 0);
    el.innerHTML = `<svg class="bhs" viewBox="0 0 1024 1024" aria-hidden="true">${BH_GRID}<g transform="translate(0,900) scale(1,-1)">${d.s.map((p, i) => `<clipPath id="${id}-${i}"><path d="${p}"/></clipPath><path d="${p}" class="o"/>`).join('')}${d.s.map((p, i) => `<g clip-path="url(#${id}-${i})"><path class="pen" d="M${d.m[i].map(q => q.join(' ')).join('L')}" style="display:none"/></g>`).join('')}</g></svg>`;
    const pens = [...el.querySelectorAll('.pen')], live = () => el._run === run && el.isConnected;
    return (async () => {
      for (let i = 0; i < pens.length; i++) {
        if (!live()) return false;
        const L = len(d.m[i]) + 220, p = pens[i], said = onStroke && onStroke(i);
        p.style.display = ''; p.style.strokeDasharray = L + ' ' + L; p.classList.add('now');
        const a = p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: Math.max(260, Math.min(900, L * .95)), easing: 'ease-in-out', fill: 'forwards' });
        await Promise.all([new Promise(r => { a.onfinish = a.oncancel = r; }), said]);
        p.classList.remove('now');
        await new Promise(r => setTimeout(r, onStroke ? 200 : 110));
      }
      return live();
    })();
  }
  const bhTile = (c, o = {}) => { const d = bhGet(c); return `<button class="bht ${o.cls || ''}" data-act="bhplay" data-c="${c}" aria-label="${c}"><span class="bhbox">${bhSvg(d, Object.assign({ grid: true }, o))}</span></button>`; };
  const bhHref = c => '#/tool/strokes/c-' + encodeURIComponent(c);
  const bhMore = c => `<a class="chip cylink bhmore" href="${bhHref(c)}"><span class="zh">${c}</span> ${I('chevron_right')}</a>`;
  function toolLoad(T, srcs, ok) {
    if (ok()) return true;
    const cur = location.hash, h = header(toolName(T), '#/explore');
    $app.innerHTML = `${h}<div class="lvload"><div class="spin"></div><span class="muted">${t('ld_loading')}</span></div>`;
    Promise.all(srcs.map(loadScript)).then(() => { if (location.hash === cur) render(); },
      () => { if (location.hash === cur) $app.innerHTML = `${h}<div class="lvload"><span class="muted">${t('ld_fail')}</span><button class="btn" data-act="ldretry">${t('ld_retry')}</button></div>`; });
    return false;
  }
  const toolRow = (T, h, icon, x, b) => `<a class="card row-link cyall" href="#/tool/${T.id}/${h}"><span class="bubble ${T.tint}">${I(icon)}</span><div class="tx"><b>${x}</b><span class="muted">${b}</span></div>${go_}</a>`;
  const toolGuide = (T, title, G, href, go) => { $app.innerHTML = `${header(title, '#/tool/' + T.id)}${G.map(s => `<div class="card tl-card cyg pyc"><div class="cyg-t">${pyF(s.t)}</div>${pyBlocks(s.b)}</div>`).join('')}<a class="btn block" style="margin-top:14px" href="#/tool/${T.id}/${href}">${go}</a>`; };
  function bhIndex(T) {
    $app.innerHTML = `
      ${header(toolName(T), '#/explore')}
      ${toolRow(T, 'guide', 'menu_book', t('bh_guide'), t('bh_guide_sub'))}
      ${toolRow(T, 'chart', 'gesture', t('bh_chart'), t('bh_chart_sub', { n: BH().chart.reduce((s, g) => s + g[2].length, 0) }))}
      ${toolRow(T, 'rules', 'format_list_numbered', t('bh_rules'), t('bh_rules_sub'))}
      ${toolRow(T, 'hard', 'priority_high', t('bh_hard'), t('bh_hard_sub', { n: BH().hard.length }))}
      ${toolRow(T, 'look', 'compare_arrows', t('bh_look'), t('bh_look_sub', { n: BH().look.length }))}
      ${toolRow(T, 'find', 'search', t('bh_find'), t('bh_find_sub'))}
      ${toolRow(T, 'practice', 'quiz', t('py_prac'), t('bh_prac_sub'))}`;
  }
  function bhChart(T) {
    $app.innerHTML = `
      ${header(t('bh_chart'), '#/tool/' + T.id)}
      <p class="muted pynote">${t('bh_chart_note')}</p>
      ${BH().chart.map(([g, , rows]) => `<div class="section-t cysec bhsec">${pyF(g)}</div>${rows.map(([nm, py, how, ex]) => {
        const E = ex.split(' ').map(e => [e[0], +e.slice(1) - 1]);
        return `<div class="card bhrow"><div class="bhr-h">${bhSayBtn(nm)}<div><b class="zh">${nm}</b><span class="py">${esc(py)}</span></div></div><p>${pyF(how)}</p>
          <div class="bhx">${E.map(([c, k]) => `<a class="bht" href="${bhHref(c)}" aria-label="${c}"><span class="bhbox">${bhSvg(bhGet(c), { grid: true, hi: [k] })}</span></a>`).join('')}</div></div>`; }).join('')}`).join('')}
      <p class="muted pynote">${t('bh_credit')}</p>`;
  }
  function bhRules(T) {
    $app.innerHTML = `
      ${header(t('bh_rules'), '#/tool/' + T.id)}
      <p class="muted pynote">${t('bh_tap')}</p>
      <div class="section-t cysec">${t('bh_r1')}</div>
      ${BH().rules.map(([zh, py, m, how, ex], i) => `<div class="card bhrow"><div class="bhr-n"><i>${n(i + 1)}</i><div><b>${esc(m)}</b><span><span class="zh">${zh}</span> · ${esc(py)}</span></div></div><p>${pyF(how)}</p><div class="bhx">${ex.split(' ').map(c => bhTile(c)).join('')}</div></div>`).join('')}
      <div class="section-t cysec">${t('bh_r2')}</div>
      ${BH().rules2.map(([m, how, ex]) => `<div class="card bhrow"><b class="bhr-t">${pyF(m)}</b><p>${pyF(how)}</p><div class="bhx">${ex.split(' ').map(c => bhTile(c)).join('')}</div></div>`).join('')}
      <a class="btn block" style="margin-top:14px" href="#/tool/${T.id}/hard">${t('bh_hard')}</a>`;
  }
  // the character growing stroke by stroke
  const bhStrip = d => `<div class="bhstrip">${d.s.map((_, i) => `<span>${bhSvg({ s: d.s.slice(0, i + 1) }, { hi: [i] })}<i>${n(i + 1)}</i></span>`).join('')}</div>`;
  function bhHard(T) {
    $app.innerHTML = `
      ${header(t('bh_hard'), '#/tool/' + T.id)}
      <p class="muted pynote">${t('bh_tap')}</p>
      ${BH().hard.map(([c, py, m, tip]) => `<div class="card bhrow bhhard"><div class="bhh">${bhTile(c)}<div><div class="py">${esc(py)}</div><b>${esc(m)}</b><p>${pyF(tip)}</p></div></div>${bhStrip(bhGet(c))}${bhMore(c)}</div>`).join('')}`;
  }
  const bhHi = s => s ? s.split(',').map(x => x - 1) : [];
  function bhLook(T) {
    $app.innerHTML = `
      ${header(t('bh_look'), '#/tool/' + T.id)}
      <p class="muted pynote">${t('bh_look_note')}</p>
      ${BH().look.map(([tip, L]) => `<div class="card bhrow"><div class="bhl n${L.length}">${L.map(([c, py, m, w, wp, wm, hi]) => `<a href="${bhHref(c)}"><span class="bhbox">${bhSvg(bhGet(c), { hi: bhHi(hi) })}</span><span class="py">${esc(py)}</span><b>${esc(m)}</b><span class="zh">${esc(w)}</span><small>${esc(wp)}</small><small>${esc(wm)}</small></a>`).join('')}</div><div class="tip">${I('lightbulb')}<div>${pyF(tip)}</div></div></div>`).join('')}
      <a class="btn block" style="margin-top:14px" href="#/tool/${T.id}/q-look">${I('quiz')} ${t('py_do')}</a>`;
  }
  // search by stroke order with the ten basic strokes; one key = one stroke. bhQ = key numbers in the order tapped.
  // BH_KEYS: [number, name, a character that shows the stroke, which stroke of it]
  const BH_KEYS = [['1', '横', '一', 0], ['2', '竖', '十', 1], ['3', '撇', '人', 0], ['4', '捺', '人', 1], ['5', '点', '六', 0], ['6', '提', '打', 2], ['8', '钩', '小', 0], ['7', '折', '口', 1], ['0', '卧钩', '心', 1], ['9', '斜钩', '我', 4]];
  // keys that fit each stroke, then after “/” the keys people press by mistake for it (shown apart, as near matches)
  const BH_FIT = { 横: '1/6', 竖: '2', 撇: '3/1', 捺: '4/5', 点: '5/43', 提: '6/1', 横折: '7', 横撇: '7/3', 横钩: '8/71', 横折钩: '78', 横折提: '7/68', 横折弯: '7', 横折弯钩: '78', 横斜钩: '789', 横撇弯钩: '78', 横折折撇: '7/3', 横折折折钩: '78', 横折折: '7', 横折折折: '7', 竖钩: '8/2', 竖提: '7/682', 竖折: '7', 竖弯: '7', 竖弯钩: '78', 竖折撇: '7', 竖折折: '7', 竖折折钩: '78', 弯钩: '8/2', 斜钩: '9/87', 卧钩: '0/87', 撇点: '7/5', 撇折: '7/6' };
  let bhQ = '', bhIdx = null, bhFit = null;
  const bhFindL = () => {
    if (!bhFit) { bhFit = {}; BH().names.forEach((nm, i) => { bhFit[BH().k[i]] = BH_FIT[nm].split('/').concat(''); }); }
    return bhIdx || (bhIdx = window.HSK_BIHUA_FIND.split('|').map(x => { const [a, py] = x.split(' '); return { c: a[0], k: a.slice(1), py }; }));
  };
  // how far the taps are from the start of this character: 0 = fits, 1, 2… = that many near misses, -1 = no
  function bhMiss(k) {
    if (k.length < bhQ.length) return -1;
    let miss = 0;
    for (let i = 0; i < bhQ.length; i++) { const f = bhFit[k[i]]; if (!f) return -1; if (f[0].includes(bhQ[i])) continue; if (!f[1].includes(bhQ[i])) return -1; miss++; }
    return miss;
  }
  // one stroke drawn alone, cut out of a real character
  const bhGlyph = ([, , c, i]) => {
    const d = bhGet(c), P = (d.s[i].match(/-?\d+(\.\d+)?/g) || []).map(Number), X = P.filter((_, k) => !(k % 2)), Y = P.filter((_, k) => k % 2);
    const x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), w = Math.max(x1 - x0, y1 - y0, 330) * 1.08;
    return `<svg class="bhs" viewBox="${(x0 + x1 - w) / 2} ${(900 - y1 + 900 - y0 - w) / 2} ${w} ${w}" aria-hidden="true"><g transform="translate(0,900) scale(1,-1)"><path d="${d.s[i]}"/></g></svg>`;
  };
  function bhFindDraw() {
    const box = document.getElementById('bhq'), hit = document.getElementById('bhhit'); if (!box) return;
    box.innerHTML = bhQ ? [...bhQ].map(k => `<span>${bhGlyph(BH_KEYS.find(x => x[0] === k))}</span>`).join('') : `<em>${t('bh_find_ph')}</em>`;
    if (!bhQ) { hit.innerHTML = `<div class="tip">${I('lightbulb')}<div>${pyF(t('bh_find_ex'))}</div></div>`; return; }
    const all = [], near = [];
    bhFindL().forEach(x => { const m = bhMiss(x.k); if (!m) all.push(x); else if (m > 0 && m < 3) near.push([m + (x.k.length === bhQ.length ? 0 : 5), x]); });
    const full = all.filter(x => x.k.length === bhQ.length), rest = all.filter(x => x.k.length !== bhQ.length);
    const cell = x => `<a href="${bhHref(x.c)}"><span class="py">${esc(x.py)}</span><b class="zh">${x.c}</b></a>`;
    const like = bhQ.length > 1 ? near.filter(x => x[0] < 3 || all.length < 30).sort((a, b) => a[0] - b[0]).slice(0, 18).map(x => x[1]) : [];
    hit.innerHTML = (!all.length ? `<div class="muted center" style="padding:20px 0 ${like.length ? 4 : 20}px">${t('bh_find_no')}</div>`
      : `${full.length ? `<div class="cychl">${t('bh_find_full')}</div><div class="bhres">${full.map(cell).join('')}</div>` : ''}${rest.length ? `<div class="cychl">${t('bh_find_more', { n: rest.length })}</div><div class="bhres">${rest.slice(0, 60).map(cell).join('')}</div>` : ''}${rest.length > 60 ? `<p class="muted pynote">${t('bh_find_cut')}</p>` : ''}`)
      + (like.length ? `<div class="cychl">${t('bh_find_near')}</div><div class="bhres">${like.map(cell).join('')}</div>` : '');
  }
  function bhFind(T) {
    $app.innerHTML = `
      ${header(t('bh_find'), '#/tool/' + T.id)}
      <div class="card bhfind"><div class="bhq-r"><div id="bhq" class="bhq zh"></div><button class="iconbtn" data-act="bhkey" data-v="b" aria-label="${t('bh_back')}">${I('backspace')}</button></div>
        <div class="bhkeys">${BH_KEYS.map(k => `<button data-act="bhkey" data-v="${k[0]}">${bhGlyph(k)}<span class="zh">${k[1]}</span></button>`).join('')}</div>
        <button class="btn ghost sm" style="margin-top:12px" data-act="bhkey" data-v="c">${t('bh_clear')}</button></div>
      <div id="bhhit"></div>
      <details class="card bhkeyh"><summary>${t('bh_keyh')}</summary><div>${pyBlocks([['tbl', [t('bh_key'), t('bh_keyw'), t('bh_exs')], [['横', '横', '一 三'], ['竖', '竖', '十 中'], ['撇', '撇', '人 八'], ['捺', '捺', '人 大'], ['点', '点', '六 心'], ['提', '提', '打 江'], ['钩', '竖钩、横钩、弯钩', '小 你 了'], ['折', '横折、横撇、竖折、撇折、撇点', '口 又 山 么 女'], ['折 / 钩', '横折钩、竖弯钩、横折弯钩、横撇弯钩', '月 儿 九 阳'], ['卧钩', '卧钩', '心 必'], ['斜钩', '斜钩', '我 成']]]])}<div class="tip">${I('lightbulb')}<div>${pyF(t('bh_key5'))}</div></div></div></details>`;
    bhFindDraw();
  }
  let bhCur = null;
  function bhChar(T, c) {
    const h = location.hash;
    $app.innerHTML = `${header(toolName(T), '#/tool/' + T.id)}<div class="lvload"><div class="spin"></div><span class="muted">${t('ld_loading')}</span></div>`;
    bhLoad(c).then(d => {
      if (location.hash !== h) return;
      if (!d) return goReplace('/tool/' + T.id);
      bhCur = { c, d };
      const snd = d.py && pyPlain(d.py)[1];
      $app.innerHTML = `
        ${header(toolName(T), '#/tool/' + T.id)}
        <div class="card bhchar center">
          <div class="bhc-t">${snd ? `<button class="tl-say" ${pyAct(pySylId(d.py))} aria-label="${esc(d.py)}">${I('volume_up')}</button>` : ''}<div><span class="py">${esc(d.py)}</span>${d.my ? `<b>${esc(d.my)}</b>` : ''}</div></div>
          <div class="bhbox big" id="bhbig">${bhSvg(d, { grid: true })}</div>
          <div class="sname" id="bhnm">&nbsp;</div>
          <div class="grid2"><button class="btn ghost" data-act="bhrun">${I('replay')} ${t('bh_run')}</button><a class="btn" href="#/tool/${T.id}/w-${encodeURIComponent(c)}">${I('draw')} ${t('bh_write')}</a></div>
        </div>
        <div class="card bhrow"><div class="cy-lb" style="margin-top:0">${t('bh_n', { n: d.n.length })}</div>
          <div class="bhsteps">${d.n.map((nm, i) => `<button data-act="bhstep" data-k="${i}">${bhSvg({ s: d.s.slice(0, i + 1) }, { hi: [i] })}<b class="zh">${nm}</b><small>${bhNamePy(nm)}</small></button>`).join('')}</div></div>
        ${d.w.length ? `<div class="card bhrow"><div class="cy-lb" style="margin-top:0">${t('bh_words')}</div>${d.w.map(([z, p, m]) => `<div class="bhw"><b class="zh">${esc(z)}</b><span class="py">${esc(p)}</span><span>${esc(m)}</span></div>`).join('')}</div>` : ''}`;
      bhRun(false);
    }, () => { if (location.hash === h) $app.innerHTML = `${header(toolName(T), '#/tool/' + T.id)}<div class="lvload"><span class="muted">${t('ld_fail')}</span><button class="btn" data-act="ldretry">${t('ld_retry')}</button></div>`; });
  }
  function bhRun(sound) {
    const el = document.getElementById('bhbig'), nm = document.getElementById('bhnm'); if (!el || !bhCur) return;
    const d = bhCur.d, lit = i => document.querySelectorAll('.bhsteps button').forEach((b, k) => b.classList.toggle('on', k === i));
    bhPlay(el, d, i => { nm.innerHTML = `${n(i + 1)}. <span class="zh">${d.n[i]}</span> <span class="muted">${bhNamePy(d.n[i])}</span>`; lit(i); return sound ? bhSay(d.n[i]) : new Promise(r => setTimeout(r, 420)); })
      .then(ok => { if (ok) { lit(-1); nm.innerHTML = '&nbsp;'; } });
  }
  /* practice: count = how many strokes, next = what comes next, name = name of the coloured stroke, look = look-alike characters */
  const BH_QT = [['count', 'tag'], ['next', 'arrow_forward'], ['name', 'label'], ['look', 'compare_arrows'], ['mix', 'shuffle']];
  const bhNear = { 横折: ['横折钩', '横钩', '竖折'], 横折钩: ['横折', '横钩', '横撇'], 横撇: ['横钩', '横折', '撇'], 横钩: ['横折', '横撇', '横'], 竖钩: ['竖', '竖提', '竖弯钩'], 竖弯钩: ['竖钩', '竖折', '竖弯'], 竖折: ['竖弯钩', '横折', '竖'], 撇折: ['撇点', '撇', '竖折'], 撇点: ['撇折', '撇', '点'], 横: ['提', '竖', '横折'], 竖: ['横', '竖钩', '撇'], 撇: ['捺', '竖', '点'], 捺: ['撇', '点', '提'], 点: ['捺', '撇', '提'], 提: ['横', '撇', '点'], 斜钩: ['卧钩', '竖钩', '捺'], 卧钩: ['斜钩', '横钩', '捺'], 竖提: ['竖钩', '竖', '提'], 弯钩: ['竖钩', '斜钩', '撇'], 横折弯钩: ['横折钩', '竖弯钩', '横折'] };
  const bhOpts = nm => pyShuf([nm].concat((bhNear[nm] || pyShuf(['横', '竖', '撇', '点', '横折', '竖钩']).filter(x => x !== nm)).slice(0, 3))).map(x => ({ x: `<span class="zh">${x}</span><small class="py">${bhNamePy(x)}</small>`, ok: x === nm }));
  const BHQ = {
    count() { const c = pyRand(Object.keys(BH().quiz)), k = bhGet(c).n.length, near = pyShuf([-3, -2, -1, 1, 2, 3].map(x => k + x).filter(x => x > 0)).slice(0, 3); return { id: 'k' + c, c, q: t('bq_count'), svg: bhSvg(bhGet(c), { grid: true }), opts: [k, ...near].sort((a, b) => a - b).map(x => ({ x: `<b class="bhnum">${n(x)}</b>`, ok: x === k })), xs: true }; },
    next() { const c = pyRand(Object.keys(BH().quiz).filter(x => bhGet(x).n.length > 2)), d = bhGet(c), i = Math.floor(Math.random() * d.n.length); return { id: 'n' + c + i, c, q: t(i ? 'bq_next' : 'bq_first'), svg: bhSvg(d, { grid: true, upto: i }), opts: bhOpts(d.n[i]), k: i, xs: true }; },
    name() { const c = pyRand(Object.keys(BH().quiz)), d = bhGet(c), i = Math.floor(Math.random() * d.n.length); return { id: 'm' + d.n[i] + c, c, q: t('bq_name'), svg: bhSvg(d, { grid: true, hi: [i] }), opts: bhOpts(d.n[i]), k: i }; },
    look() { const g = pyRand(BH().look), r = pyRand(g[1]); return { id: 'l' + r[0], c: r[0], q: `<div class="bhq-w"><b>${esc(r[5])}</b><span class="py">${esc(r[4])}</span><div class="zh">${esc(r[3]).replace(r[0], '<i>？</i>')}</div></div>${t('bq_look')}`, opts: pyShuf(g[1].map(x => ({ x: `<span class="bho">${bhSvg(bhGet(x[0]))}</span>`, ok: x === r }))), xp: pyF(g[0]) }; }
  };
  /* one quiz screen for 笔画 and 绕口令: L = { T, k, title, wm, qs: [{ q, svg?, say?, opts: [{x: html, ok}], xp?, after? }], i, score, ans } */
  let tq = null;
  function tqStart(T, k, title, wm, make) {
    if (!tq || tq.k !== T.id + k) {
      const qs = [], seen = new Set();
      for (let i = 0; i < 10; i++) for (let g = 0; g < 40; g++) { const q = make(i); if (seen.has(q.id) && g < 39) continue; seen.add(q.id); qs.push(q); break; }
      tq = { T, k: T.id + k, title, wm, qs, i: 0, score: 0, ans: null, hash: location.hash };
    }
    tqDraw();
  }
  function tqDraw() {
    const L = tq, back = '#/tool/' + L.T.id + '/practice';
    if (L.i >= L.qs.length) {
      if (!L.done) { L.done = true; S.xp += L.score * 10; dayRec().quiz++; save(); }
      $app.innerHTML = `${header(t('result'), back)}
        <div class="card score"><div class="num">${n(L.score)}<span class="muted" style="font-size:28px">/${n(L.qs.length)}</span></div><div class="muted">+${n(L.score * 10)} ${t('ink')}</div></div>
        <div class="grid2 mt"><a class="btn ghost" href="#/tool/${L.T.id}">${t('py_index')}</a><button class="btn" data-act="tqagain">${t('again')}</button></div>`;
      return;
    }
    const q = L.qs[L.i], done = L.ans != null, ok = done && q.opts[L.ans].ok;
    $app.innerHTML = `
      ${header(`${L.title} <span class="muted" style="font-weight:500">${n(L.i + 1)}/${n(L.qs.length)}</span>`, back)}
      <div class="toprog"><i style="width:${L.i / L.qs.length * 100}%"></i></div>
      <div class="card q-prompt">${WM(L.wm)}${q.say ? `<div class="lsplay"><button class="round" ${pyAct(q.say)} style="width:84px;height:84px">${I('volume_up', 'fill')}</button></div>` : ''}${q.svg ? `<div class="bhbox mid" id="tqbox">${q.svg}</div>` : ''}<div class="ls-ask">${q.q}</div></div>
      <div class="opts pyopts">${q.opts.map((o, k) => `<button class="opt tqo ${done ? (o.ok ? 'is-right' : k === L.ans ? 'is-wrong' : '') : ''}" data-act="tqpick" data-k="${k}" ${done ? 'disabled' : ''}>${o.x}</button>`).join('')}</div>
      ${done ? `<div class="feedback ${ok ? 'ok' : 'no'}"><b>${ok ? t('correct') : t('ls_wrong')}</b>${q.after ? q.after : ''}${q.xs ? bhStrip(bhGet(q.c)) : ''}${q.xp ? `<div class="ls-heard">${q.xp}</div>` : ''}</div>
        <button class="btn block mt" data-act="tqnext">${L.i + 1 < L.qs.length ? t('next_q') : t('see_result')}</button>` : ''}`;
    if (q.say && !done) setTimeout(() => { if (tq === L && L.qs[L.i] === q && L.ans == null && location.hash === L.hash) pyPlay([{ id: q.say }]); }, 300);
  }
  function bhPage(T, k) {
    if (!toolLoad(T, ['data/bihua.js', 'data/bihua-find.js'], () => BH() && window.HSK_BIHUA_FIND)) return;
    if (k !== 'find' && !/^[cw]-/.test(k)) bhQ = '';
    if (/^q-/.test(k)) { const type = k.slice(2), mix = ['count', 'next', 'name', 'look', 'next', 'count', 'name', 'look', 'next', 'name']; if (!BH_QT.some(x => x[0] === type)) return goReplace('/tool/' + T.id); return tqStart(T, k, t('bq_' + type + '_t'), '笔', i => BHQ[type === 'mix' ? mix[i] : type]()); }
    tq = null;
    if (!k) return bhIndex(T);
    if (k === 'guide') return toolGuide(T, t('bh_guide'), BH().guide, 'chart', t('bh_chart'));
    if (k === 'chart') return bhChart(T);
    if (k === 'rules') return bhRules(T);
    if (k === 'hard') return bhHard(T);
    if (k === 'look') return bhLook(T);
    if (k === 'find') return bhFind(T);
    if (k === 'practice') { $app.innerHTML = `${header(t('py_prac'), '#/tool/' + T.id)}${BH_QT.map(([x, ic]) => toolRow(T, 'q-' + x, ic, t('bq_' + x + '_t'), t('bq_' + x + '_s'))).join('')}`; return; }
    const c = decodeURIComponent(k.slice(2));
    if (/^c-/.test(k)) return bhChar(T, c);
    if (/^w-/.test(k)) {
      const h = location.hash;
      bhLoad(c).then(d => { if (location.hash !== h) return; if (!d) return goReplace('/tool/' + T.id);
        writePage({ chars: [c], title: `<span class="zh">${c}</span>`, back: `/tool/${T.id}/c-${encodeURIComponent(c)}`, sub: () => esc([d.py, d.my].filter(Boolean).join(' · ')), data: () => Promise.resolve({ strokes: d.s, medians: d.m }), names: d.n, say: bhSay }); },
        () => { if (location.hash === h) toast(t('ld_fail'), 'warn'); });
      return;
    }
    goReplace('/tool/' + T.id);
  }

  /* ---------- 绕口令 (tongue twisters): data/raokou.js, built from tools/raokouling/items.txt ----------
     Whole lines and phrases need recordings: audio/raokou/<id>-1.mp3 (line 1) …, <id>-a.mp3 (phrase 1) …; data/raokou-audio.js lists the files that exist.
     The phone's own voice is not used here (user 2026-12-25); single characters use the recorded syllables of the pinyin tool. */
  const RK = () => window.HSK_RAOKOU;
  const rkIF = p => { const [s] = pyPlain(p), i = (s.match(/^(?:[zcs]h|[bpmfdtnlgkhjqxrzcs])/) || [''])[0]; let f = PY_YW[s] || s.slice(i.length); if ('jqx'.includes(i) && i && f[0] === 'u') f = 'ü' + f.slice(1); return [i, f]; };
  const RK_SET = { zcs: [['z', 'c', 's'], ['zh', 'ch', 'sh']], jqx: [['j', 'q', 'x'], ['zh', 'ch', 'sh']], bp: [['p', 't', 'k'], ['b', 'd', 'g']], fh: [['f'], ['h']], nlr: [['n'], ['l'], ['r']],
    an: [['an', 'ian', 'uan', 'üan'], ['ang', 'iang', 'uang']], en: [['en', 'in', 'un', 'ün'], ['eng', 'ing', 'ong', 'iong']], yu: [['ü', 'üe', 'üan', 'ün'], ['u']], eo: [['e'], ['uo', 'o'], ['ou']] };
  // colour class of a syllable in its sound group: a / b / c / d or ''
  function rkCls(g, p) {
    const tn = pyPlain(p)[1]; if (g === 'tone') return ' abcd'[tn].trim();
    if (!tn && 'eo'.includes(g)) return '';
    const v = rkIF(p)[/^(zcs|jqx|bp|fh|nlr)$/.test(g) ? 0 : 1], k = RK_SET[g].findIndex(l => l.includes(v)); return k < 0 ? '' : 'abc'[k];
  }
  const rkLegend = g => `<div class="rkleg">${(g === 'tone' ? ['tone 1', 'tone 2', 'tone 3', 'tone 4'] : RK_SET[g].map(l => l.slice(0, 3).join(' '))).map((x, i) => `<span class="rk-${'abcd'[i]}">${x}</span>`).join('')}</div>`;
  // 汉字 + pinyin word by word, each syllable in its colour
  function rkText(g, zh, py) {
    const cs = [...zh]; let k = 0; const out = [];
    const take = () => { let pre = ''; while (k < cs.length && !/[\u4e00-\u9fff]/.test(cs[k])) pre += cs[k++]; return [pre, cs[k++]]; };
    py.split(' ').forEach(w => {
      let p = '', z = '', lead = '';
      w.split('·').forEach((s, i) => { const [pre, c] = take(), q = rkCls(g, s.replace(/[^\p{L}]/gu, '')), a = q ? ` class="rk-${q}"` : ''; if (i) z += esc(pre); else lead = pre; p += `<i${a}>${esc(s)}</i>`; z += `<i${a}>${esc(c)}</i>`; });
      if (lead && out.length) out[out.length - 1][1] += esc(lead); else if (lead) z = esc(lead) + z;
      out.push([p, z]);
    });
    if (k < cs.length && out.length) out[out.length - 1][1] += esc(cs.slice(k).join(''));
    return `<div class="rkt">${out.map(([p, z]) => `<span><em>${p}</em><b class="zh">${z}</b></span>`).join('')}</div>`;
  }
  const rkHas = (x, k) => ((window.HSK_RAOKOU_AUDIO || {})[x.id] || []).includes(String(k));
  let rkRate = 1, rkPy = true, rkMy = true, rkCur = null, rkRec = null, rkTm = null;
  const rkPlayBtn = (x, k) => `<button class="tl-say ${rkHas(x, k) ? '' : 'off'}" data-act="rkplay" data-k="${k}" aria-label="${t('rk_play')}">${I(rkHas(x, k) ? 'volume_up' : 'volume_off')}</button>`;
  const rkBest = x => (S.twist || {})[x.id];
  const rkSec = ms => n((ms / 1000).toFixed(1));
  // leaving a card: microphone off, recording dropped, clock stopped (called on every page change)
  function rkLeave() {
    if (rkRec) { const R = rkRec; rkRec = null; R.dead = true; try { if (R.mr && R.mr.state !== 'inactive') R.mr.stop(); } catch (e) { /* already stopped */ } if (R.st) R.st.getTracks().forEach(x => x.stop()); if (R.url) URL.revokeObjectURL(R.url); }
    if (rkTm) { clearInterval(rkTm.iv); rkTm = null; }
  }
  const rkRow = x => `<a class="card row-link cyrow" href="#/tool/twisters/i-${x.id}"><div class="tx"><b class="zh cyhz">${esc(x.zh)}</b><span class="cymy">${esc(x.m)}</span></div>${rkBest(x) ? `<span class="rkdone">${I('timer')} ${rkSec(rkBest(x))}s</span>` : ''}${x.src === 't' && rkFrom !== 'trad' ? `<span class="cy-tag b">${t('rk_trad')}</span>` : ''}${go_}</a>`;
  function rkIndex(T) {
    $app.innerHTML = `
      ${header(toolName(T), '#/explore')}
      ${toolRow(T, 'guide', 'menu_book', t('rk_guide'), t('rk_guide_sub'))}
      ${toolRow(T, 'trad', 'history_edu', t('rk_trad_t'), t('rk_trad_sub', { n: RK().items.filter(x => x.src === 't').length }))}
      ${toolRow(T, 'practice', 'hearing', t('rk_quiz'), t('rk_quiz_sub'))}
      <div class="section-t cysec">${t('rk_by_snd')}</div>
      ${RK().groups.map(g => `<a class="card row-link cyrow rkg" href="#/tool/${T.id}/g-${g.k}"><div class="tx"><b>${esc(g.t)}</b></div><span class="muted">${n(RK().items.filter(x => x.g === g.k).length)}</span>${go_}</a>`).join('')}
      <div class="section-t cysec">${t('rk_by_lv')}</div>
      <div class="cytiles rklv">${[1, 2, 3].map(v => `<a class="card cytile" href="#/tool/${T.id}/l-${v}"><span>${t('rk_lv' + v)}</span><b>${n(RK().items.filter(x => x.lv === v).length)}</b></a>`).join('')}</div>`;
  }
  let rkFrom = '';
  function rkList(T, title, L, note = '', extra = '') {
    rkFrom = location.hash.split('/').pop();
    $app.innerHTML = `${header(title, '#/tool/' + T.id)}${note}${[1, 2, 3].map(v => { const l = L.filter(x => x.lv === v); return l.length ? `${/^l-/.test(rkFrom) ? '' : `<div class="section-t cysec">${t('rk_lv' + v)}</div>`}${l.map(rkRow).join('')}` : ''; }).join('')}${extra}`;
  }
  const rkSetOf = k => /^g-/.test(k) ? RK().items.filter(x => x.g === k.slice(2)) : /^l-/.test(k) ? RK().items.filter(x => x.lv === +k.slice(2)) : k === 'trad' ? RK().items.filter(x => x.src === 't') : [];
  function rkCard(T, x) {
    let L = rkSetOf(rkFrom); if (!L.includes(x)) { rkFrom = 'g-' + x.g; L = rkSetOf(rkFrom); }
    L = L.slice().sort((a, b) => a.lv - b.lv);
    const i = L.indexOf(x), nav = (y, d) => y ? `<button class="btn ghost" style="flex:1;min-width:0" data-act="cygo" data-h="/tool/${T.id}/i-${y.id}">${d < 0 ? I('chevron_left') : ''}<span class="pynav zh">${esc(y.zh)}</span>${d > 0 ? I('chevron_right') : ''}</button>` : '<span style="flex:1"></span>';
    rkCur = x; const all = x.l.every((_, k) => rkHas(x, k + 1)), g = RK().groups.find(y => y.k === x.g), noAud = !all && !x.l.some((_, k) => rkHas(x, k + 1));
    $app.innerHTML = `
      ${header(`<span class="zh">${esc(x.zh)}</span>`, `#/tool/${T.id}/${rkFrom}`, mkBtn(T.id, 'i-' + x.id, x.zh, x.l[0][1], x.m))}
      <div class="cytopinfo muted">${n(i + 1)} / ${n(L.length)} · ${t('rk_lv' + x.lv)}${x.src === 't' ? ' · ' + t('rk_trad') : ''}</div>
      <div id="rkc" class="${rkPy ? '' : 'nopy'} ${rkMy ? '' : 'nomy'}">
      <div class="card rkbox"><div class="rkh"><b>${esc(g.t)}</b>${rkLegend(x.g)}</div>
        <div class="ltoggles"><button class="chip ${rkPy ? 'on' : ''}" data-act="rkpy">pinyin</button><button class="chip ${rkMy ? 'on' : ''}" data-act="rkmy">${t('rk_my')}</button></div></div>
      <div class="card rkbox"><div class="rkst"><i>${n(1)}</i><b>${t('rk_s1')}</b></div>
        <div class="rkc1">${x.c.map(([c, p]) => `<button ${pyAct(pySylId(p))} class="rk-${rkCls(x.g, p) || 'z'}"><em>${esc(p)}</em><b class="zh">${c}</b>${I('volume_up')}</button>`).join('')}</div></div>
      <div class="card rkbox"><div class="rkst"><i>${n(2)}</i><b>${t('rk_s2')}</b></div>
        ${x.w.map(([z, p, m], k) => `<div class="rkl">${rkPlayBtn(x, 'abcdefg'[k])}<div>${rkText(x.g, z, p)}<div class="rkm">${esc(m)}</div></div></div>`).join('')}</div>
      <div class="card rkbox rkfull"><div class="rkst"><i>${n(3)}</i><b>${t('rk_s3')}</b>${noAud ? '' : `<button class="trackbtn" data-act="rkall">${I('play_circle', 'fill')}<span>${t('rk_all')}</span></button>`}</div>
        ${x.l.map(([z, p, m], k) => `<div class="rkl" data-l="${k + 1}">${rkPlayBtn(x, k + 1)}<div>${rkText(x.g, z, p)}<div class="rkm">${esc(m)}</div></div></div>`).join('')}
        ${noAud ? `<p class="muted pynote">${t('rk_noaud')}</p>` : `<div class="seg rkrate">${[[.7, 'slow'], [1, 'norm'], [1.3, 'fast']].map(([v, k]) => `<button class="${rkRate === v ? 'on' : ''}" data-act="rkrate" data-v="${v}">${t('rk_' + k)}</button>`).join('')}</div>`}
        <div class="tip">${I('lightbulb')}<div>${pyF(x.tip)}</div></div></div>
      <div class="card rkbox"><div class="rkst"><i>${n(4)}</i><b>${t('rk_s4')}</b></div>
        <div class="rktool"><div><b>${t('rk_rec')}</b><small>${t('rk_rec_sub')}</small></div><div id="rkrec" class="rkbtns">${rkRecBtns()}</div></div>
        <div class="rktool"><div><b>${t('rk_time')}</b><small id="rkbest">${rkBestTx(x)}</small></div><div class="rkbtns"><span id="rkclock">0.0s</span><button class="btn sm" id="rktbtn" data-act="rktime">${t('rk_start')}</button></div></div></div>
      </div>
      <div style="display:flex;gap:10px;margin-top:14px">${nav(L[i - 1], -1)}${nav(L[i + 1], 1)}</div>`;
  }
  const rkBestTx = x => rkBest(x) ? t('rk_best', { x: rkSec(rkBest(x)) }) : t('rk_time_sub');
  function rkRecBtns() {
    const R = rkRec; if (R && R.on) return `<button class="btn sm bad" data-act="rkrec">${I('stop_circle', 'fill')} ${t('py_stop')}</button>`;
    return `${R && R.url ? `<button class="btn sm ghost" data-act="rkmine">${I('play_arrow')} ${t('rk_mine')}</button>${rkCur && rkHas(rkCur, 1) ? `<button class="btn sm ghost" data-act="rkcmp">${I('compare_arrows')} ${t('rk_cmp')}</button>` : ''}` : ''}<button class="btn sm" data-act="rkrec">${I('mic', 'fill')} ${t(R && R.url ? 'rk_again' : 'rk_recgo')}</button>`;
  }
  const rkRecDraw = () => { const e = document.getElementById('rkrec'); if (e) e.innerHTML = rkRecBtns(); };
  const rkSession = v => { try { if (navigator.audioSession) navigator.audioSession.type = v; } catch (e) { /* older iOS */ } };
  async function rkRecord() {
    if (rkRec && rkRec.on) { rkRec.mr.stop(); return; }
    if (rkRec && rkRec.wait) return;
    stopAudio();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { toast(t('rk_nomic'), 'warn'); return; }
    if (rkRec && rkRec.url) URL.revokeObjectURL(rkRec.url);
    const R = rkRec = { wait: true };
    try {
      rkSession('play-and-record');
      const st = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (R.dead) { st.getTracks().forEach(x => x.stop()); return; }
      const mr = new MediaRecorder(st), parts = []; Object.assign(R, { st, mr, on: true, wait: false });
      mr.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
      mr.onstop = () => { st.getTracks().forEach(x => x.stop()); clearTimeout(R.max); rkSession('playback'); R.on = false; if (R.dead) return; R.url = URL.createObjectURL(new Blob(parts, { type: mr.mimeType || 'audio/webm' })); rkRecDraw(); };
      mr.start(); R.max = setTimeout(() => { if (mr.state === 'recording') mr.stop(); }, 60000);
      rkRecDraw();
    } catch (e) { rkSession('playback'); if (R.dead) return; rkRec = null; rkRecDraw(); toast(t('rk_micno'), 'warn'); }
  }
  // play one file; resolves true when it ended by itself
  function rkFile(src, rate) {
    stopAudio();
    return new Promise(res => { const a = new Audio(src); curAudio = a; a.playbackRate = rate || 1; a.preservesPitch = true; a.onended = () => res(true); a.onpause = () => { if (!a.ended) res(false); }; a.onerror = () => { toast(t('ld_fail'), 'warn'); res(false); }; a.play().catch(() => res(false)); });
  }
  const rkSrc = (x, k) => `audio/raokou/${x.id}-${k}.mp3`;
  async function rkAll() {
    const x = rkCur; for (let k = 1; k <= x.l.length; k++) { if (!rkHas(x, k)) continue;
      const el = document.querySelector(`.rkl[data-l="${k}"]`); if (!el || rkCur !== x) return false;
      el.classList.add('on'); const ok = await rkFile(rkSrc(x, k), rkRate); el.classList.remove('on'); if (!ok) return false; }
    return true;
  }
  function rkClock() {
    const b = document.getElementById('rktbtn'), c = document.getElementById('rkclock'), x = rkCur; if (!b || !x) return;
    if (!rkTm) { stopAudio(); rkTm = { t: performance.now() }; rkTm.iv = setInterval(() => { if (rkTm) c.textContent = rkSec(performance.now() - rkTm.t) + 's'; }, 100); b.textContent = t('rk_end'); return; }
    const ms = Math.round(performance.now() - rkTm.t); clearInterval(rkTm.iv); rkTm = null; b.textContent = t('rk_start'); c.textContent = rkSec(ms) + 's';
    const len = x.l.reduce((s, l) => s + (l[0].match(/[\u4e00-\u9fff]/g) || []).length, 0);
    if (ms < len * 90) { toast(t('rk_toofast'), 'warn'); return; }
    if (!rkBest(x) || ms < rkBest(x)) { const first = !rkBest(x); S.twist = Object.assign({}, S.twist, { [x.id]: ms }); save(); toast(t(first ? 'rk_saved' : 'rk_newbest'), 'ok'); document.getElementById('rkbest').textContent = rkBestTx(x); }
  }
  // listening question: one recorded syllable → which character of the same twister was it?
  function rkQ(g) {
    const x = pyRand(RK().items.filter(y => (g === 'mix' || y.g === g))), key = p => pySylId(p), L = x.c.filter((c, i) => x.c.findIndex(d => key(d[1]) === key(c[1])) === i), a = pyRand(L);
    return { id: x.g + a[0], q: t('rq_ask'), say: key(a[1]), opts: pyShuf(L).map(c => ({ x: `<span class="zh rkq">${c[0]}</span>`, ok: c === a })), after: `<div class="rkqa">${L.map(c => `<button ${pyAct(key(c[1]))}><b class="zh">${c[0]}</b> ${esc(c[1])} ${I('volume_up')}</button>`).join('')}</div>` };
  }
  function rkPage(T, k) {
    if (!toolLoad(T, ['data/raokou.js', 'data/raokou-audio.js'], () => RK() && window.HSK_RAOKOU_AUDIO)) return;
    if (/^q-/.test(k)) { const g = k.slice(2), G = RK().groups.find(x => x.k === g); if (!G && g !== 'mix') return goReplace('/tool/' + T.id); return tqStart(T, k, G ? esc(G.t) : t('bq_mix_t'), '绕', () => rkQ(g)); }
    tq = null;
    if (!k) return rkIndex(T);
    if (k === 'guide') return toolGuide(T, t('rk_guide'), RK().guide, 'g-zcs', t('rk_go'));
    if (k === 'trad') return rkList(T, t('rk_trad_t'), rkSetOf(k), `<p class="muted pynote">${t('rk_trad_note')}</p>`);
    if (k === 'practice') { $app.innerHTML = `${header(t('rk_quiz'), '#/tool/' + T.id)}${toolRow(T, 'q-mix', 'shuffle', t('bq_mix_t'), t('rk_quiz_sub'))}${RK().groups.map(g => `<a class="card row-link cyrow rkg" href="#/tool/${T.id}/q-${g.k}"><div class="tx"><b>${esc(g.t)}</b></div>${go_}</a>`).join('')}`; return; }
    if (/^l-[123]$/.test(k)) return rkList(T, t('rk_lv' + k.slice(2)), rkSetOf(k));
    if (/^g-/.test(k)) { const g = RK().groups.find(x => x.k === k.slice(2)); if (g) return rkList(T, esc(g.t), rkSetOf(k), `<div class="card rkbox">${rkLegend(g.k)}<p>${pyF(g.m)}</p><div class="rkgl"><a class="chip" href="#/tool/${T.id}/q-${g.k}">${I('hearing')} ${t('rk_quiz')}</a><a class="chip" href="#/tool/pinyin/lessons">${I('record_voice_over')} ${t('rk_topy')}</a></div></div>`); }
    if (/^i-/.test(k)) { const x = RK().items.find(y => y.id === k.slice(2)); if (x) return rkCard(T, x); }
    goReplace('/tool/' + T.id);
  }
  /* ---------- 重叠词 (reduplication): data/chongdie.js, built from tools/chongdie ----------
     pat: { k, g: v verb | a adjective | n noun, measure, adverb | s sound, fixed, f formula, s sample, t title, m meaning, b blocks }
     item: { hz, py, alt spoken reading, k pattern, b base word, m, ex: [zh, py, my], t topic, tip } */
  const CD = () => window.HSK_CHONGDIE;
  const CD_G = ['v', 'a', 'n', 's'];
  const CD_TOP = ['act', 'work', 'feel', 'char', 'look', 'way', 'color', 'nat', 'sense', 'place', 'time', 'peo', 'snd'];
  const cdPat = k => CD().pat.find(p => p.k === k);
  const cdRow = c => `<a class="card row-link cyrow" href="#/tool/redup/w-${encodeURIComponent(c.hz)}"><div class="tx"><b class="zh cyhz">${esc(c.hz)}</b><span class="py">${esc(c.py)}</span><span class="cymy">${esc(c.m)}</span></div>${go_}</a>`;
  let cdQ = '';
  function cdIndex(T) {
    $app.innerHTML = `
      ${header(toolName(T), '#/explore')}
      ${toolRow(T, 'guide', 'menu_book', t('cd_guide'), t('cd_guide_sub'))}
      ${toolRow(T, 'list', 'search', t('cd_all'), t('cd_all_sub', { n: n(CD().items.length) }))}
      ${toolRow(T, 'pairs', 'compare_arrows', t('cd_pairs'), t('cd_pairs_sub', { n: n(CD().pairs.length) }))}
      ${toolRow(T, 'practice', 'quiz', t('py_prac'), t('cd_prac_sub'))}
      ${CD_G.map(g => `<div class="section-t cysec">${t('cd_g_' + g)}</div><div class="cytiles cdtiles">${CD().pat.filter(p => p.g === g).map(p => `<a class="card cytile" href="#/tool/${T.id}/p-${p.k}"><div><b class="zh">${esc(p.s)}</b><small class="cdf">${pyF(p.f)}</small><span>${pyF(p.t)}</span></div></a>`).join('')}</div>`).join('')}
      <div class="section-t cysec">${t('cd_top')}</div>
      <div class="cytiles">${CD_TOP.map(k => `<a class="card cytile" href="#/tool/${T.id}/t-${k}"><span>${t('cdt_' + k)}</span><b>${n(CD().items.filter(c => c.t === k).length)}</b></a>`).join('')}</div>
      <div class="section-t cysec">${t('lc_more')}</div>
      <a class="card row-link cyall" href="#/tool/idioms/g-pat-axax"><span class="bubble butter">${I('auto_stories')}</span><div class="tx"><b>${t('cd_idi')}</b><span class="muted">${t('cd_idi_sub')}</span></div>${go_}</a>`;
  }
  function cdAll(T) {
    $app.innerHTML = `
      ${header(t('cd_all'), '#/tool/' + T.id)}
      <div class="searchbox sysearch">${I('search')}<input class="search" id="cdq" placeholder="${t('cd_find')}" autocomplete="off"></div>
      <p class="muted pynote">${t('cd_find_note')}</p>
      <div id="cdhit"></div>
      <div id="cdl">${CD().pat.map(p => `<div class="section-t cysec"><span class="zh">${esc(p.s)}</span> · ${esc(p.f)}</div>${CD().items.filter(c => c.k === p.k).map(cdRow).join('')}`).join('')}</div>`;
    const q = document.getElementById('cdq'), hit = document.getElementById('cdhit'), all = document.getElementById('cdl');
    const run = () => {
      const v = q.value.trim().toLowerCase(), pv = v.replace(/[\s'-]/g, ''); cdQ = q.value; all.hidden = !!v; if (!v) { hit.innerHTML = ''; return; }
      const l = CD().items.filter(c => c.hz.includes(v) || (c.b && c.b.includes(v)) || c.m.includes(v) || (/^[a-zü]+$/.test(pv) && pyPlain(c.py)[0].toLowerCase().replace(/[\s'-]/g, '').startsWith(pv)));
      hit.innerHTML = l.map(cdRow).join('') || `<div class="muted center" style="padding:24px 0">${t('sy_none')}</div>`;
    };
    q.value = cdQ; q.addEventListener('input', run); if (cdQ) run();
  }
  function cdPattern(T, p) {
    const A = CD().pat, i = A.indexOf(p), nav = (x, d) => x ? `<button class="btn ghost" style="flex:1;min-width:0" data-act="cygo" data-h="/tool/${T.id}/p-${x.k}">${d < 0 ? I('chevron_left') : ''}<span class="zh">${esc(x.s)}</span>${d > 0 ? I('chevron_right') : ''}</button>` : '<span style="flex:1"></span>', l = CD().items.filter(c => c.k === p.k);
    $app.innerHTML = `
      ${header(pyF(p.t), '#/tool/' + T.id)}
      <div class="cytopinfo muted">${n(i + 1)} / ${n(A.length)} · ${t('cd_g_' + p.g)}</div>
      <div class="card tl-card cyg pyc"><div class="pyhero zh">${esc(p.s)}</div><div class="cdform">${pyF(p.f)}</div><div class="pysub">${pyF(p.m)}</div>${pyBlocks(p.b)}</div>
      <div class="section-t cysec">${t('cd_words')} <span class="muted">· ${n(l.length)}</span></div>
      ${l.map(cdRow).join('')}
      <div style="display:flex;gap:10px;margin-top:14px">${nav(A[i - 1], -1)}${nav(A[i + 1], 1)}</div>`;
  }
  function cdCard(T, c) {
    const p = cdPat(c.k), L = CD().items.filter(x => x.k === c.k), i = L.indexOf(c), nav = (x, d) => x ? `<button class="btn ghost" style="flex:1;min-width:0" data-act="cygo" data-h="/tool/${T.id}/w-${encodeURIComponent(x.hz)}">${d < 0 ? I('chevron_left') : ''} <span class="zh">${esc(x.hz)}</span> ${d > 0 ? I('chevron_right') : ''}</button>` : '<span style="flex:1"></span>';
    const pr = CD().pairs.filter(x => x.t.replace(/ \(.*?\)/g, '').split(' · ').includes(c.hz)), same = CD().items.filter(x => x !== c && c.b && x.b === c.b);
    $app.innerHTML = `
      ${header(toolName(T), '#/tool/' + T.id, mkBtn(T.id, 'w-' + c.hz, c.hz, c.py, c.m))}
      <div class="cytopinfo muted">${n(i + 1)} / ${n(L.length)}</div>
      <div class="card tl-card cy">
        <div class="tl-top">${spk(c.hz, I('volume_up'))}<div><div class="py">${esc(c.py)}</div><div class="tl-hz zh">${esc(c.hz)}</div>
          <div class="cy-tags"><a class="cy-lv" href="#/tool/${T.id}/p-${p.k}">${esc(p.f.split(' / ').length > 1 && p.g !== 'a' ? p.t : p.f)}</a><span class="cy-tag n">${t('cdt_' + c.t)}</span></div></div></div>
        <div class="tl-mean">${pyF(c.m)}</div>
        ${c.b ? `<div class="cdbase"><span class="zh">${esc(c.b)}</span>${I('arrow_forward')}<b class="zh">${esc(c.hz)}</b></div>` : ''}
        ${c.alt ? `<div class="cy-lb">${t('cd_alt')} <span class="py">${esc(c.alt)}</span></div>` : ''}
        <div class="cy-lb">${t('examples')}</div>${syEx({ zh: c.ex[0], py: c.ex[1], m: c.ex[2] })}
        ${c.tip ? `<div class="tip cy-tip">${I('lightbulb')}<div>${pyF(c.tip)}</div></div>` : ''}
        ${same.length ? `<div class="cy-rel"><span class="cy-lb">${t('cd_same')}</span><div class="cy-relc">${same.map(x => `<a class="chip cylink zh" href="#/tool/${T.id}/w-${encodeURIComponent(x.hz)}">${esc(x.hz)}</a>`).join('')}</div></div>` : ''}
      </div>
      ${pr.map(x => `<a class="card row-link cyall" href="#/tool/${T.id}/d-${x.id}"><span class="bubble ${T.tint}">${I('compare_arrows')}</span><div class="tx"><b class="zh">${esc(x.t)}</b><span class="muted">${t('lc_diff')}</span></div>${go_}</a>`).join('')}
      <div style="display:flex;gap:10px;margin-top:14px">${nav(L[i - 1], -1)}${nav(L[i + 1], 1)}</div>`;
  }
  function cdPair(T, p) {
    const A = CD().pairs, i = A.indexOf(p), nav = (x, d) => x ? `<button class="btn ghost" style="flex:1;min-width:0" data-act="cygo" data-h="/tool/${T.id}/d-${x.id}">${d < 0 ? I('chevron_left') + ' ' + t('sy_prev') : t('sy_next') + ' ' + I('chevron_right')}</button>` : '<span style="flex:1"></span>';
    $app.innerHTML = `
      ${header(t('cd_pairs'), '#/tool/' + T.id + '/pairs')}
      <div class="cytopinfo muted">${n(i + 1)} / ${n(A.length)}</div>
      <div class="card tl-card cyg pyc lcpair cdpair"><div class="pyhero zh cdpt">${esc(p.t)}</div><div class="pysub">${esc(p.s)}</div>${pyBlocks(p.b)}</div>
      <div style="display:flex;gap:10px;margin-top:14px">${nav(A[i - 1], -1)}${nav(A[i + 1], 1)}</div>`;
  }
  /* practice: form = base word → right pattern, fill = in a sentence, fix = pick the correct sentence, mean = meaning → word, tone = pinyin */
  const CD_QT = [['form', 'repeat'], ['fill', 'edit'], ['fix', 'rule'], ['mean', 'translate'], ['tone', 'graphic_eq'], ['mix', 'shuffle']];
  const cdSay = (z, py) => `<div class="lcq-r">${spk(z, I('volume_up'))}<div><div class="zh"><b>${esc(z)}</b></div><div class="py">${esc(py)}</div></div></div>`;
  const cdZ = z => `<span class="zh">${esc(z)}</span>`;
  const CDQ = {
    form() {
      const c = pyRand(CD().items.filter(x => x.b.length === 2 && x.hz.length < 5)), [a, b] = c.b;
      const all = [c.b + c.b, a + a + b + b, a + a + b, a + b + b].filter(x => x !== c.hz);
      return { id: 'f' + c.hz, q: `<div class="cdqb zh">${esc(c.b)} ${I('arrow_forward')} <i>?</i></div><div class="muted">${esc(c.m)}</div>`, opts: pyShuf([c.hz, ...all.slice(0, 3)]).map(x => ({ x: cdZ(x), ok: x === c.hz })), after: cdSay(c.hz, c.py), xp: `${pyF(cdPat(c.k).f)} — ${pyF(cdPat(c.k).t)}` };
    },
    mean() {
      const c = pyRand(CD().items.filter(x => ['abb', 'adjaabb', 'vaabb', 'noun', 'snd', 'fu', 'aliab'].includes(x.k))), used = new Set([c.hz[0]]);
      const near = [...pyShuf(CD().items.filter(x => x.k === c.k && (x.t !== c.t || c.k === 'snd'))), ...pyShuf(CD().items.filter(x => x.t !== c.t && cdPat(x.k).g === cdPat(c.k).g))].filter(x => !used.has(x.hz[0]) && used.add(x.hz[0])).slice(0, 3);
      return { id: 'm' + c.hz, q: `<div class="cdqm">${pyF(c.m)}</div>`, opts: pyShuf([c, ...near]).map(x => ({ x: cdZ(x.hz), ok: x === c })), after: cdSay(c.ex[0], c.ex[1]), xp: esc(c.ex[2]) };
    },
    hand(k) {
      const q = pyRand(CD().quiz.filter(x => x.k === k)), o = pyShuf([q.a, ...q.w]), fill = k === 'fill';
      const ask = fill ? `<div class="zh lcq-z">${esc(q.q).replace('_', '<i>?</i>')}</div><div class="muted">${esc(q.m)}</div>` : k === 'tone' ? `<div class="cdqb zh">${esc(q.q)}</div>${t('cdq_tone_a')}` : `<div class="cdqm">${esc(q.q)}</div>${t('cdq_fix_a')}`;
      return { id: k + q.q, q: ask, opts: o.map(x => ({ x: k === 'tone' ? `<span class="cdpy">${esc(x)}</span>` : k === 'fix' ? `<span class="zh cdfx">${esc(x)}</span>` : cdZ(x), ok: x === q.a })), after: cdSay(q.r[0], q.r[1]), xp: q.x ? pyF(q.x) : '' };
    },
    fill() { return CDQ.hand('fill'); }, fix() { return CDQ.hand('fix'); }, tone() { return CDQ.hand('tone'); }
  };
  const CD_MIX = ['form', 'fill', 'mean', 'fix', 'fill', 'tone', 'form', 'fix', 'mean', 'fill'];
  function cdPage(T, k) {
    if (!toolLoad(T, ['data/chongdie.js'], CD)) return;
    if (/^q-/.test(k)) { const y = k.slice(2); if (!CD_QT.some(x => x[0] === y)) return goReplace('/tool/' + T.id); return tqStart(T, k, t('cdq_' + y), '叠', i => CDQ[y === 'mix' ? CD_MIX[i] : y]()); }
    tq = null; if (k !== 'list' && !/^w-/.test(k)) cdQ = '';
    const v = decodeURIComponent(k.slice(2));
    if (!k) return cdIndex(T);
    if (k === 'guide') return toolGuide(T, t('cd_guide'), CD().guide, 'p-aa', t('cd_go'));
    if (k === 'list') return cdAll(T);
    if (k === 'pairs') { $app.innerHTML = `${header(t('cd_pairs'), '#/tool/' + T.id)}${CD().pairs.map(p => `<a class="card row-link cyrow" href="#/tool/${T.id}/d-${p.id}"><div class="tx"><b class="zh cyhz">${esc(p.t)}</b><span class="cymy">${esc(p.s)}</span></div>${go_}</a>`).join('')}`; return; }
    if (k === 'practice') { $app.innerHTML = `${header(t('py_prac'), '#/tool/' + T.id)}${CD_QT.map(([y, ic]) => toolRow(T, 'q-' + y, ic, t('cdq_' + y), t('cdqs_' + y))).join('')}`; return; }
    if (/^p-/.test(k)) { const p = cdPat(v); if (p) return cdPattern(T, p); }
    if (/^d-/.test(k)) { const p = CD().pairs.find(x => x.id === v); if (p) return cdPair(T, p); }
    if (/^t-/.test(k) && CD_TOP.includes(v)) { $app.innerHTML = `${header(t('cdt_' + v), '#/tool/' + T.id)}${CD().items.filter(c => c.t === v).map(cdRow).join('')}`; return; }
    if (/^w-/.test(k)) { const c = CD().items.find(x => x.hz === v); if (c) return cdCard(T, c); }
    goReplace('/tool/' + T.id);
  }
  /* ---------- 多音字 (polyphones): data/duoyin.js, built from tools/duoyin ----------
     item: { c 字, lv 1–3, k: mean | pos | style | fixed | light (how the readings differ), how, tip, r: [{ p reading, m, w: [[词, pinyin, my]], ex: [zh, py, my] }] } */
  const DY = () => window.HSK_DUOYIN;
  const DY_K = ['mean', 'pos', 'style', 'fixed', 'light'];
  const DY_IC = { mean: 'lightbulb', pos: 'compare_arrows', style: 'forum', fixed: 'push_pin', light: 'graphic_eq' };
  const dyToned = p => pyPlain(p)[1] > 0;
  // syllables the pinyin tool does not have are in data/pysnd-dy.js, ids with “@”
  const DY_X = 'bie4 bo4 chuang4 chong4 cen1 fa4 geng4 huang4 hong4 hong3 jiao2 juan3 liao3 lun4 lei1 mu2 meng1 nan4 ning4 piao3 qia3 shou2 she3 tiao3 xue4 zhuan3 zhao2 zuan4 zuo1'.split(' ');
  const dySnd = p => { const id = pySylId(p); return (DY_X.includes(id) ? '@' : '') + id; };
  const dyHref = c => '#/tool/polyphone/c-' + encodeURIComponent(c);
  // the character stands out inside a word or sentence
  const dyMark = (z, c) => esc(z).split(c).join(`<em class="dyc">${c}</em>`);
  const dyRow = c => `<a class="card row-link cyrow dyrow" href="${dyHref(c.c)}"><b class="zh dyz">${c.c}</b><div class="tx"><span class="dyps">${c.r.map((r, i) => `<i class="dyp d${i}">${esc(r.p)}</i>`).join('')}</span><span class="cymy">${c.r.map(r => esc(r.m)).join(' / ')}</span></div>${go_}</a>`;
  let dyQ = '', dyFrom = '';
  const dySet = k => /^k-/.test(k) ? DY().items.filter(c => c.k === k.slice(2)) : /^l-/.test(k) ? DY().items.filter(c => c.lv === +k.slice(2)) : DY().items;
  function dyIndex(T) {
    $app.innerHTML = `
      ${header(toolName(T), '#/explore')}
      ${toolRow(T, 'guide', 'menu_book', t('dy_guide'), t('dy_guide_sub'))}
      ${toolRow(T, 'list', 'search', t('dy_all'), t('dy_all_sub', { n: n(DY().items.length) }))}
      ${toolRow(T, 'practice', 'quiz', t('py_prac'), t('dy_prac_sub'))}
      <div class="section-t cysec">${t('dy_by_lv')}</div>
      <div class="cytiles dylv">${[1, 2, 3].map(v => `<a class="card cytile" href="#/tool/${T.id}/l-${v}"><span>${t('dy_lv' + v)}</span><b>${n(dySet('l-' + v).length)}</b></a>`).join('')}</div>
      <div class="section-t cysec">${t('dy_by_k')}</div>
      ${DY_K.map(k => `<a class="card row-link cyall" href="#/tool/${T.id}/k-${k}"><span class="bubble ${T.tint}">${I(DY_IC[k])}</span><div class="tx"><b>${t('dyk_' + k)}</b><span class="muted">${t('dyks_' + k)}</span></div><span class="muted">${n(dySet('k-' + k).length)}</span>${go_}</a>`).join('')}
      <div class="section-t cysec">${t('lc_more')}</div>
      ${toolRow(T, 'same', 'content_copy', t('dy_same'), t('dy_same_sub', { n: n(DY().same.length) }))}
      ${toolRow(T, 'sent', 'record_voice_over', t('dy_sent'), t('dy_sent_sub', { n: n(DY().sent.length) }))}
      ${toolRow(T, 'names', 'badge', t('dy_names'), t('dy_names_sub'))}
      <p class="muted pynote">${t('dy_credit')}</p>`;
  }
  function dyAll(T) {
    $app.innerHTML = `
      ${header(t('dy_all'), '#/tool/' + T.id)}
      <div class="searchbox sysearch">${I('search')}<input class="search" id="dyq" placeholder="${t('dy_find')}" autocomplete="off"></div>
      <div id="dyhit"></div>
      <div id="dyl">${[1, 2, 3].map(v => `<div class="section-t cysec">${t('dy_lv' + v)}</div>${dySet('l-' + v).map(dyRow).join('')}`).join('')}</div>`;
    const q = document.getElementById('dyq'), hit = document.getElementById('dyhit'), all = document.getElementById('dyl');
    const run = () => {
      const v = q.value.trim().toLowerCase(), pv = v.replace(/[\s'-]/g, ''); dyQ = q.value; all.hidden = !!v; if (!v) { hit.innerHTML = ''; return; }
      const han = /[\u4e00-\u9fff]/.test(v), lat = /^[a-zü]+$/.test(pv);
      const l = DY().items.filter(c => han ? v.includes(c.c) || c.r.some(r => r.w.some(w => w[0].includes(v))) : lat ? c.r.some(r => pyPlain(r.p)[0].startsWith(pv.replace('v', 'ü')) || r.w.some(w => pyPlain(w[1])[0].replace(/[\s'-]/g, '') === pv)) : c.r.some(r => r.m.toLowerCase().includes(v) || r.p === v || r.w.some(w => w[2].includes(v))));
      hit.innerHTML = l.map(dyRow).join('') || `<div class="muted center" style="padding:24px 0">${t('sy_none')}</div>`;
    };
    q.value = dyQ; q.addEventListener('input', run); if (dyQ) run();
  }
  const dyWord = (w, c) => `<button class="dyw" data-act="speak" data-text="${esc(w[0])}"><span class="py">${esc(w[1])}</span><span class="zh">${dyMark(w[0], c)}</span><small>${esc(w[2])}</small></button>`;
  const dyEx = (x, c) => `<div class="tl-ex">${spk(sySay(x[0]), I('volume_up'))}<div><div class="zh">${dyMark(x[0], c)}</div><div class="py">${esc(x[1])}</div><div class="muted">${esc(x[2])}</div></div></div>`;
  function dyCard(T, c) {
    let L = dySet(dyFrom); if (!L.includes(c)) { dyFrom = ''; L = dySet(''); }
    const i = L.indexOf(c), nav = (x, d) => x ? `<button class="btn ghost" style="flex:1;min-width:0" data-act="cygo" data-h="/tool/${T.id}/c-${encodeURIComponent(x.c)}">${d < 0 ? I('chevron_left') : ''} <span class="zh">${x.c}</span> ${d > 0 ? I('chevron_right') : ''}</button>` : '<span style="flex:1"></span>';
    const tn = c.r.filter(r => dyToned(r.p)), same = DY().same.filter(s => s.w.includes(c.c));
    $app.innerHTML = `
      ${header(toolName(T), '#/tool/' + T.id + (dyFrom ? '/' + dyFrom : ''), mkBtn(T.id, 'c-' + c.c, c.c, c.r.map(r => r.p).join(' / '), c.r.map(r => r.m).join(' / ')))}
      <div class="cytopinfo muted">${n(i + 1)} / ${n(L.length)}</div>
      <div class="card tl-card dyhead"><div class="dybig zh">${c.c}</div><div class="dyh"><div class="dyps">${c.r.map((r, j) => `<i class="dyp d${j}">${esc(r.p)}</i>`).join('')}</div>
          <div class="cy-tags"><a class="cy-lv" href="#/tool/${T.id}/k-${c.k}">${t('dyk_' + c.k)}</a></div>
          ${tn.length > 1 ? `<button class="chip dycmp" data-act="dycmp" data-ids="${tn.map(r => dySnd(r.p)).join(',')}">${I('hearing')} ${t('dy_cmp')}</button>` : ''}</div>
        <div class="tip dyhow">${I(DY_IC[c.k])}<div><b>${t('dy_how')}</b><br>${pyF(c.how)}</div></div></div>
      ${c.r.map((r, j) => `<div class="card tl-card dyr"><div class="dyrh">${dyToned(r.p) ? `<button class="tl-say" ${pyAct(dySnd(r.p))} aria-label="${esc(r.p)}">${I('volume_up')}</button>` : ''}<i class="dyp big d${j}">${esc(r.p)}</i><b>${esc(r.m)}</b></div>
        <div class="dyws">${r.w.map(w => dyWord(w, c.c)).join('')}</div>${dyEx(r.ex, c.c)}</div>`).join('')}
      ${c.tip ? `<div class="tip">${I('priority_high')}<div>${pyF(c.tip)}</div></div>` : ''}
      ${same.length ? `<a class="card row-link cyall" href="#/tool/${T.id}/same"><span class="bubble ${T.tint}">${I('content_copy')}</span><div class="tx"><b class="zh">${same.map(s => esc(s.w)).join('、')}</b><span class="muted">${t('dy_same')}</span></div>${go_}</a>` : ''}
      <div style="display:flex;gap:10px;margin-top:14px">${nav(L[i - 1], -1)}${nav(L[i + 1], 1)}</div>`;
  }
  function dySame(T) {
    $app.innerHTML = `
      ${header(t('dy_same'), '#/tool/' + T.id)}
      <p class="muted pynote">${t('dy_same_note')}</p>
      ${DY().same.map(s => `<div class="card tl-card dyr"><div class="tl-hz zh">${esc(s.w)}</div>
        ${s.r.map((r, j) => `<div class="dysm"><div class="dyrh"><i class="dyp d${j}">${esc(r.p)}</i><b>${esc(r.m)}</b></div>${dyEx(r.ex, s.w)}</div>`).join('')}${s.n ? `<div class="tip cy-tip">${I('lightbulb')}<div>${pyF(s.n)}</div></div>` : ''}</div>`).join('')}`;
  }
  function dySent(T) {
    $app.innerHTML = `
      ${header(t('dy_sent'), '#/tool/' + T.id)}
      <p class="muted pynote">${t('dy_sent_note')}</p>
      ${DY().sent.map((s, i) => `<div class="card tl-card dyst"><div class="zh dysz"><small>${n(i + 1)}</small>${dyMark(s.z, s.k)}</div>
        <details><summary>${t('dy_show')}</summary><div class="tl-ex">${spk(s.z, I('volume_up'))}<div><div class="py">${esc(s.p)}</div><div class="muted">${esc(s.m)}</div><div class="dyps"><b class="zh">${s.k}</b> ${s.r.map(p => `<i class="dyp">${esc(p)}</i>`).join('')}<a class="chip cylink" href="${dyHref(s.k)}">${I('chevron_right')}</a></div></div></div></details></div>`).join('')}`;
  }
  function dyNames(T) {
    $app.innerHTML = `
      ${header(t('dy_names'), '#/tool/' + T.id)}
      ${DY().names.map(g => `<div class="card tl-card cyg pyc"><div class="cyg-t">${pyF(g.t)}</div><p>${pyF(g.m)}</p>
        <div class="dynm">${g.l.map(([c, p, u, z, zp]) => `<button class="dyw" data-act="speak" data-text="${esc(z)}"><span class="py">${esc(zp)}</span><span class="zh">${dyMark(z, c)}</span><small>${t('dy_usual')} ${esc(u)} → <b>${esc(p)}</b></small></button>`).join('')}</div></div>`).join('')}`;
  }
  /* practice: word = reading of the character in a word, sent = in a sentence, pick = which word has this reading,
     odd = the word read differently, hear = recorded syllable → word, same = words written the same */
  const DY_QT = [['word', 'spellcheck'], ['sent', 'notes'], ['pick', 'checklist'], ['odd', 'rule'], ['hear', 'hearing'], ['same', 'content_copy'], ['mix', 'shuffle']];
  const dyAny = f => { const x = Math.random(), v = x < .5 ? 1 : x < .85 ? 2 : 3, l = DY().items.filter(f || (() => true)), m = l.filter(c => c.lv === v); return pyRand(m.length ? m : l); };
  const dySay = (z, py, c) => `<div class="lcq-r">${spk(sySay(z), I('volume_up'))}<div><div class="zh"><b>${dyMark(z, c)}</b></div><div class="py">${esc(py)}</div></div></div>`;
  const dyPo = (rs, ok) => rs.map(p => ({ x: `<span class="cdpy">${esc(p)}</span>`, ok: p === ok }));
  const dyOther = (c, r) => c.r.filter(x => x !== r).reduce((a, x) => a.concat(x.w), []);
  const DYQ = {
    word() { const c = dyAny(), r = pyRand(c.r), w = pyRand(r.w); return { id: 'w' + w[0], q: `<div class="cdqb zh">${dyMark(w[0], c.c)}</div><div class="muted">${esc(w[2])}</div>${t('dyq_ask', { x: `<span class="zh">${c.c}</span>` })}`, opts: dyPo(c.r.map(x => x.p), r.p), after: dySay(w[0], w[1], c.c), xp: pyF(c.how) }; },
    sent() { const c = dyAny(), r = pyRand(c.r); return { id: 's' + r.ex[0], q: `<div class="zh dysz">${dyMark(r.ex[0], c.c)}</div><div class="muted">${esc(r.ex[2])}</div>${t('dyq_ask', { x: `<span class="zh">${c.c}</span>` })}`, opts: dyPo(c.r.map(x => x.p), r.p), after: dySay(r.ex[0], r.ex[1], c.c), xp: pyF(c.how) }; },
    pick(hear) {
      const c = dyAny(x => x.r.some(r => dyOther(x, r).length > 2 && (!hear || dyToned(r.p)))), r = pyRand(c.r.filter(x => dyOther(c, x).length > 2 && (!hear || dyToned(x.p)))), w = pyRand(r.w);
      return { id: (hear ? 'h' : 'p') + c.c + r.p, say: hear ? dySnd(r.p) : '', q: hear ? t('dyq_hear_a') : `<div class="cdqb"><span class="zh">${c.c}</span> = <i>${esc(r.p)}</i></div>${t('dyq_pick_a')}`, opts: pyShuf([w, ...pyShuf(dyOther(c, r)).slice(0, 3)]).map(x => ({ x: `<span class="zh">${dyMark(x[0], c.c)}</span>`, ok: x === w })), after: dySay(w[0], w[1], c.c), xp: pyF(c.how) };
    },
    hear() { return DYQ.pick(true); },
    odd() {
      const c = dyAny(x => x.r.some(r => r.w.length > 2)), r = pyRand(c.r.filter(x => x.w.length > 2)), w = pyRand(dyOther(c, r));
      return { id: 'o' + c.c + w[0], q: `<div class="cdqb zh">${c.c}</div>${t('dyq_odd_a')}`, opts: pyShuf([w, ...pyShuf(r.w).slice(0, 3)]).map(x => ({ x: `<span class="zh">${dyMark(x[0], c.c)}</span>`, ok: x === w })), after: dySay(w[0], w[1], c.c), xp: `${t('dyq_rest')} <b>${esc(r.p)}</b> — ${pyF(c.how)}` };
    },
    same() { const s = pyRand(DY().same), r = pyRand(s.r); return { id: 'e' + s.w + r.p, q: `<div class="zh dysz">${dyMark(r.ex[0], s.w)}</div><div class="muted">${esc(r.ex[2])}</div>${t('dyq_ask', { x: `<span class="zh">${esc(s.w)}</span>` })}`, opts: dyPo(s.r.map(x => x.p), r.p), after: dySay(r.ex[0], r.ex[1], s.w), xp: esc(r.m) }; }
  };
  const DY_MIX = ['word', 'sent', 'pick', 'word', 'odd', 'hear', 'sent', 'same', 'odd', 'pick'];
  function dyPage(T, k) {
    if (!toolLoad(T, ['data/duoyin.js'], DY)) return;
    if (/^q-/.test(k)) { const y = k.slice(2); if (!DY_QT.some(x => x[0] === y)) return goReplace('/tool/' + T.id); return tqStart(T, k, t('dyq_' + y), '音', i => DYQ[y === 'mix' ? DY_MIX[i] : y]()); }
    tq = null; if (k !== 'list' && !/^c-/.test(k)) dyQ = '';
    if (!/^c-/.test(k)) dyFrom = /^[kl]-/.test(k) || k === 'list' ? k : '';
    const v = decodeURIComponent(k.slice(2));
    if (!k) return dyIndex(T);
    if (k === 'guide') return toolGuide(T, t('dy_guide'), DY().guide, 'l-1', t('dy_go'));
    if (k === 'list') return dyAll(T);
    if (k === 'same') return dySame(T);
    if (k === 'sent') return dySent(T);
    if (k === 'names') return dyNames(T);
    if (k === 'practice') { $app.innerHTML = `${header(t('py_prac'), '#/tool/' + T.id)}${DY_QT.map(([y, ic]) => toolRow(T, 'q-' + y, ic, t('dyq_' + y), t('dyqs_' + y))).join('')}`; return; }
    if (/^l-[123]$/.test(k)) { $app.innerHTML = `${header(t('dy_lv' + v), '#/tool/' + T.id)}${dySet(k).map(dyRow).join('')}`; return; }
    if (/^k-/.test(k) && DY_K.includes(v)) { $app.innerHTML = `${header(t('dyk_' + v), '#/tool/' + T.id)}<div class="tip">${I('lightbulb')}<div>${t('dykn_' + v)}</div></div>${[1, 2, 3].map(l => { const a = dySet(k).filter(c => c.lv === l); return a.length ? `<div class="section-t cysec">${t('dy_lv' + l)}</div>${a.map(dyRow).join('')}` : ''; }).join('')}`; return; }
    if (/^c-/.test(k)) { const c = DY().items.find(x => x.c === v); if (c) return dyCard(T, c); }
    goReplace('/tool/' + T.id);
  }
  /* ---------- 近义词·反义词: data/jinfan.js (words, built from tools/jinfan) + data/jinfan-ui.js (pages) ---------- */
  let jfRun = null;
  function jfPage(T, k) {
    if (!toolLoad(T, ['data/jinfan.js', 'data/jinfan-ui.js'], () => window.HSK_JINFAN && window.JF_UI)) return;
    if (!jfRun) jfRun = window.JF_UI({ $app, header, mkBtn, toolName, toolRow, toolGuide, toolLoad, spk, syEx, pyF, I, esc, n, go_, goReplace, tqStart, tqReset: () => { tq = null; }, shuf: pyShuf, rand: pyRand, plain: pyPlain, lang: () => S.settings.lang });
    jfRun(T, k);
  }
  /* ---------- 古诗: data/gushi.js (poems, built from tools/gushi) + data/gushi-ui.js (pages) + data/gushi-audio.js (recordings that exist) ---------- */
  let gsRun = null;
  function gsPage(T, k) {
    if (!toolLoad(T, ['data/gushi.js', 'data/gushi-audio.js', 'data/gushi-ui.js'], () => window.HSK_GUSHI && window.HSK_GUSHI_AUDIO && window.GS_UI)) return;
    if (!gsRun) gsRun = window.GS_UI({ $app, header, mkBtn, toolName, toolRow, toolGuide, pyF, I, esc, n, go_, goReplace, tqStart, tqReset: () => { tq = null; }, shuf: pyShuf, rand: pyRand, plain: pyPlain, lang: () => S.settings.lang, pyPlay, stopAudio, playFile: rkFile, toast });
    gsRun(T, k);
  }
  /* ---------- 流行语: data/liuxing.js (words, built from tools/liuxing) + data/liuxing-ui.js (pages) + data/liuxing-audio.js (recordings that exist) ---------- */
  let lxRun = null;
  function lxPage(T, k) {
    if (!toolLoad(T, ['data/liuxing.js', 'data/liuxing-audio.js', 'data/liuxing-ui.js'], () => window.HSK_LIUXING && window.HSK_LIUXING_AUDIO && window.LX_UI)) return;
    if (!lxRun) lxRun = window.LX_UI({ $app, header, mkBtn, toolName, toolRow, toolGuide, spk, pyF, I, esc, n, go_, goReplace, tqStart, tqReset: () => { tq = null; }, shuf: pyShuf, rand: pyRand, plain: pyPlain, lang: () => S.settings.lang, playFile: rkFile });
    lxRun(T, k);
  }
  /* ---------- 偏旁部首: data/bushou.js (built from tools/pianpang) + data/bushou-ui.js (pages) + data/bushou-s0…9.js (example characters, opened by the pages) ---------- */
  let bsRun = null;
  function bsPage(T, k) {
    if (!toolLoad(T, ['data/bushou.js', 'data/bihua-find.js', 'data/bushou-ui.js'], () => window.HSK_BUSHOU && window.HSK_BIHUA_FIND && window.BS_UI)) return;
    if (!bsRun) bsRun = window.BS_UI({ $app, header, mkBtn, toolName, toolRow, toolGuide, spk, pyF, I, esc, n, go_, goReplace, tqStart, tqReset: () => { tq = null; }, shuf: pyShuf, rand: pyRand, plain: pyPlain, lang: () => S.settings.lang, load: loadScript, play: bhPlay, snd: py => `<button class="tl-say" ${pyAct(pySylId(py))} aria-label="${esc(py)}">${I('volume_up')}</button>`, t0: t });
    bsRun(T, k);
  }
  /* ---------- Games: #/game = list of games · #/game/hezi = 合字: data/hezi.js (built by tools/hezi) + data/hezi-ui.js (rules, pages, CSS). Saved in S.hezi
     · #/game/huoche = 火车调度: data/huoche.js (built by tools/huoche) + data/huoche-ui.js. Saved in S.huoche
     · #/game/xiaodian = 小店老板: data/xiaodian.js (built by tools/xiaodian) + data/xiaodian-ui.js, voices audio/xiaodian/. Saved in S.xiaodian ----------
     Ink that games can spend = S.xp − S.inkUsed. S.xp itself is never lowered: it carries the learner's rank (see RANKS). */
  const inkLeft = () => Math.max(0, S.xp - (S.inkUsed || 0));
  const GAMES_SOON = [['放风筝', 'gm_kite'], ['捡到的手机', 'gm_phone']];
  function gameHub() {
    const g = S.hezi || {}, st = Object.keys(g.st || {}).length, w = Object.keys(g.col || {}).length, h = S.huoche || {}, x = S.xiaodian || {};
    $app.innerHTML = `${header(t('game'), '#/explore')}
      <a class="gmcard" href="#/game/hezi"><span class="gmpic"><i></i><i></i></span><span class="gmtx"><b class="zh">合字</b><span>${t('gm_hezi')}</span><small>${t('gm_hezi_s')}</small></span>
        <span class="gmst"><span>${t('gm_stage', { a: st, b: 36 })}</span><span>${t('gm_words', { a: w })}</span></span></a>
      <a class="gmcard gmtrain" href="#/game/huoche"><i class="gmloco"></i><span class="gmtx"><b class="zh">火车调度</b><span>${t('gm_train')}</span><small>${t('gm_train_s')}</small></span>
        <span class="gmst"><span>${t('gm_station', { a: Object.keys(h.st || {}).length, b: 30 })}</span><span>${t('gm_ticket', { a: Object.keys(h.tk || {}).length })}</span></span></a>
      <a class="gmcard gmshop" href="#/game/xiaodian"><i class="gmppl"></i><span class="gmtx"><b class="zh">小店老板</b><span>${t('gm_shop')}</span><small>${t('gm_shop_s')}</small></span>
        <span class="gmst"><span>${t('gm_days', { a: Object.keys(x.st || {}).length, b: 30 })}</span><span>${t('gm_goods', { a: Object.keys(x.kn || {}).length })}</span></span></a>
      <p class="gmink">${I('water_drop', 'fill')}<span>${t('gm_ink', { n: inkLeft() })}</span></p>
      <div class="section-t">${t('gm_soon')}</div>
      <div class="gmsoon">${GAMES_SOON.map(([z, k]) => `<div><b class="zh">${z}</b><span>${t(k)}</span></div>`).join('')}</div>`;
  }
  let hzRun = null, hcRun = null, xdRun = null;
  // load a game's files on first open; false = not there yet (a loading page is on screen, render() follows)
  function gameLoad(name, files, ready) {
    if (ready()) return true;
    const cur = location.hash, h = header(name, '#/game');
    $app.innerHTML = `${h}<div class="lvload"><div class="spin"></div><span class="muted">${t('ld_loading')}</span></div>`;
    Promise.all(files.map(loadScript)).then(() => { if (location.hash === cur) render(); },
      () => { if (location.hash === cur) $app.innerHTML = `${h}<div class="lvload"><span class="muted">${t('ld_fail')}</span><button class="btn" data-act="ldretry">${t('ld_retry')}</button></div>`; });
    return false;
  }
  // what every game gets from the app
  const gameKit = () => ({ $app, I, esc, n, lang: () => S.settings.lang, S: () => S, save, toast, say: w => speak(w), hush: () => stopAudio(), sayChar: (c, py) => pyPlain(py)[1] ? pyPlay([{ id: pySylId(py) }], c) : speak(c),
    ink: v => { S.xp += v; dayRec().quiz++; }, inkLeft, spend: v => { if (inkLeft() < v) return false; S.inkUsed = (S.inkUsed || 0) + v; return true; },
    // up = leave to a page above (rounds in between are dropped, so Back never returns into one); swapTo = next round instead of this one
    up: h => { const k = navStack.lastIndexOf(h); if (k >= 0) navStack.length = k + 1; else navStack[Math.max(0, navStack.length - 1)] = h; backNav = true; location.replace(h); }, swapTo: h => goReplace(h),
    // a word the learner had to ask for goes to “words I get wrong”
    miss: w => ensureJade().then(() => { const x = Object.values(BY_ID).find(y => y.hz === w); if (x) grade(x.id, false); }).catch(() => { }) });
  function gamePage(k) {
    if (!gameLoad('合字', ['data/hezi.js', 'data/hezi-ui.js'], () => window.HSK_HEZI && window.HZ_UI)) return;
    if (!hzRun) hzRun = window.HZ_UI(gameKit());
    hzRun(k);
  }
  function trainPage(k) {
    if (!gameLoad('火车调度', ['data/huoche.js', 'data/huoche-ui.js'], () => window.HSK_HUOCHE && window.HC_UI)) return;
    if (!hcRun) hcRun = window.HC_UI(gameKit());
    hcRun(k);
  }
  function shopPage(k) {
    if (!gameLoad('小店老板', ['data/xiaodian.js', 'data/xiaodian-ui.js'], () => window.HSK_XIAODIAN && window.XD_UI)) return;
    if (!xdRun) xdRun = window.XD_UI(gameKit());
    xdRun(k);
  }
  route('/game', () => gameHub());
  route('/game/hezi', () => gamePage(''));
  route('/game/hezi/:k', k => gamePage(k));
  route('/game/huoche', () => trainPage(''));
  route('/game/huoche/:k', k => trainPage(k));
  route('/game/xiaodian', () => shopPage(''));
  route('/game/xiaodian/:k', k => shopPage(k));
  // locked tools look like the locked HSK levels: dimmed, lock tag, tap → “coming soon”
  let toolTr = true;
  route('/tool/:id', (id) => {
    const T = (window.HSK_TOOLS || []).find(x => x.id === id); if (!T || T.locked || !T.groups) return goReplace('/explore');
    if (T.groups[0].kind === 'idiom') return idiomList(T);
    if (T.groups[0].kind === 'say') return syPage(T, '');
    if (T.groups[0].kind === 'pinyin') return pinyinPage(T, '');
    if (T.groups[0].kind === 'measure') return lcPage(T, '');
    if (T.groups[0].kind === 'strokes') return bhPage(T, '');
    if (T.groups[0].kind === 'twister') return rkPage(T, '');
    if (T.groups[0].kind === 'redup') return cdPage(T, '');
    if (T.groups[0].kind === 'jinfan') return jfPage(T, '');
    if (T.groups[0].kind === 'liuxing') return lxPage(T, '');
    if (T.groups[0].kind === 'radicals') return bsPage(T, '');
    if (T.groups[0].kind === 'gushi') return gsPage(T, '');
    if (T.groups[0].kind === 'polyphone') return dyPage(T, '');
    const body = T.groups.map((g, gi) => {
      const head = `${g.t ? `<div class="section-t">${grpTitle(g)}</div>` : ''}${g.note ? `<div class="tip">${I('lightbulb')}<div>${esc(trTx(g.note))}</div></div>` : ''}`;
      if (g.kind === 'chips') return head + `<div class="tl-chips">${g.items.map(c => spk(c.say, `<b>${esc(c.l)}</b><small class="zh">${esc(c.say)}</small>`, 'tl-chip')).join('')}</div>`;
      if (g.kind === 'idiom') return head + g.items.map(c => idiomCard(c)).join('');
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
    if (T.groups[0].kind === 'idiom') return idiomPage(T, k);
    if (T.groups[0].kind === 'say') return syPage(T, k);
    if (T.groups[0].kind === 'pinyin') return pinyinPage(T, k);
    if (T.groups[0].kind === 'measure') return lcPage(T, k);
    if (T.groups[0].kind === 'strokes') return bhPage(T, k);
    if (T.groups[0].kind === 'twister') return rkPage(T, k);
    if (T.groups[0].kind === 'redup') return cdPage(T, k);
    if (T.groups[0].kind === 'jinfan') return jfPage(T, k);
    if (T.groups[0].kind === 'liuxing') return lxPage(T, k);
    if (T.groups[0].kind === 'radicals') return bsPage(T, k);
    if (T.groups[0].kind === 'gushi') return gsPage(T, k);
    if (T.groups[0].kind === 'polyphone') return dyPage(T, k);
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
        <div class="stat"><b>${n(S.xp)}</b><span>${t('ink')}</span></div></div>
      <div class="section-t">${t('week_title')}</div>
      <div class="card"><div class="week">${days.map(d => `<div class="col"><em>${d.k ? n(d.k) : ''}</em><div class="b ${d.k ? '' : 'zero'}" style="height:${Math.max(4, d.k / mx * 80)}px"></div><small>${d.l}</small></div>`).join('')}</div></div>`;
  }, 'explore');

  /* ================= ME ================= */
  const menuRow = (href, tint, icon, title, sub) => `<a class="row-link tinted ${tint}" href="${href}"><div class="bubble">${I(icon)}</div><div class="tx"><b>${title}</b><span>${sub}</span></div>${go_}</a>`;
  // Jade+ membership strip on Profile: gold card for members, quiet invitation for signed-in free users
  function jpCard() {
    if (!JPLUS) return '';
    if (GUEST || !window.HSKCloud || !HSKCloud.status().signedIn) return '';
    const P = HSKCloud.premium();
    if (P.full) return fullHtml();
    if (P.active) return `<a class="card jpcard mt" href="#/settings/premium"><span class="jpgem">${I('diamond', 'fill')}</span>
      <span class="tx"><b>Jade+ ${P.src === 'trial' ? t('tr_name') : t('jp_member')}</b><small>${P.until === -1 ? t('pm_forever') : t('pm_until', { d: fmtDate(P.until) })}${P.src === 'trial' ? ' · ' + t('tr_days', { n: daysLeft(P.until) }) : ''}</small></span>${I('chevron_right')}</a>`;
    return `<a class="card jpcard off mt" href="#/premium"><span class="jpgem">${I('diamond', 'fill')}</span>
      <span class="tx"><b>${t('jp_get')}</b><small>${t('jp_get_sub')}</small></span>${I('chevron_right')}</a>`;
  }
  /* the learner's rank: 墨水 (ink, S.xp) is earned by practice — “肚子里有墨水” = well read. Names = the old imperial exams, lowest to highest */
  const RANKS = [[0, '童生', 'tóngshēng'], [300, '秀才', 'xiùcai'], [1500, '举人', 'jǔrén'], [4000, '贡士', 'gòngshì'], [8000, '进士', 'jìnshì'], [15000, '探花', 'tànhuā'], [25000, '榜眼', 'bǎngyǎn'], [40000, '状元', 'zhuàngyuan']];
  const rankOf = x => { let i = 0; while (RANKS[i + 1] && x >= RANKS[i + 1][0]) i++; return i; };
  const badge = (f, cls = '') => `<img class="bdg ${cls}" src="img/badge/${f}.webp" alt="" loading="lazy">`;
  const bestStreak = () => { let best = 0, run = 0, prev = 0; Object.keys(S.days).filter(dayActive).sort().forEach(d => { const x = Math.round(new Date(d + 'T12:00').getTime() / 864e5); run = x === prev + 1 ? run + 1 : 1; prev = x; best = Math.max(best, run); }); return best; };
  const lessonsPassed = () => { const c = (b, tot) => Object.keys(b || {}).filter(k => !(tot || {})[k] || b[k] / tot[k] >= PASS).length; return c(S.jadeBest, S.jadeTot) + c(S.lessonBest, S.lessonTot); };
  const studySec = () => Object.values(S.days).reduce((a, r) => a + (r.sec || 0), 0);
  // 12 seals: [picture, 汉字, pinyin, i18n key, done, target]
  function seals() {
    const known = Object.values(S.cards).filter(c => c.box >= KNOWN_BOX).length, bs = bestStreak(), les = lessonsPassed(), D = jadeD(1);
    const P1 = D ? D.plan.filter(p => jLesson(D, p.code)) : [], d1 = P1.filter(p => jState(p.code, jLesson(D, p.code)).passed).length;
    return [['tea', '入门', 'rùmén', 'first', les, 1], ['carp', '勤学', 'qínxué', 'les', les, 20], ['gate', '过关', 'guòguān', 'lv1', d1, P1.length || 1],
      ['lantern', '七日', 'qī rì', 'st7', bs, 7], ['moon', '圆满', 'yuánmǎn', 'st30', bs, 30], ['sun', '百日', 'bǎi rì', 'days', Object.keys(S.days).filter(dayActive).length, 100],
      ['slips', '百词', 'bǎi cí', 'w', known, 100], ['shelf', '五百词', 'wǔbǎi cí', 'w', known, 500], ['peak', '千词', 'qiān cí', 'w', known, 1000],
      ['target', '满分', 'mǎnfēn', 'full', S.quizBest, 10], ['orioles', '巧舌', 'qiǎoshé', 'tw', Object.keys(S.twist || {}).length, 1], ['ink', '墨香', 'mòxiāng', 'hr', Math.floor(studySec() / 3600), 10]];
  }
  // study calendar of one month (0 = this month, -1 = the one before …)
  let meMon = 0;
  function monthCal() {
    const now = new Date(), f = new Date(now.getFullYear(), now.getMonth() + meMon, 1), y = f.getFullYear(), m = f.getMonth(), len = new Date(y, m + 1, 0).getDate(), dn = t('dow');
    let cells = '', days = 0, sec = 0;
    for (let i = 0; i < f.getDay(); i++) cells += '<i></i>';
    for (let d = 1; d <= len; d++) { const k = dayStr(new Date(y, m, d)), r = S.days[k], on = dayActive(k), c = r ? r.learned + r.reviewed + r.quiz * 10 : 0; if (on) days++; sec += (r && r.sec) || 0; cells += `<span class="${on ? 'on' + (c >= 40 ? ' hi' : '') : ''} ${k === today() ? 'now' : ''}">${n(d)}</span>`; }
    const mi = Math.round(sec / 60), tm = mi >= 60 ? t('me_hm', { h: Math.floor(mi / 60), m: mi % 60 }) : t('me_m', { m: mi });
    return `<div class="mcal-h"><button class="iconbtn" data-act="memon" data-d="-1" aria-label="${t('prev')}">${I('chevron_left')}</button><b>${t('me_ym', { y: n(y), m: n(m + 1) })}</b><button class="iconbtn" data-act="memon" data-d="1" ${meMon >= 0 ? 'disabled' : ''} aria-label="${t('next')}">${I('chevron_right')}</button></div>
      <div class="mcal">${dn.map(x => `<small>${x}</small>`).join('')}${cells}</div>
      <div class="mcal-f"><span>${I('local_fire_department', 'fill')} ${t('me_streak', { n: streak() })}</span><span>${I('event_available')} ${t('me_days', { n: days })}</span>${mi ? `<span>${I('schedule')} ${tm}</span>` : ''}</div>`;
  }
  // new / learning / remembered of one level: own course levels, and the HSK levels when that course is open
  const meSets = () => JADE_LEVELS.filter(l => (JW[l] || []).length).map(l => ['j' + l, `${t('jd_title')} · ${t('jd_level', { n: l })}`, JW[l]]).concat(hskOpen() ? Object.keys(LV).filter(k => (LV[k].words || []).length).map(k => ['h' + k, 'HSK ' + k, LV[k].words]) : []);
  function meWords(id) {
    const G = meSets(); if (!G.length) return '';
    const seen = Object.keys(S.jadeSeen || {}).concat(Object.keys(S.jadeBest || {})), def = S.lastCourse === 'hsk' && hskOpen() ? 'h' + (S.curLv || 1) : 'j' + Math.max(1, ...JADE_LEVELS.filter(l => seen.some(c => c.startsWith('L' + l + '-'))));
    const g = G.find(x => x[0] === id) || G.find(x => x[0] === def) || G[0], c = counts(g[2]), N = g[2].length || 1;
    return `<select class="mesel" id="mesel" aria-label="${t('words')}">${G.map(x => `<option value="${x[0]}" ${x === g ? 'selected' : ''}>${x[1]}</option>`).join('')}</select>
      <div class="mebar"><i class="k" style="width:${c.known / N * 100}%"></i><i class="l" style="width:${c.learning / N * 100}%"></i></div>
      <div class="meleg"><span class="k"><b>${n(c.known)}</b>${t('me_known')}</span><span class="l"><b>${n(c.learning)}</b>${t('f_learning')}</span><span class="f"><b>${n(c.fresh)}</b>${t('st_new')}</span></div>`;
  }
  route('/me/ranks', () => {
    const cur = rankOf(S.xp);
    $app.innerHTML = `${header(t('rk_t'), '#/me')}
      <div class="card rkintro"><p>${t('rk_ink')}</p><p>${t('rk_how')}</p></div>
      <div class="card mt rklist">${RANKS.map((r, i) => `<div class="${i === cur ? 'cur' : i > cur ? 'off' : ''}">${badge('r' + (i + 1))}<span class="tx"><b class="zh">${r[1]}</b> <span class="py">${r[2]}</span><small>${t('rk_' + (i + 1))}</small></span><em>${n(r[0])}</em></div>`).join('')}</div>`;
  }, 'me');
  route('/me', () => {
    setScope(S.curLv || 1);
    const ri = rankOf(S.xp), R = RANKS[ri], X = RANKS[ri + 1], W = weakWords(), sl = seals(), got = sl.filter(s => s[4] >= s[5]).length;
    const P = goalParts();
    $app.innerHTML = `
      <div class="page-title title-row"><div><div class="eyebrow">${t('your_space')}</div><h1>${t('me')}</h1></div>
        <a class="iconbtn tint" href="#/settings" aria-label="${t('settings')}">${I('settings')}</a></div>
      <div class="card mecard"><span class="wm a-mt" aria-hidden="true"></span>
        <div class="metop"><span class="meav">${avatarHtml()}${PREM() ? `<span class="avcrown">${I('workspace_premium', 'fill')}</span>` : ''}</span>
          <div class="tx"><div class="mename">${esc(shownName() || t('no_name'))}</div>${GUEST ? '' : `<a class="chip" href="#/me/edit" data-act="ed_open">${I('edit')} ${t('edit')}</a>`}</div></div>
        <a class="merank" href="#/me/ranks">${badge('r' + (ri + 1))}<span class="tx"><span><b class="zh">${R[1]}</b> <span class="py">${R[2]}</span></span><small>${t('rk_' + (ri + 1))}</small>
          <span class="inkbar"><i style="width:${X ? Math.max(2, (S.xp - R[0]) / (X[0] - R[0]) * 100) : 100}%"></i></span>
          <small>${I('water_drop', 'fill')} ${t('ink')} ${n(S.xp)}${X ? ` · ${t('rk_next', { r: X[1], n: n(X[0] - S.xp) })}` : ''}</small></span>${I('chevron_right')}</a></div>
      ${window.HSKCloud && !HSKCloud.status().signedIn ? `<a class="card row-link tinted sky mt" href="#/settings/account"><div class="bubble">${I('cloud_sync')}</div><div class="tx"><b>${t('me_cloud_cta')}</b></div>${go_}</a>` : ''}
      ${jpCard()}
      <div class="section-t">${t('me_words')}</div>
      <div class="card" id="mewords">${meWords()}</div>
      ${P.length > 1 ? `<div class="section-t">${t('today_goal')}</div><div class="card"><div class="goals" style="margin:0">${P.map(g => `<div class="grow"><span>${t('g_' + g.k)}</span><span class="mini-prog"><i style="width:${Math.min(100, g.done / g.target * 100)}%"></i></span><b>${n(g.done)}/${n(g.target)}</b></div>`).join('')}</div></div>` : ''}
      <div class="section-t">${t('mw_t')}</div>
      ${W.length ? `<div class="card meweak">${W.slice(0, 5).map(w => `<a href="#/word/${w.id}"><b class="zh">${esc(w.hz)}</b><span class="tx"><span class="py">${esc(w.py)}</span><small>${esc(meaning(w))}</small></span><em>${t('mw_x', { n: card(w.id).wrong })}</em></a>`).join('')}
        <a class="btn block" href="#/study?mode=weak&sc=all&fresh=1">${I('replay')} ${t('mw_go', { n: Math.min(20, W.length) })}</a></div>` : `<div class="card muted" style="font-size:14px;line-height:1.75">${t('mw_none')}</div>`}
      <div class="section-t">${t('me_cal')}</div>
      <div class="card">${monthCal()}</div>
      <div class="section-t">${t('me_seals')} · ${n(got)}/${n(sl.length)}</div>
      <div class="card seals">${sl.map(s => { const ok = s[4] >= s[5]; return `<div class="${ok ? '' : 'off'}">${badge(s[0])}<b class="zh">${s[1]}</b><span class="py">${s[2]}</span><small>${t('sl_' + s[3], { n: s[5] })}</small>${ok ? '' : `<em>${n(Math.min(s[4], s[5]))}/${n(s[5])}</em>`}</div>`; }).join('')}</div>`;
    const box = document.getElementById('mewords'), bind = () => { const s = document.getElementById('mesel'); if (s) s.addEventListener('change', () => { box.innerHTML = meWords(s.value); bind(); }); }; bind();
  }, 'me');

  /* ================= SETTINGS ================= */
  route('/settings', () => {
    $app.innerHTML = `
      ${header(t('settings'), '#/me')}
      <div class="card menu">
        ${window.HSKCloud ? menuRow('#/settings/account', 'sky', 'cloud_sync', t('acct_title'), HSKCloud.status().signedIn ? t('acct_sub_in', { email: esc(HSKCloud.status().login) }) : t('acct_sub_out')) : ''}
        ${menuRow('#/settings/profile', 'peach', 'person', t('pf_title'), GUEST ? 'GUEST' : window.HSKCloud && HSKCloud.status().signedIn ? esc(S.settings.name || HSKCloud.status().login) : t('pf_sub'))}
        ${menuRow('#/settings/display', 'lav', 'palette', t('display_settings'), t('display_sub'))}
        ${menuRow('#/settings/learning', 'mint', 'tune', t('learning_settings'), t('learning_sub'))}
        ${menuRow('#/settings/data', 'rose', 'cloud_download', t('data_settings'), t('data_sub'))}
      </div>
      <div class="card menu mt">
        ${JPLUS ? menuRow('#/settings/premium', 'butter', 'redeem', t('rd_title'), PREM() ? t('pm_on_sub') : t('pm_off_sub')) : ''}
        ${menuRow('#/settings/remind', 'mint', 'notifications', t('rm_title'), S.settings.remind ? t('rm_sub_on', { t: S.settings.remind.time }) : t('rm_sub'))}
        ${menuRow('#/settings/feedback', 'peach', 'rate_review', t('fb_title'), t('fb_sub'))}
        ${menuRow('#/settings/contact', 'teal', 'support_agent', t('ct_title'), t(JPLUS ? 'ct_sub' : 'ct_sub0'))}
      </div>`;
  }, 'me');
  /* ---------- Jade+ status + redeem code ---------- */
  const fmtDate = ms => new Date(ms).toLocaleDateString(S.settings.lang === 'zh' ? 'zh-CN' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  route('/settings/premium', () => {
    if (!JPLUS) return goReplace('/me');
    const signed = !GUEST && window.HSKCloud && HSKCloud.status().signedIn, P = signed ? HSKCloud.premium() : { active: false };
    const perks = ['pm_p1', 'pm_p2', 'pm_p3', 'pm_p4', 'pm_p5'].map(k => `<li>${I('check_circle', 'fill')} ${t(k)}</li>`).join('');
    $app.innerHTML = `
      ${header(t('rd_title'), '#/settings')}
      <div class="card pmcard ${P.active ? 'on' : ''}">${WM('会')}
        <div class="pmtop"><span class="glicon">${I('workspace_premium', 'fill')}</span>
          <div><div class="pmstate">${P.active ? 'Jade+' + (P.src === 'trial' ? ' · ' + t('tr_name') : '') : 'Free'}</div>
          <div class="muted" style="font-size:13.5px">${P.active ? (P.until === -1 ? t('pm_forever') : t('pm_until', { d: fmtDate(P.until) })) : t('pm_free_tx')}</div></div></div>
        ${P.active && P.code ? `<div class="pmcode">${esc(P.code.replace(/-([A-Z0-9]{4})$/, '-••••'))}</div>` : P.active ? '' : `<ul class="pmperks">${perks}</ul>`}</div>
      ${P.full ? fullHtml() : ''}
      ${signed && P.devs && P.devs.length ? `<div class="section-t">${t('dv_title', { n: P.devs.filter(d => !P.full || !d.me).length, m: 2 })}</div>
      <div class="card menu">${P.devs.map(d => `<div class="dvrow"><span class="bubble tinted ${d.me ? 'mint' : 'sky'}">${I(/iPhone|Android/.test(d.nm) ? 'smartphone' : /iPad/.test(d.nm) ? 'tablet' : 'computer')}</span>
        <span class="tx"><b>${esc(d.nm)}${d.me ? ` <span class="dvme">${t('dv_this')}</span>` : ''}</b><small>${t('dv_last', { d: fmtDate(d.at) })}</small></span>
        ${d.me ? '' : `<button class="chip" data-act="dv_rm" data-id="${esc(d.id)}">${I('logout')} ${t('dv_rm')}</button>`}</div>`).join('')}</div>
      <p class="muted" style="font-size:12.5px;margin:8px 4px 0">${t('dv_note')}</p>` : ''}
      ${signed ? `
      <div class="section-t">${t('pm_redeem')}</div>
      <div class="card">
        <input class="search pmin" id="rcode" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="JADE-XXXX-XXXX">
        <button class="btn block mt" data-act="redeem">${I('redeem')} ${t('pm_redeem_btn')}</button>
        <p class="muted" style="font-size:12.5px;margin:10px 2px 0">${t('pm_note')}</p>
      </div>
      <button class="btn ghost block mt" data-act="prem_refresh">${I('refresh')} ${t('pm_refresh')}</button>` : `
      <div class="card mt"><div class="set-row"><div class="tx"><b>${t('gl_head')}</b><span>${t('pm_login')}</span></div></div>
        <a class="btn block" href="#/settings/account">${I('person_add')} ${t('gl_go')}</a></div>`}
      <a class="btn ghost block mt" href="#/settings/contact">${I('support_agent')} ${t('pl_ask')}</a>`;
  }, 'me');
  function doRedeem(btn) {
    const v = (document.getElementById('rcode') || {}).value || '';
    if (!v.trim()) { toast(t('pm_e_code-not-found'), 'warn'); return; }
    btn.disabled = true;
    HSKCloud.redeem(v).then(P => { btn.disabled = false; toast(P.active ? t('pm_ok') : t('pm_expired'), P.active ? 'ok' : 'warn'); render(); })
      .catch(e => { btn.disabled = false; const c = (e && e.code) || ''; toast(t(['code-not-found', 'code-used', 'not-signed-in'].includes(c) ? 'pm_e_' + c : 'pm_e_network'), 'warn'); });
  }

  /* ---------- admin (owner only — not linked anywhere; the Firestore rules allow only the owner's email) ---------- */
  let admCodes = null, admNew = [], admErr = '';
  route('/admin', () => {
    if (GUEST || !window.HSKCloud || !HSKCloud.status().signedIn) { $app.innerHTML = `${header('Admin', '#/me')}<div class="card">Login ဝင်ပါ</div>`; return; }
    if (admCodes === null && !admErr) HSKCloud.adminList().then(L => { admCodes = L; try { localStorage.setItem('hskmm.hskopen', '1'); } catch (e) { /* ignore */ } render(); }, e => { admErr = (e && e.code) || 'error'; render(); });
    const row = c => { const until = c.days && c.claimedAt ? c.claimedAt + c.days * 864e5 : 0;
      return `<div class="admrow ${c.uid ? 'used' : ''}"><div class="admc"><b>${esc(c.id)}</b><small>${c.days ? c.days + ' ရက်' : 'သက်တမ်းမကုန်'}${c.note ? ' · ' + esc(c.note) : ''}</small>
        ${c.uid ? `<small>✔ ${esc(HSKCloud.shownLogin(c.email) || c.uid)} · ${fmtDate(c.claimedAt)}${until ? ' → ' + fmtDate(until) + (until < Date.now() ? ' (ကုန်)' : '') : ''}</small>` : '<small class="free">မသုံးရသေး</small>'}</div>
        <div class="admb">${c.uid ? `<button class="chip" data-act="adm_dev" data-uid="${c.uid}" data-email="${esc(HSKCloud.shownLogin(c.email))}">${I('devices')}</button><button class="chip" data-act="adm_reset" data-id="${c.id}">Reset</button>` : `<button class="chip" data-act="copy" data-text="${c.id}">${I('content_copy')}</button>`}<button class="chip" data-act="adm_del" data-id="${c.id}">${I('delete')}</button></div></div>`; };
    $app.innerHTML = `
      ${header('Admin · Redeem codes', '#/me')}
      <div class="card">
        <div class="avlab" style="margin-top:0">Code အသစ် ထုတ်မယ်</div>
        <div class="admform"><label>အရေအတွက်<input class="search" id="adm_n" type="number" min="1" max="50" value="5"></label>
          <label>ရက် (0 = မကုန်)<input class="search" id="adm_d" type="number" min="0" max="3650" value="30"></label></div>
        <label class="admnote">မှတ်ချက် (ဥပမာ ဆရာ နာမည်)<input class="search" id="adm_note" maxlength="60" placeholder="Teacher test"></label>
        <button class="btn block mt" data-act="adm_make">${I('add')} ထုတ်မယ်</button>
        ${admNew.length ? `<div class="admnew"><b>အသစ် ${admNew.length} ခု</b><pre>${admNew.join('\n')}</pre><button class="chip" data-act="copy" data-text="${admNew.join('\n')}">${I('content_copy')} အကုန်ကူး</button></div>` : ''}
      </div>
      <div class="section-t">Code များ ${admCodes ? '(' + admCodes.length + ')' : ''}</div>
      ${admErr ? `<div class="card tinted peach">ဖတ်မရဘူး (${esc(admErr)}) — Firestore rule ထဲက admin email ကို စစ်ပါ</div>` : admCodes === null ? `<div class="card muted">${t('ld_loading')}</div>` : `<div class="card admlist">${admCodes.map(row).join('') || '<span class="muted">မရှိသေး</span>'}</div>`}`;
  }, 'me');
  function admReload() { admCodes = null; admErr = ''; render(); }
  /* ---------- Guide: how to use the app (Burmese only — the learners are Myanmar nationals) ---------- */
  const GUIDE = [
    { id: 'study', icon: 'school', tint: 'mint', title: 'သင်ခန်းစာ လေ့လာနည်း', body: `
      <p><b>စတင်ရန်:</b> အောက်ခြေက <b>လေ့လာ</b> → HSK level ရွေး → <b>သင်ခန်းစာ ၁</b> ကနေ စပါ။ မိမိအဆင့် မသိရင် ပင်မ စာမျက်နှာက <b>အဆင့်စစ်ဆေးမှု</b> ကို အရင်လုပ်ကြည့်ပါ။</p>
      <p><b>သင်ခန်းစာ တစ်ခုစီကို ဒီအစီအစဉ်နဲ့ လေ့လာပါ:</b></p>
      <ol>
        <li><b>生词 စကားလုံးအသစ်</b> — တစ်လုံးချင်း နှိပ်ပြီး အသံနားထောင်၊ လိုက်ဆိုပါ။ Tone (အသံအနိမ့်အမြင့်) ကို အထူးဂရုစိုက်ပါ။</li>
        <li><b>课文 စကားပြော/စာပိုဒ်</b> — စာအုပ် audio နဲ့ နားထောင်ပါ။ ပထမ pinyin နဲ့ ဘာသာပြန် ဖွင့်ဖတ်၊ နောက်တစ်ခါ ပိတ်ပြီး ဖတ်ကြည့်ပါ။</li>
        <li><b>ကတ် (Flashcard)</b> — 课文 အဆုံးက ခလုတ်နဲ့ စကားလုံးကတ်တွေ ကျက်ပါ။ သိရင် <b>သိတယ်</b>၊ မသေချာရင် <b>မသိဘူး</b> ကို ရိုးရိုးသားသား နှိပ်ပါ။</li>
        <li><b>သဒ္ဒါ</b> — ပုံသေနည်းနဲ့ ဥပမာတွေကို အသံထွက်ဖတ်ပါ။</li>
        <li><b>လေ့ကျင့်ခန်း</b> — အဆုံးထိ ဖြေပါ။</li>
      </ol>
      <p><b>နောက်သင်ခန်းစာ ပွင့်ဖို့:</b> လေ့ကျင့်ခန်းမှာ <b>၉၀% နဲ့အထက်</b> ရမှ နောက်သင်ခန်းစာ ပွင့်ပါမယ်။ မရသေးရင် ပြန်ဖြေလို့ ရပါတယ် (အမြင့်ဆုံး ရမှတ်ကို မှတ်ထားပါတယ်)။</p>
      <p><b>ပြန်လည်စစ်ဆေးမှု:</b> သင်ခန်းစာအသစ် ပထမဆုံး ဖွင့်တဲ့အခါ အရင်သင်ခဲ့တာတွေကနေ <b>မေးခွန်း ၁၅ ခု</b> ပြန်စစ်ပါမယ် (တစ်ကြိမ်ပဲ)။ မှားတဲ့ မေးခွန်းတွေကို အဆုံးမှာ မှန်တဲ့အထိ ပြန်ဖြေရပါမယ်။</p>
      <p><b>ရာခိုင်နှုန်း ဘားတန်း:</b> သင်ခန်းစာ စာရင်းမှာ ပြတဲ့ % က အဲ့သင်ခန်းစာ လေ့ကျင့်ခန်းရဲ့ အမြင့်ဆုံး ရမှတ်ပါ။</p>
      <p><b>နေ့စဉ်:</b> ပင်မ စာမျက်နှာက <b>ပန်းတိုင်</b> ကို နှိပ်ပြီး ပြန်နွှေးစရာ ကတ်တွေကို အရင်လုပ်ပါ — မေ့ခါနီး စကားလုံးတွေကို အချိန်မှန်မှာ ပြန်ပြပေးပါတယ်။ တစ်နေ့ ၁၅–၃၀ မိနစ်၊ တစ်ပတ် သင်ခန်းစာ ၂ ခန်းနှုန်းဆိုရင် HSK 1 ကို ၂ လခန့်နဲ့ ပြီးနိုင်ပါတယ်။</p>
      <p><b>Tools:</b> အဘိဓာန်၊ စာလုံးရေး၊ နားထောင်လေ့ကျင့်ခန်း၊ Quiz တွေကို သင်ခန်းစာနဲ့ တွဲသုံးပါ။ စာလုပ်ချိန် မမေ့အောင် ပရိုဖိုင် → ⚙️ → <b>စာလုပ်ချိန် သတိပေးချက်</b> ထည့်ထားနိုင်ပါတယ်။</p>` },
    { id: 'install', icon: 'install_mobile', tint: 'sky', title: 'ဖုန်း Home screen ပေါ် တင်နည်း', body: `
      <p>学 Chinese က browser နဲ့ ဖွင့်ရတဲ့ app ပါ။ Home screen ပေါ် တင်ထားရင် တခြား app တွေလို တန်းဖွင့်လို့ရပြီး screen အပြည့် ပေါ်ပါတယ်။</p>
      <p><b>iPhone / iPad</b></p>
      <ol><li><b>Safari</b> နဲ့ <b>jadehsk.github.io</b> ကို ဖွင့်ပါ။</li><li>အောက်ခြေက <b>Share</b> ခလုတ် (လေးထောင့်ကွက်ထဲက အပေါ်မြား) ကို နှိပ်ပါ။</li><li><b>Add to Home Screen</b> → <b>Add</b> ကို နှိပ်ပါ။</li></ol>
      <p><b>Android</b></p>
      <ol><li><b>Chrome</b> နဲ့ <b>jadehsk.github.io</b> ကို ဖွင့်ပါ။</li><li>ညာဘက်အပေါ်က <b>⋮</b> ကို နှိပ်ပါ။</li><li><b>Install app</b> (သို့) <b>Add to Home screen</b> → <b>Install</b> ကို နှိပ်ပါ။</li></ol>
      <p><b>ကွန်ပျူတာ</b> — Chrome/Edge address bar ညာဘက်က install icon ကို နှိပ်ပါ။</p>
      <p><b>Update ရဖို့:</b> app ကို အပြည့်ပိတ်ပြီး ပြန်ဖွင့်ပါ။ <b>Offline</b> သုံးချင်ရင် ပရိုဖိုင် → ⚙️ → မှတ်တမ်းနှင့် Backup မှာ level ကို သိမ်းထားပါ။</p>
      <p><b>တရုတ်နိုင်ငံ network</b> မှာ login/sync လုပ်ဖို့ VPN လိုပါတယ်။</p>` },
    JPLUS && { id: 'premium', icon: 'workspace_premium', tint: 'butter', title: 'Jade+ ဝယ်နည်း', body: `
      <p><b>Free:</b> HSK 1 အကုန်နဲ့ HSK 2 ကနေ level တိုင်းရဲ့ သင်ခန်းစာ ၁ ကို သုံးလို့ရပါတယ်။</p>
      <p><b>Jade+:</b> သင်ခန်းစာ အားလုံး (၉၀% မလိုဘဲ ကြိုက်တဲ့ အစဉ်နဲ့)၊ ပြန်လည်စစ်ဆေးမှု ကျော်ခွင့်၊ Tools အားလုံး၊ ကိုယ်ပိုင် နေ့စဉ်ပန်းတိုင်။</p>
      <p><b>Redeem code ထည့်နည်း:</b> ပရိုဖိုင် → ⚙️ → <b>Redeem code</b> → code ရိုက်ထည့် → <b>အသုံးပြုမယ်</b>။ Code တစ်ခုကို အကောင့်တစ်ခုမှာပဲ သုံးလို့ရပြီး အဲ့အကောင့်နဲ့ ဝင်ထားတဲ့ device <b>၂ ခုအထိ</b> (ဥပမာ ဖုန်း + ကွန်ပျူတာ) Jade+ ရပါတယ်။ Device အသစ်မှာ သုံးချင်ရင် <b>ဒီ device မှာ သုံးမယ်</b> ကို နှိပ်ပါ — အကြာဆုံး မသုံးတဲ့ device က ထွက်သွားပါမယ်။</p>
      <p><b>Free trial:</b> အကောင့်တိုင်း Jade+ ကို <b>၁ ပတ် (၇ ရက်) အခမဲ့</b> စမ်းသုံးရပါတယ် (ပထမဆုံး ဝင်တဲ့နေ့ကစ)။ Trial ကုန်ရင် လေ့လာထားတဲ့ မှတ်တမ်း မပျက်ပါ — Free မှာ မပါတဲ့ သင်ခန်းစာတွေပဲ ပြန်ပိတ်ပါမယ်။</p>
      <p>Jade+ ဈေးနှုန်းနဲ့ ဝယ်ယူနည်းကို အောက်က ခလုတ်နဲ့ ဆက်သွယ်မေးမြန်းပါ။</p>
      <a class="btn ghost block" href="#/settings/contact">${I('support_agent')} ဆက်သွယ်ရန်</a>` },
    { id: 'support', icon: 'support_agent', tint: 'peach', title: 'အကူအညီ နဲ့ ဆက်သွယ်ရန်', body: `
      <p><b>အမှားတွေ့ရင် / အကြံပြုချင်ရင်</b> — Feedback ကနေ ရေးပို့ပါ (အကောင့်ဝင်ထားဖို့ လိုပါတယ်)။ ပို့သမျှ စာတိုင်းကို ဖတ်ပါတယ်။</p>
      <p><b>App အသုံးပြုပုံ${JPLUS ? '၊ Jade+' : ''} နဲ့ တခြား မေးချင်တာ</b> — ဆက်သွယ်ရန် စာမျက်နှာက နည်းလမ်းတစ်ခုခုနဲ့ ဆက်သွယ်ပါ။</p>
      <div class="grid2"><a class="btn ghost" href="#/settings/feedback">${I('rate_review')} Feedback</a><a class="btn ghost" href="#/settings/contact">${I('support_agent')} ဆက်သွယ်ရန်</a></div>
      <p class="muted" style="margin-top:12px">Login ဝင်မရရင် — အင်တာနက် စစ်ပါ၊ တရုတ် network ဆိုရင် VPN ဖွင့်ပါ၊ စကားဝှက် မေ့ရင် login စာမျက်နှာက "စကားဝှက် မေ့နေလား" ကို သုံးပါ။</p>` }
  ];
  route('/premium', () => { if (!JPLUS) return goReplace('/'); $app.innerHTML = premLockHtml(); }, null);
  route('/guide', (q) => {
    const open = q.s || 'study';
    $app.innerHTML = `${header(t('guide_title'), '#/')}
      <p class="muted" style="margin:0 4px 14px;font-size:14px">${t('guide_sub')}</p>
      <div class="guide">${GUIDE.filter(Boolean).map(G => `<details class="card gsec" ${G.id === open ? 'open' : ''}><summary><span class="bubble tinted ${G.tint}">${I(G.icon)}</span><b>${G.title}</b>${I('expand_more')}</summary><div class="gbody" lang="my">${G.body}</div></details>`).join('')}</div>`;
  }, 'home');

  /* ---------- study reminder: a daily event (+ follow-ups every 30 min) in the phone's own calendar ---------- */
  // A web app cannot schedule its own notifications, so the reminders live in the calendar app: cal/HHMM-r.ics
  // (static files, local time, repeat daily). The calendar can't know whether the learner already studied.
  const RM_TIMES = []; for (let h = 5; h < 24; h++) for (const m of [0, 30]) RM_TIMES.push(pad(h) + ':' + pad(m));
  const rmCfg = () => Object.assign({ time: '20:00', rep: 2 }, S.settings.remind || {});
  const rmFile = c => 'cal/' + c.time.replace(':', '') + '-' + c.rep + '.ics';
  const rmTimes = c => { const [h, m] = c.time.split(':').map(Number), out = []; for (let k = 0; k <= c.rep; k++) { const x = h * 60 + m + 30 * k; if (x < 1440) out.push(pad(Math.floor(x / 60)) + ':' + pad(x % 60)); } return out; };
  route('/settings/remind', () => {
    const c = rmCfg();
    $app.innerHTML = `
      ${header(t('rm_title'), '#/settings')}
      <div class="card" style="padding:6px 18px">
        <div class="set-row col"><div class="tx"><b>${t('rm_time')}</b><span>${t('rm_time_sub')}</span></div>
          <select class="search" id="rmtime">${RM_TIMES.map(x => `<option ${x === c.time ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
        <div class="set-row col"><div class="tx"><b>${t('rm_rep')}</b><span>${t('rm_rep_sub')}</span></div>
          <div class="seg">${[0, 2, 4].map(k => `<button class="${c.rep === k ? 'on' : ''}" data-act="rmrep" data-n="${k}">${k ? t('rm_rep_n', { n: k }) : t('rm_rep_0')}</button>`).join('')}</div></div>
        <div class="set-row col"><div class="tx"><b>${t('rm_when')}</b></div>
          <div class="rmtimes">${rmTimes(c).map((x, i) => `<span class="pill ${i ? '' : 'warm'}">${I(i ? 'notifications' : 'menu_book')} ${x}</span>`).join('')}</div></div>
      </div>
      <a class="btn block mt" id="rmadd" href="${rmFile(c)}" data-act="rmadd">${I('event')} ${t('rm_add')}</a>
      <div class="card tinted butter mt rmnote">${WM('~waterclock')}<b>${t('rm_how')}</b>
        <ul><li>${t('rm_n1')}</li><li>${t('rm_n2')}</li><li>${t('rm_n3')}</li><li>${t('rm_n4')}</li></ul></div>`;
    const sel = document.getElementById('rmtime');
    sel.addEventListener('change', () => { S.settings.remind = Object.assign(rmCfg(), { time: sel.value }); save(); render(); });
  }, 'me');

  /* ---------- feedback: saved to Firestore feedback/, forwarded to the owner's Telegram by a GitHub Action ---------- */
  let fbCat = 'idea';
  const FB_CATS = [['bug', 'bug_report'], ['idea', 'lightbulb'], ['content', 'menu_book'], ['other', 'chat']];
  route('/settings/feedback', () => {
    const signed = !GUEST && window.HSKCloud && HSKCloud.status().signedIn;
    $app.innerHTML = `
      ${header(t('fb_title'), '#/settings')}
      ${signed ? `
      <p class="muted" style="margin:0 4px 12px;font-size:14px">${t('fb_intro')}</p>
      <div class="card">
        <div class="avlab" style="margin-top:0">${t('fb_cat')}</div>
        <div class="fbcats">${FB_CATS.map(([k, ic]) => `<button class="chip ${fbCat === k ? 'on' : ''}" data-act="fbcat" data-k="${k}">${I(ic)} ${t('fb_c_' + k)}</button>`).join('')}</div>
        <div class="avlab">${t('fb_msg')}</div>
        <textarea class="search fbtx" id="fbtx" maxlength="2000" rows="7" placeholder="${t('fb_ph')}"></textarea>
        <div class="muted" style="text-align:right;font-size:12px" id="fbcount">0 / 2000</div>
        <button class="btn block mt" data-act="fbsend">${I('send')} ${t('fb_send')}</button>
        <p class="muted" style="font-size:12.5px;margin:10px 2px 0">${t('fb_note')}</p>
      </div>` : `
      <div class="card"><div class="set-row"><div class="tx"><b>${t('fb_login')}</b><span>${t('fb_login_sub')}</span></div></div>
        <a class="btn block" href="#/settings/account">${I('login')} ${t('pf_guest_go')}</a></div>`}`;
    const tx = document.getElementById('fbtx');
    if (tx) { const ct = document.getElementById('fbcount'); try { tx.value = sessionStorage.getItem('hskmm.fbdraft') || ''; } catch (e) { /* ignore */ } ct.textContent = tx.value.length + ' / 2000'; tx.addEventListener('input', () => { ct.textContent = tx.value.length + ' / 2000'; try { sessionStorage.setItem('hskmm.fbdraft', tx.value); } catch (e) { /* ignore */ } }); }
  }, 'me');
  // quick feedback: a sheet over the current page (nothing is lost: quiz, reading position …); the place is attached automatically
  let fbPlace = null;
  function fbWhere() {
    const tx = el => (el && (el.innerText || el.textContent) || '').replace(/\s+/g, ' ').trim();
    const h1 = document.querySelector('.bar h1'), path = (location.hash || '#/').slice(1);
    const el = /^\/(tool|study|word|write|quiz|listen|placement)|\/practice$/.test(path.split('?')[0]) && document.querySelector('#app .cy .tl-hz, #app .q-prompt, #app .pq, #app .fillq, #app .ls-tq, #app .hz');
    const no = /\/practice$/.test(path) ? (tx(document.querySelector('#app .card .row .muted')).match(/^\S+\/\S+/) || [''])[0] : ''; // question number
    const it = [no, el ? Array.from(tx(el)).slice(0, 80).join('') : ''].filter(Boolean).join(' ');
    return { name: tx(h1) + (it ? ' › ' + it : ''), path };
  }
  function fbOpen() {
    closePick(); fbPlace = fbWhere(); fbCat = 'bug';
    const signed = !GUEST && window.HSKCloud && HSKCloud.status().signedIn;
    const bg = document.createElement('div'); bg.className = 'sheet-bg'; bg.id = 'sheet';
    bg.innerHTML = `<div class="sheet fbsheet" role="dialog" aria-modal="true" aria-label="${t('fb_title')}"><div class="sheet-grab"></div>
      <div class="sheet-t fbst">${t('fb_quick')}<button class="iconbtn" data-act="fbclose" aria-label="${t('back')}">${I('close')}</button></div>
      <div class="sheet-list">${signed ? `
        <div class="fbplace">${I('location_on')}<div><b>${esc(fbPlace.name)}</b><small>${t('fb_auto')}</small></div></div>
        <div class="fbcats">${FB_CATS.map(([k, ic]) => `<button class="chip ${fbCat === k ? 'on' : ''}" data-act="fbcat" data-k="${k}">${I(ic)} ${t('fb_c_' + k)}</button>`).join('')}</div>
        <textarea class="search fbtx" id="fbq" maxlength="1600" rows="4" placeholder="${t('fb_quick_ph')}"></textarea>
        <button class="btn block" data-act="fbsend" data-box="fbq">${I('send')} ${t('fb_send')}</button>
        <p class="muted" style="font-size:12.5px;margin:0 2px">${t('fb_note')}</p>` : `
        <div class="set-row"><div class="tx"><b>${t('fb_login')}</b><span>${t('fb_login_sub')}</span></div></div>
        <a class="btn block" href="#/settings/account">${I('login')} ${t('pf_guest_go')}</a>`}</div></div>`;
    bg.addEventListener('click', ev => { if (ev.target === bg) closePick(); });
    bg.addEventListener('keydown', ev => { if (ev.key === 'Escape') closePick(); });
    document.body.appendChild(bg);
    // keep the sheet above the on-screen keyboard
    const vv = window.visualViewport;
    if (vv) { const fit = () => { if (!bg.isConnected) { vv.removeEventListener('resize', fit); vv.removeEventListener('scroll', fit); return; } bg.style.top = vv.offsetTop + 'px'; bg.style.height = vv.height + 'px'; bg.style.bottom = 'auto'; }; vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
    const q = document.getElementById('fbq');
    if (q) {
      const key = 'hskmm.fbq'; // unsent text stays for this page, so closing the sheet by mistake loses nothing
      try { const d = JSON.parse(sessionStorage.getItem(key) || 'null'); if (d && d.p === fbPlace.path) q.value = d.v; } catch (e) { /* ignore */ }
      q.addEventListener('input', () => { try { sessionStorage.setItem(key, JSON.stringify({ p: fbPlace.path, v: q.value })); } catch (e) { /* ignore */ } });
    }
    requestAnimationFrame(() => bg.classList.add('open'));
    if (q) q.focus({ preventScroll: true });
  }
  function sendFeedback(btn) {
    const quick = btn.dataset.box === 'fbq', tx = document.getElementById(quick ? 'fbq' : 'fbtx'), text = (tx && tx.value || '').trim();
    if (text.length < 5) { toast(t('fb_short'), 'warn'); return; }
    let last = 0; try { last = +localStorage.getItem('hskmm.fblast') || 0; } catch (e) { /* ignore */ }
    if (Date.now() - last < 15000) { toast(t('fb_wait'), 'warn'); return; }
    btn.disabled = true;
    const full = quick && fbPlace ? `📍 ${fbPlace.name}\n#${fbPlace.path}\n\n${text}` : text;
    // without a connection Firestore never answers, so give up after 20 s
    const slow = new Promise((_, no) => setTimeout(no, 20000));
    Promise.race([HSKCloud.feedback({ cat: fbCat, text: full, ver: APP_VER, ua: navigator.userAgent, lang: S.settings.lang }), slow])
      .then(() => { try { localStorage.setItem('hskmm.fblast', Date.now()); sessionStorage.removeItem(quick ? 'hskmm.fbq' : 'hskmm.fbdraft'); } catch (e) { /* ignore */ } toast(t('fb_ok'), 'ok'); if (quick) { if (tx.isConnected) closePick(); return; } tx.value = ''; document.getElementById('fbcount').textContent = '0 / 2000'; btn.disabled = false; })
      .catch(() => { toast(t('fb_fail'), 'warn'); btn.disabled = false; });
  }

  /* ---------- contact (premium / subscription questions); accounts come from data/contact.js ---------- */
  const CT = [
    ['telegram', 'send', 'sky', v => 'https://t.me/' + v.replace(/^@/, '')],
    ['viber', 'call', 'lav', v => 'viber://chat?number=' + encodeURIComponent(v.replace(/\s/g, ''))],
    ['facebook', 'thumb_up', 'sky', v => /^https?:/.test(v) ? v : 'https://facebook.com/' + v],
    ['phone', 'phone', 'mint', v => 'tel:' + v.replace(/\s/g, '')],
    ['email', 'mail', 'peach', v => 'mailto:' + v + '?subject=' + encodeURIComponent('学 Chinese')],
    ['wechat', 'forum', 'mint', null],
    ['tiktok', 'music_note', 'rose', v => 'https://www.tiktok.com/@' + v.replace(/^@/, '')],
    ['douyin', 'music_note', 'butter', null],
  ];
  route('/settings/contact', () => {
    const C = window.HSK_CONTACT || {};
    $app.innerHTML = `
      ${header(t('ct_title'), '#/settings')}
      <div class="card tinted teal">${WM('~goose')}<b style="font-size:17px">${t('ct_head')}</b><p class="muted" style="margin:6px 0 0;font-size:14px">${t(JPLUS ? 'ct_intro' : 'ct_intro0')}</p></div>
      <div class="ctlist mt">${CT.map(([k, ic, tint, href]) => {
        const v = (C[k] || '').trim(), name = t('ct_' + k);
        if (!v) return `<div class="ctrow tinted ${tint} off"><span class="bubble">${I(ic)}</span><span class="tx"><b>${name}</b><small>${t('coming_soon')}</small></span></div>`;
        if (!href) return `<div class="ctrow tinted ${tint}"><span class="bubble">${I(ic)}</span><span class="tx"><b>${name}</b><small>${esc(v)}</small></span><button class="chip" data-act="copy" data-text="${esc(v)}">${I('content_copy')} ${t('ct_copy')}</button></div>`;
        return `<a class="ctrow tinted ${tint}" href="${esc(href(v))}" target="_blank" rel="noopener"><span class="bubble">${I(ic)}</span><span class="tx"><b>${name}</b><small>${esc(v)}</small></span>${I('open_in_new')}</a>`;
      }).join('')}</div>`;
  }, 'me');
  const sw = k => `<button class="switch ${S.settings[k] !== false && S.settings[k] ? 'on' : ''}" data-act="toggle" data-k="${k}" aria-pressed="${!!S.settings[k]}"></button>`;
  // avatar: one English letter or one 汉字, its colour and the background colour (S.settings.avatar), else initials
  const AV_FG = ['#1F7A57', '#0F3D2E', '#FFFFFF', '#C0392B', '#D35400', '#B8860B', '#2E86C1', '#7D3C98', '#222222'];
  const AV_BG = ['#DDF0E6', '#1F7A57', '#FDE2E1', '#FFE8D2', '#FFF3C4', '#DCEBFB', '#EADCF8', '#F1F1F1', '#222222', '#FFFFFF'];
  const AV_OK = /^[A-Za-z\u3400-\u9fff]$/;
  function avatarCfg(a = S.settings.avatar || {}) {
    const ch = AV_OK.test(a.ch || '') ? a.ch : '';
    const init = (shownName() || t('hello_learner')).trim().split(/\s+/).map(x => Array.from(x)[0]).join('').slice(0, 2).toUpperCase();
    return { ch: ch ? ch.toUpperCase() : init, own: !!ch, fg: a.fg || '', bg: a.bg || '' };
  }
  const avatarHtml = (cls = '', draft) => { const a = avatarCfg(draft); return `<span class="avatar2 ${cls} ${/[\u3400-\u9fff]/.test(a.ch) ? 'zh' : ''}" style="${a.fg ? `color:${a.fg};` : ''}${a.bg ? `background:${a.bg};` : ''}">${esc(a.ch)}</span>`; };
  // edit page (#/me/edit): name + avatar together, saved with one button. Cooldowns: name 30 days, avatar 7 days
  // (timestamps live in settings, so they follow the account to other devices)
  const NAME_CD = 30, AV_CD = 7, DAY_MS = 864e5;
  const cdLeft = (at, days) => at ? Math.max(0, Math.ceil((at + days * DAY_MS - Date.now()) / DAY_MS)) : 0;
  let edDraft = null;
  function setDraft(k, v) { edDraft.av = Object.assign({}, edDraft.av, { [k]: v }); const el = document.getElementById('avprev'); if (el) el.outerHTML = avatarHtml('lg', edDraft.av).replace('<span ', '<span id="avprev" '); document.querySelectorAll(`[data-act=av_${k}]`).forEach(b => b.classList.toggle('on', b.dataset.c === v)); }
  const sameAv = (a, b) => ['ch', 'fg', 'bg'].every(k => (a[k] || '') === (b[k] || ''));
  function saveEdit() {
    const st = S.settings, nm = document.getElementById('nm'), name = nm ? nm.value.trim().slice(0, 30) : st.name;
    const nameCh = !!nm && !nm.disabled && name !== (st.name || ''), avCh = !edDraft.avLocked && !sameAv(edDraft.av, st.avatar || {});
    if (nm && !nm.disabled && !name) { toast(t('acct_need_name'), 'warn'); return; }
    if (!nameCh && !avCh) { go('/me'); return; }
    if (nameCh) { st.name = name; st.nameAt = Date.now(); if (window.HSKCloud) HSKCloud.setName(name); }
    if (avCh) { st.avatar = Object.assign({}, edDraft.av); st.avatarAt = Date.now(); }
    if (window.HSKCloud && HSKCloud.touch) HSKCloud.touch();
    save(); edDraft = null; toast(t('ed_saved'), 'ok'); goBack('#/me');
  }
  route('/me/edit', () => {
    if (GUEST) return goReplace('/me');
    const st = S.settings, nLeft = cdLeft(st.nameAt, NAME_CD), aLeft = cdLeft(st.avatarAt, AV_CD);
    if (!edDraft) edDraft = { av: Object.assign({}, st.avatar || {}) };
    edDraft.avLocked = aLeft > 0;
    const A = edDraft.av, dis = aLeft ? 'disabled' : '';
    const sw = (k, list, cur) => list.map(c => `<button class="avsw ${cur === c ? 'on' : ''}" data-act="av_${k}" data-c="${c}" style="background:${c}" aria-label="${c}" ${dis}></button>`).join('')
      + `<label class="avsw avcustom ${dis}" aria-label="${t('av_custom')}">${I('palette')}<input type="color" data-av="${k}" value="${cur || (k === 'fg' ? '#1F7A57' : '#DDF0E6')}" ${dis}></label>`;
    const until = d => new Date(Date.now() + d * DAY_MS).toLocaleDateString(st.lang === 'zh' ? 'zh-CN' : st.lang === 'en' ? 'en-GB' : 'en-GB', { day: 'numeric', month: 'short' });
    $app.innerHTML = `
      ${header(t('ed_title'), '#/me')}
      <div class="card avedit ${aLeft ? 'cd' : ''}"><div class="avtop">${avatarHtml('lg', A).replace('<span ', '<span id="avprev" ')}
        <div class="tx"><b>${t('av_title')}</b><span class="muted">${t('av_sub')}</span>
          <div class="avrow"><input class="search avch" id="avch" maxlength="2" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="A / 学" value="${esc(A.ch || '')}" ${dis}>
          <button class="btn ghost sm" data-act="av_reset" ${dis}>${t('av_reset')}</button></div></div></div>
        <div class="avlab">${t('av_fg')}</div><div class="avsws">${sw('fg', AV_FG, A.fg)}</div>
        <div class="avlab">${t('av_bg')}</div><div class="avsws">${sw('bg', AV_BG, A.bg)}</div>
        ${aLeft ? `<div class="cdnote">${I('schedule')} ${t('ed_cd', { n: aLeft, d: until(aLeft) })}</div>` : ''}</div>
      <div class="card mt ${nLeft ? 'cd' : ''}"><div class="set-row col" style="padding-top:0"><div class="tx"><b>${t('name')}</b></div>
        <input class="search" id="nm" maxlength="30" autocomplete="name" placeholder="${t('name_ph')}" value="${esc(st.name || '')}" ${nLeft ? 'disabled' : ''}>
        ${nLeft ? `<div class="cdnote">${I('schedule')} ${t('ed_cd', { n: nLeft, d: until(nLeft) })}</div>` : ''}</div></div>
      <p class="muted" style="font-size:13px;margin:12px 4px">${I('info')} ${t('ed_rule', { a: NAME_CD, b: AV_CD })}</p>
      <button class="btn block" data-act="ed_save" ${nLeft && aLeft ? 'disabled' : ''}>${I('check')} ${t('ed_save')}</button>`;
    const avch = document.getElementById('avch');
    if (avch && !aLeft) {
      let comp = false;
      const take = () => { if (comp) return; const v = Array.from(avch.value.trim()).pop() || ''; if (v && !AV_OK.test(v)) { toast(t('av_bad'), 'warn'); avch.value = edDraft.av.ch || ''; return; } avch.value = v; setDraft('ch', v); };
      avch.addEventListener('compositionstart', () => { comp = true; });
      avch.addEventListener('compositionend', () => { comp = false; take(); });
      avch.addEventListener('input', e => { if (!e.isComposing) take(); });
    }
    document.querySelectorAll('input[data-av]').forEach(inp => inp.addEventListener('input', () => setDraft(inp.dataset.av, inp.value.toUpperCase())));
  }, 'me');
  route('/settings/profile', () => {
    const c = window.HSKCloud ? HSKCloud.status() : { signedIn: false };
    const pw = c.provider === 'password';
    $app.innerHTML = `
      ${header(t('pf_title'), '#/settings')}
      ${GUEST ? '' : `<a class="card pfrow" href="#/me/edit" data-act="ed_open">${avatarHtml()}<span class="tx"><b>${esc(shownName() || t('no_name'))}</b><small>${t('ed_title')}</small></span>${go_}</a>`}
      <div class="section-t">${t('pf_account')}</div>
      <div class="card" style="padding:6px 18px">${c.signedIn ? `
        <div class="set-row"><div class="tx"><b>${c.isUser ? t('acct_email') : 'Email'}</b><span>${esc(c.login)}</span></div>${I(c.isUser ? 'person' : 'mail')}</div>
        <div class="set-row"><div class="tx"><b>${t('pf_method')}</b><span>${pw ? (c.isUser ? t('pf_m_password') : 'Email') : c.provider ? t('pf_m_google') : '—'}</span></div>${I(pw ? 'password' : 'account_circle')}</div>
        <div class="set-row"><div class="tx"><b>${t('pf_pw')}</b><span>${pw ? t('pf_pw_sub') : t('pf_pw_google')}</span></div>${pw ? `<button class="btn ghost" data-act="pf_pw" aria-label="${t('pf_pw')}">${I('edit')}</button>` : ''}</div>
        <div class="set-row"><a href="#/settings/account" style="font-weight:800;color:var(--accent)">${t('acct_title')} →</a></div>` : `
        <div class="set-row"><div class="tx"><b>${t('pf_guest')}</b><span>${t('acct_sub_out')}</span></div></div>
        <div class="set-row"><a class="btn block" href="#/settings/account">${I('login')} ${t('pf_guest_go')}</a></div>`}
      </div>`;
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
        ${Object.entries(PGOALS).map(([k, opts]) => { const cur = (s.goals || {})[k] || 0, on = ACC(); return `<div class="set-row col ${on ? '' : 'pset'}"><div class="tx"><b>${t('g_' + k + '_t')} ${on ? '' : `<span class="crown sm">${I('workspace_premium', 'fill')}</span>`}</b><span>${t('g_' + k + '_sub')}</span></div>
          <div class="seg">${opts.map(v => `<button class="${on && cur === v ? 'on' : ''}" data-act="pgoal" data-k="${k}" data-n="${v}">${v ? n(v) + (k === 'min' ? t('g_min_u') : '') : t('g_off')}</button>`).join('')}</div></div>`; }).join('')}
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
      .then(() => { const a = offlineSaved(); if (!a.includes(lv)) a.push(lv); try { localStorage.setItem(OFF_KEY, JSON.stringify(a)); } catch (e) { } toast(t('off_done', { lv: String(lv) }), 'ok'); render(); })
      .catch(() => toast(t('ld_fail'), 'warn'));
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
      }).join('')}${JADE_LEVELS.map(joRow).join('')}</div>`;
    document.getElementById('imp').addEventListener('change', e => {
      const f = e.target.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try { const d = JSON.parse(rd.result); if (!d.cards) throw 0; S = applyDevice(Object.assign({}, DEFAULTS, d, { settings: Object.assign({}, DEFAULTS.settings, d.settings || {}) })); save(); applyTheme(); applyLang(); toast(t('imported'), 'ok'); render(); }
        catch (err) { toast(t('bad_file')); }
      };
      rd.readAsText(f);
    });
  }, 'me');

  /* ---------- first run: sign in / sign up ---------- */
  // every launch without an account starts here (guest use was removed 2026-12-28; GUEST stays false)
  function markWelcome() { GUEST = false; }
  function needWelcome() { return !GUEST && !(window.HSKCloud && HSKCloud.status().signedIn); }
  const googleBtn = busy => `<button class="btn ghost block" data-act="cl_google" ${busy ? 'disabled' : ''}><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg> ${t('acct_google')}</button>`;
  route('/welcome', () => {
    if (!needWelcome()) { goReplace('/'); return; }
    if (window.HSKCloud) HSKCloud.preload();
    const s = S.settings;
    $app.innerHTML = `
      <div class="welcome">
        <div class="wl-top"><button class="iconbtn" data-act="theme" aria-label="${t('theme')}">${I(s.theme === 'dark' ? 'light_mode' : 'dark_mode')}</button>
        <div class="seg wl-lang">${['my', 'zh', 'en'].map(l => `<button class="${s.lang === l ? 'on' : ''}" data-act="lang" data-v="${l}">${window.I18N[l].langName}</button>`).join('')}</div></div>
        <div class="wl-hero">
          <img class="wl-sq lg-l" src="icons/logo-square.png" alt="学 Chinese"><img class="wl-sq lg-d" src="icons/logo-square-dark.png" alt="学 Chinese">
          <h1>${t('wl_title')}</h1>
          <p class="muted">${t('wl_sub')}</p>
        </div>
        <div class="wl-actions">
          <a class="btn block" href="#/settings/account?first=in">${I('login')} ${t('wl_login')}</a>
          <a class="btn ghost block" href="#/settings/account?first=up">${I('person_add')} ${t('wl_signup')}</a>
          ${googleBtn(window.HSKCloud && HSKCloud.status().phase === 'busy')}
        </div>
      </div>`;
  }, null);

  /* ---------- account & cloud sync ---------- */
  const cloudErr = code => { const k = 'cerr_' + code, s = t(k); return s === k ? t('cerr_unknown') : s; };
  const cloudSilent = e => e && ['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'].includes(e.code);
  const fmtTime = ms => { const d = new Date(ms); return `${today() === dayStr(d) ? '' : dayStr(d) + ' '}${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  let clDraft = '';   // the typed username survives a redraw (the password is typed again)
  const pwBox = (id, ph, ac, show) => `<div class="pwbox mt"><input class="search" id="${id}" type="${show ? 'text' : 'password'}" autocomplete="${ac}" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="${ph}"><button type="button" class="iconbtn" data-act="pw_eye" data-for="${id}" aria-label="${t('pw_show')}">${I(show ? 'visibility_off' : 'visibility')}</button></div>`;
  function sheetOpen(title, body) {
    closePick();
    const bg = document.createElement('div'); bg.className = 'sheet-bg'; bg.id = 'sheet';
    bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${title}"><div class="sheet-grab"></div><div class="sheet-t">${title}</div><div class="sheet-list">${body}</div></div>`;
    document.body.appendChild(bg); requestAnimationFrame(() => bg.classList.add('open'));
    return bg;
  }
  // right after sign-up: the only moment both can be shown together (there is no email to recover them with)
  const signupSheet = (u, pw) => sheetOpen(t('su_h'), `<div class="card subox"><div><small>${t('acct_email')}</small><b>${esc(u)}</b></div><div><small>${t('su_pw')}</small><b>${esc(pw)}</b></div></div>
    <p class="muted" style="margin:4px 4px 8px;font-size:14px;line-height:1.7">${t('su_tx')}</p><button class="btn block" data-act="sheet_x">${I('check')} ${t('su_ok')}</button>`);
  const pwSheet = () => sheetOpen(t('pf_pw'), `${pwBox('pw_o', t('pw_old'), 'current-password')}${pwBox('pw_n', t('pw_new'), 'new-password', true)}<button class="btn block mt" data-act="pf_pw_ok">${t('pf_pw')}</button>`)
    .addEventListener('click', ev => { if (ev.target.id === 'sheet') closePick(); });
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
        <div class="set-row"><div class="tx"><b>${t('acct_signed')}</b><span>${esc(c.login || c.name)}</span></div>${I('verified_user')}</div>
        <div class="set-row"><div class="tx"><b>${I(c.phase === 'error' ? 'cloud_off' : busy ? 'cloud_sync' : 'cloud_done')} ${esc(st)}</b></div>
          <button class="btn ghost" data-act="cl_sync" ${busy ? 'disabled' : ''}>${I('sync')} ${t('acct_sync')}</button></div>
        <div class="set-row col"><button class="btn bad block" data-act="cl_out">${I('logout')} ${t('acct_out')}</button>
          <span class="muted" style="font-size:13px">${t('acct_out_note')}</span></div>
      </div>`;
    } else {
      body = `
      <div class="card">
        <p style="margin:0 0 14px;line-height:1.7">${t('acct_intro')}</p>
        <input class="search" id="cl_em" type="text" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="${up ? 20 : 80}" placeholder="${up ? t('acct_email') : t('acct_user_ph')}" value="${esc(clDraft)}">
        ${up ? `<p class="muted pwhint">${t('acct_user_rule')}</p>` : ''}
        ${pwBox('cl_pw', t('acct_pw'), up ? 'new-password' : 'current-password', up)}
        <button class="btn block" style="margin-top:14px" data-act="${up ? 'cl_up' : 'cl_in'}" ${busy ? 'disabled' : ''}>${up ? t('acct_up') : t('acct_in')}</button>
        <div class="center mt" style="font-size:14px"><span class="muted">${up ? t('acct_have') : t('acct_no')}</span> <a href="${modeHref(up ? 'in' : 'up')}" data-replace="1" style="font-weight:800;color:var(--accent)">${up ? t('acct_in') : t('acct_up')}</a></div>
        ${up ? '' : `<div class="center mt"><button class="linkbtn muted" data-act="cl_forgot" style="background:none;border:0;text-decoration:underline;font-size:13.5px">${t('acct_forgot')}</button></div>`}
        ${busy ? `<div class="center mt muted">${t('acct_restoring')}</div>` : c.err ? `<div class="center mt" style="color:var(--bad);font-size:14px">${esc(cloudErr(c.err))}</div>` : ''}
        <div class="center muted" style="margin:16px 0 10px;font-size:13.5px">${t('acct_or')}</div>
        ${googleBtn(busy)}
      </div>`;
    }
    $app.innerHTML = `
      ${header(first ? (up ? t('wl_signup') : t('wl_login')) : t('acct_title'), first ? '#/welcome' : '#/settings')}
      ${body}
      ${tip('lock', t('acct_privacy'))}
      ${tip('vpn_lock', t('acct_vpn'), 'warn')}`;
  }, 'me');
  function cloudAct(p, okMsg) {
    rerenderKeepSafe();
    return p.then(() => { if (okMsg) toast(okMsg); adoptName(); if (HSKCloud.status().signedIn && /[?&]first=/.test(location.hash)) { markWelcome(); goReplace('/'); return; } render(); }, e => { if (!cloudSilent(e)) toast(cloudErr(e && e.code), 'warn'); rerenderKeepSafe(); });
  }
  const clVals = () => { const v = { em: ((document.getElementById('cl_em') || {}).value || '').trim(), pw: (document.getElementById('cl_pw') || {}).value || '' }; clDraft = v.em; return v; };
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
    prem: () => { if (/^#\/(me|learn|explore|settings(\/.*)?|hsk\/\d+(\/lessons)?)?$/.test(location.hash.split('?')[0] || '#/')) render(); },
    changed: () => { const h = location.hash.split('?')[0]; if (/^#\/(settings(\/account)?|me|welcome)$/.test(h)) { if (/[?&]first=/.test(location.hash) && HSKCloud.status().signedIn && HSKCloud.status().phase !== 'busy') { markWelcome(); goReplace('/'); return; } rerenderKeepSafe(); } }
  });
  function rerenderKeepSafe() {
    const a = document.activeElement, em = clVals(); render();
    const e1 = document.getElementById('cl_em'), p1 = document.getElementById('cl_pw');
    if (e1) e1.value = em.em; if (p1) p1.value = em.pw;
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
      case 'speak': e.stopPropagation(); if (el.classList.contains('cy-sp') && playing === 'cyst') { const b = document.querySelector('#cyst [data-act=cyplay]'); if (b) cyPlay(); } if (playing && jxCur()) { playing = null; markJ(); } speak(el.dataset.text, 1, el.dataset.who); break;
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
        const id = CK(+el.dataset.id), i = S.saved.indexOf(id);
        if (i >= 0) { S.saved.splice(i, 1); toast(t('saved_off')); } else { S.saved.push(id); toast(t('saved_on'), 'ok'); }
        S.savedAt = Date.now(); save(); el.classList.toggle('on', i < 0); el.innerHTML = I('bookmark', i < 0 ? 'fill' : ''); break;
      }
      case 'memon': meMon = Math.min(0, meMon + +el.dataset.d); rerenderKeep(); break;
      case 'svcat': e.preventDefault(); goReplace(el.getAttribute('href').slice(1)); break;
      case 'mark': {
        const k = el.dataset.k, on = !markOn(k); S.marks = S.marks || {}; S.marks[k] = on ? [Date.now(), el.dataset.z, el.dataset.p, el.dataset.m] : [-Date.now()];
        save(); toast(t(on ? 'saved_on' : 'saved_off'), on ? 'ok' : undefined); el.classList.toggle('on', on); el.innerHTML = I('bookmark', on ? 'fill' : ''); break;
      }
      case 'theme': S.settings.theme = S.settings.theme === 'dark' ? 'light' : 'dark'; saveDevice(); save(); applyTheme(); render(); break;
      case 'settheme': S.settings.theme = el.dataset.v; saveDevice(); save(); applyTheme(); render(); break;
      case 'lang': S.settings.lang = el.dataset.v; saveDevice(); save(); applyLang(); render(); break;
      case 'qtype': { const k = el.dataset.k; quizTypes = quizTypes.includes(k) ? quizTypes.filter(x => x !== k) : quizTypes.concat(k); render(); break; }
      case 'qpool': quizPool = el.dataset.v; render(); break;
      case 'qstart': startQuiz(quizPool === 'lesson' ? QTYPES.slice() : el.dataset.again && lastTypes ? lastTypes : null); break;
      case 'qpick': answerQ(el.dataset.id); break;
      case 'qtype-check': answerQ(document.getElementById('typein').value); break;
      case 'qnext': quiz.i++; quiz.answered = false; drawQ(); break;
      case 'rmrep': S.settings.remind = Object.assign(rmCfg(), { rep: +el.dataset.n }); save(); render(); break;
      case 'rmadd': S.settings.remind = rmCfg(); save(); break;
      case 'fbcat': fbCat = el.dataset.k; document.querySelectorAll('[data-act=fbcat]').forEach(b => b.classList.toggle('on', b.dataset.k === fbCat)); break;
      case 'fbopen': fbOpen(); break;
      case 'fbclose': closePick(); break;
      case 'fbsend': sendFeedback(el); break;
      case 'copy': { const v = el.dataset.text; copyText(v).then(() => toast(t('ct_copied'), 'ok'), () => toast(v)); break; }
      case 'ai_soon': toast(t('ai_soon'), 'soon'); break;
      case 'lesson_locked': toast(t('l_locked'), 'lock'); break;
      case 'rv_start': startReview(+el.dataset.n); break;
      case 'redeem': doRedeem(el); break;
      case 'dv_take': el.disabled = true; HSKCloud.premiumTakeover().then(P => { toast(P.active ? t('dv_taken') : t('pm_e_network'), P.active ? 'ok' : 'warn'); render(); }, () => { el.disabled = false; toast(t('pm_e_network'), 'warn'); }); break;
      case 'dv_rm': if (confirm(t('dv_rm_q'))) HSKCloud.premiumRemoveDevice(el.dataset.id).then(() => { toast(t('dv_removed'), 'ok'); render(); }, () => toast(t('pm_e_network'), 'warn')); break;
      case 'adm_dev': HSKCloud.adminDevices(el.dataset.uid).then(L => {
          const tx = L.length ? L.map(d => '• ' + d.nm + ' — ' + fmtDate(d.at)).join('\n') : 'Device မရှိသေး';
          if (L.length && confirm(el.dataset.email + '\n\n' + tx + '\n\nDevice စာရင်း အကုန်ရှင်းမလား? (Jade+ ပြန်ဝင်ရင် အလိုအလျောက် ပြန်မှတ်မယ်)')) HSKCloud.adminClearDevices(el.dataset.uid).then(() => toast('ရှင်းပြီး', 'ok'), e => toast('မရဘူး: ' + ((e && e.code) || e), 'warn'));
          else if (!L.length) toast(tx); }, e => toast('မရဘူး: ' + ((e && e.code) || e), 'warn')); break;
      case 'prem_refresh': el.disabled = true; HSKCloud.premiumCheck().then(() => { toast(t('pm_checked'), 'ok'); render(); }, () => { el.disabled = false; toast(t('pm_e_network'), 'warn'); }); break;
      case 'adm_make': { const nn = Math.max(1, Math.min(50, +document.getElementById('adm_n').value || 1)), dd = Math.max(0, +document.getElementById('adm_d').value || 0), note = document.getElementById('adm_note').value;
        el.disabled = true; HSKCloud.adminCreate(nn, dd, note).then(L => { admNew = L; toast('Code ' + L.length + ' ခု ထုတ်ပြီး', 'ok'); admReload(); }, e => { el.disabled = false; toast('မရဘူး: ' + ((e && e.code) || e), 'warn'); }); break; }
      case 'adm_reset': if (confirm('Reset ' + el.dataset.id + '? (code ကို အကောင့်နဲ့ ဖြုတ်မယ် — တခြားအကောင့်က ပြန်သုံးလို့ရမယ်)')) HSKCloud.adminReset(el.dataset.id).then(admReload, e => toast('မရဘူး: ' + ((e && e.code) || e), 'warn')); break;
      case 'adm_del': if (confirm('ဖျက်မလား ' + el.dataset.id + '?')) HSKCloud.adminDelete(el.dataset.id).then(admReload, e => toast('မရဘူး: ' + ((e && e.code) || e), 'warn')); break;
      case 'rv_skip': S.lrev = S.lrev || {}; S.lrev[bestKey(+el.dataset.n)] = Date.now(); save(); render(); break;
      case 'av_fg': setDraft('fg', el.dataset.c); break;
      case 'av_bg': setDraft('bg', el.dataset.c); break;
      case 'av_reset': edDraft.av = {}; render(); break;
      case 'ed_open': edDraft = null; break;
      case 'ed_save': saveEdit(); break;
      case 'lstype': { const k = el.dataset.k; lsTypes = lsTypes.includes(k) ? lsTypes.filter(x => x !== k) : lsTypes.concat(k); render(); break; }
      case 'lspair': { const k = el.dataset.k; lsPairs = lsPairs.includes(k) ? lsPairs.filter(x => x !== k) : lsPairs.concat(k); render(); break; }
      case 'lsstart': startLs(false); break;
      case 'lsagain': startLs(true); break;
      case 'lsplay': if (el.dataset.on) lsStop(); else lsPlay(); break;
      case 'lsslow': lsPlay(0.7); break;
      case 'lspick': lsAnswer(+el.dataset.k); break;
      case 'lsnext': lsStop(); ls.i++; ls.answered = false; ls.picked = -1; drawLs(); break;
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
      case 'ptquit': pt = null; go('#/'); break;
      case 'lxstart': lxStart(LCONTENT[currentLessonN()]); render(); break;
      case 'lxpick': { const x = LCONTENT[lx.n].exercises[lx.i]; const k = +el.dataset.k; lxAnswer(k === x.ans, k); if (k === x.ans && x.full) tts(x.full); else if (k === x.ans) tts(x.type === 'fill' ? x.q.split('\n')[0].replace(/^[^：]*：/, '').replace('＿＿', x.opts[k]) : x.opts[k]); break; }
      case 'lxtok': lx.picked.push(+el.dataset.w); rerenderKeep(); break;
      case 'lxun': lx.picked.splice(+el.dataset.k, 1); rerenderKeep(); break;
      case 'lxcheck': { const x = LCONTENT[lx.n].exercises[lx.i]; const ok = lx.picked.map(i => x.words[i]).join('') === x.ans; lxAnswer(ok, -1); tts(x.show); break; }
      case 'lxnext': { const C = LCONTENT[lx.n]; lx.i++; if (lx.i >= C.exercises.length) { S.lessonBest = S.lessonBest || {}; const bk = bestKey(lx.n); S.lessonBest[bk] = Math.max(S.lessonBest[bk] || 0, lx.score); S.lessonTot = S.lessonTot || {}; S.lessonTot[bk] = C.exercises.length; dayRec().lessons = (dayRec().lessons || 0) + 1; S.xp += lx.score * 2; save(); } else lxPrep(C); render(); break; }
      case 'jxstart': case 'jxpick': case 'jxtok': case 'jxun': case 'jxcheck': case 'jxnext': jxAct(act, el); break;
      case 'hsk_locked': toast(t('hsk_students_only'), 'lock'); break;
      case 'tcourse': if (el.dataset.v === 'hsk' && !hskOpen()) { toast(t('hsk_students_only'), 'lock'); break; } S.toolCourse = el.dataset.v; save(); rerenderKeep(); break;
      case 'jpy': jxShowPy = !jxShowPy; rerenderKeep(); break;
      case 'jtr': jxShowTr = !jxShowTr; rerenderKeep(); break;
      case 'jplay': e.stopPropagation(); jPlay(+el.dataset.i, el); break;
      case 'wjlv': wjLv = +el.dataset.v; wjCode = ''; render(); break;
      case 'wjles': wjCode = el.dataset.v; render(); break;
      case 'wrlesson': writeLesson = +el.dataset.v; render(); break;
      case 'qlesson': quizLesson = +el.dataset.v; render(); break;
      case 'wlesson': goReplace('/hsk/' + SC + '/words?f=lesson&l=' + el.dataset.v); break;
      case 'wfilter': goReplace('/hsk/' + SC + '/words?f=' + el.dataset.v); break;
      case 'dlevel': dictLevel = +el.dataset.v; render(); break;
      case 'toggle': S.settings[el.dataset.k] = !(S.settings[el.dataset.k] !== false && S.settings[el.dataset.k]); save(); render(); break;
      case 'goal': S.settings.dailyGoal = +el.dataset.n; save(); render(); break;
      case 'pgoal': if (!ACC()) { go('/premium'); break; } S.settings.goals = Object.assign({}, S.settings.goals || {}, { [el.dataset.k]: +el.dataset.n }); save(); render(); break;
      case 'meaning': S.settings.meaning = el.dataset.v; save(); render(); break;
      case 'josave': joSave(+el.dataset.lv); break;
      case 'jodel': joDel(+el.dataset.lv); break;
      case 'rate': S.settings.rate = +el.dataset.v; save(); render(); speak('你好，欢迎学习汉语！'); break;
      case 'soon_tool': toast(t('coming_soon_toast_tool')); break;
      case 'tooltr': toolTr = !toolTr; render(); break;
      case 'cynum': cyNum = el.dataset.v; rerenderKeep(); break;
      // next/prev replace the card in history, so Back returns to the list; similar/opposite links push, so Back returns to the card
      case 'cyplay': e.stopPropagation(); cyPlay(); break;
      case 'cypy': cyShowPy = !cyShowPy; el.classList.toggle('on', cyShowPy); document.getElementById('cyst').classList.toggle('nopy', !cyShowPy); break;
      case 'cytr': cyShowTr = !cyShowTr; el.classList.toggle('on', cyShowTr); document.getElementById('cyst').classList.toggle('notr', !cyShowTr); break;
      case 'pysnd': pyPlay([{ id: el.dataset.ids }], el.dataset.fb); break;
      case 'dycmp': pyPlay(el.dataset.ids.split(',').map(id => ({ id, gap: .35 }))); break;
      case 'pybl': { const P = el.dataset.parts.split(','); pyPlay(pyBlendSeq(P, el.dataset.w), el.dataset.fb); break; }
      case 'pycell': { const was = pyAuto; pyAuto = false; if (was) rerenderKeep(); pyPlay([{ id: el.dataset.ids, el: `.pycell[data-i="${el.dataset.i}"]` }]); break; }
      case 'pyauto': if (pyAuto) { pyAuto = false; stopAudio(); rerenderKeep(); } else pyAutoRun(); break;
      case 'pyloop': pyLoop = !!el.dataset.v; rerenderKeep(); break;
      case 'pygap': pyGap = +el.dataset.v; rerenderKeep(); break;
      case 'pytab': pyAuto = false; stopAudio(); pyTab = el.dataset.v; rerenderKeep(); break;
      case 'pyini': stopAudio(); pyI = el.dataset.v; pyS = ''; rerenderKeep(); break;
      case 'pysyl': pyS = el.dataset.v; rerenderKeep(); pySayCur(); break;
      case 'pytn': pyT = +el.dataset.v; rerenderKeep(); pySayCur(); break;
      case 'pyall4': pySayCur(true); break;
      case 'pymode': stopAudio(); pyMode = el.dataset.v; rerenderKeep(); break;
      case 'pqpick': if (pq && pq.ans == null) { pq.ans = +el.dataset.k; if (pq.qs[pq.i].opts[pq.ans].ok) pq.score++; stopAudio(); pyDrawQ(pyTool()); } break;
      case 'pqnext': if (pq) { pq.i++; pq.ans = null; pyDrawQ(pyTool()); window.scrollTo(0, 0); } break;
      case 'pqagain': pq = null; render(); break;
      case 'lqpick': if (lq && lq.ans == null) { lq.ans = +el.dataset.k; if (lq.qs[lq.i].o[lq.ans] === lq.qs[lq.i].q.a) lq.score++; stopAudio(); lcDrawQ(lcTool()); } break;
      case 'lqnext': if (lq) { lq.i++; lq.ans = null; lcDrawQ(lcTool()); window.scrollTo(0, 0); } break;
      case 'lqagain': lq = null; render(); break;
      case 'bhsay': bhSay(el.dataset.v); break;
      case 'bhplay': bhPlay(el.querySelector('.bhbox'), bhGet(el.dataset.c)); break;
      case 'bhrun': bhRun(true); break;
      case 'bhstep': { const i = +el.dataset.k, b = document.getElementById('bhbig'); b._run = null; b.innerHTML = bhSvg(bhCur.d, { grid: true, hi: [i], upto: i + 1 }); document.getElementById('bhnm').innerHTML = `${n(i + 1)}. <span class="zh">${bhCur.d.n[i]}</span> <span class="muted">${bhNamePy(bhCur.d.n[i])}</span>`; document.querySelectorAll('.bhsteps button').forEach((x, k) => x.classList.toggle('on', k === i)); bhSay(bhCur.d.n[i]); break; }
      case 'bhkey': { const v = el.dataset.v; bhQ = v === 'c' ? '' : v === 'b' ? bhQ.slice(0, -1) : (bhQ + v).slice(0, 30); bhFindDraw(); break; }
      case 'tqpick': if (tq && tq.ans == null) { tq.ans = +el.dataset.k; if (tq.qs[tq.i].opts[tq.ans].ok) tq.score++; stopAudio(); tqDraw(); } break;
      case 'tqnext': if (tq) { tq.i++; tq.ans = null; tqDraw(); window.scrollTo(0, 0); } break;
      case 'tqagain': tq = null; render(); break;
      case 'rkpy': rkPy = !rkPy; el.classList.toggle('on', rkPy); document.getElementById('rkc').classList.toggle('nopy', !rkPy); break;
      case 'rkmy': rkMy = !rkMy; el.classList.toggle('on', rkMy); document.getElementById('rkc').classList.toggle('nomy', !rkMy); break;
      case 'rkplay': if (rkHas(rkCur, el.dataset.k)) rkFile(rkSrc(rkCur, el.dataset.k), rkRate); else toast(t('rk_noaud'), 'soon'); break;
      case 'rkall': rkAll(); break;
      case 'rkrate': rkRate = +el.dataset.v; el.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); if (curAudio) curAudio.playbackRate = rkRate; break;
      case 'rkrec': rkRecord(); break;
      case 'rkmine': if (rkRec && rkRec.url) rkFile(rkRec.url); break;
      case 'rkcmp': rkAll().then(ok => { if (ok && rkRec && rkRec.url) rkFile(rkRec.url); }); break;
      case 'rktime': rkClock(); break;
      case 'cygo': cyStop(); goReplace(el.dataset.h); window.scrollTo(0, 0); break;
      case 'cl_google': cloudAct(HSKCloud.google()); break;
      case 'cl_in': { const v = clVals(); cloudAct(HSKCloud.signIn(v.em, v.pw)); break; }
      case 'cl_up': {
        const v = clVals(); let ok = false;
        cloudAct(HSKCloud.signUp(v.em, v.pw).then(() => { ok = true; clDraft = ''; if (!S.settings.name) S.settings.name = v.em; save(); }))
          .then(() => { if (ok) setTimeout(() => signupSheet(v.em.toLowerCase(), v.pw), 350); });   // after the page change, which closes sheets
        break;
      }
      case 'pw_eye': { const f = document.getElementById(el.dataset.for); if (f) { const on = f.type === 'password'; f.type = on ? 'text' : 'password'; el.innerHTML = I(on ? 'visibility_off' : 'visibility'); } break; }
      case 'sheet_x': closePick(); break;
      case 'sayopen': sayingOpen(); break;
      case 'pf_pw': pwSheet(); break;
      case 'pf_pw_ok': {
        const val = id => (document.getElementById(id) || {}).value || '';
        el.disabled = true;
        HSKCloud.changePw(val('pw_o'), val('pw_n')).then(() => { closePick(); toast(t('pw_done'), 'ok'); }, e => { el.disabled = false; toast(cloudErr(e.code), 'warn'); });
        break;
      }
      case 'cl_forgot': {
        const v = clVals();
        if (v.em.includes('@')) cloudAct(HSKCloud.resetPw(v.em), t('acct_reset_sent'));
        else sheetOpen(t('acct_forgot'), `<p style="margin:0 4px 10px;line-height:1.8">${t('acct_forgot_user')}</p><button class="btn block" data-act="sheet_x">OK</button>`);
        break;
      }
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
