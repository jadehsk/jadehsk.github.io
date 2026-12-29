/* Tools › 流行语: the pages. Loaded with data/liuxing.js on first open; app.js only passes its helpers in — see lxPage there.
   Words and texts: data/liuxing.js, built by tools/liuxing/build.py. Routes: #/tool/slang/ guide | list | practice | chat | abbr | years | t-<topic> | c-<id> | q-<type> */
window.LX_UI = function (A) {
  const { $app, header, mkBtn, toolName, toolRow, toolGuide, spk, pyF, I, esc, n, go_, goReplace, tqStart, tqReset, shuf, rand, plain, lang, playFile } = A;
  const D = window.HSK_LIUXING, AU = window.HSK_LIUXING_AUDIO || {}, has = { w: new Set((AU.w || '').split(' ')), e: new Set((AU.e || '').split(' ')) };
  const TX = {
    my: { guide: 'အရင်ဖတ်ပါ', guide_s: 'ဗန်းစကား ဘယ်လိုဖြစ်လာလဲ၊ ဘယ်တော့ မသုံးသင့်လဲ', go: 'စကြည့်မယ်', all: 'စကားလုံးရှာ', all_s: 'ခေတ်စကား {s} · အတိုကောက် {b}', find: '躺平၊ yyds၊ စိတ်တို', none: 'မတွေ့ပါ', prac: 'လေ့ကျင့်ခန်း', prac_s: 'အဓိပ္ပာယ်ရွေး၊ ဘယ်သူ့ကိုပြောလို့ရလဲ', chat: 'စာပို့တဲ့အခါ လေသံ', chat_s: '哦၊ 呵呵၊ 🙂 — တကယ်ဘာကို ဆိုလိုတာလဲ', abbr: 'အတိုကောက်နဲ့ ဂဏန်း', abbr_s: 'yyds၊ xswl၊ 520၊ 996', years: 'နှစ်အလိုက် ခေတ်စားခဲ့တဲ့စကား', years_s: '2025၊ 2026 တရားဝင် ထုတ်ပြန်တဲ့ စာရင်းများ', years_n: 'တရုတ်မှာ နှစ်တိုင်း ဒီဇင်ဘာလ ထုတ်ပြန်တဲ့ နာမည်ကြီးစာရင်းတွေပါ။ အစိမ်းရောင်ကို နှိပ်ရင် ကတ်ဖွင့်မယ်။',
      sl: '流行语 — ခေတ်စကား',
      t_hot: 'ဒီနှစ်ပိုင်း ခေတ်စားနေတာ', t_praise: 'ချီးမွမ်းတာ', t_mood: 'စိတ်ခံစားချက်', t_tease: 'ဝေဖန်၊ နောက်ပြောင်', t_work: 'အလုပ်၊ ကျောင်း', t_people: 'လူအမျိုးအစား', t_love: 'အချစ်ရေး', t_social: 'သူငယ်ချင်း၊ ပေါင်းသင်းရေး', t_net: 'အွန်လိုင်းသုံး စကား', t_shop: 'ဈေးဝယ်၊ ငွေ', t_game: 'ဂိမ်း၊ ပရိသတ်လောက', t_life: 'နေထိုင်မှုဘဝ', t_pat: 'ဝါကျပုံစံ', t_scam: 'သတိထား — လူလိမ်စကား', t_rude: 'ရိုင်းတဲ့/အထင်လွဲတတ်တဲ့စကား',
      n_rude: 'ဒီထဲက စကားတွေက **ကြားရင် နားလည်ဖို့ပဲ** ပါ။ ကိုယ်တိုင် မပြောပါနဲ့။', n_scam: 'အလုပ်ရှာရင်၊ အွန်လိုင်းမှာ လူသစ်နဲ့ သိရင် ဒီစကားလုံးတွေကို သတိထားပါ။ ကိုယ့်ကို လိမ်နေတာလား ခွဲသိဖို့ပါ။',
      p_py: 'pinyin အစစာလုံး', p_num: 'ဂဏန်း', p_mix: 'အင်္ဂလိပ်နဲ့ ရောထားတာ', h_reply: 'ပြန်စာ', h_open: 'စကားစတာ၊ အကူအညီတောင်းတာ', h_bye: 'စကားအဆုံးသတ်တာ', h_emoji: 'Emoji', h_wrong: 'စာအုပ်အတိုင်း ယူရင် လွဲတတ်တာ', chat_n: 'စကားလုံးတူပေမဲ့ လူကြီးနဲ့ လူငယ် နားလည်ပုံ ကွာတတ်တယ်။ အရောင်က လူငယ်တွေ ခံစားရပုံကို ပြတာပါ။',
      k_good: 'သုံးပါ', k_ok: 'အခြေအနေကြည့်', k_cold: 'အေးစက်နိုင်', k_bad: 'ရှောင်ပါ', u_a: 'သုံးလို့ရ', u_f: 'သူငယ်ချင်းကြား', u_x: 'နားလည်ရုံ', y_o: 'ဟောင်းစပြု', us_a: 'ဘယ်သူနဲ့မဆို ပြောလို့ရတယ်။', us_f: 'ရင်းနှီးတဲ့သူနဲ့ပဲ ပြောပါ။ သူဌေး၊ ဖောက်သည်၊ လူကြီးကို မပြောနဲ့။', us_x: 'ကြားရင် နားလည်ရုံပဲ။ ကိုယ်တိုင် မပြောပါနဲ့။',
      full: 'အပြည့်အစုံ', how: 'ဘယ်လိုသုံးလဲ', ex: 'ဥပမာ',
      q_mean: 'ဘာအဓိပ္ပာယ်လဲ', qs_mean: 'ခေတ်စကားကို ကြည့်ပြီး အဓိပ္ပာယ်ရွေး', q_word: 'ဘယ်စကားလဲ', qs_word: 'မြန်မာအဓိပ္ပာယ်ကနေ ခေတ်စကားရွေး', q_use: 'ဘယ်သူ့ကို ပြောလို့ရလဲ', qs_use: 'သုံးလို့ရ / သူငယ်ချင်းကြား / နားလည်ရုံ', q_abbr: 'အတိုကောက် ဖြည်', qs_abbr: 'xswl = ?', q_mix: 'အားလုံးရော', qs_mix: '၁၀ ပုဒ်',
      a_word: 'ဒီအဓိပ္ပာယ်ရှိတဲ့ စကားက ဘယ်ဟာလဲ', a_use: 'ဒီစကားကို ဘယ်သူ့ကို ပြောလို့ရလဲ', a_abbr: 'ဘာရဲ့ အတိုကောက်လဲ', src: 'ခေတ်စကားတွေက မြန်မြန်ပြောင်းတယ်။ ဒီစာရင်းကို 2026 ဒီဇင်ဘာမှာ စစ်ပြီး ရေးထားတယ်။' },
    en: { guide: 'Read this first', guide_s: 'Where slang comes from and when not to use them', go: 'Start', all: 'Find a word', all_s: '{s} slang · {b} short forms', find: '躺平, yyds, စိတ်တို', none: 'Nothing found', prac: 'Practice', prac_s: 'Meaning, who you can say it to', chat: 'Tone in chat messages', chat_s: '哦, 呵呵, 🙂 — what they really say', abbr: 'Short forms and numbers', abbr_s: 'yyds, xswl, 520, 996', years: 'Words of the year', years_s: 'The published lists for 2025 and 2026', years_n: 'Well-known lists published in China every December. Tap a green word to open its card.',
      sl: '流行语 — slang',
      t_hot: 'Popular now', t_praise: 'Praise', t_mood: 'Feelings', t_tease: 'Complaining, teasing', t_work: 'Work and school', t_people: 'Types of people', t_love: 'Love', t_social: 'Friends', t_net: 'Online words', t_shop: 'Shopping and money', t_game: 'Games and fans', t_life: 'Daily life', t_pat: 'Sentence patterns', t_scam: 'Beware: scam words', t_rude: 'Rude or risky words',
      n_rude: 'These are here **only so you understand them**. Do not say them.', n_scam: 'Watch for these when you look for work or meet strangers online.',
      p_py: 'Pinyin initials', p_num: 'Numbers', p_mix: 'Mixed with English', h_reply: 'Replies', h_open: 'Starting, asking for help', h_bye: 'Ending a chat', h_emoji: 'Emoji', h_wrong: 'Not what the textbook says', chat_n: 'Older and younger people read the same word differently. The colour shows how young people feel it.',
      k_good: 'Good', k_ok: 'Depends', k_cold: 'Can sound cold', k_bad: 'Avoid', u_a: 'Safe', u_f: 'Friends only', u_x: 'Understand only', y_o: 'Getting old', us_a: 'You can say it to anyone.', us_f: 'Only with people you know well, not a boss, customer or elder.', us_x: 'Just understand it. Do not say it.',
      full: 'In full', how: 'How it is used', ex: 'Example',
      q_mean: 'What does it mean?', qs_mean: 'See the slang, pick the meaning', q_word: 'Which word?', qs_word: 'From the meaning to the slang', q_use: 'Who can you say it to?', qs_use: 'Safe / friends only / understand only', q_abbr: 'Open the short form', qs_abbr: 'xswl = ?', q_mix: 'Mixed', qs_mix: '10 questions',
      a_word: 'Which word has this meaning?', a_use: 'Who can you say this to?', a_abbr: 'What is it short for?', src: 'Slang changes fast. This list was checked in December 2026.' },
    zh: { guide: '先看这里', guide_s: '流行语怎么来的，什么时候不能用', go: '开始看', all: '查词', all_s: '流行语{s}个，缩写{b}个', find: '躺平、yyds', none: '没有找到', prac: '练习', prac_s: '选意思、对谁说', chat: '聊天语气', chat_s: '哦、呵呵、🙂到底是什么意思', abbr: '缩写和数字', abbr_s: 'yyds、xswl、520、996', years: '年度流行语', years_s: '2025、2026年公布的榜单', years_n: '每年十二月公布的榜单，点绿色的词可以打开卡片。',
      sl: '流行语',
      t_hot: '最近流行', t_praise: '夸奖', t_mood: '心情', t_tease: '吐槽', t_work: '上班、上学', t_people: '人物类型', t_love: '恋爱', t_social: '朋友、社交', t_net: '上网用语', t_shop: '购物、花钱', t_game: '游戏、追星', t_life: '生活', t_pat: '流行句式', t_scam: '小心骗局', t_rude: '不礼貌、容易误会的词',
      n_rude: '这些词**听懂就行**，自己不要说。', n_scam: '找工作、在网上认识陌生人的时候，要特别小心这些词。',
      p_py: '拼音首字母', p_num: '数字', p_mix: '中英混合', h_reply: '回复', h_open: '开头、请人帮忙', h_bye: '结束聊天', h_emoji: '表情', h_wrong: '和课本不一样', chat_n: '同一个词，长辈和年轻人的理解可能不同。颜色表示年轻人的感受。',
      k_good: '可以用', k_ok: '看情况', k_cold: '有点儿冷', k_bad: '别用', u_a: '都能用', u_f: '朋友之间', u_x: '听懂就行', y_o: '有点儿过时', us_a: '对谁都可以说。', us_f: '只跟熟人说，别对老板、客户、长辈说。', us_x: '听懂就行，自己别说。',
      full: '完整说法', how: '用法', ex: '例句',
      q_mean: '什么意思', qs_mean: '看流行语，选意思', q_word: '是哪个词', qs_word: '看意思，选流行语', q_use: '可以对谁说', qs_use: '都能用、朋友之间、听懂就行', q_abbr: '缩写还原', qs_abbr: 'xswl = ？', q_mix: '综合练习', qs_mix: '十道题',
      a_word: '哪个词是这个意思？', a_use: '这个词可以对谁说？', a_abbr: '是什么的缩写？', src: '流行语变化很快，本表于2026年12月核对。' }
  };
  const t = (k, v = {}) => { let s = (TX[lang()] || TX.my)[k]; for (const x in v) s = s.replace(`{${x}}`, v[x]); return s; };
  const TOP = ['hot', 'praise', 'mood', 'tease', 'work', 'people', 'love', 'social', 'net', 'shop', 'game', 'life', 'pat', 'scam', 'rude'];
  const base = '#/tool/slang', byId = new Map();
  D.slang.forEach(x => byId.set(x.id, { x, k: 's' })); D.abbr.forEach(x => byId.set(x.id, { x, k: 'b' }));
  const zh = s => `<span class="zh">${esc(s)}</span>`;
  let q = '';

  if (!document.getElementById('lxcss')) {
    const el = document.createElement('style'); el.id = 'lxcss';
    el.textContent = `
.lxtag { font-size: 12px; font-weight: 700; line-height: 1.7; padding: 2px 10px; border-radius: 99px; white-space: nowrap; background: var(--soft); color: var(--ink-2, var(--ink)); }
.lxtag.a, .lxtag.good { background: color-mix(in srgb, var(--good) 16%, transparent); color: var(--good); }
.lxtag.f, .lxtag.cold { background: var(--t-butter, #fff5d6); color: var(--ink); }
.lxtag.x, .lxtag.bad { background: color-mix(in srgb, var(--bad) 15%, transparent); color: var(--bad); }
.lxr { display: flex; align-items: baseline; flex-wrap: wrap; gap: 2px 10px; }
.lxr .lxtag { align-self: center; }
.lxr .cyhz { overflow-wrap: anywhere; }
.lxc { padding: 18px; margin-top: 12px; }
.lxi + .lxi { margin-top: 12px; }
.lxc-h { display: flex; gap: 14px; align-items: flex-start; }
.lxc-h > div { min-width: 0; flex: 1; }
.lxc-h b.zh { display: block; font-size: 32px; line-height: 1.35; color: var(--hanzi); overflow-wrap: anywhere; }
.lxc-h.long b.zh { font-size: 24px; }
.lxc .py { color: var(--accent); overflow-wrap: anywhere; }
.lxm { font-size: 18px; font-weight: 700; line-height: 1.8; margin: 12px 0 0; }
.lxts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
.lxc p { margin: 2px 0 0; line-height: 1.9; }
.lxu { margin-top: 10px; font-size: 13.5px; line-height: 1.75; color: var(--muted); }
.lxe { display: flex; gap: 10px; align-items: flex-start; margin-top: 6px; }
.lxe > div { min-width: 0; }
.lxe .zh { font-size: 19px; line-height: 1.6; }
.lxe .tl-say { flex: none; width: 34px; height: 34px; }
.lxe .muted { line-height: 1.8; }
.lxpt { margin-top: 10px; padding: 10px 14px; border-radius: 14px; background: var(--soft); line-height: 1.7; }
.lxpt b { font-size: 19px; }
.lxpt small { display: block; color: var(--muted); font-size: 12.5px; }
.lxi { padding: 16px 18px; }
.lxi dl { margin: 0; display: grid; grid-template-columns: auto minmax(0,1fr); gap: 6px 14px; line-height: 1.75; }
.lxi dt { color: var(--muted); font-size: 13px; font-weight: 700; padding-top: 2px; }
.lxi dd { margin: 0; }
.lxi p { margin: 10px 0 0; line-height: 1.9; }
.lxq { padding: 14px 16px; margin-top: 8px; }
.lxq-h { display: flex; align-items: center; gap: 10px; }
.lxq-h b { font-size: 21px; line-height: 1.4; color: var(--hanzi); }
.lxq-h .lxtag { margin-left: auto; }
.lxq p { margin: 4px 0 0; line-height: 1.85; }
.lxq p.m { font-weight: 700; }
.lxy { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.lxy a, .lxy span.w { padding: 7px 14px; border-radius: 99px; font-size: 15.5px; line-height: 1.5; text-decoration: none; background: var(--soft); color: var(--ink); white-space: normal; }
.lxy a { background: color-mix(in srgb, var(--accent) 14%, transparent); color: var(--accent); font-weight: 700; }
.lxyn { margin: 12px 0 0; padding: 0; list-style: none; font-size: 14px; line-height: 1.85; }
.lxyn li { padding: 5px 0; border-top: 1px dashed var(--line); }
.lxmn { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 8px; margin-top: 12px; }
.lxmn div { padding: 8px 12px; border-radius: 14px; background: var(--soft); min-width: 0; }
.lxmn small { display: block; color: var(--muted); font-size: 12px; }
.lxmn b { font-size: 18px; line-height: 1.45; overflow-wrap: anywhere; }
.lxqw { font-size: 32px; font-weight: 700; line-height: 1.4; color: var(--hanzi); overflow-wrap: anywhere; }
.lxqw.long { font-size: 24px; }
.lxqm { font-size: 19px; font-weight: 700; line-height: 1.8; }
.lxsrc { margin-top: 18px; text-align: center; font-size: 12.5px; line-height: 1.8; }
`;
    document.head.appendChild(el);
  }
  if (!$app.dataset.lx) { $app.dataset.lx = 1; $app.addEventListener('click', e => { const b = e.target.closest('[data-lxf]'); if (b) playFile(`audio/liuxing/${b.dataset.lxf}.mp3`); }); }

  // sound: a recorded file when there is one; else the app's Chinese voice, but never for speech a standard voice would read wrongly
  const clean = s => s.replace(/××|×|…+/g, ' ').replace(/ \/ .*/, '').trim();
  function say(o, part) {
    if (has[part].has(o.x.id)) return `<button class="tl-say" data-lxf="${o.x.id}-${part}">${I('volume_up')}</button>`;
    const s = part === 'e' ? o.x.ex[0].replace(/[a-z]+\d*[a-z]*\d*|\d{2,}/g, m => { const a = D.abbr.find(b => b.hz === m && /^[\u4e00-\u9fff]+$/.test(b.full)); return a ? a.full : m; }) : o.k === 'b' ? o.x.full : o.x.hz === 'yyds' ? '永远的神' : clean(o.x.hz);
    return s ? spk(s, I('volume_up'), '', part === 'w' ? o.x.py : '') : '';
  }
  const uTag = u => `<span class="lxtag ${u}">${t('u_' + u)}</span>`, yTag = x => !x.y ? '' : x.y === 'o' ? `<span class="lxtag">${t('y_o')}</span>` : `<span class="lxtag">20${x.y}</span>`;
  const row = o => { const x = o.x; return `<a class="card row-link cyrow" href="${base}/c-${x.id}"><div class="tx"><div class="lxr"><b class="zh cyhz">${esc(x.hz)}</b>${o.k === 'b' ? `<span class="muted zh">${esc(x.full)}</span>` : ''}${x.u === 'a' ? '' : uTag(x.u)}${yTag(x)}</div><span class="cymy">${esc(x.m)}</span></div>${go_}</a>`; };
  const O = x => byId.get(x.id), rows = L => L.map(x => row(O(x))).join('');
  const page = (title, back, body, right) => { $app.innerHTML = header(title, back, right) + body; };
  const note = s => `<p class="muted pynote">${pyF(s)}</p>`, sec = (s, c) => `<div class="section-t cysec">${s}${c != null ? ` <span class="muted">· ${n(c)}</span>` : ''}</div>`;

  function index(T) {
    page(toolName(T), '#/explore', `
      ${toolRow(T, 'guide', 'menu_book', t('guide'), t('guide_s'))}
      ${toolRow(T, 'list', 'search', t('all'), t('all_s', { s: n(D.slang.length), b: n(D.abbr.length) }))}
      ${toolRow(T, 'practice', 'quiz', t('prac'), t('prac_s'))}
      ${sec(pyF(t('sl')))}
      <div class="cytiles">${TOP.map(k => `<a class="card cytile" href="${base}/t-${k}"><span>${t('t_' + k)}</span><b>${n(D.slang.filter(x => x.t === k).length)}</b></a>`).join('')}</div>
      <div style="height:8px"></div>
      ${toolRow(T, 'abbr', 'pin', t('abbr'), t('abbr_s'))}
      ${toolRow(T, 'chat', 'chat', t('chat'), t('chat_s'))}
      ${toolRow(T, 'years', 'event', t('years'), t('years_s'))}
      <div class="muted lxsrc">${t('src')}</div>`);
  }
  function list() {
    page(t('all'), base, `<div class="searchbox sysearch">${I('search')}<input class="search" id="lxq" placeholder="${t('find')}" autocomplete="off"></div><div id="lxhit"></div>
      <div id="lxl">${TOP.map(k => { const L = D.slang.filter(x => x.t === k); return sec(t('t_' + k), L.length) + rows(L); }).join('')}${sec(t('abbr'), D.abbr.length)}${rows(D.abbr)}</div>`);
    const el = document.getElementById('lxq'), hit = document.getElementById('lxhit'), all = document.getElementById('lxl');
    const pp = s => plain(s)[0].toLowerCase().replace(/[^a-zü]/g, '');
    const run = () => {
      const v = el.value.trim().toLowerCase(), pv = v.replace(/[\s'’-]/g, ''), py = /^[a-zü]+$/.test(pv); q = el.value; all.hidden = !!v; if (!v) { hit.innerHTML = ''; return; }
      const ok = o => { const x = o.x; return x.hz.toLowerCase().includes(v) || (x.full || '').includes(v) || x.m.toLowerCase().includes(v) || (py && pp(x.py).startsWith(pv)); };
      const L = [...byId.values()].filter(ok);
      hit.innerHTML = (L.length ? sec(pyF(t('sl')), L.length) + L.map(row).join('') : '') || `<div class="muted center" style="padding:24px 0">${t('none')}</div>`;
    };
    el.value = q; el.addEventListener('input', run); if (q) run();
  }
  function card(o) {
    const x = o.x, L = o.k === 'b' ? D.abbr : D.slang.filter(y => y.t === x.t), i = L.indexOf(x), long = [...x.hz].length > 5;
    const b = (y, d) => y ? `<button class="btn ghost" style="flex:1;min-width:0" data-act="cygo" data-h="/tool/slang/c-${y.id}">${d < 0 ? I('chevron_left') : ''}<span class="pynav zh">${esc(y.hz)}</span>${d > 0 ? I('chevron_right') : ''}</button>` : '<span style="flex:1"></span>';
    const e = x.ex;
    page(o.k === 'b' ? t('abbr') : t('t_' + x.t), `${base}/${o.k === 'b' ? 'abbr' : 't-' + x.t}`, `
      <div class="cytopinfo muted">${n(i + 1)} / ${n(L.length)}</div>
      <div class="card lxc"><div class="lxc-h ${long ? 'long' : ''}">${say(o, 'w')}<div>${o.k === 'b' ? '' : `<span class="py">${esc(x.py)}</span>`}<b class="zh">${esc(x.hz)}</b></div></div>
        ${o.k === 'b' ? `<div class="lxpt"><small>${t('full')}</small><b class="zh">${esc(x.full)}</b> <span class="py">${esc(x.py)}</span></div>` : ''}
        <div class="lxm">${esc(x.m)}</div>
        <div class="lxts">${uTag(x.u)}${yTag(x)}</div><div class="lxu">${t('us_' + x.u)}</div>
        <div class="cy-lb">${t('how')}</div><p>${pyF(x.n)}</p>
        <div class="cy-lb">${t('ex')}</div><div class="lxe">${say(o, 'e')}<div><div class="zh">${esc(e[0])}</div>${e[1] ? `<div class="py">${esc(e[1])}</div>` : ''}<div class="muted">${esc(e[2])}</div></div></div>
        </div>
      <div style="display:flex;gap:10px;margin-top:14px">${b(L[i - 1], -1)}${b(L[i + 1], 1)}</div>`, mkBtn('slang', 'c-' + x.id, o.k === 'b' ? x.hz + ' = ' + x.full : x.hz, x.py, x.m));
  }
  function abbr() { page(t('abbr'), base, ['py', 'num', 'mix'].map(k => { const L = D.abbr.filter(x => x.t === k); return sec(t('p_' + k), L.length) + rows(L); }).join('')); }
  function chat() {
    page(t('chat'), base, note(t('chat_n')) + ['reply', 'open', 'bye', 'emoji', 'wrong'].map(k => sec(t('h_' + k)) + D.chat.filter(c => c.t === k).map(c => `<div class="card lxq"><div class="lxq-h">${/[\u4e00-\u9fff]/.test(c.hz) ? spk(clean(c.hz), I('volume_up')) : ''}<b class="zh">${esc(c.hz)}</b><span class="lxtag ${c.k}">${t('k_' + c.k)}</span></div><p class="m">${esc(c.m)}</p><p>${pyF(c.n)}</p></div>`).join('')).join(''));
  }
  function years() {
    const link = new Map([...byId.values()].map(o => [o.x.hz, o.x.id]));
    page(t('years'), base, note(t('years_n')) + D.years.map(y => `<div class="card lxi"><div class="cyg-t">${y.y} · ${zh(y.s)}</div><div class="muted">${y.d}</div><div class="lxy">${y.w.map(([w, k]) => k ? `<a class="zh" href="${base}/c-${link.get(k)}">${esc(w)}</a>` : `<span class="w zh">${esc(w)}</span>`).join('')}</div>
      ${y.w.some(w => w[2]) ? `<ul class="lxyn">${y.w.filter(w => w[2]).map(w => `<li><b class="zh">${esc(w[0])}</b> — ${pyF(w[2])}</li>`).join('')}</ul>` : ''}</div>`).join(''));
  }

  /* practice */
  const QT = [['mean', 'help'], ['word', 'edit'], ['use', 'groups'], ['abbr', 'pin'], ['mix', 'shuffle']];
  const MIX = ['mean', 'use', 'word', 'abbr', 'mean', 'use', 'word', 'mean', 'abbr', 'use'];
  const ask = D.slang.filter(x => x.t !== 'rude' && x.t !== 'pat');
  const NEAR = [['绝了', '牛', '太顶了', '泰裤辣', '夯', '给力', 'yyds', '天花板', '大神', '优雅，太优雅了', '宝藏'], ['拉胯', '菜', '学渣'], ['难绷', '蚌埠住了', '笑死'], ['佛系', '躺平', '摆烂', '松弛感', '蒜鸟', '不吃压力', '纯过日子', '如何呢？又能怎？'], ['破防了', '扎心了', 'emo了', '崩溃', '裂开', '麻了', '无语', '我真的会谢', '栓Q'], ['社死', '尴尬', '脚趾抠地', '打脸'], ['靠谱', '不烧心'], ['打工人', '牛马', '青梅牛马', '老铁', '哥们儿'], ['坑', '忽悠', '套路', '割韭菜', '智商税', '杀猪盘', '套路贷', '刷单', '黑心', '托儿', '电诈', '杀熟'], ['摸鱼', '划水'], ['跑路', '提桶跑路', '裸辞'], ['渣男', '海王'], ['暗恋', 'crush', '心动', '上头'], ['谷子', '二次元', '追星'], ['种草', '安利', '带货'], ['大神', '大佬', '学霸'], ['颜控', '颜值'], ['吃货', '干饭人'], ['抱佛脚', '肝', '熬夜'], ['吃瓜', '八卦'], ['吃土', '月光族', '剁手'], ['追剧', '短剧'], ['UP主', '网红', '粉丝'], ['薅羊毛', '捡漏', '平替', '性价比高'], ['戏精', '显眼包', '嘉豪'], ['潜水', '冲浪'], ['手搓', '邪修'], ['大结果', '躺赢'], ['满血复活', '治愈', '情绪价值'], ['凡尔赛', '阴阳怪气', '怼', '杠精', '键盘侠'], ['特种兵旅游', '躺平式旅游', 'City Walk', '打卡']];
  const near = w => new Set([w, ...NEAR.filter(g => g.includes(w)).flat()]);
  const pickBad = (x, k) => { const no = near(x.hz), out = []; for (const y of shuf(ask)) { if (out.length >= k) break; if (y.t === x.t || no.has(y.hz)) continue; out.push(y); near(y.hz).forEach(z => no.add(z)); } return out; };
  const big = s => `<div class="lxqw zh ${[...s].length > 6 ? 'long' : ''}">${esc(s)}</div>`;
  const after = o => `<div class="lcq-r">${say(o, 'w')}<div><div class="zh"><b>${esc(o.k === 'b' ? o.x.full : o.x.hz)}</b></div><div class="py">${esc(o.x.py)}</div><div class="muted">${esc(o.x.m)}</div></div></div>`;
  const xp = o => `${zh(o.x.ex[0])}<br>${esc(o.x.ex[2])}`;
  const Q = {
    mean() { const x = rand(ask), o = O(x); return { id: 'm' + x.id, q: `<div class="py">${esc(x.py)}</div>${big(x.hz)}`, opts: shuf([x, ...pickBad(x, 3)]).map(y => ({ x: esc(y.m), ok: y === x })), after: after(o), xp: xp(o) }; },
    word() { const x = rand(ask), o = O(x); return { id: 'w' + x.id, q: `<div class="lxqm">${esc(x.m)}</div>${t('a_word')}`, opts: shuf([x, ...pickBad(x, 3)]).map(y => ({ x: zh(y.hz), ok: y === x })), after: after(o), xp: xp(o) }; },
    use() { const u = rand(['a', 'f', 'f', 'x']), x = rand(D.slang.filter(y => y.u === u && y.t !== 'pat')), o = O(x); return { id: 'u' + x.id, q: `${big(x.hz)}<div class="muted">${esc(x.m)}</div>${t('a_use')}`, opts: ['a', 'f', 'x'].map(k => ({ x: `<b>${t('u_' + k)}</b><br><small>${t('us_' + k)}</small>`, ok: k === u })), after: after(o), xp: pyF(x.n) }; },
    abbr() { const L = D.abbr.filter(y => (y.t === 'py' || /^(520|1314|233|555|88)$/.test(y.hz)) && y.u !== 'x'), x = rand(L), o = O(x); return { id: 'b' + x.id, q: `${big(x.hz)}${t('a_abbr')}`, opts: shuf([x, ...shuf(L.filter(y => y !== x)).slice(0, 3)]).map(y => ({ x: zh(y.full), ok: y === x })), after: after(o), xp: xp(o) }; },
  };

  return function (T, k) {
    if (/^q-/.test(k)) { const y = k.slice(2); if (!QT.some(x => x[0] === y)) return goReplace('/tool/' + T.id); return tqStart(T, k, pyF(t('q_' + y)), '潮', i => Q[y === 'mix' ? MIX[i] : y]()); }
    tqReset(); if (k !== 'list' && !/^c-/.test(k)) q = '';
    const v = decodeURIComponent(k.slice(2));
    if (!k) return index(T);
    if (k === 'guide') return toolGuide(T, t('guide'), D.guide, 't-hot', t('go'));
    if (k === 'list') return list();
    if (k === 'practice') return page(t('prac'), base, QT.map(([y, ic]) => toolRow(T, 'q-' + y, ic, pyF(t('q_' + y)), pyF(t('qs_' + y)))).join(''));
    if (k === 'chat') return chat();
    if (k === 'abbr') return abbr();
    if (k === 'years') return years();
    if (/^t-/.test(k) && TOP.includes(v)) return page(t('t_' + v), base, (v === 'rude' || v === 'scam' ? `<div class="tip warn">${I('priority_high')}<div>${pyF(t('n_' + v))}</div></div>` : '') + rows(D.slang.filter(x => x.t === v)));
    if (/^c-/.test(k)) { const o = byId.get(v); if (o) return card(o); }
    goReplace('/tool/' + T.id);
  };
};
