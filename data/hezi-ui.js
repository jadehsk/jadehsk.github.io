/* Game › 合字 (merge the parts → characters → words). Loaded with data/hezi.js on first open; app.js only passes its helpers in — see gamePage there.
   Routes: #/game/hezi (start) | …/map | …/s-<stage> | …/e-<1|2|3> (endless) | …/book (word lanterns). #/game itself = the list of games (app.js gameHub).
   Look (v95): 瓷牌灯海 — porcelain mahjong tiles on matt ink lacquer, paper slips, thin gold lines, 宋体; a dusk river town that lights up (img/game/).
   Keep it quiet: no candy gradients, thick outlines, bouncing cards, coloured confetti or screen shake (the owner found v94 cheap-looking).
   The band under a tile carries meaning: h person · n nature · a action · m mind/mouth · t things · s = the part that gives the SOUND; gold = finished character.
   Saved in S.hezi = { st: {stage: stars}, best: {level: score}, col: {word: times made}, bon: {bonus word: times}, buy/use: {lamp, swap} (bought / used up), own: {tile set: 1}, skin, seen: 1, mute: 0 } (cloud.js merges it).
   Ink: S.xp keeps counting for the learner's rank; what is spent is S.inkUsed, so buying never lowers a rank.
   window.HZ_CORE = the rules without any screen, so tools/hezi/sim.js can play thousands of rounds to check the difficulty. */
(function () {
  const COLS = 5, ROWS = 7, D = () => window.HSK_HEZI;
  const sk = (a, b) => a < b ? a + b : b + a, rnd = a => a[Math.random() * a.length | 0];
  /* ---------- rules ---------- */
  // which pairs do something, for a set of words; `whole` = characters that fall ready-made
  function active(words, whole) {
    const f = {}, w = {}, cut = new Set();
    for (const x of words) { w[sk(x[0], x[1])] = x; for (const c of x) if (D().rec[c] && !(whole || '').includes(c)) { f[sk(...D().rec[c])] = c; cut.add(c); } }
    return { words, whole: whole || '', f, w, cut, leaf: c => cut.has(c) ? [...D().rec[c]] : [c] };
  }
  // every real word the tiles can spell, asked for or not: worth bonus points. Built once
  let EX = null;
  const extra = () => { if (!EX) { EX = {}; for (const w of [...Object.keys(D().words), ...Object.keys(D().bonus || {})]) { const k = sk(w[0], w[1]); if (!EX[k]) EX[k] = w; } } return EX; };
  // first thing that happens on the board: wanted words, then characters, then bonus words. g[c][r], r = 0 at the bottom; cells are { ch }
  function match(g, A, last) {
    for (const k of ['w', 'f', 'b']) for (let r = 0; r < ROWS + 1; r++) for (let c = 0; c < COLS; c++) for (const [dc, dr] of [[0, 1], [1, 0]]) {
      const x = g[c][r], y = (g[c + dc] || [])[r + dr]; if (!x || !y) continue;
      const h = (k === 'b' ? extra() : A[k])[sk(x.ch, y.ch)]; if (!h) continue;
      const a = { c, r }, b = { c: c + dc, r: r + dr };
      return { kind: k, out: h, a, b, keep: dr || last !== c ? a : b };   // the new character stays where the older tile was
    }
    return null;
  }
  const usable = (ch, A) => Object.keys(A.f).some(k => k.includes(ch)) || Object.keys(A.w).some(k => k.includes(ch));
  // next tile: mostly something the board can use, otherwise the start of a wanted word
  function next(board, orders, A) {
    const cnt = {}, want = {}; board.forEach(x => { cnt[x] = (cnt[x] || 0) + 1; });
    const add = (p, v) => { want[p] = (want[p] || 0) + v / (1 + 2 * (cnt[p] || 0)); };
    const lack = (k, x) => { const y = k[0] === x ? k[1] : k[0]; return (k[0] === k[1] ? cnt[x] % 2 : !cnt[y]) ? y : null; };
    const need = c => orders.some(w => w.includes(c));
    for (const x of Object.keys(cnt)) {
      for (const k in A.f) if (k.includes(x)) { const y = lack(k, x); if (y) add(y, need(A.f[k]) ? 7 : 1.2); }
      for (const k in A.w) if (k.includes(x)) { const y = lack(k, x); if (y) A.leaf(y).forEach(p => add(p, orders.includes(A.w[k]) ? 8 : 1.2)); }
    }
    if (Math.random() < .2 || !Object.keys(want).length) [...rnd(orders.length ? orders : A.words)].forEach(c => A.leaf(c).forEach(p => add(p, 6)));
    let s = Object.values(want).reduce((a, b) => a + b, 0) * Math.random();
    for (const k in want) if ((s -= want[k]) <= 0) return k;
    return Object.keys(want)[0];
  }
  const canDrop = (g, A, c, ch) => g[c].length < ROWS || ch === '灯' || !!(A.w[sk(g[c][ROWS - 1].ch, ch)] || A.f[sk(g[c][ROWS - 1].ch, ch)] || extra()[sk(g[c][ROWS - 1].ch, ch)]);
  // endless: words whose tiles are no longer on the board leave the set, so nothing on the board ever becomes useless
  function prune(words, orders, board) {
    let W = words.slice();
    for (const w of words) { if (orders.includes(w)) continue; const X = W.filter(x => x !== w), A = active(X); if (board.every(b => usable(b, A))) W = X; }
    return W;
  }
  const pool = lv => D().st.filter(s => s[0] === lv).flatMap(s => s[1]);
  // a new order must not clash with the active set: no pair may mean both a word and a character
  function pick(lv, words, avoid) {
    const P = pool(lv).filter(w => !words.includes(w) && !avoid.includes(w)), old = active(words); let best = null, bs = 99;
    // out of a few, take the one that shares the most tiles with the board: more chains, fewer dead ends
    for (let i = 0, ok = 0; i < 60 && ok < 7; i++) { const w = rnd(P), A = active([...words, w]); if (Object.keys(A.w).some(k => A.f[k])) continue; ok++; const v = [...new Set([...w].flatMap(c => A.leaf(c)))].filter(x => !usable(x, old)).length; if (v < bs) { bs = v; best = w; } }
    return best || rnd(P);
  }
  window.HZ_CORE = { COLS, ROWS, active, match, next, canDrop, prune, pick, usable, sk };

  /* ---------- texts ---------- */
  const TX = {
    my: { name: 'စာလုံးပေါင်း', tag: 'အစိတ်အပိုင်းတွေကို ပေါင်း၊ စကားလုံးဖြစ်အောင်လုပ်ပြီး မြို့လေးကို မီးထွန်းပါ', play: 'ကစားမယ်', stage: 'အဆင့် {n}', map: 'အဆင့်များ', endless: 'မဆုံးတမ်း', endless_s: 'အချိန်နဲ့အမျှ မြန်လာမယ်', book: 'မီးပုံး စုဆောင်းမှု', best: 'အကောင်းဆုံး {n}',
      hold: 'သိမ်း', nxt: 'နောက်', lamp: 'မီးပုံး', swap: 'လဲ', pause: 'ခဏရပ်', resume: 'ဆက်ကစားမယ်', restart: 'အစကပြန်စ', quit: 'ထွက်မယ်', sound_on: 'အသံဖွင့်', sound_off: 'အသံပိတ်', win: 'မီးတွေ လင်းပြီ', lose: 'နေရာပြည့်သွားပြီ', lose_s: 'နောက်ထပ် {n} လုံး လိုသေးတယ်', over: 'ဒီည ပြီးပြီ', score: 'ရမှတ်', words: 'စကားလုံး', nextst: 'နောက်အဆင့်', again: 'ထပ်ကစားမယ်', made: 'ဒီပွဲမှာ လုပ်ခဲ့တဲ့ စကားလုံး', none: 'စကားလုံး မရသေးဘူး။ တွဲလို့ရတဲ့ အတုံးတွေကို ကပ်ထားကြည့်ပါ။', newbest: 'မှတ်တမ်းအသစ်', ink: 'မှင် +{n}', swap1: 'လဲချင်တဲ့ အတုံး ၂ ခုကို နှိပ်ပါ', lamp1: 'မီးပုံးကို ချလိုက်ရင် အောက်နဲ့ ဘေးက အတုံးတွေ ရှင်းသွားမယ်', full: 'ဒီတိုင် ပြည့်နေပြီ', bonus: 'မီးပုံး ၁ လုံး ရတယ်', lock: 'ရှေ့အဆင့်ကို အရင်ပြီးအောင် ကစားပါ', hinted: 'အကူအညီ ယူခဲ့', close: 'ပိတ်မယ်', how: 'ကစားနည်း',
      c1: 'တိုင်တစ်ခုကို နှိပ်ပြီး အတုံးကို ချပါ', c2: '子 ကို 女 ရဲ့ ဘေး ဒါမှမဟုတ် အပေါ်မှာ ချပါ', c3: '女 + 子 = 好 ဖြစ်သွားပြီ။ 亻 ကို ဘေးမှာ ချပါ', c4: '尔 ကို 亻 နဲ့ ကပ်အောင် ချပါ။ 你 ဖြစ်လာမယ်', c5: '你 နဲ့ 好 ကပ်ရင် စကားလုံး ဖြစ်တယ်။ အပေါ်က မီးပုံးတွေမှာ လိုချင်တဲ့ စကားလုံးကို ပြထားတယ်',
      h1: 'တိုင်ကို နှိပ်ပြီး အတုံးကို ချပါ။ လက်ကို ဖိဆွဲပြီး နေရာရွေးလို့လည်း ရတယ်။', h2: 'အစိတ်အပိုင်း ၂ ခု ကပ်ရင် **စာလုံး** ဖြစ်တယ်။ 女 + 子 = 好', h3: 'စာလုံး ၂ လုံး ကပ်ရင် **စကားလုံး** ဖြစ်ပြီး ပျောက်သွားတယ်။ 你 + 好 = 你好', h4: 'အပေါ်က မီးပုံး ၃ လုံးမှာ လုပ်ရမယ့် စကားလုံးရဲ့ အဓိပ္ပာယ် ပါတယ်။ မသိရင် မီးပုံးကို နှိပ်ပါ။', h5: 'စကားလုံးတွေ ဆက်တိုက်ရရင် ရမှတ်ပိုများပြီး၊ ၄ ဆင့်ဆက်ရင် မီးပုံးတစ်လုံး ရတယ်။', h6: 'အရောင်က အဓိပ္ပာယ်ရှိတယ်', k_h: 'လူ', k_n: 'သဘာဝ', k_a: 'လုပ်ရပ်', k_m: 'စိတ်၊ စကား', k_t: 'အရာဝတ္ထု', k_s: 'အသံပေးတဲ့အပိုင်း', book_s: '{a} / {b} လုံး ထွန်းပြီး', bonus_w: 'အပိုဆု', bon_t: 'အပိုဆု စကားလုံး', h7: 'မီးပုံးမှာ မတောင်းထားတဲ့ စကားလုံး ဖြစ်သွားရင်လည်း **အပိုဆု** အမှတ်ရပြီး အတုံးတွေ ပျောက်သွားမယ်။', h8: 'ရထားတဲ့ မှင်နဲ့ **ပစ္စည်းဆိုင်** မှာ အကူပစ္စည်းနဲ့ အတုံးဒီဇိုင်း ဝယ်လို့ရတယ်။',
      full_t: 'နေရာပြည့်သွားပြီ', full_s: 'ချစရာနေရာ မကျန်တော့ဘူး', r_lamp: 'မီးပုံးနဲ့ ရှင်းပြီး ဆက်မယ်', r_swap: 'အတုံး ၂ ခု လဲကြည့်မယ်', r_buy: 'အပေါ် ၃ တန်း ရှင်းပြီး ဆက်မယ်', giveup: 'ဒီမှာ ရပ်မယ်', try_hold: 'ဒီအတုံး ချစရာ မရှိဘူး။ “သိမ်း” ကို နှိပ်ပြီး တခြားအတုံးနဲ့ လဲကြည့်ပါ',
      shop: 'ပစ္စည်းဆိုင်', shop_s: 'သုံးလို့ရတဲ့ မှင်', shop_n: 'မှင်သုံးလိုက်လို့ Profile က အဆင့် ကျမသွားပါဘူး။ မှင်ကို ဂိမ်းကစား၊ quiz ဖြေ၊ သင်ခန်းစာလုပ်ရင် ရတယ်။', it_lamp: 'မီးပုံး', it_lamp_s: 'အောက်နဲ့ ဘေးက အတုံးတွေ ရှင်းပေးတယ်', it_swap: 'လဲ', it_swap_s: 'အတုံး ၂ ခုကို နေရာလဲပေးတယ်', have: 'ရှိ {n}', skins: 'အတုံးဒီဇိုင်း', sk_ivory: 'ဆင်စွယ်', sk_qinghua: 'ကြွေဖြူ', sk_moyu: 'ကျောက်စိမ်းနက်', use: 'သုံးမယ်', using: 'သုံးနေတယ်', poor: 'မှင် {n} လိုသေးတယ်', bought: 'ဝယ်ပြီးပြီ' },
    en: { name: 'Merge the characters', tag: 'Join the parts, make words, light up the town', play: 'Play', stage: 'Stage {n}', map: 'Stages', endless: 'Endless', endless_s: 'It gets faster and faster', book: 'Lantern collection', best: 'Best {n}',
      hold: 'Hold', nxt: 'Next', lamp: 'Lantern', swap: 'Swap', pause: 'Paused', resume: 'Continue', restart: 'Start over', quit: 'Leave', sound_on: 'Turn sound on', sound_off: 'Turn sound off', win: 'The lights are on', lose: 'The board is full', lose_s: 'Only {n} more to go', over: 'The night is over', score: 'Score', words: 'Words', nextst: 'Next stage', again: 'Play again', made: 'Words you made', none: 'No words yet. Put tiles that belong together side by side.', newbest: 'New best', ink: 'Ink +{n}', swap1: 'Tap the two tiles to swap', lamp1: 'Drop the lantern to clear the tiles below and beside it', full: 'This column is full', bonus: 'You got a lantern', lock: 'Finish the stage before this one first', hinted: 'used a hint', close: 'Close', how: 'How to play',
      c1: 'Tap a column to drop the tile', c2: 'Drop 子 beside or on top of 女', c3: '女 + 子 = 好. Now drop 亻 beside it', c4: 'Drop 尔 so that it touches 亻. It becomes 你', c5: '你 next to 好 makes a word. The lanterns above show which words are wanted',
      h1: 'Tap a column to drop the tile. You can also press and slide to aim.', h2: 'Two parts that touch become a **character**. 女 + 子 = 好', h3: 'Two characters that touch become a **word** and disappear. 你 + 好 = 你好', h4: 'The three lanterns show the meaning of the words to make. Tap one if you do not know it.', h5: 'Words in quick succession score more; a run of 4 gives you a lantern.', h6: 'Colours mean something', k_h: 'people', k_n: 'nature', k_a: 'actions', k_m: 'mind, speech', k_t: 'things', k_s: 'gives the sound', book_s: '{a} of {b} lit', bonus_w: 'Bonus', bon_t: 'Bonus words', h7: 'A real word that no lantern asked for still counts: you get **bonus** points and the tiles disappear.', h8: 'Spend your ink in the **shop** on helpers and tile sets.',
      full_t: 'The board is full', full_s: 'There is no place left for this tile', r_lamp: 'Use a lantern and go on', r_swap: 'Try swapping two tiles', r_buy: 'Clear the top 3 rows and go on', giveup: 'Stop here', try_hold: 'This tile fits nowhere. Tap “Hold” to change it for another',
      shop: 'Shop', shop_s: 'Ink you can spend', shop_n: 'Spending ink never lowers your rank in Profile. You earn ink from games, quizzes and lessons.', it_lamp: 'Lantern', it_lamp_s: 'Clears the tiles below and beside it', it_swap: 'Swap', it_swap_s: 'Two tiles change places', have: 'You have {n}', skins: 'Tile sets', sk_ivory: 'Ivory', sk_qinghua: 'White porcelain', sk_moyu: 'Dark jade', use: 'Use', using: 'In use', poor: '{n} more ink needed', bought: 'Bought' },
    zh: { name: '合字', tag: '把部件合成汉字，把汉字连成词，点亮小镇', play: '开始', stage: '第 {n} 关', map: '关卡', endless: '无尽模式', endless_s: '越玩越快', book: '灯笼图鉴', best: '最高分 {n}',
      hold: '暂存', nxt: '下一个', lamp: '灯笼', swap: '交换', pause: '暂停', resume: '继续', restart: '重新开始', quit: '离开', sound_on: '打开声音', sound_off: '关闭声音', win: '灯都亮了', lose: '棋盘满了', lose_s: '只差 {n} 个词', over: '今晚结束了', score: '得分', words: '词语', nextst: '下一关', again: '再玩一次', made: '这一局做出的词', none: '还没有做出词。把能组合的块放在一起。', newbest: '新纪录', ink: '墨水 +{n}', swap1: '点两个要交换的块', lamp1: '放下灯笼，清除下面和旁边的块', full: '这一列满了', bonus: '获得一盏灯笼', lock: '先完成前一关', hinted: '用过提示', close: '关闭', how: '玩法',
      c1: '点一列，把块放下去', c2: '把“子”放在“女”的旁边或上面', c3: '女 + 子 = 好。把“亻”放在旁边', c4: '让“尔”挨着“亻”，变成“你”', c5: '“你”和“好”挨在一起就是词。上面的灯笼写着要做的词',
      h1: '点一列放下块，也可以按住滑动来选位置。', h2: '两个部件挨在一起变成**汉字**。女 + 子 = 好', h3: '两个汉字挨在一起变成**词**，然后消失。你 + 好 = 你好', h4: '三盏灯笼写着要做的词的意思。不知道就点一下灯笼。', h5: '连续做词得分更高，连续 4 个送一盏灯笼。', h6: '颜色有意思', k_h: '人', k_n: '自然', k_a: '动作', k_m: '心、语言', k_t: '事物', k_s: '表示读音', book_s: '已点亮 {a} / {b}', bonus_w: '额外', bon_t: '额外的词', h7: '灯笼没有要求的词，只要是真的词，也会消失，还有**额外**加分。', h8: '用墨水在**商店**里换道具和牌面。',
      full_t: '棋盘满了', full_s: '这块牌没有地方可放了', r_lamp: '用一盏灯笼继续', r_swap: '交换两块试试', r_buy: '清掉上面三行继续', giveup: '到此为止', try_hold: '这块放不下，点“暂存”换一块试试',
      shop: '商店', shop_s: '可用的墨水', shop_n: '花掉墨水不会降低个人页的等级。玩游戏、做测验、学课文都能得到墨水。', it_lamp: '灯笼', it_lamp_s: '清除下面和旁边的牌', it_swap: '交换', it_swap_s: '两块牌换位置', have: '有 {n} 个', skins: '牌面', sk_ivory: '象牙', sk_qinghua: '白瓷', sk_moyu: '墨玉', use: '使用', using: '使用中', poor: '还差 {n} 墨水', bought: '已购买' }
  };
  const LANTERN = c => `<svg viewBox="0 0 40 48" aria-hidden="true" fill="none" stroke="${c || '#d9b46a'}" stroke-width="1.7" stroke-linecap="round"><path d="M20 3v6M13 9.500h14M13 37h14M20 37v7"/><path d="M13 9.500C5 13 3.500 18 3.500 23.200S5 33.500 13 37M27 9.500c8 3.500 9.500 8.500 9.500 13.700S35 33.500 27 37" fill="${c ? c : '#d9b46a'}" fill-opacity=".16"/><path d="M20 9.500c-5 4-6 9-6 13.700s1 9.800 6 13.800c5-4 6-9.100 6-13.800s-1-9.700-6-13.700z" fill="${c || '#d9b46a'}" fill-opacity=".28"/></svg>`;
  const DROP = '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1.500c4 5.500 7.500 9.200 7.500 13.500a7.500 7.500 0 0 1-15 0C2.500 10.700 6 7 10 1.500z" fill="currentColor"/></svg>';
  const PRICE = { lamp: 30, swap: 20, back: 40, qinghua: 150, moyu: 300 }, SKINS = ['ivory', 'qinghua', 'moyu'];
  const wait = ms => new Promise(r => setTimeout(r, ms));

  window.HZ_UI = function (A) {
    const { $app, I, esc, n, lang, S, save, say, sayChar, miss, toast, ink, inkLeft, spend, up, swapTo } = A, P = '#/game/hezi';
    const T = (k, v) => { let s = (TX[lang()] || TX.my)[k]; for (const x in v || {}) s = s.replace('{' + x + '}', n(v[x])); return s; };
    const W0 = w => D().words[w] || D().bonus[w], mean = w => W0(w)[lang() === 'my' ? 1 : 2] || W0(w)[1], py = w => W0(w)[0];
    const G = () => { const s = S(); if (!s.hezi) s.hezi = {}; const h = s.hezi; ['st', 'best', 'col', 'bon', 'buy', 'use', 'own'].forEach(k => { h[k] = h[k] || {}; }); return h; };
    const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bag = k => Math.max(0, (G().buy[k] || 0) - (G().use[k] || 0)), skin = () => SKINS.includes(G().skin) ? G().skin : 'ivory';
    let run = null;

    /* ---------- sound effects: plucked strings on the pentatonic scale, made in the browser ---------- */
    let ac = null, bufs = {};
    const NOTES = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
    function snd(kind, i) {
      if (G().mute) return;
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume();
        const t = ac.currentTime + .005;
        const pluck = (hz, at, vol) => {
          const key = Math.round(hz); let b = bufs[key];
          if (!b) { const sr = ac.sampleRate, N = Math.round(sr / hz), len = sr * 1.1 | 0; b = bufs[key] = ac.createBuffer(1, len, sr); const d = b.getChannelData(0); for (let k = 0; k < len; k++) d[k] = k < N ? (Math.random() * 2 - 1) * .7 : (d[k - N] + d[Math.max(0, k - N - 1)]) * .4965; }
          const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.0008, at + 1); s.connect(g).connect(ac.destination); s.start(at);
        };
        const knock = (hz, vol, d) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(hz * .55, t + d); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); };
        const N = k => NOTES[Math.min(k, NOTES.length - 1)];
        if (kind === 'drop') { // a tile set down: short high ring + soft wood
          knock(190, .2, .07); [[2350, .05], [3470, .03]].forEach(([hz, v]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz * (.97 + Math.random() * .06); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + .055); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .06); }); }
        else if (kind === 'fuse') { pluck(N(1 + i), t, .3); pluck(N(3 + i), t + .06, .26); }
        else if (kind === 'word') [0, 2, 4].forEach((x, k) => pluck(N(x + i), t + k * .07, .3));
        else if (kind === 'lamp') { knock(120, .5, .3); pluck(N(5), t + .05, .3); }
        else if (kind === 'win') [0, 2, 3, 5, 7].forEach((x, k) => pluck(N(x), t + k * .11, .32));
        else if (kind === 'lose') [4, 2, 0].forEach((x, k) => pluck(N(x) / 2, t + k * .17, .32));
        else if (kind === 'no') knock(140, .2, .12);
      } catch (e) { /* no audio */ }
    }

    /* ---------- shared pieces of the screen ---------- */
    const shell = (cls, html) => {
      stop(); document.body.classList.add('hz-on');
      $app.innerHTML = `<div class="hz ${cls} sk-${skin()}" lang="${lang()}"><div class="hz-in"><div class="hz-sky"><i class="a"></i><i class="b"></i></div>${html}</div></div>`;
      return $app.querySelector('.hz-in');
    };
    const light = (el, v) => el.querySelector('.hz-sky .b').style.opacity = Math.min(1, v);
    const kindOf = ch => (D().pc[ch] || ['s'])[0];
    // tile face: parts show what they mean (or, for sound parts, how they sound); characters show their pinyin
    function face(ch, full) {
      if (ch === '灯') return LANTERN('#ffd68a');
      const p = D().pc[ch];
      if (full || !p) return `<small>${esc(D().cp[ch] || '')}</small><b>${ch}</b>`;
      return `<b>${ch}</b><small class="m">${esc(p[0] === 's' ? p[1] : p[lang() === 'my' ? 1 : 2])}</small>`;
    }
    const tileHtml = (ch, full, cls) => `<span class="hz-t ${ch === '灯' ? 'lamp' : full ? 'k-c' : 'k-' + kindOf(ch)} ${cls || ''}">${face(ch, full)}</span>`;
    const bar = (title, right) => `<header class="hz-bar"><button class="hz-ic" data-hz="back" aria-label="${T('quit')}">${I('arrow_back')}</button><b>${title}</b>${right || '<span class="hz-ic ghost"></span>'}</header>`;
    const bold = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    const starRow = k => `<span class="hz-stars">${[1, 2, 3].map(i => `<i class="${i <= k ? 'on' : ''}">${I('star', 'fill')}</i>`).join('')}</span>`;
    const chapter = i => D().st[i][0], firstOf = lv => D().st.findIndex(s => s[0] === lv);
    const open = i => i === firstOf(chapter(i)) || G().st[i] > 0 || G().st[i - 1] > 0;
    const nextStage = () => { for (let i = 0; i < D().st.length; i++) if (!G().st[i] && open(i)) return i; return D().st.length - 1; };

    /* ---------- start screen ---------- */
    const inkChip = () => `<button class="hz-ink" data-hz="shop" aria-label="${T('shop')}">${DROP}<b>${n(inkLeft())}</b></button>`;
    function home() {
      const g = G(), k = nextStage(), made = Object.keys(g.col).filter(w => D().words[w]).length, all = Object.keys(D().words).length, lit = Object.keys(g.st).length;
      const el = shell('hz-home', `${bar('', inkChip())}
        <div class="hz-title"><div class="hz-logo">${tileHtml('合', 1)}${tileHtml('字', 1)}</div>
          ${lang() === 'zh' ? '' : `<h1>${T('name')}</h1>`}<p>${T('tag')}</p></div>
        <div class="hz-menu">
          <a class="hz-btn pap" href="${P}/s-${k + 1}"><b>${T('play')}</b><small>${T('stage', { n: k + 1 })}</small></a>
          <div class="hz-panel">
            <a class="hz-row" href="${P}/map"><b>${T('map')}</b><small>${n(lit)} / ${n(D().st.length)}</small>${I('chevron_right')}</a>
            <a class="hz-row" href="${P}/book"><b>${T('book')}</b><small>${n(made)} / ${n(all)}</small>${I('chevron_right')}</a>
            <button class="hz-row" data-hz="shop"><b>${T('shop')}</b><small>${T('it_lamp')}၊ ${T('it_swap')}</small>${I('chevron_right')}</button>
            <button class="hz-row" data-hz="how"><b>${T('how')}</b><small></small>${I('chevron_right')}</button>
            <div class="hz-end"><div><b>${T('endless')}</b><small>${T('endless_s')}</small></div>
              <div class="hz-lv">${[1, 2, 3].map(l => `<a href="${P}/e-${l}"><b>HSK ${l}</b><small>${g.best[l] ? T('best', { n: g.best[l] }) : '–'}</small></a>`).join('')}</div></div>
          </div>
        </div>`.replace('၊ ', lang() === 'my' ? '၊ ' : lang() === 'zh' ? '、' : ', '));
      light(el, .2 + .8 * lit / D().st.length);
    }
    function map() {
      const g = G();
      shell('hz-scroll', `${bar(T('map'))}${[1, 2, 3].map(lv => `<section class="hz-ch"><h2>HSK ${lv}</h2><div class="hz-map">${D().st.map((s, i) => s[0] !== lv ? '' : open(i)
        ? `<a class="hz-st ${g.st[i] ? 'done' : 'now'}" href="${P}/s-${i + 1}"><b>${n(i + 1)}</b>${g.st[i] ? starRow(g.st[i]) : ''}<span class="zh">${s[1][0]}</span></a>`
        : `<button class="hz-st off" data-hz="locked"><b>${n(i + 1)}</b>${I('lock', 'fill')}</button>`).join('')}</div></section>`).join('')}`);
    }
    /* ---------- shop: what ink is for ---------- */
    function shop(after) {
      const old = $app.querySelector('.hz-sheet.shop'), g = G();
      const item = (k, ic) => `<div class="hz-it"><span class="ic">${ic}</span><span class="tx"><b>${T('it_' + k)}</b><small>${T('it_' + k + '_s')}</small><small class="hv">${T('have', { n: bag(k) + (run ? run.free[k] : 0) })}</small></span><button data-hz="buy" data-k="${k}">${DROP}${n(PRICE[k])}</button></div>`;
      const html = `<h3>${T('shop')}</h3><p class="hz-bal">${T('shop_s')} <b>${DROP}${n(inkLeft())}</b></p>${item('lamp', LANTERN('#a07a2e'))}${item('swap', I('swap_horiz'))}
        ${run ? '' : `<p class="hz-kt">${T('skins')}</p><div class="hz-skins">${SKINS.map(k => { const own = k === 'ivory' || g.own[k], on = skin() === k; return `<div class="sk-${k}">${tileHtml('合', 1)}<b>${T('sk_' + k)}</b><button data-hz="${own ? 'skin' : 'buy'}" data-k="${k}" ${on ? 'disabled' : ''}>${on ? T('using') : own ? T('use') : DROP + n(PRICE[k])}</button></div>`; }).join('')}</div>`}
        <p class="hz-sm">${T('shop_n')}</p><button class="hz-btn ln" data-hz="shut">${T('close')}</button>`;
      if (old) { old.querySelector('.hz-card').innerHTML = html; return; }
      const d = sheet(html, 'shop'); if (run && !run.over && !run.pause) { run.pause = true; d.dataset.resume = 1; }
    }
    function buy(k) {
      const g = G(); if (!spend(PRICE[k])) { snd('no'); return toast(T('poor', { n: PRICE[k] - inkLeft() }), 'info'); }
      if (SKINS.includes(k)) { g.own[k] = 1; g.skin = k; reskin(); } else g.buy[k] = (g.buy[k] || 0) + 1;
      save(); snd('fuse', 2); toast(T('bought'), 'ok'); shop(); if (run) run.act.dock(); const c = $app.querySelector('.hz-ink b'); if (c) c.textContent = n(inkLeft());
    }
    const reskin = () => { const h = $app.querySelector('.hz'); SKINS.forEach(k => h.classList.toggle('sk-' + k, k === skin())); };
    function book() {
      const g = G(), W = Object.keys(D().words), k = W.filter(w => g.col[w]).length;
      const el = shell('hz-scroll hz-bk', `${bar(T('book'))}<p class="hz-sub">${T('book_s', { a: k, b: W.length })}</p>${[1, 2, 3].map(lv => `<section class="hz-ch"><h2>HSK ${lv}</h2><div class="hz-book">${pool(lv).map(w => g.col[w]
        ? `<button class="hz-w on" data-hz="say" data-w="${w}"><span class="py">${esc(py(w))}</span><b class="zh">${w}</b><small>${esc(mean(w))}</small></button>`
        : `<span class="hz-w"><small>${esc(mean(w))}</small></span>`).join('')}</div></section>`).join('')}${(B => B.length ? `<section class="hz-ch"><h2>${T('bon_t')} <small>${n(B.length)}</small></h2><div class="hz-book">${B.map(w => `<button class="hz-w on" data-hz="say" data-w="${w}"><span class="py">${esc(py(w))}</span><b class="zh">${w}</b><small>${esc(mean(w))}</small></button>`).join('')}</div></section>` : '')(Object.keys(g.bon).filter(w => D().bonus[w]))}`);
      light(el, k / W.length);
    }
    function sheet(html, cls) { const d = document.createElement('div'); d.className = 'hz-sheet ' + (cls || ''); d.innerHTML = `<div class="hz-card" role="dialog">${html}</div>`; $app.querySelector('.hz-in').appendChild(d); return d; }
    function how() {
      sheet(`<h3>${T('how')}</h3><ul class="hz-how">${[1, 2, 3, 4, 7, 5, 8].map(i => `<li>${bold(T('h' + i))}</li>`).join('')}</ul><p class="hz-kt">${T('h6')}</p><div class="hz-keys">${[['h', '女'], ['n', '氵'], ['a', '扌'], ['m', '讠'], ['t', '宀'], ['s', '青']].map(([k, c]) => `<span>${tileHtml(c, 0)}${T('k_' + k)}</span>`).join('')}</div><button class="hz-btn" data-hz="shut">${T('close')}</button>`);
    }

    /* ---------- a round ---------- */
    function stop() { if (run) { run.dead = true; cancelAnimationFrame(run.raf); run = null; } }
    function play(mode, k) {
      const st = mode === 's' ? D().st[k] : null, lv = st ? st[0] : k;
      const el = shell('hz-play', `
        <div class="hz-top"><button class="hz-ic" data-hz="pause" aria-label="${T('pause')}">${I('pause', 'fill')}</button>
          <div class="hz-prog"><span class="hz-nm">${st ? T('stage', { n: k + 1 }) : 'HSK ' + lv}</span>${st ? `<span class="hz-dots">${'<i></i>'.repeat(st[3])}</span>` : ''}</div>
          <div class="hz-score"><b>${n(0)}</b></div></div>
        <div class="hz-orders"></div>
        <div class="hz-boardw"><div class="hz-combo"></div><div class="hz-board" aria-label="合字">${'<span class="hz-col"></span>'.repeat(COLS)}<div class="hz-tiles"></div></div><div class="hz-coach"></div></div>
        <div class="hz-dock">
          <button class="hz-slot" data-hz="hold"><span class="hz-sl"></span><em>${T('hold')}</em></button>
          <div class="hz-slot nx"><span class="hz-sl n1"></span><span class="hz-sl n2"></span><em>${T('nxt')}</em></div>
          <button class="hz-slot tool" data-hz="lamp"><span class="hz-sl">${LANTERN()}</span><em>${T('lamp')}</em><i class="ct"></i></button>
          <button class="hz-slot tool" data-hz="swap"><span class="hz-sl ic">${I('swap_horiz')}</span><em>${T('swap')}</em><i class="ct"></i></button>
        </div><canvas class="hz-fx"></canvas>`);
      const q = s => el.querySelector(s), R = run = { mode, k, lv, el, g: [[], [], [], [], []], q: [], hold: null, held: false, aim: 2, busy: true, pause: false, score: 0, combo: 0, since: 9, made: [], extra: [], free: { lamp: 1, swap: 1 }, hinted: new Set(), drops: 0, done: 0, fuse: 0, sel: null, dead: false, parts: [], idle: 0, uid: 0 };
      const $tiles = q('.hz-tiles'), $board = q('.hz-board'), $or = q('.hz-orders'), $coach = q('.hz-coach'), cv = q('.hz-fx'), cx = cv.getContext('2d');
      const all = () => R.g.flat().map(t => t.ch).concat(R.q, R.cur && R.cur !== '灯' ? [R.cur] : [], R.hold ? [R.hold] : []);
      const isFull = ch => ch !== '灯' && !Object.keys(R.A.f).some(p => p.includes(ch));
      if (st) { const W = []; while (W.length < st[3]) W.push(...st[1].slice().sort(() => Math.random() - .5)); R.left = W.slice(0, st[3]); R.words = st[1]; R.A = active(st[1], st[2]); }
      else { R.words = []; R.left = []; for (let i = 0; i < 3; i++) { const w = pick(lv, R.words, []); R.words.push(w); R.left.push(w); } R.A = active(R.words); }
      R.goal = st ? st[3] : 0; R.orders = [];
      // next wanted word: not one that is already hanging above, when there is a choice
      const take = () => { const i = R.left.findIndex(w => !R.orders.some(o => !o.ok && o.w === w)); return R.left.splice(Math.max(0, i), 1)[0]; };
      while (R.orders.length < 3) R.orders.push({ w: take() });
      const coachOn = st && k === 0 && !G().seen; R.script = coachOn ? ['女', '子', '亻', '尔'] : [];
      if (coachOn && !R.orders.some(o => o.w === '你好')) R.orders[0] = { w: '你好' };
      const orderW = () => R.orders.filter(o => !o.ok).map(o => o.w);
      const draw = () => { let c, i = 0; do c = R.script.shift() || next(all(), orderW(), R.A); while (!coachOn && R.q.length > 1 && c === R.q[R.q.length - 1] && c === R.q[R.q.length - 2] && i++ < 8); return c; };

      /* sizes */
      let s = 60, gap = 4;
      const size = () => {
        const W = el.clientWidth, H = el.clientHeight; s = Math.floor(Math.min((W - 34) / COLS, (H - (H < 620 ? 214 : 246)) / (ROWS + 1), 78));
        el.style.setProperty('--s', s + 'px'); const d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
        R.g.forEach((col, c) => col.forEach((t, r) => put(t, c, r))); if (R.curEl) put(R.curEl, R.aim, ROWS);
      };
      const X = c => c * s, Y = r => (ROWS - r) * s;
      const put = (t, c, r) => { (t.el || t).style.transform = `translate(${X(c)}px,${Y(r)}px)`; };
      function mk(ch) {
        const e = document.createElement('div'), full = isFull(ch); e.className = `hz-t ${ch === '灯' ? 'lamp' : full ? 'k-c' : 'k-' + kindOf(ch)}`; e.innerHTML = `<div class="f">${face(ch, full)}</div>`; $tiles.appendChild(e); return e;
      }
      const inner = e => e.firstElementChild;
      const pop = (e, fr, ms) => { if (!still()) inner(e).animate(fr, { duration: ms, easing: 'cubic-bezier(.2,.7,.3,1)' }); };

      /* effects: sparks and rising lanterns */
      const center = (c, r) => { const b = $board.getBoundingClientRect(), o = el.getBoundingClientRect(); return [b.left - o.left + (c + .5) * s, b.top - o.top + (ROWS - r + .5) * s]; };
      // gold dust that drifts off the strokes, and a soft ring of ink where a tile lands or a character forms
      function dust(x, y, k2) { if (still()) return; for (let i = 0; i < k2; i++) R.parts.push({ x: x + (Math.random() - .5) * s * .8, y: y + (Math.random() - .5) * s * .7, vx: (Math.random() - .5) * 26, vy: -(8 + Math.random() * 34), l: .6 + Math.random() * .8, t: -Math.random() * .12, z: .6 + Math.random() * 1.1 }); }
      function ring(x, y, rgb, big) { if (!still()) R.parts.push({ ring: rgb, x, y, l: .42, t: 0, z: s * (big || .85) }); }
      function rise(x, y, tx, ty) { R.parts.push({ lan: 1, x0: x, y0: y, x, y, tx, ty, l: still() ? .2 : .7, t: 0 }); }
      function sky() { if (still()) return; const W = el.clientWidth, H = el.clientHeight; for (let i = 0; i < 14; i++) R.parts.push({ lan: 2, x: Math.random() * W, y: H * (.55 + Math.random() * .55), vy: -(26 + Math.random() * 40), sw: Math.random() * 6, z: .5 + Math.random() * .6, l: 9, t: -Math.random() * 1.6 }); }
      function lan(x, y, z, a) {
        cx.save(); cx.globalAlpha = a; cx.translate(x, y); cx.scale(z, z); const g = cx.createRadialGradient(0, 0, 1, 0, 0, 26); g.addColorStop(0, 'rgba(255,206,128,.75)'); g.addColorStop(.35, 'rgba(255,190,104,.22)'); g.addColorStop(1, 'rgba(255,190,104,0)'); cx.fillStyle = g; cx.fillRect(-26, -26, 52, 52);
        cx.fillStyle = '#ffdc9c'; cx.beginPath(); cx.roundRect ? cx.roundRect(-4, -5, 8, 10, 2) : cx.rect(-4, -5, 8, 10); cx.fill(); cx.restore();
      }
      let last = performance.now();
      const loop = now => {
        if (R.dead) return; if (!el.isConnected) return stop();
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        cx.clearRect(0, 0, el.clientWidth, el.clientHeight); cx.globalAlpha = 1;
        R.parts = R.parts.filter(p => (p.t += dt) < p.l);
        for (const p of R.parts) {
          if (p.t < 0) continue;
          if (p.lan === 1) { const u = p.t / p.l, e = u * u * (3 - 2 * u); lan(p.x0 + (p.tx - p.x0) * e, p.y0 + (p.ty - p.y0) * e - Math.sin(u * 3.14) * 30, 1.5 - .4 * u, 1); }
          else if (p.lan === 2) { p.y += p.vy * dt; lan(p.x + Math.sin(p.t * .9 + p.sw) * 9, p.y, p.z, Math.min(1, p.t, (p.l - p.t) / 2)); }
          else if (p.ring) { const u = p.t / p.l, e = 1 - (1 - u) * (1 - u), z = p.z * (.45 + .75 * e), g = cx.createRadialGradient(p.x, p.y, z * .55, p.x, p.y, z); g.addColorStop(0, `rgba(${p.ring},0)`); g.addColorStop(.75, `rgba(${p.ring},${.5 * (1 - u)})`); g.addColorStop(1, `rgba(${p.ring},0)`); cx.fillStyle = g; cx.fillRect(p.x - z, p.y - z, z * 2, z * 2); }
          else { p.x += p.vx * dt; p.y += p.vy * dt; const u = p.t / p.l; cx.globalAlpha = Math.min(1, u * 6) * (1 - u); cx.fillStyle = '#f0d79c'; cx.beginPath(); cx.arc(p.x, p.y, p.z, 0, 7); cx.fill(); cx.globalAlpha = 1; }
        }
        if (!R.pause && !R.busy && !document.hidden) {
          if (!st) { R.fuse += dt; const lim = R.limit(); if (R.curEl) R.curEl.style.setProperty('--fu', Math.max(0, 1 - R.fuse / lim)); if (R.curEl) R.curEl.classList.toggle('hot', lim - R.fuse < 1.6); if (R.fuse >= lim) { R.fuse = 0; const c = bestOpen(R.aim); c == null ? full() : drop(c); } }
          else if (!coachOn && (R.idle += dt) > 7) { R.idle = -8; nudge(); }
        }
        R.raf = requestAnimationFrame(loop);
      };
      R.limit = () => Math.max(3.2, 9.5 - R.made.length * .16);
      const bestOpen = c => canDrop(R.g, R.A, c, R.cur) ? c : [0, 1, 2, 3, 4].find(x => canDrop(R.g, R.A, x, R.cur));
      // after a pause to think: the tiles that go with the current one wobble
      function nudge() { R.g.flat().forEach(t => { if (R.A.w[sk(t.ch, R.cur)] || R.A.f[sk(t.ch, R.cur)]) inner(t.el).animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(0)' }], { duration: 420, iterations: 2 }); }); }

      /* screen updates */
      function orders() {
        $or.innerHTML = R.orders.map((o, i) => { const seen = G().col[o.w], show = !seen || o.hint; return `<button class="hz-o ${o.ok ? 'ok' : ''} ${o.fresh ? 'fresh' : ''} ${show ? 'show' : ''}" data-hz="order" data-i="${i}"><span class="hz-ol">${LANTERN(o.ok ? '#d08a1c' : '#9aa39b')}</span><span class="tx">${show ? `<b class="zh">${o.w}</b>` : ''}<span>${esc(mean(o.w))}</span></span></button>`; }).join('');
        R.orders.forEach(o => { o.fresh = false; });
        el.querySelectorAll('.hz-dots i').forEach((d, i) => d.classList.toggle('on', i < R.done));
        light(el, st ? .1 + .9 * R.done / R.goal : (R.made.length % 21) / 20);
      }
      function dock() {
        q('[data-hz="hold"] .hz-sl').innerHTML = R.hold ? tileHtml(R.hold, isFull(R.hold)) : ''; q('[data-hz="hold"]').classList.toggle('used', R.held);
        q('.n1').innerHTML = R.q[0] ? tileHtml(R.q[0], isFull(R.q[0])) : ''; q('.n2').innerHTML = R.q[1] ? tileHtml(R.q[1], isFull(R.q[1])) : '';
        ['lamp', 'swap'].forEach(k => { const v = has(k), b = q(`[data-hz="${k}"]`); b.querySelector('.ct').textContent = v ? n(v) : '+'; b.classList.toggle('none', !v); });
        q('[data-hz="swap"]').classList.toggle('on', !!R.sel);
      }
      // the free helper of the round goes first, then the ones bought in the shop
      const has = k => R.free[k] + bag(k), take1 = k => { if (R.free[k]) R.free[k]--; else { G().use[k] = (G().use[k] || 0) + 1; save(); } };
      const coach = x => { $coach.innerHTML = x ? `<span>${esc(x)}</span>` : ''; };
      function aim(c) { R.aim = c; if (R.curEl) put(R.curEl, c, ROWS); el.querySelectorAll('.hz-col').forEach((x, i) => { x.classList.toggle('on', i === c); x.classList.toggle('bad', i === c && R.cur && !canDrop(R.g, R.A, c, R.cur)); }); }
      function setCur(ch) { if (R.curEl) R.curEl.remove(); R.cur = ch; R.curEl = mk(ch); R.curEl.classList.add('cur'); if (!st) R.curEl.classList.add('timed'); put(R.curEl, R.aim, ROWS); pop(R.curEl, [{ transform: 'scale(.6)' }, { transform: 'scale(1)' }], 160); aim(R.aim); R.fuse = 0; }
      const addScore = v => { R.score += v; const b = q('.hz-score b'); b.textContent = n(R.score); if (!still()) b.animate([{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }], 200); };

      /* one turn */
      function turn() {
        if (R.dead) return;
        while (R.q.length < 3) R.q.push(draw());
        setCur(R.q.shift()); while (R.q.length < 2) R.q.push(draw());
        R.held = false; R.busy = false; R.idle = 0; dock();
        if (coachOn) { { const has = c => R.g.flat().some(t => t.ch === c), d = R.made.includes('你好'); if (R.drops >= 6 || d) R.taught = (R.taught || 0) + 1; coach(R.drops < 4 ? T('c' + (R.drops + 1)) : (R.taught || 0) > 2 ? '' : d || has('你') ? T('c5') : T('c4')); if (R.drops < 8) nudge(); } if (R.drops >= 6 && !G().seen) { G().seen = 1; save(); } }
        if (blocked()) return;
        if (R.buf != null) { const c = R.buf; R.buf = null; drop(c); }
      }
      // nowhere to put the tile: say so at once and offer every way on (helper, ink, start over). Returns true when the turn cannot go on
      const stuck = ch => ![0, 1, 2, 3, 4].some(c => canDrop(R.g, R.A, c, ch));
      function blocked() {
        if (!stuck(R.cur)) return false;
        if (!R.held && !stuck(R.hold || R.q[0])) { coach(T('try_hold')); return false; }
        full(); return true;
      }
      function full() {
        if (R.over || R.pause) return; R.pause = true; R.buf = null; coach(''); snd('no');
        const ways = [has('lamp') ? `<button class="hz-btn" data-hz="r_lamp">${T('r_lamp')}</button>` : '', has('swap') ? `<button class="hz-btn ${has('lamp') ? 'ln' : ''}" data-hz="r_swap">${T('r_swap')}</button>` : '', inkLeft() >= PRICE.back ? `<button class="hz-btn ln" data-hz="r_buy">${T('r_buy')}<span class="hz-pr">${DROP}${n(PRICE.back)}</span></button>` : ''].join('');
        if (!ways) { R.pause = false; return end(false); }
        sheet(`<h3>${T('full_t')}</h3><p class="hz-ls">${T('full_s')}${st ? '<br>' + T('lose_s', { n: R.goal - R.done }) : ''}</p><div class="hz-acts">${ways}<button class="hz-btn ln" data-hz="restart">${T('restart')}</button><button class="hz-btn tx" data-hz="r_end">${T('giveup')}</button></div>`, 'full');
      }
      async function drop(c) {
        if (R.dead || R.pause || R.sel) return;
        if (R.busy) { R.buf = c; return; }
        if (c == null) return full();
        if (!canDrop(R.g, R.A, c, R.cur)) { aim(c); snd('no'); if (!still()) inner(R.curEl).animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 160); return; }
        R.busy = true; aim(c); R.drops++; R.since++; if (R.since > 5 && R.combo) { R.combo = 0; combo(); }
        const ch = R.cur, e = R.curEl; R.cur = R.curEl = null; e.classList.remove('cur', 'timed', 'hot');
        const r = R.g[c].length, t = { ch, el: e, id: ++R.uid }, ms = still() ? 0 : 110 + (ROWS - r) * 16;
        e.style.transition = `transform ${ms}ms cubic-bezier(.45,0,.75,.75)`; void e.offsetWidth; put(e, c, r); await wait(ms); if (R.dead) return; e.style.transition = '';
        if (ch === '灯') return boom(c, r, e);
        R.g[c].push(t); snd('drop'); pop(e, [{ transform: 'scale(1.02,.95)', transformOrigin: '50% 100%' }, { transform: 'scale(1)', transformOrigin: '50% 100%' }], 150); { const [x, y] = center(c, r); ring(x, y + s * .3, '8,18,17', 1); }
        await settle(c); if (!R.dead) after();
      }
      async function boom(c, r, e) {
        coach(''); snd('lamp'); const [x, y] = center(c, r); ring(x, y, '255,214,138', 2.4); dust(x, y, 40); e.remove(); if (navigator.vibrate) navigator.vibrate(20);
        const hit = [[c, r - 1], [c - 1, r - 1], [c + 1, r - 1], [c - 1, r], [c + 1, r]].filter(([a, b]) => R.g[a] && R.g[a][b]).sort((p, z) => z[1] - p[1]);
        hit.forEach(([a, b]) => { const t = R.g[a].splice(b, 1)[0]; vanish(t.el); const [px, py2] = center(a, b); dust(px, py2, 8); });
        fall(); await wait(200); await settle(c); if (!R.dead) after();
      }
      const vanish = e => { const a = inner(e).animate([{ opacity: 1, filter: 'brightness(1)' }, { opacity: 1, filter: 'brightness(1.12)', offset: .3 }, { opacity: 0, filter: 'brightness(1.25)' }], { duration: still() ? 1 : 260, easing: 'ease-out', fill: 'forwards' }); a.onfinish = () => e.remove(); };
      function fall() { R.g.forEach((col, c) => col.forEach((t, r) => { t.el.style.transition = still() ? '' : 'transform .17s cubic-bezier(.5,0,.8,.8)'; put(t, c, r); })); }
      // everything the drop sets off, one step at a time
      async function settle(lastC) {
        let chain = 0, m;
        while (!R.dead && (m = match(R.g, R.A, lastC))) {
          const ta = R.g[m.a.c][m.a.r], tb = R.g[m.b.c][m.b.r]; chain++;
          const [ax, ay] = center(m.a.c, m.a.r), [bx, by] = center(m.b.c, m.b.r), mx = (ax + bx) / 2, my = (ay + by) / 2;
          if (m.kind === 'f') {
            const keep = m.keep === m.a ? ta : tb, go = keep === ta ? tb : ta, kp = m.keep, gp = kp === m.a ? m.b : m.a;
            go.el.style.zIndex = 3; go.el.style.transition = 'transform .12s ease-in'; put(go, kp.c, kp.r); await wait(still() ? 0 : 120); if (R.dead) return;
            go.el.remove(); keep.el.remove(); const nt = R.g[kp.c][kp.r] = { ch: m.out, el: mk(m.out), id: ++R.uid }, e = nt.el; put(nt, kp.c, kp.r); R.g[gp.c].splice(gp.r, 1);
            e.classList.add('new'); setTimeout(() => e.classList.remove('new'), 520);
            pop(e, [{ transform: 'scale(.94)' }, { transform: 'scale(1)' }], 220);
            const [kx, ky] = center(kp.c, kp.r); ring(kx, ky, '231,205,146', 1.25); snd('fuse', Math.min(6, R.combo + chain - 1)); addScore(10 * chain);
            fall(); const nx = match(R.g, R.A, lastC); if (!nx || nx.kind === 'f') sayChar(m.out, D().cp[m.out]);
            await wait(still() ? 30 : 250);
          } else {
            const w = m.out, bon = m.kind === 'b'; [ta, tb].forEach(t => { t.el.classList.add('glow'); t.el.style.zIndex = 4; });
            pop(ta.el, [{ transform: 'translateY(0)' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(-4px)' }], 170); pop(tb.el, [{ transform: 'translateY(0)' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(-4px)' }], 170);
            R.combo = R.since <= 5 || chain > 1 ? R.combo + 1 : 1; R.since = 0; const cb = R.combo;
            snd('word', Math.min(5, cb - 1)); say(w); if (navigator.vibrate) navigator.vibrate(10);
            const o = bon ? null : R.orders.find(x => x.w === w && !x.ok), oi = R.orders.indexOf(o);
            const pts = (bon ? 30 : 50) * cb * (o ? 2 : 1); addScore(pts); banner(w, pts, bon); await wait(still() ? 60 : 300); if (R.dead) return;
            const col = bon && !D().words[w] ? G().bon : G().col; col[w] = (col[w] || 0) + 1; (bon ? R.extra : R.made).push(w); save();
            [[m.a, ta], [m.b, tb]].sort((p, z) => z[0].r - p[0].r).forEach(([p, t]) => { R.g[p.c].splice(p.r, 1); vanish(t.el); }); dust(ax, ay, 14 + cb * 3); dust(bx, by, 14 + cb * 3); ring(mx, my, '240,215,156', 1.1 + Math.min(1.4, cb * .25));
            if (cb >= 2) { const b = q('.hz-board'); b.classList.remove('gl'); void b.offsetWidth; b.classList.add('gl'); }
            if (cb % 4 === 0) { R.free.lamp++; dock(); toast(T('bonus'), 'ok'); }
            combo();
            if (o) { const oe = $or.children[oi]; const a = oe.getBoundingClientRect(), z = el.getBoundingClientRect(); rise(mx, my, a.left - z.left + a.width / 2, a.top - z.top + 20); o.ok = true; R.done++; setTimeout(() => { if (!R.dead) { orders(); } }, 620); setTimeout(() => { if (!R.dead) refill(o); }, 1250); }
            fall(); await wait(still() ? 30 : 190);
          }
        }
      }
      function refill(o) {
        const i = R.orders.indexOf(o); if (i < 0) return;
        if (st) { if (R.left.length) R.orders[i] = { w: take(), fresh: true }; }
        else { const cur = orderW(); R.words = prune(R.words, cur, all()); const w = pick(lv, R.words, R.made.slice(-4)); R.words.push(w); R.A = active(R.words); R.orders[i] = { w, fresh: true }; }
        orders();
      }
      let banT;
      function banner(w, pts, bon) {
        let b = q('.hz-ban'); if (b) b.remove(); b = document.createElement('div'); b.className = 'hz-ban'; b.innerHTML = `<span class="py">${esc(py(w))}</span><b class="zh">${w}</b><small>${esc(mean(w))}</small><em>${bon ? T('bonus_w') + ' ' : ''}+${n(pts)}</em>`; q('.hz-boardw').appendChild(b);
        clearTimeout(banT); banT = setTimeout(() => b.remove(), 1250);
      }
      function combo() { const c = q('.hz-combo'); c.innerHTML = R.combo > 1 ? `<b><i>连</i>${n(R.combo)}</b>` : ''; if (R.combo > 1 && !still()) c.firstChild.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'ease-out' }); }
      function after() { if (st && R.done >= R.goal) return end(true); turn(); }

      async function end(win) {
        if (R.over) return; R.over = true; R.busy = true; coach('');
        await wait(win ? 900 : 350); if (R.dead) return;
        const g = G(), uniq = [...new Set(R.made)], xt = [...new Set(R.extra)].filter(w => !uniq.includes(w)), hint = [...R.hinted]; let stars = 0, got, best = false;
        if (st) {
          const par = D().st[k][4] || 40; stars = win ? (R.drops <= par ? 3 : R.drops <= par * 1.45 ? 2 : 1) : 0;
          got = win ? (g.st[k] ? 5 : 15) + stars * 3 : Math.min(5, uniq.length); if (win) g.st[k] = Math.max(g.st[k] || 0, stars);
        } else { got = Math.min(40, R.made.length + R.extra.length); if (R.score > (g.best[lv] || 0)) { best = g.best[lv] > 0; g.best[lv] = R.score; } }
        if (got) ink(got); hint.forEach(miss); save(); snd(win || !st ? 'win' : 'lose'); if (win || !st) { light(el, 1); sky(); }
        const list = uniq.concat(xt, hint.filter(w => !uniq.includes(w)));
        await wait(win ? 700 : 200); if (R.dead) return;
        sheet(`<h3>${st ? (win ? T('win') : T('lose')) : T('over')}</h3>
          ${st ? (win ? `<div class="hz-big">${starRow(stars)}</div>` : `<p class="hz-ls">${T('lose_s', { n: R.goal - R.done })}</p>`) : ''}
          <div class="hz-nums"><span><b>${n(R.score)}</b>${T('score')}</span><span><b>${n(R.made.length + R.extra.length)}</b>${T('words')}</span>${got ? `<span><b>+${n(got)}</b>${T('ink', { n: '' }).replace(/\s*\+\s*/, '')}</span>` : ''}</div>${best ? `<p class="hz-nb">${T('newbest')}</p>` : ''}
          <p class="hz-kt">${list.length ? T('made') : T('none')}</p><div class="hz-made">${list.map(w => `<button data-hz="say" data-w="${w}"><span class="py">${esc(py(w))}</span><b class="zh">${w}</b><small>${esc(mean(w))}${hint.includes(w) ? `<i>${T('hinted')}</i>` : xt.includes(w) ? `<i class="g">${T('bonus_w')}</i>` : ''}</small>${I('volume_up')}</button>`).join('')}</div>
          <div class="hz-acts">${st && win && k + 1 < D().st.length ? `<button class="hz-btn" data-hz="next" data-i="${k + 2}">${T('nextst')}</button><button class="hz-btn ln" data-hz="restart">${T('again')}</button>` : `<button class="hz-btn" data-hz="restart">${T(st && !win ? 'restart' : 'again')}</button>`}<button class="hz-btn tx" data-hz="quit">${T('quit')}</button></div>`, 'end');
      }

      /* input */
      const colAt = e => { const b = $board.getBoundingClientRect(); return Math.max(0, Math.min(COLS - 1, Math.floor((e.clientX - b.left) / s))); };
      let down = false;
      $board.addEventListener('pointerdown', e => {
        if (R.pause || R.over) return; e.preventDefault();
        if (R.sel) { const b = $board.getBoundingClientRect(), c = colAt(e), r = ROWS - Math.floor((e.clientY - b.top) / s); return tapSwap(c, r); }
        down = true; try { $board.setPointerCapture(e.pointerId); } catch (x) { /* mouse */ } aim(colAt(e));
      });
      $board.addEventListener('pointermove', e => { if (!R.sel && (down || e.pointerType === 'mouse') && !R.pause && !R.over) { const c = colAt(e); if (c !== R.aim) aim(c); } });
      $board.addEventListener('pointerup', e => { if (!down) return; down = false; drop(colAt(e)); });
      $board.addEventListener('pointercancel', () => { down = false; });
      async function tapSwap(c, r) {
        const t = R.g[c][r]; if (!t || R.busy) return;
        if (!R.sel.length) { R.sel.push([c, r]); t.el.classList.add('pick'); return; }
        const [c0, r0] = R.sel[0], t0 = R.g[c0][r0]; t0.el.classList.remove('pick'); if (t0 === t) { R.sel = []; return; }
        R.sel = null; take1('swap'); R.busy = true; R.g[c0][r0] = t; R.g[c][r] = t0; fall(); snd('drop'); coach(''); dock(); await wait(190);
        const cur = R.cur; await settle(c); if (R.dead) return; if (st && R.done >= R.goal) return end(true); R.cur = cur; R.busy = false; dock(); if (!R.over) blocked();
      }
      R.act = {
        hold() { if (R.busy || R.held || R.sel || R.cur === '灯') return; const c = R.cur; if (R.hold) { setCur(R.hold); R.hold = c; } else { R.hold = c; setCur(R.q.shift()); R.q.push(draw()); } R.held = true; snd('drop'); coach(''); dock(); blocked(); },
        dock, r_lamp() { R.pause = false; R.act.lamp(); }, r_swap() { R.pause = false; R.act.swap(); }, r_end() { R.pause = false; end(false); },
        async r_buy() { if (!spend(PRICE.back)) return; save(); R.pause = false; R.busy = true; snd('lamp'); R.g.forEach((col, c) => { while (col.length > ROWS - 3) { const t = col.pop(), [x, y] = center(c, col.length); vanish(t.el); dust(x, y, 6); } }); await wait(280); if (R.dead) return; R.busy = false; R.fuse = 0; dock(); blocked(); },
        lamp() { if (R.busy || R.cur === '灯' || R.sel) return; if (!has('lamp')) return shop(); take1('lamp'); R.q.unshift(R.cur); setCur('灯'); coach(T('lamp1')); setTimeout(() => { if (!R.dead && !coachOn) coach(''); }, 2600); dock(); },
        swap() { if (R.busy) return; if (!has('swap')) return shop(); if (R.sel) { R.sel.forEach(([c, r]) => R.g[c][r].el.classList.remove('pick')); R.sel = null; coach(''); } else { if (R.g.flat().length < 2) return; R.sel = []; coach(T('swap1')); } dock(); },
        order(i) { const o = R.orders[i]; if (!o || o.ok) return; if (G().col[o.w] && !o.hint) { o.hint = true; R.hinted.add(o.w); orders(); } say(o.w); },
        pause() { if (R.over || R.pause) return; R.pause = true; sheet(`<h3>${T('pause')}</h3><div class="hz-acts"><button class="hz-btn" data-hz="resume">${T('resume')}</button><button class="hz-btn ln" data-hz="how">${T('how')}</button><button class="hz-btn ln" data-hz="mute">${T(G().mute ? 'sound_on' : 'sound_off')}</button><button class="hz-btn ln" data-hz="restart">${T('restart')}</button><button class="hz-btn tx" data-hz="quit">${T('quit')}</button></div>`, 'pz'); }
      };
      R.drop = drop; R.setAim = aim; R.size = size;
      orders(); size(); R.raf = requestAnimationFrame(loop); setTimeout(turn, 250);
    }

    /* ---------- taps and keys (one listener for all screens) ---------- */
    $app.addEventListener('click', e => {
      const b = e.target.closest('[data-hz]'); if (!b || !$app.querySelector('.hz')) return; const a = b.dataset.hz, sh = b.closest('.hz-sheet');
      if (a === 'say') return say(b.dataset.w);
      if (a === 'locked') return toast(T('lock'), 'lock');
      if (a === 'how') return how();
      if (a === 'shut') { if (sh.dataset.resume && run) run.pause = false; return sh.remove(); }
      if (a === 'back') return up($app.querySelector('.hz-home') ? '#/game' : P);   // always the page above, never “the last page”
      if (a === 'quit') return up(P);
      if (a === 'next') return swapTo(P + '/s-' + b.dataset.i);
      if (a === 'shop') return shop(); if (a === 'buy') return buy(b.dataset.k);
      if (a === 'skin') { G().skin = b.dataset.k; save(); reskin(); return shop(); }
      if (/^r_/.test(a) && run) { sh.remove(); return run.act[a](); }
      if (a === 'resume') { run.pause = false; return sh.remove(); }
      if (a === 'mute') { G().mute = G().mute ? 0 : 1; save(); b.textContent = T(G().mute ? 'sound_on' : 'sound_off'); return; }
      if (a === 'restart') return play(run.mode, run.k);
      if (run && run.act[a]) run.act[a](+b.dataset.i);
    });
    addEventListener('resize', () => { if (run) run.size(); });
    addEventListener('keydown', e => {
      if (!run || run.pause || run.over || !run.el.isConnected) return; const R = run;
      if (e.key === 'ArrowLeft') R.setAim(Math.max(0, R.aim - 1)); else if (e.key === 'ArrowRight') R.setAim(Math.min(COLS - 1, R.aim + 1));
      else if (e.key === 'ArrowDown' || e.key === ' ') R.drop(R.aim); else if (/^[1-5]$/.test(e.key)) R.drop(+e.key - 1); else if (e.key === 'Shift') R.act.hold(); else if (e.key === 'Escape') R.act.pause(); else return;
      e.preventDefault();
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden && run && !run.over) run.act.pause(); });
    addEventListener('hashchange', () => { if (!/^#\/game\/hezi/.test(location.hash)) { stop(); document.body.classList.remove('hz-on'); } });
    window.HZ_RUN = () => run;   // for tests

    if (!document.getElementById('hzcss')) { const c = document.createElement('style'); c.id = 'hzcss'; c.textContent = CSS; document.head.appendChild(c); }
    return k => {
      const m = /^([se])-(\d+)$/.exec(k || '');
      if (m) { const i = +m[2]; if (m[1] === 'e' && i <= 3 && i) return play('e', i); if (m[1] === 's' && D().st[i - 1]) return open(i - 1) ? play('s', i - 1) : map(); }
      if (k === 'map') return map(); if (k === 'book') return book(); home();
    };
  };

  const CSS = `
@font-face { font-family: 'HZ Song'; src: url(fonts/hezi-serif.woff2) format('woff2'); font-weight: 700; font-display: block; }
body.hz-on { overflow: hidden; background: #142422; }
body.hz-on .toast { top: 150px; bottom: auto; } body.hz-on .toast.warn { display: none; }
.hz { --pap: #f4ebdd; --pap2: #e9dfcd; --tx: #26312e; --tx2: #66716a; --gold: #d9b46a; --line: rgba(217, 180, 106, .34); --lac: #1e302d; --song: 'HZ Song', 'Noto Serif SC', 'Songti SC', 'SimSun', serif;
  position: fixed; inset: 0; z-index: 60; background: #142422; color: var(--pap); display: flex; justify-content: center; font-family: 'Plus Jakarta Sans', 'Noto Sans SC', 'Noto Sans Myanmar', 'Padauk', sans-serif; font-weight: 500; -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; }
.hz[lang="my"] { font-family: 'Noto Sans Myanmar', 'Padauk', 'Noto Sans SC', sans-serif; }
.hz * { box-sizing: border-box; }
.hz .zh, .hz-t b { font-family: var(--song); font-weight: 700; }
.hz a { color: inherit; text-decoration: none; } .hz button { font: inherit; color: inherit; border: 0; background: none; padding: 0; cursor: pointer; }
.hz button:focus-visible, .hz a:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
.hz-in { position: relative; width: 100%; max-width: 480px; height: 100%; display: flex; flex-direction: column; padding: env(safe-area-inset-top) 0 env(safe-area-inset-bottom); overflow: hidden; isolation: isolate; }
.hz-sky { position: absolute; inset: 0; z-index: -1; background: #142422; }
.hz-sky i { position: absolute; left: 0; right: 0; top: 0; min-height: 100%; aspect-ratio: 682 / 1023; background: url(img/game/town.webp) 58% top / cover no-repeat; }
.hz-sky .b { background-image: url(img/game/town-lit.webp); opacity: 0; transition: opacity 1.6s ease; }
.hz-play .hz-sky i { min-height: 0; top: -13%; -webkit-mask-image: linear-gradient(#000 70%, transparent); mask-image: linear-gradient(#000 70%, transparent); }
.hz-ic { width: 44px; height: 44px; display: grid; place-items: center; flex: none; } .hz-ic .msr { font-size: 24px; } .hz-ic.ghost { visibility: hidden; }
.hz-bar { display: flex; align-items: center; gap: 10px; padding: 8px 10px; } .hz-bar > b { flex: 1; text-align: center; font-size: 17px; line-height: 1.6; font-weight: 600; }
.hz-ink { display: inline-flex !important; align-items: center; gap: 6px; min-height: 44px; padding: 0 10px !important; } .hz-ink svg { width: 12px; color: var(--gold); } .hz-ink b { font-size: 16px; font-weight: 600; font-variant-numeric: tabular-nums; }

/* porcelain tiles: one picture per set (img/game/tiles-*.webp), seven bands side by side */
.sk-ivory { --set: url(img/game/tiles-ivory.webp); --ink: #26312e; --h: #a03c30; --n: #2d6a4e; --a: #265e79; --m: #8c3757; --t: #7c4b24; --cap: #6a665c; }
.sk-qinghua { --set: url(img/game/tiles-qinghua.webp); --ink: #1d3557; --h: #a03c30; --n: #2d6a4e; --a: #1f5b85; --m: #8c3757; --t: #7c4b24; --cap: #5c6872; }
.sk-moyu { --set: url(img/game/tiles-moyu.webp); --ink: #f6e3b4; --h: #f0a394; --n: #a5d9bd; --a: #a3cfe6; --m: #eeb0c6; --t: #e8bd92; --cap: #cdd6cf; }
.hz-t { --c: var(--ink); position: absolute; left: 0; top: 0; width: var(--s); height: var(--s); display: block; }
.hz-t .f, .hz span.hz-t { background: var(--set) calc(var(--k) * 100% / 6) 0 / 700% 100% no-repeat; color: var(--c); display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1; filter: drop-shadow(0 2px 2px rgba(6, 14, 13, .45)); }
.hz-t .f { width: 100%; height: 100%; padding-bottom: calc(var(--s) * .13); } .hz span.hz-t { position: relative; padding-bottom: calc(var(--s) * .13); }
.k-h { --k: 0; --c: var(--h); } .k-n { --k: 1; --c: var(--n); } .k-a { --k: 2; --c: var(--a); } .k-m { --k: 3; --c: var(--m); } .k-t { --k: 4; --c: var(--t); } .k-s { --k: 5; --c: var(--s2); } .k-c { --k: 6; }
.sk-ivory, .sk-qinghua { --s2: #6b5c12; } .sk-moyu { --s2: #dfd08a; }
.hz-t b { font-size: calc(var(--s) * .52); line-height: 1.06; } .k-c b { font-size: calc(var(--s) * .56); }
.hz-t small { font-size: max(8.5px, calc(var(--s) * .155)); font-weight: 500; line-height: 1.25; max-width: 92%; overflow: hidden; white-space: nowrap; color: var(--cap); } .hz-t small.m { line-height: 1.55; } .k-c small { margin-bottom: 1px; }
.hz-t.lamp .f, .hz span.hz-t.lamp { background: none; } .hz-t.lamp svg { width: 82%; height: 96%; filter: drop-shadow(0 0 9px rgba(255, 206, 128, .7)); }
.hz-t.new b, .hz-t.new small { animation: hzink .42s ease-out; } @keyframes hzink { from { opacity: 0; filter: blur(5px); } }
.hz-t.glow .f { filter: drop-shadow(0 0 1px #f3d999) drop-shadow(0 0 9px rgba(240, 215, 156, .75)); }
.hz-t.pick .f { transform: translateY(-6px); filter: drop-shadow(0 0 2px #fff) drop-shadow(0 6px 6px rgba(6, 14, 13, .5)); }

/* play */
.hz-play { touch-action: none; }
.hz-top { display: flex; align-items: center; gap: 6px; padding: 4px 14px 2px 4px; }
.hz-prog { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; } .hz-nm { font-size: 14px; font-weight: 600; line-height: 1.7; } .hz-dots { display: flex; gap: 7px; } .hz-dots i { width: 7px; height: 7px; border-radius: 50%; box-shadow: inset 0 0 0 1px rgba(244, 235, 221, .6); transition: .5s; } .hz-dots i.on { background: #ffd68a; box-shadow: 0 0 9px 2px rgba(255, 206, 128, .65); }
.hz-score b { display: inline-block; font-family: var(--song); font-size: 24px; font-variant-numeric: tabular-nums; } .hz[lang="my"] .hz-score b { font-family: inherit; font-weight: 600; }
.hz-orders { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding: 2px 14px 0; height: 74px; flex: none; }
.hz-o { position: relative; background: var(--pap) !important; color: var(--tx) !important; border-radius: 5px; padding: 6px 6px 5px 27px !important; display: flex; align-items: center; min-width: 0; box-shadow: inset 0 0 0 1px #fff9ef, inset 0 0 0 4px var(--pap), inset 0 0 0 5px rgba(177, 138, 69, .38), 0 4px 10px rgba(6, 14, 13, .35); transition: background .5s; }
.hz-ol { position: absolute; left: 9px; top: 50%; width: 17px; transform: translateY(-50%); } .hz-ol svg { width: 100%; display: block; }
.hz-o .tx { flex: 1; min-width: 0; text-align: center; font-size: 12.5px; font-weight: 600; line-height: 1.6; max-height: 60px; overflow: hidden; } .hz-o .tx b { display: block; font-size: 18px; line-height: 1.25; } .hz-o.show .tx { font-size: 11.5px; }
.hz-o.ok { background: #f8dfa6 !important; box-shadow: inset 0 0 0 5px #f8dfa6, inset 0 0 0 6px rgba(150, 100, 20, .45), 0 0 24px rgba(255, 206, 128, .55); } .hz-o.fresh { animation: hzin .4s ease-out; } @keyframes hzin { from { transform: translateY(-10px); opacity: 0; } }
.hz-boardw { position: relative; flex: 1; display: flex; align-items: flex-end; justify-content: center; min-height: 0; padding-bottom: 8px; }
.hz-board { position: relative; width: calc(var(--s) * 5 + 16px); height: calc(var(--s) * 8 + 16px); padding: 8px; touch-action: none; cursor: pointer; }
.hz-board::before { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: calc(var(--s) * 7 + 16px); border-radius: 10px; background: linear-gradient(#22363299, #1b2b2899), #1e302d; box-shadow: inset 0 0 0 1px #0f1b19, inset 0 0 0 3px #263a36, inset 0 0 0 4px var(--line), inset 0 10px 24px rgba(6, 14, 13, .5), 0 14px 30px rgba(6, 14, 13, .5); }
.hz-board.gl::after { content: ''; position: absolute; left: 3px; right: 3px; bottom: 3px; height: calc(var(--s) * 7 + 10px); border-radius: 8px; box-shadow: inset 0 0 0 1.5px #f0d79c, 0 0 18px rgba(240, 215, 156, .5); animation: hzgl .9s ease-out both; pointer-events: none; } @keyframes hzgl { 0% { opacity: 0; } 25% { opacity: 1; } 100% { opacity: 0; } }
.hz-col { position: relative; float: left; margin-top: var(--s); width: var(--s); height: calc(var(--s) * 7); background: linear-gradient(rgba(150, 185, 172, .1), rgba(150, 185, 172, .1)) left / 1px 100% no-repeat; transition: background-color .12s; } .hz-col:first-child { background-image: none; }
.hz-col.on { background-color: rgba(240, 215, 156, .08); } .hz-col.bad { background-color: rgba(169, 71, 59, .32); }
.hz-tiles { position: absolute; left: 8px; top: 8px; width: calc(var(--s) * 5); height: calc(var(--s) * 8); pointer-events: none; }
.hz-t.cur { transition: transform .1s ease-out; z-index: 2; margin-top: -8px; }
.hz-t.timed::after { content: ''; position: absolute; left: 10%; bottom: -6px; width: 80%; height: 2px; background: #ffd68a; transform-origin: left; transform: scaleX(var(--fu, 1)); } .hz-t.hot::after { background: #e2705d; height: 3px; }
.hz-combo { position: absolute; right: 18px; top: calc(100% - var(--s) * 8 - 22px); z-index: 5; pointer-events: none; } .hz-combo b { display: flex; align-items: baseline; gap: 4px; font-size: 27px; font-family: var(--song); color: #ffe2ab; text-shadow: 0 1px 8px #0c1816, 0 0 16px rgba(255, 206, 128, .5); } .hz-combo i { font-style: normal; font-size: 17px; }
.hz-ban { position: absolute; left: 0; right: 0; bottom: calc(var(--s) * 4.1); z-index: 6; pointer-events: none; text-align: center; padding: 22px 0 18px; background: radial-gradient(closest-side, rgba(12, 24, 22, .9), rgba(12, 24, 22, .62) 55%, transparent); animation: hzban 1.25s both; }
.hz-ban .py { display: block; font-size: 15px; color: var(--gold); } .hz-ban b { display: block; font-size: 50px; line-height: 1.2; letter-spacing: .06em; margin-right: -.06em; color: #fff9ef; } .hz-ban small { display: block; font-size: 14.5px; font-weight: 600; line-height: 1.7; } .hz-ban em { font-style: normal; font-size: 13px; color: #ffe2ab; }
@keyframes hzban { 0% { opacity: 0; } 14%, 72% { opacity: 1; } 100% { opacity: 0; } }
.hz-coach { position: absolute; left: 22px; right: 22px; bottom: calc(var(--s) * 4.9); text-align: center; pointer-events: none; z-index: 5; } .hz-coach span { display: inline-block; background: var(--pap); color: var(--tx); font-size: 14px; font-weight: 600; line-height: 1.75; padding: 9px 16px; border-radius: 6px; box-shadow: inset 0 0 0 4px var(--pap), inset 0 0 0 5px rgba(177, 138, 69, .38), 0 10px 26px rgba(6, 14, 13, .55); }
.hz-dock { display: grid; grid-template-columns: 1fr 1.5fr 1fr 1fr; margin: 0 14px 10px; flex: none; border-radius: 10px; background: rgba(22, 37, 34, .82); box-shadow: inset 0 0 0 1px var(--line); }
.hz-slot { position: relative; height: 66px; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0 8px; padding-top: 6px !important; } .hz-slot + .hz-slot::before { content: ''; position: absolute; left: 0; top: 14px; bottom: 14px; width: 1px; background: var(--line); } .hz-slot em { flex-basis: 100%; text-align: center; font-style: normal; font-size: 11px; line-height: 1.6; font-weight: 500; color: #b9c6be; }
.hz-sl { width: 38px; height: 38px; --s: 38px; display: grid; place-items: center; } .hz-slot .hz-t small { display: none; } .hz-slot .hz-t b { font-size: 21px; } .hz-sl.n2 { width: 29px; height: 29px; --s: 29px; opacity: .72; } .hz-sl.n2 .hz-t b { font-size: 16px; } .hz-sl svg { height: 34px; } .hz-sl.ic .msr { font-size: 27px; color: var(--gold); } .hz-slot[data-hz="hold"] .hz-sl:empty { width: 32px; height: 32px; border-radius: 6px; border: 1px dashed rgba(217, 180, 106, .5); }
.hz-slot.used, .hz-slot.none .hz-sl { opacity: .45; } .hz-slot.on em { color: #ffd68a; } .hz-slot .ct { position: absolute; right: calc(50% - 29px); top: 5px; font-style: normal; font-size: 13px; font-weight: 700; line-height: 1.4; color: #ffe2ab; }
.hz-fx { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 20; }

/* start, stages, collection */
.hz-title { text-align: center; padding: 0 20px; } .hz-logo { --s: 84px; display: flex; justify-content: center; gap: 6px; margin: 2px 0 8px; } .hz-logo small { display: none; } .hz-logo .hz-t b { font-size: 54px; }
.hz-title h1 { font-size: 21px; line-height: 1.7; margin: 0; font-weight: 600; text-shadow: 0 1px 12px #0c1816; } .hz-title p { margin: 0 auto; max-width: 320px; font-size: 13.5px; line-height: 1.85; color: #dfe5dc; text-shadow: 0 0 10px #0c1816, 0 0 4px #0c1816; }
.hz-menu { margin-top: auto; padding: 14px 18px 20px; display: grid; gap: 14px; }
.hz-btn { display: flex !important; align-items: center; justify-content: center; gap: 10px; min-height: 48px; border-radius: 7px; background: #2d554a !important; color: var(--pap) !important; font-size: 15.5px !important; font-weight: 600 !important; line-height: 1.7 !important; box-shadow: inset 0 0 0 1px #2d554a, inset 0 0 0 4px #2d554a, inset 0 0 0 5px rgba(230, 201, 141, .4); padding: 6px 18px !important; width: 100%; transition: filter .12s; } .hz-btn:active { filter: brightness(.88); }
.hz-btn.pap { background: var(--pap) !important; color: var(--tx) !important; min-height: 62px; justify-content: center; box-shadow: inset 0 0 0 4px var(--pap), inset 0 0 0 5px rgba(177, 138, 69, .5), 0 8px 22px rgba(6, 14, 13, .45); } .hz-btn.pap b { font-size: 19px; font-weight: 700; } .hz-btn.pap small { font-size: 14px; color: #8a5a33; font-weight: 600; }
.hz-btn.ln { background: none !important; color: #2d554a !important; box-shadow: inset 0 0 0 1px rgba(45, 85, 74, .5); } .hz-btn.tx { background: none !important; color: var(--tx2) !important; box-shadow: none; min-height: 44px; } .hz-pr { display: inline-flex; align-items: center; gap: 4px; color: #8a5a33; } .hz-pr svg { width: 11px; }
.hz-panel { border-radius: 10px; background: rgba(22, 37, 34, .82); box-shadow: inset 0 0 0 1px var(--line); padding: 2px 16px 14px; }
.hz-row { display: flex !important; align-items: center; gap: 10px; min-height: 48px; width: 100%; text-align: left; border-bottom: 1px solid rgba(217, 180, 106, .16) !important; } .hz-row > b { flex: 1; font-size: 15px; font-weight: 600; line-height: 1.7; } .hz-row small { font-size: 13px; color: #b9c6be; } .hz-row .msr { color: var(--gold); font-size: 20px; }
.hz-end { padding-top: 10px; } .hz-end > div:first-child { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; } .hz-end b { font-size: 15px; font-weight: 600; line-height: 1.7; } .hz-end small { font-size: 12px; color: #b9c6be; line-height: 1.7; } .hz-lv { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 8px; } .hz-lv a { border-radius: 6px; padding: 6px 4px; text-align: center; box-shadow: inset 0 0 0 1px var(--line); } .hz-lv b { display: block; font-size: 14.5px; } .hz-lv small { display: block; font-size: 11.5px; }
.hz-scroll .hz-in { overflow-y: auto; display: block; } .hz-scroll .hz-sky { position: fixed; left: 50%; right: auto; width: min(100%, 480px); transform: translateX(-50%); } .hz-scroll .hz-sky::after { content: ''; position: absolute; inset: 0; background: rgba(20, 36, 34, .74); }
.hz-scroll .hz-bar { position: sticky; top: 0; z-index: 3; background: #182926; } .hz-ch { padding: 8px 18px 18px; } .hz-ch h2 { font-size: 15px; font-weight: 600; color: var(--gold); margin: 6px 0 12px; line-height: 1.7; } .hz-sub { text-align: center; margin: 10px 0 0; font-size: 14px; line-height: 1.7; }
.hz-map { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px 8px; } .hz-st { aspect-ratio: 144 / 150; display: flex !important; flex-direction: column; align-items: center; justify-content: center; gap: 1px; } .hz-st.done, .hz-st.now { background: var(--set) 100% 0 / 700% 100% no-repeat !important; color: var(--ink) !important; padding-bottom: 10% !important; filter: drop-shadow(0 4px 5px rgba(6, 14, 13, .45)); } .hz-st.now { background-position-x: 0 !important; } .hz-st b { font-size: 21px; font-weight: 700; line-height: 1.35; } .hz-st .zh { font-size: 13px; color: var(--cap); } .hz-st.now .zh { color: var(--h); } .hz-st.off { border-radius: 9px; box-shadow: inset 0 0 0 1px rgba(217, 180, 106, .22); color: #8fa39a !important; } .hz-st.off b { font-size: 17px; font-weight: 500; } .hz-st.off .msr { font-size: 14px; }
.hz-stars { display: inline-flex; } .hz-stars i { display: grid; color: rgba(120, 110, 90, .28); } .hz-stars i.on { color: #b9853a; } .hz-stars .msr { font-size: 13px; } .hz-big .msr { font-size: 38px; } .hz-big i.on { animation: hzin .45s ease-out backwards; } .hz-big i:nth-child(2) { animation-delay: .16s !important; } .hz-big i:nth-child(3) { animation-delay: .32s !important; }
.hz-book { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; } .hz-w { min-height: 84px; border-radius: 5px; display: flex !important; flex-direction: column; align-items: center; justify-content: center; padding: 8px 8px !important; text-align: center; box-shadow: inset 0 0 0 1px rgba(217, 180, 106, .2); color: #9fb2a9 !important; } .hz-w b { font-size: 22px; line-height: 1.3; } .hz-w small { font-size: 12px; line-height: 1.65; } .hz-w .py { font-size: 12px; color: #8a5a33; } .hz-w.on { background: var(--pap) !important; color: var(--tx) !important; box-shadow: inset 0 0 0 4px var(--pap), inset 0 0 0 5px rgba(177, 138, 69, .38), 0 0 20px rgba(255, 206, 128, .22); }

/* sheets: paper */
.hz-sheet { position: absolute; inset: 0; z-index: 30; display: grid; place-items: center; padding: 18px; background: rgba(10, 20, 18, .62); animation: hzfade .25s; overflow-y: auto; } .hz-sheet.end { background: rgba(10, 20, 18, .34); } @keyframes hzfade { from { opacity: 0; } }
.hz-card { width: 100%; max-width: 368px; background: var(--pap); color: var(--tx); border-radius: 8px; padding: 24px 22px 18px; text-align: center; box-shadow: inset 0 0 0 6px var(--pap), inset 0 0 0 7px rgba(177, 138, 69, .42), 0 24px 60px rgba(6, 14, 13, .6); animation: hzup .35s ease-out; } @keyframes hzup { from { transform: translateY(12px); } } .hz-card h3 { margin: 0 0 6px; font-size: 19px; font-weight: 700; line-height: 1.7; }
.hz-acts { display: grid; gap: 9px; margin-top: 16px; } .hz-nums { display: flex; justify-content: center; margin: 12px 0; } .hz-nums span { font-size: 12.5px; line-height: 1.7; color: var(--tx2); padding: 0 18px; } .hz-nums span + span { border-left: 1px solid rgba(177, 138, 69, .35); } .hz-nums b { display: block; font-size: 22px; font-weight: 700; line-height: 1.4; color: var(--tx); } .hz-nb { color: #a03c30; font-weight: 600; margin: 0; } .hz-ls { margin: 0; line-height: 1.8; font-size: 14.5px; }
.hz-kt { font-size: 13px; font-weight: 600; margin: 14px 0 6px; line-height: 1.7; color: #8a5a33; } .hz-made { max-height: 32vh; overflow-y: auto; border-top: 1px solid rgba(177, 138, 69, .3); } .hz-made button { width: 100%; display: grid; grid-template-columns: 78px 1fr 24px; align-items: center; text-align: left; padding: 7px 4px !important; column-gap: 10px; border-bottom: 1px solid rgba(177, 138, 69, .3) !important; } .hz-made .py { grid-column: 1; font-size: 12px; color: #8a5a33; } .hz-made b { grid-column: 1; grid-row: 2; font-size: 21px; line-height: 1.25; } .hz-made small { grid-column: 2; grid-row: 1 / 3; font-size: 13.5px; font-weight: 500; line-height: 1.7; } .hz-made small i { display: block; font-style: normal; font-size: 11.5px; color: #a03c30; } .hz-made small i.g { color: #8a6410; } .hz-made .msr { grid-column: 3; grid-row: 1 / 3; color: #2d554a; font-size: 21px; }
.hz-how { text-align: left; margin: 0; padding: 0 0 0 18px; font-size: 13.5px; line-height: 1.9; } .hz-how li { margin-bottom: 4px; } .hz-how b { font-weight: 700; color: #8a5a33; } .hz-keys { --s: 48px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px 8px; margin-bottom: 16px; } .hz-keys > span { display: grid; justify-items: center; gap: 3px; font-size: 12px; line-height: 1.6; } .hz-keys small { display: none; }
.hz-bal { margin: 0 0 10px; font-size: 14px; color: var(--tx2); line-height: 1.7; } .hz-bal b { font-size: 19px; color: var(--tx); margin-left: 6px; } .hz-bal svg, .hz-it button svg, .hz-skins button svg { width: 11px; color: #8a5a33; margin-right: 5px; vertical-align: -1px; }
.hz-it { display: flex; align-items: center; gap: 12px; text-align: left; padding: 9px 0; border-top: 1px solid rgba(177, 138, 69, .3); } .hz-it .ic { width: 30px; text-align: center; color: #a07a2e; } .hz-it .ic svg { width: 27px; display: block; } .hz-it .tx { flex: 1; } .hz-it b { font-size: 14.5px; font-weight: 700; line-height: 1.7; } .hz-it small { display: block; font-size: 12.5px; line-height: 1.65; color: var(--tx2); } .hz-it small.hv { color: #8a5a33; }
.hz-it button, .hz-skins button { min-height: 38px; min-width: 66px; padding: 0 12px !important; border-radius: 6px; box-shadow: inset 0 0 0 1px rgba(45, 85, 74, .55); font-size: 14px; font-weight: 600; color: #2d554a !important; } .hz-skins { --s: 62px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; } .hz-skins > div { display: grid; justify-items: center; gap: 5px; } .hz-skins small { display: none; } .hz-skins > div > b { font-size: 12.5px; font-weight: 600; line-height: 1.7; } .hz-skins button { padding: 0 8px !important; font-size: 13px; } .hz-skins button:disabled { box-shadow: none; color: var(--tx2) !important; } .hz-sm { font-size: 12.5px; line-height: 1.8; color: var(--tx2); margin: 14px 0; }
@media (max-height: 619px) { .hz-orders { height: 62px; } .hz-o .tx { max-height: 52px; } .hz-slot { height: 58px; } .hz-top { padding-top: 0; } .hz-logo { --s: 62px; } .hz-logo .hz-t b { font-size: 38px; } .hz-row { min-height: 42px; } .hz-menu { padding-top: 8px; gap: 9px; } .hz-title p { display: none; } }
@media (prefers-reduced-motion: reduce) { .hz *, .hz { animation: none !important; } .hz-ban { opacity: 1; } }
`;
})();
