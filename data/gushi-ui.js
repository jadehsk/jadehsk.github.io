/* Tools › 古诗: the pages. Kept out of app.js (loaded with data/gushi.js on first open); app.js only passes its helpers in — see gsPage there.
   Poems and texts: data/gushi.js, built by tools/gushi/build.py. Routes: #/tool/poems/ guide | start | list | lines | poets | practice | g-<group> | a-<poet> | p-<number> | q-<type>
   Sound: single characters = recorded syllables of the pinyin tool. Whole couplets need files audio/gushi/<number>-<couplet>.mp3, listed in data/gushi-audio.js. The phone's own voice is not used. */
window.GS_UI = function (A) {
  const { $app, header, mkBtn, toolName, toolRow, toolGuide, pyF, I, esc, n, go_, goReplace, tqStart, tqReset, shuf, rand, plain, lang, pyPlay, stopAudio, playFile, toast } = A;
  const D = window.HSK_GUSHI, AU = window.HSK_GUSHI_AUDIO || {}, byId = new Map(D.items.map(x => [x.id, x]));
  const TX = {
    my: { guide: '唐诗 ဆိုတာ ဘာလဲ', guide_s: 'ဘယ်ကစဖတ်၊ ဘယ်လိုရွတ်၊ သင်္ကေတတွေ ဘာဆိုလိုလဲ', go: 'အရင်ဆုံးဖတ်ရန် ၃၀', start: 'အရင်ဆုံးဖတ်ရန် ၃၀', start_s: 'လူသိအများဆုံး ကဗျာတွေ၊ အလွယ်ကနေ စီထားတယ်', list: 'ကဗျာရှာ', list_s: 'ခေါင်းစဉ်၊ ကဗျာဆရာ၊ စာကြောင်း၊ pinyin နဲ့ ရှာလို့ရ', find: '静夜思၊ libai၊ 明月၊ လမင်း', none: 'မတွေ့ပါ', lines: 'နာမည်ကျော် စာကြောင်းများ', lines_s: 'တရုတ်လူတွေ ဘယ်အချိန်မှာ သုံးကြလဲ — {n} ခု', poets: 'ကဗျာဆရာများ', poets_s: '{n} ယောက် — ဘယ်သူဘယ်ဝါလဲ', prac: 'လေ့ကျင့်ခန်း', prac_s: 'နောက်စာကြောင်း၊ ကွက်လပ်၊ အဓိပ္ပာယ်၊ ကဗျာဆရာ',
      topic: 'အကြောင်းအရာအလိုက်', poem_n: '{n} ပုဒ်', no: 'အမှတ် {n}', my: 'အဓိပ္ပာယ်', memo: 'အလွတ်ကျက်', m1: 'တစ်လုံးခြား ဖျောက်', m2: 'ပထမစာလုံးပဲ', m3: 'အကုန်ဖျောက်', m0: 'ပြန်ဖွင့်', memo_t: 'အကွက်ကိုနှိပ်ရင် စာလုံးပေါ်လာမယ်။', tap: 'စာလုံးကိုနှိပ်ရင် အသံထွက်မယ်။ {i} ကိုနှိပ်ရင် တစ်လုံးချင်း ဖတ်ပြမယ်။', all: 'တစ်ပုဒ်လုံး နားထောင်', words: 'စကားလုံး', about: 'ကဗျာအကြောင်း', use: 'ဘယ်အချိန်မှာ သုံးလဲ', nosnd: 'ဒီစာလုံးရဲ့ အသံဖိုင် မရှိသေးဘူး', open: 'ကဗျာကိုဖတ်မယ်', his: 'သူ့ကဗျာများ',
      q_next: 'နောက်စာကြောင်း', qs_next: 'ရှေ့စာကြောင်းပေးပြီး နောက်တစ်ကြောင်းကို ရွေး', q_fill: 'ကွက်လပ်ဖြည့်', qs_fill: 'ပျောက်နေတဲ့ စာလုံးကို ရွေး', q_mean: 'အဓိပ္ပာယ်', qs_mean: 'မြန်မာအဓိပ္ပာယ်နဲ့ကိုက်တဲ့ စာကြောင်းကို ရွေး', q_who: 'ဘယ်သူရေးတာလဲ', qs_who: 'ကဗျာဆရာကို ရွေး', q_mix: 'အားလုံးရော', qs_mix: '၁၀ ပုဒ်', a_next: 'နောက်တစ်ကြောင်းက ဘယ်ဟာလဲ', a_fill: 'ဘယ်စာလုံး ပျောက်နေလဲ', a_mean: 'ဒီအဓိပ္ပာယ်က ဘယ်စာကြောင်းလဲ', a_who: 'ဒီကဗျာကို ဘယ်သူရေးတာလဲ' },
    en: { guide: 'What is 唐诗?', guide_s: 'Where to start, how to recite, what the symbols mean', go: 'First 30 poems', start: 'First 30 poems', start_s: 'The best-known poems, easiest first', list: 'Find a poem', list_s: 'By title, poet, line or pinyin', find: '静夜思, libai, 明月', none: 'Nothing found', lines: 'Famous lines', lines_s: 'When Chinese people quote them — {n}', poets: 'Poets', poets_s: '{n} poets', prac: 'Practice', prac_s: 'Next line, missing character, meaning, poet',
      topic: 'by topic', poem_n: '{n} poems', no: 'No. {n}', my: 'Meaning', memo: 'Memorise', m1: 'Hide every other', m2: 'First character only', m3: 'Hide all', m0: 'Show again', memo_t: 'Tap a box to see the character.', tap: 'Tap a character to hear it. Tap {i} to hear the line one syllable at a time.', all: 'Listen to the poem', words: 'Words', about: 'About the poem', use: 'When it is used', nosnd: 'No recording for this syllable yet', open: 'Read the poem', his: 'Poems',
      q_next: 'Next line', qs_next: 'Choose the line that follows', q_fill: 'Missing character', qs_fill: 'Choose the missing character', q_mean: 'Meaning', qs_mean: 'Match the Burmese meaning to the line', q_who: 'Who wrote it?', qs_who: 'Choose the poet', q_mix: 'Mixed', qs_mix: '10 questions', a_next: 'Which line comes next?', a_fill: 'Which character is missing?', a_mean: 'Which line has this meaning?', a_who: 'Who wrote this poem?' },
    zh: { guide: '什么是唐诗', guide_s: '从哪儿开始读、怎么朗诵、常见意象', go: '先读这30首', start: '先读这30首', start_s: '最有名的诗，由易到难', list: '查诗', list_s: '可以按题目、诗人、诗句、拼音查', find: '静夜思、libai、明月', none: '没有找到', lines: '名句', lines_s: '什么时候用——{n}句', poets: '诗人', poets_s: '{n}位诗人', prac: '练习', prac_s: '接下句、填空、看意思、猜诗人',
      topic: '按主题', poem_n: '{n}首', no: '第{n}首', my: '意思', memo: '背诵', m1: '隔字隐藏', m2: '只看首字', m3: '全部隐藏', m0: '恢复', memo_t: '点方格可以看字。', tap: '点字听读音，点{i}听逐字朗读。', all: '听全诗', words: '词语', about: '赏析', use: '什么时候用', nosnd: '这个音还没有录音', open: '读全诗', his: '作品',
      q_next: '接下句', qs_next: '选出下一句', q_fill: '填空', qs_fill: '选出缺少的字', q_mean: '看意思选诗句', qs_mean: '根据缅语意思选择', q_who: '猜诗人', qs_who: '这首诗是谁写的', q_mix: '综合练习', qs_mix: '十道题', a_next: '下一句是什么？', a_fill: '缺了哪个字？', a_mean: '哪句诗是这个意思？', a_who: '这首诗是谁写的？' }
  };
  const t = (k, v = {}) => { let s = (TX[lang()] || TX.my)[k]; for (const x in v) s = s.replace(`{${x}}`, v[x]); return s; };
  const base = '#/tool/poems', to = (p, x) => `${base}/${p}-${encodeURIComponent(x)}`;
  const zh = s => `<span class="zh">${esc(s)}</span>`;
  const gName = g => lang() === 'zh' ? zh(g.zh) : esc(lang() === 'en' ? g.e : g.m);
  const FAM = D.items.filter(x => x.s), START = D.start.map(i => byId.get(i));
  const famTx = x => x.l.slice(x.s[0] - 1, x.s[1]).map(l => l[0]).join('，');
  // recorded syllables: some ids sit in the 多音字 pack (@); 谁 is recorded as shéi, 不 only as bù; four syllables have no recording
  const DY = ['zhuan3', 'geng4', 'liao3', 'fa4', 'she3', 'juan3', 'nan4', 'chuang4', 'xue4', 'tiao3', 'lun4'], SUB = { shui2: 'shei2', bu2: 'bu4' }, MUTE = ['luan2', 'sou3', 'nan3', 'rui2'];
  const sid = p => { const [b, k] = plain(p), id = b.replace(/ü/g, 'v') + (k || 1); return SUB[id] || (DY.includes(id) ? '@' + id : MUTE.includes(id) ? null : id); };
  let q = '', from = 'start', showPy = true, showMy = true, memo = 0, run = 0;

  if (!document.getElementById('gscss')) {
    const el = document.createElement('style'); el.id = 'gscss';
    el.textContent = `
.gsr .cyhz { font-size: 20px; }
.gsr .gsl { display: block; margin-top: 2px; font-size: 15px; line-height: 1.6; color: var(--ink-2); }
.gsr .cymy { display: block; }
.gsno { min-width: 30px; font-weight: 700; font-size: 13px; color: var(--muted); text-align: center; }
.gsp { padding: 20px 14px 18px; overflow: hidden; }
.gsh { text-align: center; margin-bottom: 14px; }
.gsh h2 { margin: 0; font-family: "Kaiti SC", KaiTi, STKaiti, var(--font-zh); font-size: 27px; line-height: 1.4; font-weight: 700; color: var(--hanzi); }
.gsh h2 small { font-size: .62em; font-weight: 600; }
.gsh .py { color: var(--accent); font-size: 14px; }
.gsh .gsm { margin-top: 2px; line-height: 1.75; color: var(--ink-2); font-weight: 600; }
.gsau { display: flex; justify-content: center; align-items: center; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.gsln { padding: 7px 0 9px; border-radius: 14px; }
.gsln.on { background: var(--accent-soft); }
.gsc { display: grid; grid-auto-flow: column; justify-content: center; }
.gsc.w5 { grid-template-columns: repeat(5, minmax(0, 60px)); }
.gsc.w6 { grid-template-columns: repeat(6, minmax(0, 54px)); }
.gsc.w7 { grid-template-columns: repeat(7, minmax(0, 52px)); }
.gsc button { min-width: 0; padding: 2px 0 3px; border: 0; background: none; font: inherit; color: var(--ink); text-align: center; cursor: pointer; border-radius: 10px; }
.gsc em { display: block; font-style: normal; font-size: 12.5px; line-height: 1.35; white-space: nowrap; color: var(--accent); letter-spacing: -.2px; }
.gsc b { display: block; font-family: "Kaiti SC", KaiTi, STKaiti, var(--font-zh); font-size: 29px; line-height: 1.3; font-weight: 500; }
.gsc button.pyon { background: var(--accent); }
.gsc button.pyon em, .gsc button.pyon b { color: var(--card); }
.gsc button.hid em { visibility: hidden; }
.gsc button.hid b { color: transparent; background: var(--soft); border: 1.5px dashed var(--line); border-radius: 9px; margin: 0 4px; }
.nopy .gsc em { display: none; }
.gst { display: flex; align-items: center; justify-content: center; gap: 6px; margin: 3px 6px 0; }
.gst p { margin: 0; font-size: 14.5px; line-height: 1.85; color: var(--ink-2); text-align: center; }
.gst button { flex: none; width: 34px; height: 34px; border: 0; border-radius: 50%; background: var(--soft); color: var(--accent); cursor: pointer; display: grid; place-items: center; }
.gst .msr { font-size: 19px; }
.nomy .gst p { display: none; }
.gstg { display: flex; justify-content: center; flex-wrap: wrap; gap: 8px; margin: 12px 0 0; }
.gsnote { text-align: center; margin: 10px 0 0; font-size: 13px; line-height: 1.8; }
.gsnote .msr { font-size: 16px; vertical-align: -3px; }
.gsb { padding: 16px 18px; margin-top: 12px; }
.gsb .cy-lb { margin-top: 0; }
.gsb > p { margin: 0; line-height: 1.95; }
.gsb > p a { color: var(--accent); font-weight: 700; }
.gsw { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 10px 14px; align-items: center; line-height: 1.8; }
.gsw b { font-size: 19px; color: var(--hanzi); }
.gsw .py { display: block; font-size: 12.5px; color: var(--accent); }
.gsfz { font-family: "Kaiti SC", KaiTi, STKaiti, var(--font-zh); font-size: 21px; line-height: 1.6; font-weight: 700; color: var(--hanzi); }
a.gsf { display: block; text-decoration: none; color: inherit; }
.gsf p { margin: 6px 0 0; line-height: 1.85; }
.gsf .gsby { margin-top: 8px; font-size: 13.5px; color: var(--muted); display: flex; align-items: center; gap: 6px; }
.gsqz { font-family: "Kaiti SC", KaiTi, STKaiti, var(--font-zh); font-size: 26px; line-height: 1.55; font-weight: 700; color: var(--hanzi); }
.gsqz i { font-style: normal; display: inline-block; min-width: 1.2em; border-bottom: 3px solid var(--accent); color: var(--accent); }
.gsqm { line-height: 1.85; }
.gsqo { font-size: 19px; white-space: nowrap; }
.gsqo.l7 { font-size: min(17px, 4.3vw); }
@media (max-width: 370px) { .gsc b { font-size: 25px; } .gsc em { font-size: 11px; } }
`;
    document.head.appendChild(el);
  }

  const row = (x, no) => `<a class="card row-link cyrow gsr" href="${to('p', x.id)}">${no ? `<span class="gsno">${n(no)}</span>` : ''}<div class="tx"><b class="zh cyhz">${esc(x.t)}</b><span class="gsl zh">${esc(x.a)} · ${esc(x.l[0][0])}</span><span class="cymy">${esc(x.tm)}</span></div>${go_}</a>`;
  // the list a poem was opened from: back button and previous/next follow it
  const setOf = k => k === 'start' ? START : k === 'lines' ? FAM : /^g-/.test(k) ? D.items.filter(x => x.g === k.slice(2)) : /^a-/.test(k) ? D.items.filter(x => x.a === decodeURIComponent(k.slice(2))) : D.items;

  function index(T) {
    $app.innerHTML = `
      ${header(toolName(T), '#/explore')}
      ${toolRow(T, 'guide', 'menu_book', t('guide'), t('guide_s'))}
      ${toolRow(T, 'start', 'flag', t('start'), t('start_s'))}
      ${toolRow(T, 'lines', 'format_quote', t('lines'), t('lines_s', { n: n(FAM.length) }))}
      ${toolRow(T, 'list', 'search', t('list'), t('list_s'))}
      ${toolRow(T, 'poets', 'person', t('poets'), t('poets_s', { n: n(Object.keys(D.auth).filter(a => a !== '佚名').length) }))}
      ${toolRow(T, 'practice', 'quiz', t('prac'), t('prac_s'))}
      ${D.sets.map(s => { const G = D.groups.filter(g => (g.set || 'tang') === s.id); return `<div class="section-t cysec">${zh(s.zh)} — ${t('topic')}</div>
      <div class="cytiles jft">${G.map(g => `<a class="card cytile" href="${to('g', g.k)}"><span>${gName(g)}</span><b>${n(D.items.filter(x => x.g === g.k).length)}</b></a>`).join('')}</div>`; }).join('')}`;
  }
  function list() {
    $app.innerHTML = `
      ${header(t('list'), base)}
      <div class="searchbox sysearch">${I('search')}<input class="search" id="gsq" placeholder="${t('find')}" autocomplete="off"></div>
      <div id="gshit"></div>
      <div id="gsall">${D.groups.map(g => `<div class="section-t cysec">${gName(g)}</div>${D.items.filter(x => x.g === g.k).map(x => row(x, x.id)).join('')}`).join('')}</div>`;
    const el = document.getElementById('gsq'), hit = document.getElementById('gshit'), all = document.getElementById('gsall');
    const flat = s => s.split(' ').map(p => plain(p)[0]).join('').toLowerCase().replace(/ü/g, 'v').replace(/[^a-z]/g, '');
    const find = () => {
      const v = el.value.trim().toLowerCase().replace(/[，。、\s]+/g, c => /[a-z]/.test(el.value) ? '' : c), vz = v.replace(/[^\u3400-\u9fff]/g, ''), pv = v.replace(/ü/g, 'v').replace(/[^a-z]/g, ''), py = pv.length > 1 && /^[a-zü]+$/.test(v); q = el.value; all.hidden = !!v; if (!v) { hit.innerHTML = ''; return; }
      const h = x => {
        if (py) { const tp = flat(x.tp.join ? x.tp.join(' ') : x.tp); return tp.startsWith(pv) ? 3 : flat(D.auth[x.a].p).startsWith(pv) ? 2 : x.l.some(l => flat(l[1]).includes(pv)) ? 1 : 0; }
        return x.t.includes(v) ? 3 : x.a.includes(v) ? 2 : x.l.some(l => l[0].includes(v)) || (vz.length > 5 && x.l.map(l => l[0]).join('').includes(vz)) ? 1 : x.tm.includes(v) || x.l.some(l => l[2].includes(v)) ? .5 : 0;
      };
      const L = D.items.map(x => [h(x), x]).filter(y => y[0]).sort((a, b) => b[0] - a[0] || a[1].id - b[1].id);
      hit.innerHTML = L.length ? L.slice(0, 60).map(y => { const m = !py && y[0] <= 1 && y[1].l.find(l => l[0].includes(v)); return m ? row(Object.assign({}, y[1], { l: [m] }), y[1].id) : row(y[1], y[1].id); }).join('') : `<div class="muted center" style="padding:24px 0">${t('none')}</div>`;
    };
    el.value = q; el.addEventListener('input', find); if (q) find();
  }
  const useCard = x => `<a class="card gsb gsf" href="${to('p', x.id)}"><div class="gsfz">${x.l.slice(x.s[0] - 1, x.s[1]).map(l => esc(l[0])).join('<br>')}</div><p>${x.l.slice(x.s[0] - 1, x.s[1]).map(l => esc(l[2])).join('၊ ')}</p>
    <div class="tip">${I('forum')}<div>${pyF(x.s[2])}</div></div><div class="gsby"><span class="zh">${esc(x.a)}《${esc(x.t)}》</span>${I('chevron_right')}</div></a>`;
  function poets() {
    const L = Object.keys(D.auth).map(a => [a, D.items.filter(x => x.a === a).length]).filter(y => y[0] !== '佚名');
    $app.innerHTML = `${header(t('poets'), base)}${L.map(([a, c]) => `<a class="card row-link cyrow" href="${to('a', a)}"><div class="tx"><b class="zh cyhz">${esc(a)}</b><span class="py">${esc(D.auth[a].p)}</span><span class="cymy">${pyF(D.auth[a].m.split('။')[0])}</span></div><span class="muted">${n(c)}</span>${go_}</a>`).join('')}`;
  }
  function poet(a) {
    const w = D.auth[a], L = D.items.filter(x => x.a === a);
    $app.innerHTML = `${header(zh(a), base + '/poets')}
      <div class="card gsp"><div class="gsh" style="margin:0"><div class="py">${esc(w.p)}</div><h2>${esc(a)}</h2><div class="muted">${esc(n(w.y))}</div></div><p style="margin:12px 6px 0;line-height:1.95">${pyF(w.m)}</p></div>
      <div class="section-t cysec">${t('his')} <span class="muted">· ${n(L.length)}</span></div>${L.map(x => row(x)).join('')}`;
  }

  function card(x) {
    let L = setOf(from); if (!L.includes(x)) { from = 'g-' + x.g; L = setOf(from); }
    const i = L.indexOf(x), nav = (y, d) => y ? `<button class="btn ghost" style="flex:1;min-width:0" data-act="cygo" data-h="/tool/poems/p-${y.id}">${d < 0 ? I('chevron_left') : ''}<span class="pynav zh">${esc(y.t)}</span>${d > 0 ? I('chevron_right') : ''}</button>` : '<span style="flex:1"></span>';
    const g = D.groups.find(y => y.k === x.g), files = AU[x.id] || [], rec = files.length === Math.ceil(x.l.length / 2);
    const [t0, sub] = x.t.split('（');
    memo = 0; run++;
    const cells = (l, r) => { const P = l[1].split(' '); let k = 0; return [...l[0]].filter(c => c !== '，').map(c => `<button data-r="${r}" data-k="${k}" data-p="${esc(P[k])}"><em>${esc(P[k++])}</em><b>${esc(c)}</b></button>`).join(''); };
    const wide = l => Math.min(7, Math.max(5, [...l].filter(c => c !== '，').length));
    $app.innerHTML = `
      ${header(`<span class="zh">${esc(t0)}</span>`, `${base}/${from}`, mkBtn('poems', 'p-' + x.id, x.t + ' · ' + x.a, x.tp.join(' '), x.tm))}
      <div class="cytopinfo muted">${n(i + 1)} / ${n(L.length)} · ${t('no', { n: n(x.id) })} · ${gName(g)}</div>
      <div id="gsc" class="${showPy ? '' : 'nopy'} ${showMy ? '' : 'nomy'}">
      <div class="card gsp"><div class="gsh"><div class="py">${esc(x.tp.join(' '))}</div><h2>${esc(t0)}${sub ? `<small>（${esc(sub)}</small>` : ''}</h2><div class="gsm">${esc(x.tm)}</div>
          <div class="gsau"><a class="chip" href="${to('a', x.a)}"><span class="zh">${esc(x.a)}</span> ${esc(D.auth[x.a].p)} ${I('chevron_right')}</a><span class="cy-tag n zh">${esc(x.f)}</span></div></div>
        ${rec ? `<div class="gsau" style="margin:0 0 8px"><button class="btn" id="gsplay">${I('play_arrow', 'fill')} ${t('all')}</button></div>` : ''}
        ${x.l.map((l, r) => `<div class="gsln" data-r="${r}"><div class="gsc w${wide(l[0])}">${cells(l, r)}</div><div class="gst"><button data-say="${r}" aria-label="${t('all')}">${I('volume_up')}</button><p>${esc(l[2])}</p></div></div>`).join('')}
        <div class="gstg"><button class="chip ${showPy ? 'on' : ''}" data-t="py">pinyin</button><button class="chip ${showMy ? 'on' : ''}" data-t="my">${t('my')}</button><button class="chip" data-t="memo">${I('psychology')} <span>${t('memo')}</span></button></div>
        <p class="muted gsnote" id="gsnote">${t('tap', { i: I('volume_up') })}</p></div>
      </div>
      <div class="card gsb"><div class="cy-lb">${t('words')}</div><div class="gsw">${x.w.map(w => `<div><span class="py">${esc(w[1])}</span><b class="zh">${esc(w[0])}</b></div><div>${pyF(w[2])}</div>`).join('')}</div></div>
      <div class="card gsb"><div class="cy-lb">${t('about')}</div><p>${pyF(x.x).replace(/အမှတ် ([၀-၉]+)/g, (s, d) => { const id = +[...d].map(c => '၀၁၂၃၄၅၆၇၈၉'.indexOf(c)).join(''); return byId.has(id) ? `<a href="${to('p', id)}">${s}</a>` : s; })}</p></div>
      ${x.s ? `<div class="card gsb"><div class="cy-lb">${t('use')}</div><div class="gsfz">${x.l.slice(x.s[0] - 1, x.s[1]).map(l => esc(l[0])).join('<br>')}</div><p style="margin-top:6px">${pyF(x.s[2])}</p></div>` : ''}
      <div style="display:flex;gap:10px;margin-top:14px">${nav(L[i - 1], -1)}${nav(L[i + 1], 1)}</div>`;
    const box = document.getElementById('gsc'), note = document.getElementById('gsnote'), B = r => [...box.querySelectorAll(`.gsc button[data-r="${r}"]`)];
    const lit = r => box.querySelectorAll('.gsln').forEach(e => e.classList.toggle('on', r.includes(+e.dataset.r)));
    const hide = () => {
      box.querySelectorAll('.gsc button').forEach(b => { const k = +b.dataset.k, r = +b.dataset.r; b.classList.toggle('hid', memo === 1 ? (k + r) % 2 === 1 : memo === 2 ? k > 0 : memo === 3); });
      const c = box.querySelector('[data-t=memo]'); c.classList.toggle('on', memo > 0); c.querySelector('span:last-child').textContent = memo ? t('m' + memo) : t('memo');
      note.innerHTML = memo ? t('memo_t') : t('tap', { i: I('volume_up') });
    };
    box.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.t === 'py') { showPy = !showPy; box.classList.toggle('nopy', !showPy); b.classList.toggle('on', showPy); return; }
      if (b.dataset.t === 'my') { showMy = !showMy; box.classList.toggle('nomy', !showMy); b.classList.toggle('on', showMy); return; }
      if (b.dataset.t === 'memo') { memo = (memo + 1) % 4; hide(); return; }
      if (b.id === 'gsplay') return void whole();
      run++; lit([]);
      if (b.dataset.say != null) {
        const r = +b.dataset.say, S = B(r).map(c => ({ id: sid(c.dataset.p), el: `#gsc .gsc button[data-r="${r}"][data-k="${c.dataset.k}"]`, gap: .16 }));
        if (S.some(s => !s.id)) toast(t('nosnd'), 'warn');
        const ok = S.filter(s => s.id); if (ok.length) pyPlay(ok); return;
      }
      if (b.dataset.p) { b.classList.remove('hid'); const id = sid(b.dataset.p); if (id) pyPlay([{ id }]); else toast(t('nosnd'), 'warn'); }
    });
    // recorded couplets one after another
    async function whole() {
      const me = ++run;
      for (let c = 1; c <= files.length; c++) { if (me !== run || !box.isConnected) break; lit([2 * c - 2, 2 * c - 1]); if (!await playFile(`audio/gushi/${x.id}-${c}.mp3`)) break; }
      if (me === run) lit([]);
    }
  }

  /* practice: well-known poems only */
  const QT = [['next', 'arrow_forward'], ['fill', 'edit'], ['mean', 'translate'], ['who', 'person'], ['mix', 'shuffle']];
  const MIX = ['next', 'fill', 'mean', 'who', 'next', 'fill', 'mean', 'next', 'who', 'fill'];
  const POOL = D.items.filter(x => x.id !== 247 && x.id !== 155 && (x.s || D.start.includes(x.id)));
  const len = l => l[0].length, fz = s => `<span class="zh gsqo ${s.length > 5 ? 'l7' : ''}">${esc(s)}</span>`;
  const after = (x, r) => { const a = r - r % 2, P = x.l.slice(a, a + 2); return `<div class="lcq-r"><div>${P.map(l => `<div class="zh"><b>${esc(l[0])}</b></div><div class="py">${esc(l[1])}</div><div class="muted">${esc(l[2])}</div>`).join('')}<div class="muted zh">${esc(x.a)}《${esc(x.t)}》</div></div></div>`; };
  const others = (x, ok, k = 3) => { const out = [], seen = new Set([x.id]); for (const y of shuf(POOL)) { if (seen.has(y.id)) continue; const c = y.l.filter(ok); if (!c.length) continue; seen.add(y.id); out.push(rand(c)); if (out.length >= k) break; } return out; };
  const Q = {
    next() {
      const x = rand(POOL), r = 2 * Math.floor(Math.random() * Math.floor(x.l.length / 2)), a = x.l[r + 1];
      const bad = others(x, l => len(l) === len(a) && l[0] !== a[0]);
      return { id: 'n' + x.id + r, q: `<div class="gsqz">${esc(x.l[r][0])}，<i>?</i></div>${t('a_next')}`, opts: shuf([a, ...bad]).map(l => ({ x: fz(l[0]), ok: l === a })), after: after(x, r) };
    },
    fill() {
      const x = rand(POOL), r = Math.floor(Math.random() * x.l.length), l = x.l[r][0], k = Math.floor(Math.random() * l.length), a = l[k], a0 = r - r % 2, pair = x.l.slice(a0, a0 + 2);
      const here = new Set(x.l.map(y => y[0]).join('')), bad = [];
      for (const c of shuf(shuf(POOL).slice(0, 12).flatMap(y => y.l.map(z => z[0][Math.min(k, z[0].length - 1)])))) { if (!here.has(c) && !bad.includes(c)) bad.push(c); if (bad.length > 2) break; }
      return { id: 'f' + x.id + r, q: `<div class="gsqz">${pair.map(y => y === x.l[r] ? `${esc(l.slice(0, k))}<i>?</i>${esc(l.slice(k + 1))}` : esc(y[0])).join('<br>')}</div><div class="muted gsqm">${esc(x.l[r][2])}</div>${t('a_fill')}`, opts: shuf([a, ...bad]).map(c => ({ x: `<span class="zh" style="font-size:26px">${esc(c)}</span>`, ok: c === a })), after: after(x, r) };
    },
    mean() {
      const x = rand(POOL), r = Math.floor(Math.random() * x.l.length), a = x.l[r], bad = others(x, l => len(l) === len(a));
      return { id: 'm' + x.id + r, q: `<div class="gsqm" style="font-size:17px;font-weight:600">“${esc(a[2])}”</div>${t('a_mean')}`, opts: shuf([a, ...bad]).map(l => ({ x: fz(l[0]), ok: l === a })), after: after(x, r) };
    },
    who() {
      const x = rand(POOL.filter(y => y.a !== '佚名')), r = x.s ? x.s[0] - 1 : 0, a0 = r - r % 2, W = [...new Set(POOL.map(y => y.a))].filter(a => a !== x.a && a !== '佚名'), bad = shuf(W).slice(0, 3);
      return { id: 'w' + x.id, q: `<div class="gsqz">${x.l.slice(a0, a0 + 2).map(l => esc(l[0])).join('<br>')}</div>${t('a_who')}`, opts: shuf([x.a, ...bad]).map(a => ({ x: `${fz(a)} <small class="py">${esc(D.auth[a].p)}</small>`, ok: a === x.a })), after: after(x, r), xp: `${zh(x.a)} — ${pyF(D.auth[x.a].m)}` };
    }
  };

  return function (T, k) {
    run++;
    if (/^q-/.test(k)) { const y = k.slice(2); if (!QT.some(x => x[0] === y)) return goReplace('/tool/' + T.id); return tqStart(T, k, t('q_' + y), '诗', i => Q[y === 'mix' ? MIX[i] : y]()); }
    tqReset(); if (k !== 'list' && !/^p-/.test(k)) q = '';
    if (/^p-\d+$/.test(k)) { const x = byId.get(+k.slice(2)); return x ? card(x) : goReplace('/tool/' + T.id); }
    const v = decodeURIComponent(k.slice(2)); stopAudio();
    if (!k) return index(T);
    if (k === 'guide') return toolGuide(T, pyF(t('guide')), D.guide, 'start', t('go'));
    if (k === 'practice') { $app.innerHTML = `${header(t('prac'), base)}${QT.map(([y, ic]) => toolRow(T, 'q-' + y, ic, t('q_' + y), t('qs_' + y))).join('')}`; return; }
    if (k === 'poets') return poets();
    from = k;
    if (k === 'list') return list();
    if (k === 'start') { $app.innerHTML = `${header(t('start'), base)}${START.map((x, i) => row(x, i + 1)).join('')}`; return; }
    if (k === 'lines') { $app.innerHTML = `${header(t('lines'), base)}${FAM.map(useCard).join('')}`; return; }
    if (/^g-/.test(k)) { const g = D.groups.find(y => y.k === v); if (g) { const L = setOf(k); $app.innerHTML = `${header(gName(g), base)}<div class="cytopinfo muted"><span class="zh">${esc(g.zh)}</span> · ${t('poem_n', { n: n(L.length) })}</div>${L.map(x => row(x, x.id)).join('')}`; return; } }
    if (/^a-/.test(k) && D.auth[v]) return poet(v);
    from = 'start'; goReplace('/tool/' + T.id);
  };
};
