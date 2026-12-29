/* Tools › 近义词·反义词: the pages. Kept out of app.js (loaded with data/jinfan.js on first open); app.js only passes its helpers in — see jfPage there.
   Words and texts: data/jinfan.js, built by tools/jinfan/build.py. Routes: #/tool/jinfan/ guide | list | practice | multi | cant | csyn | idi | x-<axis> | t-<topic> | s-<words> | a-<pair> | q-<type> */
window.JF_UI = function (A) {
  const { $app, header, mkBtn, toolName, toolRow, toolGuide, toolLoad, spk, syEx, pyF, I, esc, n, go_, goReplace, tqStart, tqReset, shuf, rand, plain, lang } = A;
  const D = window.HSK_JINFAN;
  const TX = {
    my: { guide: '近义词၊ 反义词 ဆိုတာ ဘာလဲ', guide_s: 'ဘယ်လိုကွာလဲ၊ ဘယ်လိုရွေးမလဲ — အရင်ဖတ်ပါ', go: '近义词 တွေ စကြည့်မယ်', all: 'စကားလုံးရှာ', all_s: '近义词 {s} စု · 反义词 {a} တွဲ — HSK အဆင့်အလိုက်', find: '高兴၊ gaoxing၊ ပျော်', none: 'မတွေ့ပါ', other: 'အခြား', prac: 'လေ့ကျင့်ခန်း', prac_s: 'ဆန့်ကျင်ဘက်ရှာ၊ ကွက်လပ်ဖြည့်၊ မှန်တဲ့စကားလုံးရွေး', syn: '近义词 — အဓိပ္ပာယ်ဆင်တူ', syn_n: 'ဘာကွာလဲ ဆိုတဲ့အချက်အလိုက် ခွဲထားတယ်', ant: '反义词 — ဆန့်ကျင်ဘက်', more: 'စာလုံးကနေ မှတ်မယ်',
      x_gram: 'ဝါကျထဲ ထားပုံ', x_focus: 'အဓိကဆိုလိုချက်', x_deg: 'ပြင်းအား', x_obj: 'ဘာအတွက် သုံးလဲ', x_coll: 'တွဲသုံးတဲ့ စကားလုံး', x_emo: 'အကောင်း/အဆိုး လေသံ', x_style: 'အပြော/အရေး',
      t_form: 'အရွယ်၊ ပုံသဏ္ဌာန်', t_qual: 'အရည်အသွေး၊ အခြေအနေ', t_pos: 'နေရာ၊ ဦးတည်ရာ', t_time: 'အချိန်', t_act: 'လုပ်ရပ်', t_mind: 'ခံစားချက်၊ သဘောထား', t_char: 'လူ့စရိုက်', t_life: 'အလုပ်၊ ငွေ၊ ဘဝ',
      multi: 'စာလုံးတစ်လုံး၊ ဆန့်ကျင်ဘက်အများ', multi_s: '老 ရဲ့ ဆန့်ကျင်ဘက်က 年轻၊ 新၊ 嫩 — ဘာနဲ့တွဲလဲ ကြည့်ရ', cant: 'ဆန့်ကျင်ဘက် ၂ လုံးပေါင်း စကားလုံး', cant_s: '东 + 西 = 东西 (ပစ္စည်း)', csyn: 'ဆင်တူ ၂ လုံးပေါင်း စကားလုံး', csyn_s: 'တစ်လုံးသိရင် ကျန်တစ်လုံးကို မှန်းလို့ရ — 寒冷', csyn_n: 'တရုတ်စကားလုံး အများကြီးက အဓိပ္ပာယ်တူတဲ့ စာလုံးနှစ်လုံးကို ပေါင်းထားတာပါ။ သိပြီးသားတစ်လုံးကနေ မသိသေးတဲ့တစ်လုံးကို မှန်းနိုင်တယ်။', cant_n: 'ဆန့်ကျင်ဘက်နှစ်လုံး ပေါင်းလိုက်ရင် အဓိပ္ပာယ်အသစ် ဖြစ်သွားတတ်တယ်။ 左右 က “ဘယ်ညာ” မဟုတ်ဘဲ “လောက်” ဖြစ်သွားသလိုမျိုးပါ။', multi_n: 'အရှေ့အနောက်က စကားလုံးကို ကြည့်ပြီး ဆန့်ကျင်ဘက် ရွေးပါ။', idi: '成语 အတွဲများ', idi_s: 'ဆင်တူ 成语 နဲ့ ဆန့်ကျင်ဘက် 成语', idi_n: 'နှိပ်ရင် 成语 ကတ်ကို ဖွင့်ပေးမယ်။', idi_a: 'ဆန့်ကျင်ဘက်', idi_ss: 'ဆင်တူ',
      diff: 'ဘာကွာလဲ', same: 'ဘယ်ဟာသုံးသုံး ရတဲ့ဝါကျ', key: 'ခွဲနည်း', wrong: 'မှားတတ်တာ', ex: 'ဥပမာ', seeant: 'ဆန့်ကျင်ဘက်', seesyn: 'ဆင်တူ စကားလုံးနဲ့ ကွာခြားချက်', alsoant: 'တခြား ဆန့်ကျင်ဘက်', do: 'ဒီအုပ်စု လေ့ကျင့်မယ်',
      q_ant: 'ဆန့်ကျင်ဘက် ရှာ', qs_ant: '大 ↔ ? ', q_fill: 'ဆန့်ကျင်ဘက် ဖြည့်', qs_fill: 'ဝါကျထဲက ကွက်လပ်ကို ဖြည့်', q_syn: 'ဆင်တူ ရှာ', qs_syn: 'အဓိပ္ပာယ် အနီးစပ်ဆုံး စကားလုံးကို ရွေး', q_pick: 'ဘယ်စကားလုံး သုံးမလဲ', qs_pick: 'ဆင်တူတဲ့ထဲက ဝါကျနဲ့ အကိုက်ဆုံးကို ရွေး (选词填空)', q_fix: 'မှန်တဲ့ဝါကျ', qs_fix: 'မြန်မာကျောင်းသား မှားတတ်တာတွေ', q_mix: 'အားလုံးရော', qs_mix: '၁၀ ပုဒ်',
      a_ant: 'ဆန့်ကျင်ဘက် စကားလုံးက ဘယ်ဟာလဲ', a_syn: 'အဓိပ္ပာယ် အနီးစပ်ဆုံးက ဘယ်ဟာလဲ', a_pick: 'အကိုက်ဆုံး စကားလုံးကို ရွေးပါ', a_fix: 'ဘယ်ဝါကျက မှန်လဲ' },
    en: { guide: 'What are 近义词 and 反义词?', guide_s: 'How they differ and how to choose — read first', go: 'See the 近义词', all: 'Find a word', all_s: '{s} near-synonym sets · {a} opposites, by HSK level', find: '高兴, gaoxing, ပျော်', none: 'Nothing found', other: 'Other', prac: 'Practice', prac_s: 'Find the opposite, fill in, pick the right word', syn: '近义词 — similar words', syn_n: 'Grouped by what makes them different', ant: '反义词 — opposites', more: 'Learn from the characters',
      x_gram: 'Position in the sentence', x_focus: 'Main point', x_deg: 'Strength', x_obj: 'Used for what', x_coll: 'Words they go with', x_emo: 'Good or bad tone', x_style: 'Spoken or written',
      t_form: 'Size and shape', t_qual: 'Quality and state', t_pos: 'Place and direction', t_time: 'Time', t_act: 'Actions', t_mind: 'Feelings and attitude', t_char: 'Character', t_life: 'Work, money, life',
      multi: 'One character, several opposites', multi_s: 'The opposite of 老 can be 年轻, 新 or 嫩', cant: 'Words made of two opposites', cant_s: '东 + 西 = 东西 (thing)', csyn: 'Words made of two similar characters', csyn_s: 'Know one half, guess the other — 寒冷', csyn_n: 'Many Chinese words join two characters with the same meaning, so the half you know explains the half you don’t.', cant_n: 'Two opposites together often make a new meaning: 左右 is not “left and right” but “about”.', multi_n: 'Look at the neighbouring word, then choose the opposite.', idi: 'Idiom pairs', idi_s: 'Similar and opposite 成语', idi_n: 'Tap one to open its card.', idi_a: 'Opposite', idi_ss: 'Similar',
      diff: 'The difference', same: 'Either word works', key: 'How to tell', wrong: 'Common mistake', ex: 'Examples', seeant: 'Opposites', seesyn: 'Compared with similar words', alsoant: 'Other opposites', do: 'Practise',
      q_ant: 'Find the opposite', qs_ant: '大 ↔ ?', q_fill: 'Fill in the opposite', qs_fill: 'Complete the sentence', q_syn: 'Find the similar word', qs_syn: 'Pick the closest meaning', q_pick: 'Which word fits?', qs_pick: 'Choose between similar words', q_fix: 'Correct sentence', qs_fix: 'Mistakes Burmese speakers often make', q_mix: 'Mixed', qs_mix: '10 questions',
      a_ant: 'Which is the opposite?', a_syn: 'Which is closest in meaning?', a_pick: 'Choose the best word', a_fix: 'Which sentence is right?' },
    zh: { guide: '什么是近义词、反义词', guide_s: '有什么不同，怎么选', go: '看近义词', all: '查词', all_s: '近义词{s}组，反义词{a}对，按HSK等级排列', find: '查找：高兴、gaoxing', none: '没有找到', other: '其他', prac: '练习', prac_s: '找反义词、填空、选词', syn: '近义词', syn_n: '按不同点分类', ant: '反义词', more: '从汉字学词',
      x_gram: '句中位置', x_focus: '意思重点', x_deg: '程度轻重', x_obj: '使用对象', x_coll: '搭配', x_emo: '感情色彩', x_style: '口语和书面语',
      t_form: '大小、形状', t_qual: '性质、状态', t_pos: '位置、方向', t_time: '时间', t_act: '动作', t_mind: '心情、态度', t_char: '性格', t_life: '工作、钱、生活',
      multi: '一字多反义', multi_s: '“老”的反义词：年轻、新、嫩', cant: '反义字组成的词', cant_s: '东 + 西 = 东西', csyn: '近义字组成的词', csyn_s: '认识一个字，猜另一个字——寒冷', csyn_n: '很多汉语词由两个意思相近的字组成，认识一个就能猜出另一个。', cant_n: '两个反义字放在一起，常常有新的意思，比如“左右”表示大约。', multi_n: '先看搭配，再选反义词。', idi: '成语对对看', idi_s: '近义成语和反义成语', idi_n: '点一下打开成语卡片。', idi_a: '反义', idi_ss: '近义',
      diff: '不同点', same: '两个都可以', key: '怎么区别', wrong: '常见错误', ex: '例句', seeant: '反义词', seesyn: '和近义词比较', alsoant: '其他反义词', do: '做练习',
      q_ant: '找反义词', qs_ant: '大 ↔ ？', q_fill: '反义词填空', qs_fill: '把句子填完整', q_syn: '找近义词', qs_syn: '选意思最近的词', q_pick: '选词填空', qs_pick: '在近义词中选最合适的', q_fix: '选正确的句子', qs_fix: '常见错误', q_mix: '综合练习', qs_mix: '十道题',
      a_ant: '反义词是哪个？', a_syn: '意思最近的是哪个？', a_pick: '选最合适的词', a_fix: '哪句话是对的？' }
  };
  const t = (k, v = {}) => { let s = (TX[lang()] || TX.my)[k]; for (const x in v) s = s.replace(`{${x}}`, v[x]); return s; };
  const AX = [['gram', 'swap_horiz'], ['focus', 'center_focus_strong'], ['deg', 'signal_cellular_alt'], ['obj', 'category'], ['coll', 'link'], ['emo', 'thumbs_up_down'], ['style', 'forum']];
  const TOP = ['form', 'qual', 'pos', 'time', 'act', 'mind', 'char', 'life'];
  const LV = v => v === 7 ? 'HSK 7–9' : v ? 'HSK ' + v : '';
  const base = '#/tool/jinfan', to = (p, x) => `${base}/${p}-${encodeURIComponent(x)}`;
  const zh = s => `<span class="zh">${esc(s)}</span>`;
  const antOf = w => D.ant.filter(x => x.a === w || x.b === w), synOf = w => D.syn.filter(g => g.w.some(x => x.hz === w));
  let q = '';

  if (!document.getElementById('jfcss')) {
    const el = document.createElement('style'); el.id = 'jfcss';
    el.textContent = `
.jft .cytile span { min-width: 0; }
.jfr { display: flex; align-items: baseline; flex-wrap: wrap; gap: 2px 10px; }
.jfr i { font-style: normal; color: var(--muted); font-size: 17px; }
.jfr + .cymy { display: block; margin-top: 2px; }
.jfhero { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 4px 14px; font-size: 30px; font-weight: 700; line-height: 1.4; color: var(--hanzi); text-align: center; }
.jfhero i { font-style: normal; font-size: 20px; color: var(--muted); }
.jfsum { text-align: center; color: var(--muted); font-weight: 600; margin-top: 4px; line-height: 1.8; }
.jftags { display: flex; justify-content: center; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.jfw { margin-top: 12px; }
.jfw-h { display: flex; align-items: center; gap: 12px; }
.jfw-h b.zh { font-size: 26px; line-height: 1.3; color: var(--hanzi); }
.jfw-h .py { display: block; }
.jfw-h .cy-lv { margin-left: auto; white-space: nowrap; }
.jfw > p { margin: 8px 0 0; line-height: 1.85; }
.jfx { padding: 16px 18px; margin-top: 12px; }
.jfx .cy-lb { margin-top: 0; }
.jfx > p { margin: 0; line-height: 1.85; }
.jfx .cy-gx + .muted { margin-top: 6px; line-height: 1.8; }
.jf2 { display: grid; grid-template-columns: minmax(0,1fr) auto minmax(0,1fr); align-items: stretch; gap: 8px; }
.jf2 > button, .jf2 > a { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; min-width: 0; padding: 14px 6px; border: 0; border-radius: 18px; background: var(--soft); color: var(--ink); font: inherit; text-align: center; text-decoration: none; cursor: pointer; }
.jf2 b.zh { font-size: 34px; line-height: 1.35; color: var(--hanzi); }
.jf2.long b.zh { font-size: 27px; }
.jf2 .my { font-size: 14px; line-height: 1.75; color: var(--ink-2); }
.jf2 > .msr { align-self: center; color: var(--accent); font-size: 26px; }
.jf2.sm > button { padding: 9px 6px; }
.jf2.sm b.zh { font-size: 20px; }
.jfm { padding: 16px 18px; }
.jfm-t { display: flex; align-items: baseline; gap: 10px; margin-bottom: 10px; }
.jfm-t b { font-size: 32px; line-height: 1.2; color: var(--hanzi); }
.jfm-r + .jfm-r { margin-top: 12px; }
.jfm-r p { margin: 5px 0 0; text-align: center; font-size: 14px; line-height: 1.75; color: var(--muted); }
.jfsumr { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 6px 10px; margin: 12px 0 0; padding: 10px 12px; border-radius: 14px; background: var(--soft); line-height: 1.7; }
.jfsumr span.zh { font-size: 19px; font-weight: 700; }
.jfid a { min-height: 92px; }
.jfid b.zh { font-size: 19px; }
.jfid { padding: 14px; }
.jfm + .jfm { margin-top: 12px; }
.jf2 .py, .jfw-h .py { color: var(--accent); }
.jfqw { font-size: 40px; font-weight: 700; line-height: 1.4; color: var(--hanzi); }
.jfqs { font-size: 18px; line-height: 1.6; }
`;
    document.head.appendChild(el);
  }

  const synRow = g => `<a class="card row-link cyrow" href="${to('s', g.id)}"><div class="tx"><b class="zh cyhz">${g.w.map(w => esc(w.hz)).join(' · ')}</b><span class="cymy">${esc(g.s)}</span></div>${go_}</a>`;
  const antRow = x => `<a class="card row-link cyrow" href="${to('a', x.id)}"><div class="tx"><div class="jfr"><b class="zh cyhz">${esc(x.a)}</b><i>↔</i><b class="zh cyhz">${esc(x.b)}</b></div><span class="cymy">${esc(x.ma)} ↔ ${esc(x.mb)}</span></div>${go_}</a>`;
  const nav = (L, i, p, lab) => { const b = (x, d) => x ? `<button class="btn ghost" style="flex:1;min-width:0" data-act="cygo" data-h="/tool/jinfan/${p}-${encodeURIComponent(x.id)}">${d < 0 ? I('chevron_left') : ''}<span class="pynav zh">${esc(lab(x))}</span>${d > 0 ? I('chevron_right') : ''}</button>` : '<span style="flex:1"></span>'; return `<div style="display:flex;gap:10px;margin-top:14px">${b(L[i - 1], -1)}${b(L[i + 1], 1)}</div>`; };
  const half = (w, py, m) => `<button data-act="speak" data-text="${esc(w)}" data-who="${esc(py)}"><span class="py">${esc(py)}</span><b class="zh">${esc(w)}</b>${m ? `<span class="my">${esc(m)}</span>` : ''}</button>`;
  const duo = (a, b, cls = '') => `<div class="jf2 ${cls}">${a}${I('sync_alt')}${b}</div>`;

  function index(T) {
    const tile = (h, ic, l, c) => `<a class="card cytile" href="${h}"><span>${l}</span><b>${n(c)}</b></a>`;
    $app.innerHTML = `
      ${header(toolName(T), '#/explore')}
      ${toolRow(T, 'guide', 'menu_book', t('guide'), t('guide_s'))}
      ${toolRow(T, 'list', 'search', t('all'), t('all_s', { s: n(D.syn.length), a: n(D.ant.length) }))}
      ${toolRow(T, 'practice', 'quiz', t('prac'), t('prac_s'))}
      <div class="section-t cysec">${pyF(t('syn'))}</div><p class="muted pynote">${t('syn_n')}</p>
      <div class="cytiles jft">${AX.map(([k, ic]) => tile(to('x', k), ic, t('x_' + k), D.syn.filter(g => g.x === k).length)).join('')}</div>
      <div class="section-t cysec">${pyF(t('ant'))}</div>
      <div class="cytiles jft">${TOP.map(k => tile(to('t', k), '', t('t_' + k), D.ant.filter(x => x.t === k).length)).join('')}</div>
      <div class="section-t cysec">${t('more')}</div>
      ${toolRow(T, 'multi', 'call_split', t('multi'), t('multi_s'))}
      ${toolRow(T, 'cant', 'join_inner', t('cant'), t('cant_s'))}
      ${toolRow(T, 'csyn', 'join_full', t('csyn'), t('csyn_s'))}
      ${toolRow(T, 'idi', 'auto_stories', t('idi'), t('idi_s'))}`;
  }
  function list() {
    $app.innerHTML = `
      ${header(t('all'), base)}
      <div class="searchbox sysearch">${I('search')}<input class="search" id="jfq" placeholder="${t('find')}" autocomplete="off"></div>
      <div id="jfhit"></div>
      <div id="jfl">${[1, 2, 3, 4, 5, 6, 7, 0].map(v => { const s = D.syn.filter(g => g.lv === v), a = D.ant.filter(x => x.lv === v); return s.length + a.length ? `<div class="section-t cysec">${LV(v) || t('other')} <span class="muted">· ${n(s.length + a.length)}</span></div>${s.map(synRow).join('')}${a.map(antRow).join('')}` : ''; }).join('')}</div>`;
    const el = document.getElementById('jfq'), hit = document.getElementById('jfhit'), all = document.getElementById('jfl');
    const pp = s => plain(s)[0].toLowerCase().replace(/[\s'’-]/g, '');
    const run = () => {
      const v = el.value.trim().toLowerCase(), pv = v.replace(/[\s'’-]/g, ''), py = /^[a-zü]+$/.test(pv); q = el.value; all.hidden = !!v; if (!v) { hit.innerHTML = ''; return; }
      const ok = (hz, p, m) => hz.includes(v) || (m || '').includes(v) || (py && pp(p).startsWith(pv));
      const s = D.syn.filter(g => g.s.includes(v) || g.w.some(w => ok(w.hz, w.py))), a = D.ant.filter(x => ok(x.a, x.pa, x.ma) || ok(x.b, x.pb, x.mb));
      hit.innerHTML = (s.length ? `<div class="section-t cysec">${pyF(t('syn'))}</div>${s.map(synRow).join('')}` : '') + (a.length ? `<div class="section-t cysec">${pyF(t('ant'))}</div>${a.map(antRow).join('')}` : '') || `<div class="muted center" style="padding:24px 0">${t('none')}</div>`;
    };
    el.value = q; el.addEventListener('input', run); if (q) run();
  }
  function synCard(T, g) {
    const L = D.syn.filter(x => x.x === g.x), i = L.indexOf(g), ants = [...new Set(g.w.flatMap(w => antOf(w.hz)))];
    $app.innerHTML = `
      ${header(t('x_' + g.x), to('x', g.x), mkBtn('jinfan', decodeURIComponent(location.hash.split('/').pop()), g.w.map(w => w.hz).join(' / '), g.w.map(w => w.py).join(' / '), g.s))}
      <div class="cytopinfo muted">${n(i + 1)} / ${n(L.length)}</div>
      <div class="card jfx"><div class="jfhero zh">${g.w.map(w => `<span>${esc(w.hz)}</span>`).join('<i>/</i>')}</div><div class="jfsum">${esc(g.s)}</div>
        <div class="jftags"><span class="cy-tag n">${t('diff')} — ${t('x_' + g.x)}</span></div></div>
      ${g.w.map(w => `<div class="card jfx jfw"><div class="jfw-h">${spk(w.hz, I('volume_up'))}<div><span class="py">${esc(w.py)}</span><b class="zh">${esc(w.hz)}</b></div>${w.lv ? `<span class="cy-lv">${LV(w.lv)}</span>` : ''}</div>
        <p>${pyF(w.m)}</p>${w.ex.map(e => syEx({ zh: e[0], py: e[1], m: e[2] })).join('')}</div>`).join('')}
      ${g.same.length ? `<div class="card jfx"><div class="cy-lb">${t('same')}</div>${g.same.map(e => `<div class="tl-ex">${spk(e[0].replace(/\/[^，。了吃住下]*/, ''), I('volume_up'))}<div><div class="zh">${esc(e[0])}</div><div class="muted">${esc(e[2])}</div></div></div>`).join('')}</div>` : ''}
      ${g.tip ? `<div class="tip cy-tip">${I('lightbulb')}<div><b>${t('key')}</b><br>${pyF(g.tip)}</div></div>` : ''}
      ${g.bad.map(b => `<div class="card jfx"><div class="cy-lb">${t('wrong')}</div><div class="cy-gx bad">${I('close')}<div><s class="zh">${esc(b[0])}</s></div></div><div class="cy-gx good">${I('check')}<div>${zh(b[1])}<div class="py">${esc(b[2])}</div></div></div><div class="muted">${pyF(b[3])}</div></div>`).join('')}
      ${ants.length ? `<div class="section-t cysec">${t('seeant')}</div>${ants.map(antRow).join('')}` : ''}
      ${nav(L, i, 's', x => x.w.map(w => w.hz).join('/'))}`;
  }
  function antCard(T, x) {
    const L = D.ant.filter(y => y.t === x.t), i = L.indexOf(x), also = [...new Set([...antOf(x.a), ...antOf(x.b)])].filter(y => y !== x), syn = [...new Set([...synOf(x.a), ...synOf(x.b)])];
    $app.innerHTML = `
      ${header(t('t_' + x.t), to('t', x.t), mkBtn('jinfan', decodeURIComponent(location.hash.split('/').pop()), x.a + ' ↔ ' + x.b, x.pa + ' ↔ ' + x.pb, x.ma + ' ↔ ' + x.mb))}
      <div class="cytopinfo muted">${n(i + 1)} / ${n(L.length)}</div>
      <div class="card jfx">${duo(half(x.a, x.pa, x.ma), half(x.b, x.pb, x.mb), x.a.length > 1 || x.b.length > 1 ? 'long' : '')}
        ${x.lv ? `<div class="jftags"><span class="cy-lv">${LV(x.lv)}</span></div>` : ''}
        <div class="cy-lb" style="margin-top:14px">${t('ex')}</div>${syEx({ zh: x.ex[0], py: x.ex[1], m: x.ex[2] })}
        ${x.tip ? `<div class="tip cy-tip">${I('lightbulb')}<div>${pyF(x.tip)}</div></div>` : ''}</div>
      ${also.length ? `<div class="section-t cysec">${t('alsoant')}</div>${also.map(antRow).join('')}` : ''}
      ${syn.length ? `<div class="section-t cysec">${t('seesyn')}</div>${syn.map(synRow).join('')}` : ''}
      ${nav(L, i, 'a', y => y.a + ' ↔ ' + y.b)}`;
  }
  const compo = (T, title, note, L) => { $app.innerHTML = `${header(title, base)}<p class="muted pynote">${pyF(note)}</p>${L.map(c => `<div class="card jfx"><div class="jfw-h">${spk(c.hz, I('volume_up'))}<div><span class="py">${esc(c.py)}</span><b class="zh">${esc(c.hz)}</b></div></div><p style="margin-top:6px"><b>${esc(c.m)}</b></p>
      <div class="jfsumr">${c.k ? `${pyF(c.k)} <span>+</span> ${pyF(c.o)}` : `${zh(c.hz[0])}<span>+</span>${zh(c.hz[1])}`}</div>${syEx({ zh: c.ex[0], py: c.ex[1], m: c.ex[2] })}${c.tip ? `<div class="tip cy-tip">${I('lightbulb')}<div>${pyF(c.tip)}</div></div>` : ''}</div>`).join('')}`; };
  function multi() {
    $app.innerHTML = `${header(t('multi'), base)}<p class="muted pynote">${t('multi_n')}</p>${D.multi.map(c => `<div class="card jfm"><div class="jfm-t"><b class="zh">${esc(c.c)}</b><span class="py">${esc(c.py)}</span></div>
      ${c.r.map(r => `<div class="jfm-r">${duo(half(r[0], r[1]), half(r[2], r[3]), 'sm')}<p>${esc(r[4])}</p></div>`).join('')}</div>`).join('')}`;
  }
  function idioms(T) {
    if (!toolLoad(T, ['data/chengyu.js'], () => window.HSK_CHENGYU)) return;
    const C = window.HSK_CHENGYU, cell = w => { const i = C.findIndex(c => c.hz === w); return i < 0 ? null : `<a href="#/tool/idioms/${i}"><b class="zh">${esc(w)}</b><span class="my">${esc(C[i].tr.m)}</span></a>`; };
    const sec = L => L.map(p => p.map(cell)).filter(p => p[0] && p[1]).map(p => `<div class="card jfx jfid">${duo(p[0], p[1])}</div>`).join('');
    $app.innerHTML = `${header(t('idi'), base)}<p class="muted pynote">${t('idi_n')}</p><div class="section-t cysec">${t('idi_a')}</div>${sec(D.idiA)}<div class="section-t cysec">${t('idi_ss')}</div>${sec(D.idiS)}`;
  }

  /* practice */
  const QT = [['pick', 'edit'], ['ant', 'sync_alt'], ['fill', 'short_text'], ['syn', 'drag_handle'], ['fix', 'rule'], ['mix', 'shuffle']];
  const MIX = ['ant', 'pick', 'fill', 'syn', 'pick', 'fix', 'ant', 'pick', 'fill', 'pick'];
  // every word that may not stand next to w as a wrong option: its synonyms and near words
  const close = w => new Set([w, ...synOf(w).flatMap(g => g.w.map(x => x.hz)), ...D.near.filter(g => g.includes(w)).flat()]);
  const say = (z, p, m) => `<div class="lcq-r">${spk(z, I('volume_up'), '', p)}<div><div class="zh"><b>${esc(z)}</b></div><div class="py">${esc(p)}</div>${m ? `<div class="muted">${esc(m)}</div>` : ''}</div></div>`;
  const opts = (ok, bad) => shuf([ok, ...bad]).map(x => ({ x: zh(x), ok: x === ok }));
  // wrong options for the opposite of w (answer a): other opposites from other topics, same length
  function antBad(x, w, a, k) {
    const no = new Set([...close(a), ...close(w), ...antOf(w).flatMap(y => [y.a, y.b])]), out = [];
    antOf(w).flatMap(y => [y.a, y.b]).filter(y => y !== w).forEach(y => close(y).forEach(z => no.add(z)));
    for (const y of shuf(D.ant.filter(y => y.t !== x.t))) { const c = rand([y.a, y.b]); if (c.length === a.length && !no.has(c)) { out.push(c); no.add(y.a); no.add(y.b); } if (out.length >= k) break; }
    return out;
  }
  const Q = {
    ant() {
      const x = rand(D.ant), f = Math.random() < .5, [w, pw, a, pa, ma] = f ? [x.a, x.pa, x.b, x.pb, x.mb] : [x.b, x.pb, x.a, x.pa, x.ma];
      const trap = synOf(w).flatMap(g => g.w.map(y => y.hz)).filter(y => y !== w && y.length === a.length && !antOf(w).some(z => z.a === y || z.b === y)).slice(0, 1);
      return { id: 'a' + x.id, q: `<div class="py">${esc(pw)}</div><div class="jfqw zh">${esc(w)}</div>${t('a_ant')}`, opts: opts(a, [...trap, ...antBad(x, w, a, 3 - trap.length)]), after: say(a, pa, ma), xp: `${zh(x.ex[0])}<br>${esc(x.ex[2])}` };
    },
    fill() {
      const x = rand(D.ant.filter(y => y.ex[0].split(y.a).length === 2 && y.ex[0].split(y.b).length === 2)), f = Math.random() < .5, a = f ? x.b : x.a, o = f ? x.a : x.b;
      return { id: 'f' + x.id, q: `<div class="zh lcq-z">${esc(x.ex[0]).replace(a, '<i>?</i>')}</div><div class="muted">${esc(x.ex[2])}</div>`, opts: opts(a, [o, ...antBad(x, o, a, 2)]), after: say(x.ex[0], x.ex[1]), xp: `${zh(x.a)} (${esc(x.ma)}) ↔ ${zh(x.b)} (${esc(x.mb)})` };
    },
    syn() {
      const g = rand(D.syn.filter(g => !g.nq && g.w.filter(w => w.hz.length === 2).length > 1)), [w, a] = shuf(g.w.filter(w => w.hz.length === 2)), no = new Set([...close(w.hz), ...close(a.hz)]);
      const trap = antOf(w.hz).map(y => y.a === w.hz ? y.b : y.a).filter(y => y.length === 2 && !no.has(y)).slice(0, 1), out = [...trap]; trap.forEach(y => close(y).forEach(z => no.add(z)));
      for (const h of shuf(D.syn)) { const c = rand(h.w).hz; if (out.length < 3 && c.length === 2 && !no.has(c)) { out.push(c); close(c).forEach(z => no.add(z)); } }
      return { id: 's' + g.id, q: `<div class="py">${esc(w.py)}</div><div class="jfqw zh">${esc(w.hz)}</div>${t('a_syn')}`, opts: opts(a.hz, out), after: say(a.hz, a.py), xp: g.w.map(x => `${zh(x.hz)} — ${pyF(x.m)}`).join('<br>') };
    },
    pick() {
      const all = D.syn.flatMap(g => g.w.flatMap(w => w.ex.filter(e => e[3]).map(e => [g, w, e]))), [g, w, e] = rand(all);
      return { id: 'p' + e[0], q: `<div class="zh lcq-z">${esc(e[0]).replace(w.hz, '<i>?</i>')}</div><div class="muted">${esc(e[2])}</div>${t('a_pick')}`, opts: opts(w.hz, g.w.filter(x => x !== w).map(x => x.hz)), after: say(e[0], e[1]), xp: g.w.map(x => `${zh(x.hz)} — ${pyF(x.m)}`).join('<br>') };
    },
    fix() {
      const g = rand(D.syn.filter(g => g.bad.length)), b = rand(g.bad);
      return { id: 'x' + b[0], q: t('a_fix'), opts: shuf([b[0], b[1]]).map(x => ({ x: `<span class="zh jfqs">${esc(x)}</span>`, ok: x === b[1] })), after: say(b[1], b[2]), xp: pyF(b[3]) };
    }
  };

  return function (T, k) {
    if (/^q-/.test(k)) { const y = k.slice(2); if (!QT.some(x => x[0] === y)) return goReplace('/tool/' + T.id); return tqStart(T, k, t('q_' + y), '反', i => Q[y === 'mix' ? MIX[i] : y]()); }
    tqReset(); if (k !== 'list' && !/^[sa]-/.test(k)) q = '';
    const v = decodeURIComponent(k.slice(2)), lst = (title, note, rows) => { $app.innerHTML = `${header(title, base)}${note}${rows}`; };
    if (!k) return index(T);
    if (k === 'guide') return toolGuide(T, t('guide'), D.guide, 'x-gram', pyF(t('go')));
    if (k === 'list') return list();
    if (k === 'practice') return lst(t('prac'), '', QT.map(([y, ic]) => toolRow(T, 'q-' + y, ic, t('q_' + y), t('qs_' + y))).join(''));
    if (k === 'multi') return multi();
    if (k === 'cant') return compo(T, t('cant'), t('cant_n'), D.cant);
    if (k === 'csyn') return compo(T, t('csyn'), t('csyn_n'), D.csyn);
    if (k === 'idi') return idioms(T);
    if (/^x-/.test(k) && AX.some(a => a[0] === v)) return lst(t('x_' + v), '', D.syn.filter(g => g.x === v).sort((a, b) => (a.lv || 9) - (b.lv || 9)).map(synRow).join(''));
    if (/^t-/.test(k) && TOP.includes(v)) return lst(t('t_' + v), '', D.ant.filter(x => x.t === v).map(antRow).join(''));
    if (/^s-/.test(k)) { const g = D.syn.find(x => x.id === v); if (g) return synCard(T, g); }
    if (/^a-/.test(k)) { const x = D.ant.find(y => y.id === v); if (x) return antCard(T, x); }
    goReplace('/tool/' + T.id);
  };
};
