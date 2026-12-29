/* Tools › 偏旁部首: the pages. Loaded with data/bushou.js on first open; app.js only passes its helpers in — see bsPage there.
   Texts: data/bushou.js, built by tools/pianpang/build.py; the example characters of the cards: data/bushou-s0…9.js (opened when needed).
   Routes: #/tool/radicals/ guide | find | list | start | look | sound | struct | forms | practice | t-<theme> | p-<place> | c-<id> | r-<id> | s-<声旁> | q-<type> */
window.BS_UI = function (A) {
  const { $app, header, mkBtn, toolName, toolRow, toolGuide, spk, pyF, I, esc, n, go_, goReplace, tqStart, tqReset, shuf, rand, plain, lang, load, play, snd, t0 } = A;
  const D = window.HSK_BUSHOU, C = D.cards, PY = new Map(window.HSK_BIHUA_FIND.split('|').map(x => [x[0], x.slice(x.indexOf(' ') + 1)]));
  const TX = {
    my: { guide: 'အရင်ဖတ်ပါ', guide_s: '偏旁 နဲ့ 部首 ဘာကွာလဲ၊ စာလုံးတွေ ဘယ်လိုဖွဲ့ထားလဲ', go: 'အရင်ဆုံး သိရမယ့် 部首', start: 'အရင်ဆုံး သိရမယ့် 部首', start_s: 'အသုံးအများဆုံး {n} ခု — ဒီကနေ စပါ', list: '部首 အားလုံး', list_s: 'ကတ် {n} ခု — နာမည်၊ အဓိပ္ပာယ်၊ စာလုံးနဲ့ ရှာလို့ရတယ်', find: '部首 နဲ့ စာလုံးရှာမယ်', find_s: 'အသံမသိတဲ့ စာလုံးကို ရှာ — စာလုံး {n} လုံး', find_n: 'ရှာချင်တဲ့ စာလုံးထဲမှာ မြင်ရတဲ့ အစိတ်အပိုင်းကို နှိပ်ပါ။ နံပါတ်က စုတ်ချက်အရေအတွက်ပါ။', look: 'ရောတတ်တဲ့ 偏旁', look_s: '冫 နဲ့ 氵၊ 礻 နဲ့ 衤 — {n} စု', sound: 'အသံတူ မိသားစု (声旁)', sound_s: '青 → 请 清 情 晴 — {n} စု', sound_n: 'ဒီအပိုင်းတွေက အဓိပ္ပာယ်မဟုတ်ဘဲ **အသံ** ကို ပြတာပါ။ တစ်ခုသိရင် စာလုံးအများကြီးရဲ့ အသံကို ခန့်မှန်းလို့ရတယ်။', struct: 'စာလုံးဖွဲ့စည်းပုံ', struct_s: 'ဘယ်–ညာ၊ အပေါ်–အောက်၊ ဝိုင်းရံ — ပုံစံ {n} မျိုး', forms: 'ပုံပြောင်းတဲ့ 部首', forms_s: '人 → 亻၊ 心 → 忄၊ 火 → 灬', forms_n: 'မူရင်းစာလုံးက 偏旁 ဖြစ်သွားတဲ့အခါ ပုံပြောင်းသွားတာတွေပါ။ အဓိပ္ပာယ်က အတူတူပဲ။ နှိပ်ရင် ကတ်ဖွင့်မယ်။',
      prac: 'လေ့ကျင့်ခန်း', prac_s: 'အဓိပ္ပာယ်၊ နာမည်၊ ပျောက်နေတဲ့အပိုင်း၊ အသံခန့်မှန်း', th: 'အကြောင်းအရာအလိုက်', pos: 'နေရာအလိုက်', ph: '三点水၊ shui၊ ရေ၊ 清', none: 'မတွေ့ပါ', inchar: '“{c}” ထဲမှာ ပါတဲ့ 部首',
      man: 'လူ', body: 'ကိုယ်ခန္ဓာ၊ စိတ်၊ ရောဂါ', act: 'လှုပ်ရှားမှု၊ ပြောဆိုမှု', nat: 'သဘာဝ', ani: 'တိရစ္ဆာန်', pla: 'အပင်၊ အစားအသောက်', pli: 'အိမ်၊ နေရာ', obj: 'ပစ္စည်း၊ အဝတ်၊ ငွေ', oth: 'အခြား',
      l: 'ဘယ်ဘက် (旁)', r: 'ညာဘက် (旁)', t: 'အပေါ် (头)', b: 'အောက် (底)', o: 'ဝိုင်းရံ၊ နေရာမျိုးစုံ (框)', at: 'နေရာ', at_l: 'ဘယ်ဘက်မှာ နေတယ်', at_r: 'ညာဘက်မှာ နေတယ်', at_t: 'အပေါ်မှာ နေတယ်', at_b: 'အောက်မှာ နေတယ်', at_o: 'ဝိုင်းရံ / နေရာမျိုးစုံ',
      st: '{n} ချက်', base: 'မူရင်း', other: 'တခြားပုံစံ', ex: 'ဥပမာစာလုံး', ex_n: 'အရောင်ခြယ်ထားတာက ဒီ 部首 ပါ။ စာလုံးကို နှိပ်ရင် ရေးပုံကြည့်လို့ရတယ်။', all: 'ဒီ 部首 ပါတဲ့ စာလုံးအားလုံး', card: 'ကတ်ကြည့်မယ်', r_main: '部首 အဖြစ် ပါတဲ့ စာလုံး', r_oth: 'အစိတ်အပိုင်းအဖြစ် ပါတဲ့ စာလုံး', r_n: 'အသုံးများတဲ့ စာလုံးကို အရင်ပြထားတယ်။', more: 'ထပ်ပြ ({n})', 
      q_mean: 'ဘာနဲ့ဆိုင်လဲ', qs_mean: '部首 ကို ကြည့်ပြီး အဓိပ္ပာယ်ရွေး', q_pick: 'ဘယ် 部首 လဲ', qs_pick: 'အဓိပ္ပာယ်ကနေ 部首 ရွေး', q_name: 'နာမည်ဘာလဲ', qs_name: '氵 = 三点水', q_fill: 'ပျောက်နေတဲ့အပိုင်း', qs_fill: '▢ + 青 = 清', q_which: '部首 ရှာ', qs_which: 'စာလုံးတစ်လုံးရဲ့ 部首 ကို ရွေး', q_look: 'ဆင်တူ 偏旁 ခွဲ', qs_look: '冫 လား 氵 လား', q_sound: 'အသံခန့်မှန်း', qs_sound: 'အသံတူ မိသားစုကနေ ခန့်မှန်း', q_mix: 'အားလုံးရော', qs_mix: '၁၀ ပုဒ်',
      a_mean: 'ဒီ 部首 က ဘာနဲ့ဆိုင်လဲ', a_pick: 'နဲ့ဆိုင်တဲ့ 部首 က ဘယ်ဟာလဲ', a_name: 'ဒီ 部首 ရဲ့ နာမည်က ဘာလဲ', a_fill: 'ဘယ်အပိုင်း ပျောက်နေလဲ', a_which: 'ဒီစာလုံးရဲ့ 部首 က ဘယ်ဟာလဲ', a_sound: 'ဒီစာလုံးကို ဘယ်လိုထွက်မလဲ', credit: 'ပုံနဲ့ ဖွဲ့စည်းပုံဒေတာ — Make Me a Hanzi / Hanzi Writer (Arphic Public License, LGPL)။ အဘိဓာန်အလိုက် 部首 ခွဲပုံ နည်းနည်းကွာနိုင်တယ်။' },
    en: { guide: 'Read this first', guide_s: '偏旁 and 部首, and how characters are built', go: 'Start with these', start: 'Learn these first', start_s: 'The {n} most useful radicals', list: 'All radicals', list_s: '{n} cards — search by name, meaning or character', find: 'Find a character by radical', find_s: 'For characters you cannot read — {n} characters', find_n: 'Tap a part you can see in the character. The numbers are stroke counts.', look: 'Easily confused', look_s: '冫 or 氵, 礻 or 衤 — {n} groups', sound: 'Sound families (声旁)', sound_s: '青 → 请 清 情 晴 — {n} families', sound_n: 'These parts give the **sound**, not the meaning. Know one and you can guess many.', struct: 'Character structure', struct_s: 'Left–right, top–bottom, enclosed — {n} types', forms: 'Radicals that change shape', forms_s: '人 → 亻, 心 → 忄, 火 → 灬', forms_n: 'The shape changes with the position; the meaning stays. Tap to open the card.',
      prac: 'Practice', prac_s: 'Meaning, name, missing part, guess the sound', th: 'By topic', pos: 'By position', ph: '三点水, shui, 清', none: 'Nothing found', inchar: 'Radicals in “{c}”',
      man: 'People', body: 'Body, mind, illness', act: 'Movement and speech', nat: 'Nature', ani: 'Animals', pla: 'Plants and food', pli: 'Houses and places', obj: 'Things, clothes, money', oth: 'Others',
      l: 'Left (旁)', r: 'Right (旁)', t: 'Top (头)', b: 'Bottom (底)', o: 'Around / various (框)', at: 'Position', at_l: 'On the left', at_r: 'On the right', at_t: 'On top', at_b: 'At the bottom', at_o: 'Around / various',
      st: '{n} strokes', base: 'From', other: 'Other forms', ex: 'Example characters', ex_n: 'The coloured part is this radical. Tap a character to see how it is written.', all: 'All characters with this radical', card: 'Open the card', r_main: 'As the radical', r_oth: 'As another part', r_n: 'Common characters come first.', more: 'Show more ({n})',
      q_mean: 'What is it about?', qs_mean: 'See the radical, pick the meaning', q_pick: 'Which radical?', qs_pick: 'From the meaning to the radical', q_name: 'What is it called?', qs_name: '氵 = 三点水', q_fill: 'Missing part', qs_fill: '▢ + 青 = 清', q_which: 'Find the radical', qs_which: 'Pick the radical of a character', q_look: 'Look-alikes', qs_look: '冫 or 氵?', q_sound: 'Guess the sound', qs_sound: 'Use the sound family', q_mix: 'Mixed', qs_mix: '10 questions',
      a_mean: 'What is this radical about?', a_pick: 'Which radical has this meaning?', a_name: 'What is this radical called?', a_fill: 'Which part is missing?', a_which: 'What is the radical of this character?', a_sound: 'How is this character read?', credit: 'Shapes and structure: Make Me a Hanzi / Hanzi Writer (Arphic Public License, LGPL). Dictionaries differ slightly in how they assign radicals.' },
    zh: { guide: '先看这里', guide_s: '偏旁和部首有什么不同，汉字怎么组成', go: '先学这些部首', start: '先学这些部首', start_s: '最常用的 {n} 个，从这里开始', list: '全部部首', list_s: '{n} 张卡片，可按名称、拼音、汉字查找', find: '用部首查字', find_s: '不会读的字也能查，共 {n} 个字', find_n: '点一个你在字里看到的部件。数字是笔画数。', look: '容易混的偏旁', look_s: '冫和氵、礻和衤，共 {n} 组', sound: '声旁家族', sound_s: '青 → 请 清 情 晴，共 {n} 组', sound_n: '这些部件表示**读音**，不表示意思。认识一个，可以猜出很多字的读音。', struct: '汉字结构', struct_s: '左右、上下、包围，共 {n} 种', forms: '会变形的部首', forms_s: '人 → 亻，心 → 忄，火 → 灬', forms_n: '位置不同，写法也不同，意思不变。点一下打开卡片。',
      prac: '练习', prac_s: '意思、名称、补部首、猜读音', th: '按意思分类', pos: '按位置分类', ph: '三点水、shui、清', none: '没有找到', inchar: '“{c}”里的部首',
      man: '人', body: '身体、心情、疾病', act: '动作、说话', nat: '自然', ani: '动物', pla: '植物、食物', pli: '房屋、地方', obj: '物品、衣服、钱', oth: '其他',
      l: '左边（旁）', r: '右边（旁）', t: '上边（头）', b: '下边（底）', o: '包围、位置不定（框）', at: '位置', at_l: '在左边', at_r: '在右边', at_t: '在上边', at_b: '在下边', at_o: '包围或位置不定',
      st: '{n} 画', base: '来自', other: '其他写法', ex: '例字', ex_n: '有颜色的部分就是这个部首。点汉字可以看写法。', all: '含有这个部首的字', card: '看卡片', r_main: '作部首', r_oth: '作其他部件', r_n: '常用字排在前面。', more: '再显示（{n}）',
      q_mean: '表示什么', qs_mean: '看部首，选意思', q_pick: '是哪个部首', qs_pick: '看意思，选部首', q_name: '叫什么', qs_name: '氵 = 三点水', q_fill: '补部首', qs_fill: '▢ + 青 = 清', q_which: '找部首', qs_which: '选出汉字的部首', q_look: '辨一辨', qs_look: '冫还是氵', q_sound: '猜读音', qs_sound: '用声旁猜读音', q_mix: '综合练习', qs_mix: '十道题',
      a_mean: '这个部首和什么有关？', a_pick: '哪个部首表示这个意思？', a_name: '这个部首叫什么？', a_fill: '少了哪一部分？', a_which: '这个字的部首是哪个？', a_sound: '这个字怎么读？', credit: '字形和结构数据：Make Me a Hanzi / Hanzi Writer（Arphic Public License、LGPL）。不同字典的部首归类略有不同。' }
  };
  const t = (k, v = {}) => { let s = (TX[lang()] || TX.my)[k]; for (const x in v) s = s.replace(`{${x}}`, v[x]); return s; };
  const TH = ['man', 'body', 'act', 'nat', 'ani', 'pla', 'pli', 'obj', 'oth'], POS = ['l', 'r', 't', 'b', 'o'], base = '#/tool/radicals';
  const byId = new Map(C.map(c => [c.id, c])), mById = new Map(D.more.map(c => [c.id, c])), any = id => byId.get(id) || mById.get(id);
  const zh = s => `<span class="zh">${esc(s)}</span>`, u = encodeURIComponent, shown = f => f === '⺼' ? '月' : f === '𧾷' ? '足' : f;
  let q = '';

  if (!document.getElementById('bscss')) {
    const el = document.createElement('style'); el.id = 'bscss';
    el.textContent = `
.bsg { display: block; width: 100%; height: 100%; }
.bsg path { fill: var(--hanzi); }
.bsg path.h { fill: var(--c-peach); } .bsg path.o { fill: var(--outline); }
.bsg path.p0 { fill: var(--c-peach); } .bsg path.p1 { fill: var(--c-sky); } .bsg path.p2 { fill: var(--c-mint, var(--good)); }
.bsbig .bhg { display: none; }
.bsi { flex: none; width: 34px; height: 34px; }
.bsrow { display: flex; align-items: center; gap: 14px; }
.bsrow .tx { min-width: 0; flex: 1; }
.bsrow .tx b { display: block; font-size: 15.5px; line-height: 1.6; }
.bsrow .tx .py, .bsrow .tx .zh { display: inline; }
.bsrow .tx .py { color: var(--accent); font-size: 13.5px; font-weight: 600; margin-left: 6px; }
.bsrow .tx .muted { display: block; font-size: 13.5px; line-height: 1.65; }
.bstop { display: flex; align-items: center; gap: 18px; }
.bstop > .bsbig { flex: none; width: 116px; height: 116px; padding: 10px; border: 1px solid var(--line); border-radius: 18px; background: var(--card); cursor: pointer; }
.bstop > div { min-width: 0; flex: 1; }
.bstop .nm { display: flex; align-items: center; gap: 10px; }
.bstop .nm b { display: block; font-size: 21px; line-height: 1.4; color: var(--hanzi); }
.bstop .nm .py { color: var(--accent); font-weight: 600; font-size: 14px; }
.bsm { font-size: 17px; font-weight: 700; line-height: 1.75; margin-top: 6px; }
.bstags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.bstags span, .bstags button { display: inline-flex; align-items: center; gap: 6px; padding: 3px 11px; border: 0; border-radius: 99px; font: inherit; font-size: 13px; line-height: 1.7; background: var(--soft); color: var(--ink); }
.bstags i { width: 20px; height: 20px; }
.bsc > p { margin: 12px 0 0; line-height: 1.9; }
.bsx { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 8px; margin-top: 10px; }
.bsx a { display: flex; flex-direction: column; align-items: center; padding: 9px 4px 8px; border-radius: 14px; border: 1px solid var(--line); background: var(--card); color: var(--ink); text-decoration: none; text-align: center; min-width: 0; }
.bsx i { width: 54px; height: 54px; }
.bsx .py { color: var(--accent); font-weight: 600; font-size: 14px; }
.bsx small { font-size: 12.5px; line-height: 1.6; }
.bsk { display: grid; grid-template-columns: repeat(auto-fill, minmax(42px, 1fr)); gap: 6px; margin-top: 8px; }
.bsk a { display: grid; place-items: center; height: 42px; border-radius: 10px; border: 1px solid var(--line); background: var(--card); }
.bsk a i { width: 25px; height: 25px; }
.bsl { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.bsl.n3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.bsl > div { padding: 10px 6px; border-radius: 14px; background: var(--soft); text-align: center; min-width: 0; }
.bsl > div > a { display: block; color: var(--ink); text-decoration: none; }
.bsl .f { display: block; width: 40px; height: 40px; margin: 0 auto 4px; }
.bsl b { display: block; font-size: 14px; line-height: 1.5; } .bsl small { display: block; font-size: 12.5px; line-height: 1.6; color: var(--muted); }
.bsl .e { display: flex; justify-content: center; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.bsl .e a { width: 64px; color: var(--ink); text-decoration: none; } .bsl .e i { display: block; width: 40px; height: 40px; margin: 0 auto; }
.bsl .e .py { font-size: 12.5px; color: var(--accent); display: block; }
.bsf { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; margin-top: 12px; }
.bsf a { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 8px; border-radius: 14px; border: 1px solid var(--line); background: var(--card); text-decoration: none; color: var(--muted); }
.bsf i { width: 32px; height: 32px; }
.bss { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-top: 1px dashed var(--line); color: var(--ink); text-decoration: none; }
.bss:first-child { border-top: 0; }
.bss b.zh { font-size: 27px; color: var(--hanzi); flex: none; width: 34px; }
.bss .py { color: var(--accent); font-weight: 700; flex: none; min-width: 58px; }
.bss .x { min-width: 0; flex: 1; font-size: 14px; line-height: 1.65; }
.bss .x small { display: block; font-size: 12.5px; color: var(--muted); }
.bso { display: block; width: 52px; height: 52px; margin: 0 auto; }
.bsq { font-size: 20px; font-weight: 700; line-height: 1.7; }
.bscr { margin-top: 18px; text-align: center; font-size: 12px; line-height: 1.8; }

`;
    document.head.appendChild(el);
  }
  // strokes: d = 'path|path…', cls(i) = class of stroke i (null = leave it out), vb = [x, y, size]
  const svg = (d, cls, vb) => `<svg class="bsg" viewBox="${vb ? `${vb[0]} ${vb[1]} ${vb[2]} ${vb[2]}` : '0 0 1024 1024'}" aria-hidden="true"><g transform="translate(0,900) scale(1,-1)">${d.split('|').map((p, i) => { const k = cls ? cls(i) : ''; return k === null ? '' : `<path d="${p}"${k ? ` class="${k}"` : ''}/>`; }).join('')}</g></svg>`;
  const glyph = f => { const s = D.shape[f] || D.shape[any(f)?.f[0]]; return s ? svg(s[0], null, s[2]) : zh(shown(f)); };
  const mark = (d, hi) => svg(d, i => hi.includes(i) ? 'h' : ''), hole = (d, hi) => svg(d, i => hi.includes(i) ? null : '');
  const chHref = c => '#/tool/strokes/c-' + u(c);
  const sound = py => { const s = plain(py); return s[1] ? snd(py) : ''; };
  const row = c => `<a class="card row-link" href="${base}/c-${u(c.id)}"><div class="bsrow" style="flex:1;min-width:0"><i class="bsi">${glyph(c.f[0])}</i><div class="tx"><b>${esc(c.m)}</b><span class="muted">${zh(c.nm)}<span class="py">${esc(c.npy)}</span></span></div></div>${go_}</a>`;
  const page = (title, back, body, right) => { $app.innerHTML = header(title, back, right) + body; };
  const note = s => `<p class="muted pynote">${pyF(s)}</p>`, sec = (s, c) => `<div class="section-t cysec">${s}${c != null ? ` <span class="muted">· ${n(c)}</span>` : ''}</div>`;
  const tile = (h, s, k) => `<a class="card cytile" href="${base}/${h}"><span>${s}</span><b>${n(k)}</b></a>`;
  const later = (srcs, ok, fail) => { const h = location.hash; Promise.all(srcs.map(load)).then(() => { if (location.hash === h) ok(); }, () => { if (location.hash === h) fail(); }); };
  const shard = i => `data/bushou-s${i}.js`, S = i => (window.BUSHOU_S || {})[i];

  function index(T) {
    page(toolName(T), '#/explore', `
      ${toolRow(T, 'guide', 'menu_book', t('guide'), t('guide_s'))}
      ${toolRow(T, 'start', 'flag', t('start'), t('start_s', { n: n(C.filter(c => c.lv === 1).length) }))}
      ${toolRow(T, 'list', 'view_list', t('list'), t('list_s', { n: n(C.length) }))}
      ${toolRow(T, 'find', 'search', t('find'), t('find_s', { n: n(PY.size.toLocaleString('en')) }))}
      ${toolRow(T, 'practice', 'quiz', t('prac'), t('prac_s'))}
      ${sec(t('th'))}<div class="cytiles">${TH.map(k => tile('t-' + k, t(k), C.filter(c => c.th === k).length)).join('')}</div>
      ${sec(t('pos'))}<div class="cytiles">${POS.map(k => tile('p-' + k, pyF(t(k)), C.filter(c => c.pos === k).length)).join('')}</div>
      <div style="height:10px"></div>
      ${toolRow(T, 'look', 'compare_arrows', t('look'), t('look_s', { n: n(D.look.length) }))}
      ${toolRow(T, 'sound', 'graphic_eq', t('sound'), t('sound_s', { n: n(D.fam.length) }))}
      ${toolRow(T, 'forms', 'transform', t('forms'), t('forms_s'))}
      ${toolRow(T, 'struct', 'grid_view', t('struct'), t('struct_s', { n: n(D.struct.length) }))}
      <div class="muted bscr">${t('credit')}</div>`);
  }
  const inChar = c => Object.keys(D.find).filter(k => D.find[k][0].includes(c)).concat(Object.keys(D.find).filter(k => D.find[k][1].includes(c)));
  const lite = k => { const c = byId.get(k); if (c) return row(c); const m = mById.get(k); return `<a class="card row-link" href="${base}/r-${u(k)}"><div class="bsrow" style="flex:1;min-width:0"><i class="bsi">${glyph(k)}</i><div class="tx"><b>${esc(m.m)}</b><span class="muted"><span class="py" style="margin:0">${esc(m.py)}</span></span></div></div>${go_}</a>`; };
  function list() {
    page(pyF(t('list')), base, `<div class="searchbox sysearch">${I('search')}<input class="search" id="bsq" placeholder="${t('ph')}" autocomplete="off"></div><div id="bshit"></div><div id="bsall">${TH.map(k => { const L = C.filter(c => c.th === k); return sec(t(k), L.length) + L.map(row).join(''); }).join('')}</div>`);
    const el = document.getElementById('bsq'), hit = document.getElementById('bshit'), all = document.getElementById('bsall');
    const pp = s => plain(s)[0].toLowerCase().replace(/[^a-zü]/g, '');
    const run = () => {
      const v = el.value.trim(), pv = v.toLowerCase().replace(/[\s'’-]/g, ''); q = el.value; all.hidden = !!v; if (!v) { hit.innerHTML = ''; return; }
      const py = /^[a-zü]+$/.test(pv), L = C.filter(c => c.nm.includes(v) || c.b === v || c.f.includes(v) || c.f.map(shown).includes(v) || c.m.includes(v) || (py && (pp(c.bpy) === pv || pp(c.npy).startsWith(pv))));
      const M = D.more.filter(c => c.f.includes(v) || c.m.includes(v) || (py && pp(c.py) === pv));
      const chars = [...new Set(v)].filter(c => PY.has(c)).slice(0, 4);
      hit.innerHTML = (L.length || M.length ? L.map(row).join('') + M.map(c => lite(c.id)).join('') : '') + chars.map(c => { const K = inChar(c); return K.length ? sec(pyF(t('inchar', { c }))) + K.map(lite).join('') : ''; }).join('') || `<div class="muted center" style="padding:24px 0">${t('none')}</div>`;
    };
    el.value = q; el.addEventListener('input', run); if (q) run();
  }
  function find() {
    const by = {}; [...C, ...D.more].forEach(c => { if (c.id === '阝r') return; (by[c.n] = by[c.n] || []).push(c); });
    page(pyF(t('find')), base, note(t('find_n')) + Object.keys(by).map(Number).sort((a, b) => a - b).map(k => sec(t('st', { n: n(k) })) + `<div class="bsk">${by[k].map(c => `<a href="${base}/r-${u(c.id)}" aria-label="${esc(shown(c.f[0]))}"><i>${glyph(c.f[0])}</i></a>`).join('')}</div>`).join(''));
  }
  function result(id) {
    const c = any(id), G = id[0] === '阝' ? ['阝l', '阝r'] : id[0] === '月' ? ['月r', '月'] : [id];
    const cell = x => `<a href="${chHref(x)}"><span class="py">${esc(PY.get(x) || '')}</span><b class="zh">${x}</b></a>`;
    const box = (s, k) => { const L = [...s]; return `<div class="bhres">${L.slice(0, 80).map(cell).join('')}</div>${L.length > 80 ? `<button class="btn ghost block" style="margin-top:10px" data-bsm="${k}">${t('more', { n: n(L.length - 80) })}</button>` : ''}`; };
    page(`<span class="zh">${esc(shown(c.f[0]))}</span>`, base + '/find', G.map(g => { const x = any(g), [m, o] = D.find[g]; return `
      ${byId.has(g) ? `<div style="height:8px"></div>${row(x)}` : `<div class="card bhrow"><div class="bsrow"><i class="bsi">${glyph(g)}</i><div class="tx"><b>${esc(x.m)}</b><span class="muted">${esc(x.py)} · ${t('st', { n: n(x.n) })}</span></div></div></div>`}
      ${m ? sec(pyF(t('r_main')), [...m].length) + box(m, g + '0') : ''}${o ? sec(t('r_oth'), [...o].length) + box(o, g + '1') : ''}`; }).join('') + `<p class="muted pynote" style="margin-top:14px">${t('r_n')}</p>`);
    $app.querySelectorAll('[data-bsm]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.bsm; b.previousElementSibling.insertAdjacentHTML('beforeend', [...D.find[k.slice(0, -1)][+k.slice(-1)]].slice(80).map(cell).join('')); b.remove(); }));
  }
  function card(c) {
    const i = C.indexOf(c), all = D.find[c.id], k = [...all[0]].length + [...all[1]].length, others = c.f.slice(1).filter(f => f !== c.b && !(c.id === '月r'));
    const nav = (y, d) => y ? `<button class="btn ghost" style="flex:1;min-width:0" data-act="cygo" data-h="/tool/radicals/c-${u(y.id)}">${d < 0 ? I('chevron_left') : ''}<span class="pynav zh">${esc(y.nm)}</span>${d > 0 ? I('chevron_right') : ''}</button>` : '<span style="flex:1"></span>';
    const draw = () => {
      const s = S(c.s);
      page(zh(c.nm), `${base}/t-${c.th}`, `
        <div class="cytopinfo muted">${n(i + 1)} / ${n(C.length)}</div>
        <div class="card bhrow bsc"><div class="bstop"><button class="bsbig" id="bsbig" aria-label="${t0('bh_run')}">${glyph(c.f[0])}</button>
          <div><div class="nm">${spk(c.nm, I('volume_up'))}<div><b class="zh">${esc(c.nm)}</b><span class="py">${esc(c.npy)}</span></div></div><div class="bsm">${esc(c.m)}</div></div></div>
          <div class="bstags"><span>${t('st', { n: n(c.n) })}</span><span>${t('at_' + c.pos)}</span><span>${t('base')} <i>${glyph(c.b)}</i> ${esc(c.bpy)}</span>${others.length ? `<span>${t('other')} ${others.map(f => `<i>${glyph(f)}</i>`).join('')}</span>` : ''}</div>
          <p>${pyF(c.d)}</p>${c.tip ? `<div class="tip">${I('lightbulb')}<div>${pyF(c.tip)}</div></div>` : ''}</div>
        ${sec(t('ex'))}${note(t('ex_n'))}
        <div class="bsx">${c.ex.map(([x, py, m, hi]) => `<a href="${chHref(x)}"><i>${s ? mark(s[x], hi) : `<b class="zh" style="font-size:42px;line-height:54px;font-style:normal">${x}</b>`}</i><span class="py">${esc(py)}</span><small>${pyF(m)}</small></a>`).join('')}</div>
        <a class="btn block" style="margin-top:14px" href="${base}/r-${u(c.id)}">${pyF(t('all'))} (${n(k)})</a>
        <div style="display:flex;gap:10px;margin-top:10px">${nav(C[i - 1], -1)}${nav(C[i + 1], 1)}</div>`, mkBtn('radicals', 'c-' + c.id, c.f[0] + ' ' + c.nm, c.npy, c.m));
      const b = document.getElementById('bsbig');
      b.addEventListener('click', () => { const d = D.shape[c.f[0]]; play(b, { s: d[0].split('|'), m: d[1].split('|').map(l => l.split(',').map(p => p.split(' ').map(Number))) }); b.querySelector('svg').setAttribute('viewBox', `${d[2][0]} ${d[2][1]} ${d[2][2]} ${d[2][2]}`); });
    };
    draw(); if (!S(c.s)) later([shard(c.s)], () => { const y = window.scrollY; draw(); window.scrollTo(0, y); }, () => {});
  }
  function look(T) {
    page(pyF(t('look')), base, D.look.map(([tip, L]) => `<div class="card bhrow"><div class="bsl n${L.length}">${L.map(([f, nm, m, id, ex]) => `<div><a href="${base}/c-${u(id)}"><i class="f">${glyph(f)}</i><b class="zh">${esc(nm)}</b><small>${esc(m)}</small></a><div class="e">${ex.map(([x, py, em, hi]) => `<a href="${chHref(x)}"><i>${mark(D.ch[x], hi)}</i><span class="py">${esc(py)}</span><small>${esc(em)}</small></a>`).join('')}</div></div>`).join('')}</div><div class="tip">${I('lightbulb')}<div>${pyF(tip)}</div></div></div>`).join('') + `<a class="btn block" style="margin-top:14px" href="${base}/q-look">${I('quiz')} ${t0('py_do')}</a>`);
  }
  const famRow = f => `<a class="card row-link" href="${base}/s-${u(f.z)}"><div class="bsrow" style="flex:1;min-width:0"><b class="zh cyhz" style="font-size:29px;color:var(--c-peach)">${f.z}</b><div class="tx"><b style="color:var(--accent)">${esc(f.py)}</b><span class="muted zh" style="font-size:17px">${f.w.map(w => w[0]).join(' ')}</span></div></div>${go_}</a>`;
  function family(f) {
    const i = D.fam.indexOf(f), nav = (y, d) => y ? `<button class="btn ghost" style="flex:1" data-act="cygo" data-h="/tool/radicals/s-${u(y.z)}">${d < 0 ? I('chevron_left') : ''}<span class="zh">${y.z}</span>${d > 0 ? I('chevron_right') : ''}</button>` : '<span style="flex:1"></span>';
    page(pyF(t('sound')), base + '/sound', `<div class="cytopinfo muted">${n(i + 1)} / ${n(D.fam.length)}</div>
      <div class="card bhrow bsc"><div class="bsrow">${sound(f.py)}<b class="zh" style="font-size:46px;line-height:1.2;color:var(--c-peach)">${f.z}</b><div class="tx"><b style="color:var(--accent);font-size:20px">${esc(f.py)}</b></div></div><p>${pyF(f.m)}</p></div>
      <div class="card bhrow">${f.w.map(([x, py, m, r]) => { const c = any(r); return `<div class="bss">${sound(py)}<a class="bss" style="border:0;padding:0;flex:1;min-width:0" href="${chHref(x)}"><b class="zh">${x}</b><span class="py">${esc(py)}</span><span class="x">${pyF(m)}${c && r !== f.z ? `<small>${zh(shown(c.f[0]))} ${esc(c.m)} + ${zh(f.z)}</small>` : ''}</span></a></div>`; }).join('')}</div>
      <div style="display:flex;gap:10px;margin-top:14px">${nav(D.fam[i - 1], -1)}${nav(D.fam[i + 1], 1)}</div>`);
  }
  function struct() {
    page(t('struct'), base, D.struct.map(([z, py, m, d, ex]) => `<div class="card bhrow"><div class="bhr-h">${spk(z, I('volume_up'))}<div><b class="zh">${esc(z)}</b><span class="py">${esc(py)}</span><div class="muted">${esc(m)}</div></div></div><p>${pyF(d)}</p><div class="bsx" style="grid-template-columns:repeat(auto-fill,minmax(74px,1fr))">${ex.map(([c, p, k]) => `<a href="${chHref(c)}"><i>${svg(D.ch[c], j => z === '独体字' ? '' : 'p' + k[j])}</i><span class="py">${esc(p)}</span></a>`).join('')}</div></div>`).join(''));
  }
  function forms() {
    const L = C.filter(c => !['月r', '匚', '夂', '彐'].includes(c.id) && (c.f.length > 1 || (c.b !== c.f[0] && [...'艹辶阝疒囗'].includes(c.f[0]))));
    page(pyF(t('forms')), base, note(t('forms_n')) + `<div class="bsf">${L.map(c => { const F = c.f.filter(f => f !== c.b); return `<a href="${base}/c-${u(c.id)}"><i>${glyph(c.b)}</i>${I('arrow_forward')}${F.map(f => `<i>${glyph(f)}</i>`).join('')}</a>`; }).join('')}</div>`);
  }

  /* practice */
  const QT = [['mean', 'help'], ['pick', 'touch_app'], ['fill', 'extension'], ['which', 'search'], ['name', 'label'], ['look', 'compare_arrows'], ['sound', 'graphic_eq'], ['mix', 'shuffle']];
  const MIX = ['mean', 'fill', 'pick', 'which', 'look', 'sound', 'fill', 'name', 'mean', 'sound'];
  const solo = C.filter(c => c.lv < 3 && !/^[阝月亠]/.test(c.id)), L1 = C.filter(c => c.lv === 1);
  const keys = c => c.m.replace(/\(.*?\)/g, '').split('၊').map(s => s.trim()).filter(Boolean);
  const alike = (a, b) => keys(a).some(x => keys(b).some(y => x.includes(y) || y.includes(x))) || a.b === b.b || shown(a.f[0]) === shown(b.f[0]);
  // three wrong cards: none close in meaning to the answer or to each other
  const wrong = (c, pool, no = () => false) => { const out = []; for (const y of shuf(pool)) { if (out.length > 2) break; if (y === c || alike(y, c) || no(y) || out.some(z => alike(z, y))) continue; out.push(y); } return out; };
  const opt = c => `<span class="bso">${glyph(c.f[0])}</span>`;
  const after = c => `<div class="bsrow" style="margin-top:8px"><i class="bsi">${glyph(c.f[0])}</i><div class="tx"><b>${esc(c.m)}</b><span class="muted">${zh(c.nm)}<span class="py">${esc(c.npy)}</span></span></div></div>`;
  const word = (py, m) => `<div class="bsq">${pyF(m)}</div><div class="py">${esc(py)}</div>`;
  const NEAR = new Set(['攵', '夂', '欠', '𧾷', '走', '辶', '廴', '彳']); // “walk” and “hand” families share meanings even when the wording differs
  const base2 = s => plain(s)[0], fin = s => base2(s).replace(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])/, '');
  const FQ = D.fam.map(f => ({ f, w: f.w.filter(e => fin(e[1]) === fin(f.py)) })).filter(x => x.w.length > 2);
  const Q = {
    mean() { const c = rand(solo); return { id: 'm' + c.id, q: t('a_mean'), svg: glyph(c.f[0]), opts: shuf([c, ...wrong(c, solo, y => NEAR.has(y.id) && NEAR.has(c.id))]).map(y => ({ x: esc(y.m), ok: y === c })), after: after(c), xp: pyF(c.d) }; },
    pick() { const c = rand(solo); return { id: 'p' + c.id, q: `<div class="bsq">“${esc(c.m)}”</div>${pyF(t('a_pick'))}`, opts: shuf([c, ...wrong(c, solo, y => NEAR.has(y.id) && NEAR.has(c.id))]).map(y => ({ x: opt(y), ok: y === c })), after: after(c), xp: pyF(c.d) }; },
    name() { const c = rand(solo), L = wrong(c, solo, y => y.nm === c.nm); return { id: 'n' + c.id, q: pyF(t('a_name')), svg: glyph(c.f[0]), opts: shuf([c, ...L]).map(y => ({ x: `${zh(y.nm)}<br><small class="py">${esc(y.npy)}</small>`, ok: y === c })), after: after(c) }; },
    fill() { const c = rand(L1), e = rand(c.ex.filter(x => x[3].length < S(c.s)[x[0]].split('|').length)), d = S(c.s)[e[0]], has = inChar(e[0]); return { id: 'f' + e[0], q: word(e[1], e[2]) + t('a_fill'), svg: hole(d, e[3]), opts: shuf([c, ...wrong(c, L1, y => has.includes(y.id))]).map(y => ({ x: opt(y), ok: y === c })), after: `<div class="bsrow" style="margin-top:8px"><i class="bsi" style="width:60px;height:60px">${mark(d, e[3])}</i><div class="tx"><b>${esc(c.m)}</b><span class="muted">${zh(c.nm)}<span class="py">${esc(c.npy)}</span></span></div></div>` }; },
    which() { const P = solo.filter(c => c.lv === 1), c = rand(P), e = rand(c.ex.filter(x => D.find[c.id][0].includes(x[0]) && x[0] !== c.b)), has = inChar(e[0]); return { id: 'w' + e[0], q: `<div class="lxqw zh" style="font-size:54px;line-height:1.3;color:var(--hanzi)">${e[0]}</div><div class="py">${esc(e[1])}</div><div class="muted">${pyF(e[2])}</div>${pyF(t('a_which'))}`, opts: shuf([c, ...wrong(c, solo, y => has.includes(y.id))]).map(y => ({ x: opt(y), ok: y === c })), after: after(c) }; },
    look() { const G = rand(D.look.filter(g => new Set(g[1].map(x => x[0])).size === g[1].length)), a = rand(G[1]), e = rand(a[4]); return { id: 'l' + e[0], q: word(e[1], e[2]) + t('a_fill'), svg: hole(D.ch[e[0]], e[3]), opts: shuf(G[1].map(x => ({ x: `<span class="bso">${glyph(x[0])}</span>`, ok: x === a }))), after: `<div class="bsrow" style="margin-top:8px"><i class="bsi" style="width:60px;height:60px">${mark(D.ch[e[0]], e[3])}</i><div class="tx"><b>${esc(a[2])}</b><span class="muted">${zh(a[1])}</span></div></div>`, xp: pyF(G[0]) }; },
    sound() {
      const g = rand(FQ), [e, ...rest] = shuf(g.w), used = new Set(g.f.w.map(x => base2(x[1])).concat(base2(g.f.py))), out = [];
      for (const x of shuf(FQ)) { if (out.length > 2) break; const y = rand(x.w), b = base2(y[1]); if (used.has(b) || fin(y[1]) === fin(e[1])) continue; used.add(b); out.push(y); }
      return { id: 's' + e[0], q: `<div class="muted">${rest.slice(0, 2).map(x => `${zh(x[0])} ${esc(x[1])}`).join(' · ')}</div><div class="zh" style="font-size:54px;line-height:1.3;font-weight:700;color:var(--hanzi)">${e[0]}</div><div class="muted">${pyF(e[2])}</div>${t('a_sound')}`, opts: shuf([e, ...out]).map(y => ({ x: `<b class="py">${esc(y[1])}</b>`, ok: y === e })), after: `<div class="bsrow" style="margin-top:8px">${sound(e[1])}<div class="tx"><b><span class="zh">${e[0]}</span> ${esc(e[1])}</b><span class="muted">${zh('声旁')} ${zh(g.f.z)} (${esc(g.f.py)})</span></div></div>`, xp: pyF(g.f.m) };
    }
  };

  return function (T, k) {
    if (/^q-/.test(k)) {
      const y = k.slice(2); if (!QT.some(x => x[0] === y)) return goReplace('/tool/' + T.id);
      const start = () => tqStart(T, k, pyF(t('q_' + y)), '部', i => Q[y === 'mix' ? MIX[i] : y]());
      const need = y === 'fill' || y === 'mix' ? [...new Set(L1.map(c => c.s))].filter(i => !S(i)) : [];
      if (!need.length) return start();
      const h = header(pyF(t('q_' + y)), base + '/practice'); $app.innerHTML = `${h}<div class="lvload"><div class="spin"></div><span class="muted">${t0('ld_loading')}</span></div>`;
      return later(need.map(shard), start, () => { $app.innerHTML = `${h}<div class="lvload"><span class="muted">${t0('ld_fail')}</span><button class="btn" data-act="ldretry">${t0('ld_retry')}</button></div>`; });
    }
    tqReset(); if (k !== 'list' && !/^[cr]-/.test(k)) q = '';
    let v = ''; try { v = decodeURIComponent(k.slice(2)); } catch (e) { /* bad link */ }
    if (!k) return index(T);
    if (k === 'guide') return toolGuide(T, t('guide'), D.guide, 'start', pyF(t('go')));
    if (k === 'start') return page(pyF(t('start')), base, TH.map(x => { const L = L1.filter(c => c.th === x); return L.length ? sec(t(x), L.length) + L.map(row).join('') : ''; }).join(''));
    if (k === 'list') return list();
    if (k === 'find') return find();
    if (k === 'look') return look(T);
    if (k === 'sound') return page(pyF(t('sound')), base, note(t('sound_n')) + D.fam.map(famRow).join('') + `<a class="btn block" style="margin-top:14px" href="${base}/q-sound">${I('quiz')} ${t0('py_do')}</a>`);
    if (k === 'struct') return struct();
    if (k === 'forms') return forms();
    if (k === 'practice') return page(t('prac'), base, QT.map(([y, ic]) => toolRow(T, 'q-' + y, ic, t('q_' + y), t('qs_' + y))).join(''));
    if (/^t-/.test(k) && TH.includes(v)) return page(t(v), base, C.filter(c => c.th === v).map(row).join(''));
    if (/^p-/.test(k) && POS.includes(v)) return page(pyF(t(v)), base, C.filter(c => c.pos === v).map(row).join(''));
    if (/^c-/.test(k) && byId.has(v)) return card(byId.get(v));
    if (/^r-/.test(k) && any(v)) return result(v);
    if (/^s-/.test(k)) { const f = D.fam.find(x => x.z === v); if (f) return family(f); }
    goReplace('/tool/' + T.id);
  };
};
