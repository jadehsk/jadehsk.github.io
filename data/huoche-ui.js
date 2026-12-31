/* Game › 火车调度 (shunt the cars into a sentence). Loaded with data/huoche.js on first open; app.js only passes its helpers in — see trainPage there.
   Routes: #/game/huoche (start) | …/map | …/s-<station> | …/e-<1|2|3> (last trains: against the clock) | …/book (tickets). #/game = list of games.
   Look: the same family as 合字 (ink lacquer, ivory, paper, thin gold lines, 宋体), as a miniature railway: img/game/loco|car*.webp, rail1–3.webp (one landscape per HSK level).
   Rules in one line: every track is a stack open on the right — only its last car moves, and it always joins the right end of another track. Nothing goes back to the arrival track.
   Pulling the whistle is the learner's own decision: until then the game never says whether the order is right.
   Saved in S.huoche = { st: {station: stars}, best: {HSK: trains}, tk: {sentence: times}, buy/use: {undo, hint}, own: {paint: 1}, skin, seen: {tip: 1}, mute } (cloud.js merges it).
   window.HC_CORE = the rules without any screen, for tools/huoche/sim.js. */
(function () {
  const D = () => window.HSK_HUOCHE, rnd = a => a[Math.random() * a.length | 0];
  /* ---------- rules ---------- */
  // tracks: g = [departure (one or two), siding 1, siding 2, arrival]; each a list of car texts, right end = last
  const orders = L => [L.c].concat(L.a.map(o => [...o].map(i => L.c[i - 1])));
  const make = (lines, cap) => ({ lines, cap, k: lines.length, or: lines.map(orders), n: lines.reduce((s, L) => s + L.c.length, 0), all: lines.flatMap(L => L.c.concat(L.x.map(x => x[0]))) });
  const can = (P, g, f, t) => f !== t && g[f].length > 0 && t < P.k + 2 && (t < P.k || g[t].length < P.cap[t - P.k]);
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  const right = (P, g) => P.or.every((os, i) => os.some(o => same(o, g[i])));
  // where a departure track stops being right: index of the first wrong car, or -1 when the cars so far fit but some are missing
  const wrongAt = (P, g, i) => { let b = 0; for (const o of P.or[i]) { let j = 0; while (j < g[i].length && g[i][j] === o[j]) j++; b = Math.max(b, j); } return b < g[i].length ? b : -1; };
  // shortest way to a right order: { n: moves, f, t: first move }, or null when there is none from here.
  // A*: every car that is not yet settled costs at least one move, and a wrong one on a departure track has to leave it first
  function solve(P, g) {
    if (right(P, g)) return { n: 0 };
    const ids = [...new Set(P.all)], ch = x => String.fromCharCode(97 + ids.indexOf(x)), T = P.k + 3, goal = P.or.map(os => os.map(o => o.map(ch).join('')));
    const h = s => { let v = 0; for (let i = 0; i < P.k; i++) { let b = 99; for (const o of goal[i]) { let j = 0; while (j < s[i].length && s[i][j] === o[j]) j++; b = Math.min(b, o.length - j + s[i].length - j); } v += b; } return v; };
    const s0 = g.map(t => t.map(ch).join('')), best = new Map([[s0.join('|'), 0]]), open = []; const push = (f, x) => { (open[f] = open[f] || []).push(x); }; push(h(s0), [s0, 0, null]);
    for (let f0 = 0; f0 < open.length; f0++) while (open[f0] && open[f0].length) {
      const [s, d, first] = open[f0].pop(); if (best.get(s.join('|')) < d) continue; if (h(s) === 0) return { n: d, f: first[0], t: first[1] };
      for (let f = 0; f < T; f++) { if (!s[f]) continue; const c = s[f][s[f].length - 1];
        for (let t = 0; t < P.k + 2; t++) {
          if (t === f || (t >= P.k && s[t].length >= P.cap[t - P.k])) continue;
          const z = s.slice(); z[f] = z[f].slice(0, -1); z[t] += c; const key = z.join('|'), o = best.get(key); if (o != null && o <= d + 1) continue; best.set(key, d + 1); push(d + 1 + h(z), [z, d + 1, first || [f, t]]);
        } }
    }
    return null;
  }
  // an arrival order that needs about `want` moves (never one that is already solved by unloading in a row, unless asked)
  function deal(P, want) {
    let best = null, bd = 99;
    for (let i = 0; i < (P.all.length > 5 ? 5 : 10) && bd; i++) {
      const a = P.all.slice(); for (let j = a.length - 1; j > 0; j--) { const k = Math.random() * (j + 1) | 0; [a[j], a[k]] = [a[k], a[j]]; }
      const g = Array.from({ length: P.k + 2 }, () => []).concat([a]), r = solve(P, g); if (!r) continue;
      const d = Math.abs(r.n - want); if (d < bd) { bd = d; best = { g, par: r.n }; }
    }
    return best || deal(P, want);
  }
  // the trains of a station, and how much coal it gets: a planned round has plenty to spare, moving cars at random runs dry
  function station(i) {
    const s = D().st[i], L = s[6].map(j => D().ln[j]), sets = s[5] ? [[L[0]], [L[1], L[2]]] : L.map(x => [x]), lvl = i % 10;
    const tr = sets.map((ls, j) => { const P = make(ls, s[4]); return Object.assign({ P }, deal(P, P.n + (lvl < 1 ? 1 : lvl < 3 ? 2 : 3) + (P.k > 1 ? 0 : j > 1 ? 1 : 0))); });
    const par = tr.reduce((a, x) => a + x.par, 0); return { tr, par, coal: Math.ceil(par * (i < 2 ? 1.7 : 1.4)) + 3 };
  }
  const stars = (used, par) => used <= par + 1 ? 3 : used <= Math.ceil(par * 1.25) + 1 ? 2 : 1;
  window.HC_CORE = { make, can, right, wrongAt, solve, deal, station, stars };

  /* ---------- texts ---------- */
  const TX = {
    my: { name: 'ရထားတွဲစီ', tag: 'တွဲတွေကို ဝါကျအစဉ်မှန်အောင် စီပြီး ရထားလွှတ်ပါ', play: 'ရထားစထွက်မယ်', map: 'ခရီးလမ်းကြောင်း', book: 'လက်မှတ် စုဆောင်းမှု', shop: 'ပစ္စည်းဆိုင်', shop_i: 'ပြန်ရုပ်၊ အကြံ၊ ရထားအရောင်', how: 'ကစားနည်း', endless: 'နောက်ဆုံးရထား', endless_s: 'အချိန်မကုန်ခင် ရထားများများ လွှတ်ပါ', best: 'အများဆုံး {n} စီး',
      ch1: 'မော်ဟန် → လီကျန်း', ch2: 'ချူးကျင့် → ရှန်ဟိုင်း', ch3: 'စူးကျိုး → ဟာအာပင်း', out: 'ထွက်လမ်း', s1: 'ဘေးလမ်း ၁', s2: 'ဘေးလမ်း ၂', inn: 'ဝင်လမ်း', extra: 'မလိုတဲ့တွဲ {n}', undo: 'ပြန်ရုပ်', hint: 'အကြံ', go: 'ရထားလွှတ်', coal: 'မီးသွေး', time: 'အချိန်',
      pause: 'ခဏရပ်', resume: 'ဆက်ကစားမယ်', restart: 'အစကပြန်စ', quit: 'ထွက်မယ်', sound_on: 'အသံဖွင့်', sound_off: 'အသံပိတ်', close: 'ပိတ်မယ်', lock: 'ရှေ့ဘူတာကို အရင်ပြီးအောင် လုပ်ပါ', nextst: 'နောက်ဘူတာ', again: 'ထပ်ကစားမယ်', giveup: 'ဒီမှာ ရပ်မယ်',
      win: 'ရထားတွေ ထွက်သွားပြီ', lose: 'မီးသွေး ကုန်သွားပြီ', lose_s: 'ရထား {n} စီး မထွက်ရသေးဘူး', over: 'ဒီည ရထားပိတ်ပြီ', moves: 'ရွှေ့ကွက်', trains: 'ရထား', ink: 'မှင်', newbest: 'မှတ်တမ်းအသစ်', made: 'ဒီပွဲက ဝါကျတွေ', none: 'ရထားမထွက်ရသေးဘူး။ ဆိုင်းဘုတ်ပေါ်က အဓိပ္ပာယ်အတိုင်း စီကြည့်ပါ။', alt: 'ဒီအစဉ်လည်း မှန်တယ်', min: 'အနည်းဆုံး {n} ကွက်',
      dry_t: 'မီးသွေး ကုန်သွားပြီ', dry_s: 'တွဲတွေ ဆက်ရွှေ့လို့ မရတော့ဘူး', r_undo: 'နောက်ဆုံးအကွက်ကို ပြန်ရုပ်မယ်', r_coal: 'မီးသွေး ၆ ခု ဝယ်ပြီး ဆက်မယ်',
      w_miss: 'တွဲ မပြည့်သေးဘူး', w_here: 'အနီပြထားတဲ့တွဲက ဒီနေရာမှာ မဟုတ်သေးဘူး', w_empty: 'ထွက်လမ်းမှာ တွဲ မရှိသေးဘူး', full: 'ဒီလမ်း ပြည့်နေပြီ', nogo: 'ဝင်လမ်းကို ပြန်ပို့လို့ မရဘူး', stuck: 'ဒီအတိုင်းဆို စီလို့မရတော့ဘူး။ ပြန်ရုပ်ကြည့်ပါ', ready: 'အစဉ်မှန်ပြီ။ ရထားလွှတ်ပါ',
      c_side: 'ဒီတွဲက ရှေ့ဆုံးတွဲ မဟုတ်သေးဘူး။ ဘေးလမ်းမှာ ခဏထားပါ', c_out: 'အခု ဒီတွဲကို ထွက်လမ်းကို ပို့ပါ', c_go: 'ဝါကျ ပြည့်သွားပြီ။ “ရထားလွှတ်” ကို နှိပ်ပါ', c_first: 'ဆိုင်းဘုတ်ပေါ်က အဓိပ္ပာယ်အတိုင်း စီရမယ်။ မီးလင်းနေတဲ့ တွဲကို နှိပ်ပြီး မီးလင်းနေတဲ့ လမ်းကို နှိပ်ပါ', c_free: 'အခု ကိုယ်တိုင် စီကြည့်ပါ။ ရွှေ့ကွက်နည်းလေ ကြယ်များလေ', c_cap: 'ဒီဘူတာမှာ ဘေးလမ်းက တွဲနည်းနည်းပဲ ဆံ့တယ်', c_extra: 'ဝါကျထဲ မပါတဲ့တွဲ တစ်တွဲ ရောနေတယ်။ ဘေးလမ်းမှာ ထားခဲ့ပါ', c_two: 'ရထား ၂ စီး တစ်ပြိုင်နက် ထွက်မယ်။ တစ်စီးစီရဲ့ အဓိပ္ပာယ်ကို ကြည့်ပါ',
      h1: 'ဆိုင်းဘုတ်မှာ ရထားတစ်စီးရဲ့ **အဓိပ္ပာယ်** ပါတယ်။ တွဲတွေကို တရုတ်ဝါကျ အစဉ်အတိုင်း **ထွက်လမ်း**မှာ စီပါ။', h2: 'လမ်းတစ်ခုစီရဲ့ **ညာဘက်ဆုံးတွဲ** ကိုပဲ ရွှေ့လို့ရတယ်။ တွဲကိုနှိပ်၊ ပြီးရင် ပို့ချင်တဲ့လမ်းကို နှိပ်ပါ။ ဆွဲပြီး ပို့လို့လည်း ရတယ်။', h3: '**ဘေးလမ်း** ၂ ခုမှာ ခဏထားလို့ရတယ်။ နောက်ဆုံးဝင်တဲ့တွဲ အရင်ပြန်ထွက်ရလို့ ကြိုတွက်ပါ။', h4: 'တစ်ကွက်ရွှေ့တိုင်း **မီးသွေး** ၁ ခု ကုန်တယ်။ ပြန်ရုပ်ရင် မီးသွေး ပြန်ရတယ်။', h5: 'စီပြီးရင် **ရထားလွှတ်** ကို နှိပ်ပါ။ အစဉ်မှားနေရင် မီးသွေး ၂ ခု ကုန်မယ်။', h6: 'ပြောလို့ရတဲ့အစဉ် တစ်မျိုးထက်ပိုရင် အကုန် လက်ခံတယ်။ ဥပမာ 我早上… / 早上我…',
      shop_s: 'သုံးလို့ရတဲ့ မှင်', shop_n: 'မှင်သုံးလိုက်လို့ Profile က အဆင့် ကျမသွားပါဘူး။ မှင်ကို ဂိမ်းကစား၊ quiz ဖြေ၊ သင်ခန်းစာလုပ်ရင် ရတယ်။', it_undo: 'ပြန်ရုပ်', it_undo_s: 'နောက်ဆုံးရွှေ့တာကို ပြန်ဖျက်ပြီး မီးသွေး ပြန်ရတယ်', it_hint: 'အကြံ', it_hint_s: 'အကောင်းဆုံး နောက်တစ်ကွက်ကို ပြပေးတယ်', have: 'ရှိ {n}', skins: 'ရထားအရောင်', sk_lv: 'မှင်စိမ်း', sk_hong: 'ဟင်္သပြဒါးနီ', sk_lan: 'ကျောက်ပြာ', use: 'သုံးမယ်', using: 'သုံးနေတယ်', poor: 'မှင် {n} လိုသေးတယ်', bought: 'ဝယ်ပြီးပြီ', book_s: 'လက်မှတ် {a} / {b} စောင် ရပြီး' },
    en: { name: 'Train yard', tag: 'Put the cars in sentence order and send the train off', play: 'Start the journey', map: 'Route', book: 'Ticket collection', shop: 'Shop', shop_i: 'Undo, hints, train colours', how: 'How to play', endless: 'Last trains', endless_s: 'Send off as many as you can before time runs out', best: 'Best: {n}',
      ch1: 'Mohan → Lijiang', ch2: 'Qujing → Shanghai', ch3: 'Suzhou → Harbin', out: 'Departure', s1: 'Siding 1', s2: 'Siding 2', inn: 'Arrival', extra: '{n} extra car', undo: 'Undo', hint: 'Hint', go: 'Depart', coal: 'Coal', time: 'Time',
      pause: 'Paused', resume: 'Continue', restart: 'Start over', quit: 'Leave', sound_on: 'Turn sound on', sound_off: 'Turn sound off', close: 'Close', lock: 'Finish the station before this one first', nextst: 'Next station', again: 'Play again', giveup: 'Stop here',
      win: 'All trains are on their way', lose: 'Out of coal', lose_s: '{n} still waiting to leave', over: 'The station is closed for tonight', moves: 'Moves', trains: 'Trains', ink: 'Ink', newbest: 'New best', made: 'Sentences from this round', none: 'No train has left yet. Follow the meaning on the sign.', alt: 'This order is right too', min: 'fewest: {n}',
      dry_t: 'Out of coal', dry_s: 'The cars cannot be moved any more', r_undo: 'Take back the last move', r_coal: 'Buy 6 coal and go on',
      w_miss: 'Some cars are still missing', w_here: 'The car marked in red does not go here', w_empty: 'There are no cars on the departure track', full: 'This track is full', nogo: 'Cars cannot go back to the arrival track', stuck: 'It cannot be solved from here. Try undoing', ready: 'The order is right. Send it off',
      c_side: 'This car is not next yet. Leave it on a siding', c_out: 'Now send this car to the departure track', c_go: 'The sentence is complete. Tap “Depart”', c_first: 'Follow the meaning on the sign. Tap the glowing car, then the glowing track', c_free: 'Now try it yourself. Fewer moves, more stars', c_cap: 'The sidings here only hold a few cars', c_extra: 'One car does not belong in the sentence. Leave it on a siding', c_two: 'Two trains leave together. Check the meaning of each one',
      h1: 'The sign gives the **meaning** of a train. Line up the cars on the **departure track** in Chinese word order.', h2: 'Only the **last car on the right** of a track can move. Tap it, then tap a track. Dragging works too.', h3: 'Park cars on the two **sidings**. The last one in comes out first, so think ahead.', h4: 'Every move burns 1 **coal**. Undoing gives it back.', h5: 'When you are done, tap **Depart**. A wrong order costs 2 coal.', h6: 'If a sentence can be said in more than one order, every right one counts, e.g. 我早上… / 早上我…',
      shop_s: 'Ink you can spend', shop_n: 'Spending ink never lowers your rank in Profile. You earn ink from games, quizzes and lessons.', it_undo: 'Undo', it_undo_s: 'Takes back the last move and its coal', it_hint: 'Hint', it_hint_s: 'Shows the best next move', have: 'You have {n}', skins: 'Train colours', sk_lv: 'Ink green', sk_hong: 'Cinnabar', sk_lan: 'Azurite', use: 'Use', using: 'In use', poor: '{n} more ink needed', bought: 'Bought', book_s: '{a} of {b} tickets' },
    zh: { name: '火车调度', tag: '把车厢排成正确的语序，送火车出发', play: '出发', map: '路线图', book: '车票收藏', shop: '商店', shop_i: '撤回、提示、火车颜色', how: '玩法', endless: '末班车', endless_s: '时间用完以前，送走更多火车', best: '最多 {n} 列',
      ch1: '磨憨 → 丽江', ch2: '曲靖 → 上海', ch3: '苏州 → 哈尔滨', out: '出发线', s1: '岔道一', s2: '岔道二', inn: '进站线', extra: '多余 {n} 节', undo: '撤回', hint: '提示', go: '发车', coal: '煤', time: '时间',
      pause: '暂停', resume: '继续', restart: '重新开始', quit: '离开', sound_on: '打开声音', sound_off: '关闭声音', close: '关闭', lock: '先完成前一站', nextst: '下一站', again: '再玩一次', giveup: '到此为止',
      win: '火车都出发了', lose: '煤用完了', lose_s: '还有 {n} 列没有出发', over: '今晚停运了', moves: '步数', trains: '火车', ink: '墨水', newbest: '新纪录', made: '这一局的句子', none: '还没有火车出发。按牌子上的意思排一排。', alt: '这个顺序也对', min: '最少 {n} 步',
      dry_t: '煤用完了', dry_s: '车厢不能再移动了', r_undo: '撤回最后一步', r_coal: '买 6 块煤继续',
      w_miss: '车厢还不够', w_here: '标红的车厢不应该在这里', w_empty: '出发线上还没有车厢', full: '这条线满了', nogo: '不能回到进站线', stuck: '这样排不出来了，试试撤回', ready: '顺序对了，发车吧',
      c_side: '还没轮到这节，先放到岔道上', c_out: '现在把这节送到出发线', c_go: '句子完整了，点“发车”', c_first: '按牌子上的意思来排。点亮着的车厢，再点亮着的轨道', c_free: '现在自己试试。步数越少，星星越多', c_cap: '这一站的岔道放不下很多车厢', c_extra: '混进来一节多余的车厢，把它留在岔道上', c_two: '两列火车同时出发，看清每一列的意思',
      h1: '牌子上写着一列火车的**意思**。在**出发线**上把车厢排成正确的语序。', h2: '每条线只能移动**最右边的车厢**。点车厢，再点要去的轨道，也可以拖动。', h3: '两条**岔道**可以暂时停车。后进去的先出来，要提前想好。', h4: '每走一步烧一块**煤**，撤回会还给你。', h5: '排好以后点**发车**。顺序不对会用掉两块煤。', h6: '一句话有几种说法时，都算对。例如 我早上… / 早上我…',
      shop_s: '可用的墨水', shop_n: '花掉墨水不会降低个人页的等级。玩游戏、做测验、学课文都能得到墨水。', it_undo: '撤回', it_undo_s: '取消上一步，煤也还给你', it_hint: '提示', it_hint_s: '指出最好的下一步', have: '有 {n} 个', skins: '火车颜色', sk_lv: '墨绿', sk_hong: '朱砂', sk_lan: '石青', use: '使用', using: '使用中', poor: '还差 {n} 墨水', bought: '已购买', book_s: '已有车票 {a} / {b}' }
  };
  // one line about the word order of a sentence, shown after the round: [Burmese, English, Chinese]
  const TIP = {
    svo: ['ကြိယာက ကံရဲ့ ရှေ့မှာ လာတယ်', 'The verb comes before the object', '动词在宾语前面'], adj: ['နာမဝိသေသန ရှေ့မှာ 很 ထည့်တယ်၊ 是 မသုံးဘူး', 'Use 很 before the adjective, not 是', '形容词前用“很”，不用“是”'],
    place: ['“在 + နေရာ” က ကြိယာရဲ့ ရှေ့မှာ', '“在 + place” goes before the verb', '“在 + 地方”放在动词前'], place2: ['အရာ + 在 + နေရာ', 'Thing + 在 + place', '东西 + 在 + 地方'], place3: ['住 ဆိုရင် 在 + နေရာ က ကြိယာနောက်မှာ လိုက်နိုင်တယ်', 'With 住, “在 + place” can follow the verb', '“住”后面可以跟“在 + 地方”'],
    how: ['ဘာနဲ့သွားလဲ ဆိုတာကို အရင်ပြော၊ ပြီးမှ သွား/ပြန်/လာ', 'Say how you travel first, then go/return/come', '先说怎么去，再说去、回、来'], go: ['去 + နေရာ အရင်၊ လုပ်မယ့်အလုပ် နောက်မှာ', '去 + place first, then what you do there', '先说去哪儿，再说做什么'],
    aux: ['可以၊ 想၊ 可能 တွေက ကြိယာရဲ့ ရှေ့မှာ', '可以, 想 and 可能 go before the verb', '“可以、想、可能”放在动词前'], time: ['အချိန်က ကြိယာရဲ့ ရှေ့မှာ (အကြီးကနေ အသေး)', 'Time goes before the verb, larger unit first', '时间在动词前，从大到小'], topic: ['ပြောချင်တဲ့အကြောင်းကို ရှေ့ဆုံးမှာ ထားလို့ရတယ်', 'The topic can come first', '话题可以放在最前面'],
    q: ['မေးခွန်းစကားလုံးက အဖြေရှိရမယ့်နေရာမှာပဲ နေတယ်၊ 吗 မလိုဘူး', 'The question word stays where the answer goes; no 吗', '疑问词放在答案的位置，不加“吗”'], ma: ['ဟုတ်/မဟုတ် မေးရင် ဝါကျအဆုံးမှာ 吗', 'Yes/no question: 吗 at the end', '是非问句在句末加“吗”'], adv: ['也၊ 都၊ 常၊ 就၊ 更 လို စကားလုံးတွေက ကြိယာ/နာမဝိသေသန ရှေ့မှာ', 'Words like 也, 都, 常, 就 go before the verb or adjective', '“也、都、常、就”放在动词或形容词前'],
    exist: ['နေရာ + 有 + အရာ (နေရာကို အရင်ပြော)', 'Place + 有 + thing: the place comes first', '地方 + 有 + 东西'], give: ['“给 + လူ” က ကြိယာရဲ့ ရှေ့မှာ', '“给 + person” goes before the verb', '“给 + 人”放在动词前'], mod: ['“…的” က နာမ်ရဲ့ ရှေ့မှာ', '“…的” goes before the noun', '“……的”放在名词前'],
    from: ['A 离 B + အကွာအဝေး', 'A 离 B + distance', 'A 离 B + 距离'], from2: ['从 + စမှတ် + ကြိယာ + 到 + ဆုံးမှတ်', '从 + start + verb + 到 + end', '从 + 起点 + 动词 + 到 + 终点'], ask: ['让/叫 + လူ + လုပ်ရမယ့်အလုပ်', '让/叫 + person + what they should do', '让/叫 + 人 + 做的事'],
    mw: ['ဂဏန်း + မျိုးပြစကားလုံး + နာမ်', 'Number + measure word + noun', '数词 + 量词 + 名词'], bi: ['A 比 B + နာမဝိသေသန၊ 很 မထည့်ဘူး', 'A 比 B + adjective, without 很', 'A 比 B + 形容词，不加“很”'], de: ['ကံပါရင် ကြိယာကို နှစ်ခါပြော: ကြိယာ + ကံ + ကြိယာ + 得 + ဘယ်လို', 'With an object, say the verb twice: verb + object + verb + 得 + how', '有宾语时动词说两次：动 + 宾 + 动 + 得 + 怎么样'],
    jiu: ['就 = စောတယ်၊ 才 = နောက်ကျတယ်။ အချိန်ရဲ့ နောက်၊ ကြိယာရဲ့ ရှေ့မှာ', '就 = early, 才 = late; after the time, before the verb', '“就”表示早，“才”表示晚；在时间后、动词前'], or: ['မေးရင် A 还是 B', 'In a question: A 还是 B', '问句用 A 还是 B'], dur: ['ကြာတဲ့အချိန်က ကြိယာရဲ့ နောက်မှာ', 'How long goes after the verb', '时间长短放在动词后'],
    with: ['跟 + လူ က ကြိယာရဲ့ ရှေ့မှာ', '跟 + person goes before the verb', '“跟 + 人”放在动词前'], shide: ['ပြီးခဲ့တဲ့ကိစ္စရဲ့ ဘယ်တုန်းက၊ ဘယ်မှာ ကို 是…的 နဲ့ ပြောတယ်', '是…的 tells when or where something happened', '用“是……的”说明时间、地点'], ba: ['把 + အရာ + ကြိယာ + ရလဒ်', '把 + thing + verb + result', '把 + 东西 + 动词 + 结果'], bei: ['ခံရတဲ့အရာ + 被 + လုပ်သူ + ကြိယာ + ရလဒ်', 'Thing + 被 + doer + verb + result', '东西 + 被 + 人 + 动词 + 结果'],
    dir: ['向 + ဘက်/လူ က ကြိယာရှေ့၊ 去/起来 က ကြိယာနောက်', '向 + direction before the verb; 去/起来 after it', '“向……”在动词前，“去、起来”在后'], dui: ['对 + အကြောင်းအရာ + 感兴趣', '对 + topic + 感兴趣', '对 + 话题 + 感兴趣'], both: ['一边 + ကြိယာ ၁ + 一边 + ကြိယာ ၂', '一边 + verb 1 + 一边 + verb 2', '一边 + 动词1 + 一边 + 动词2']
  };
  const DROP = '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1.500c4 5.500 7.500 9.200 7.500 13.500a7.500 7.500 0 0 1-15 0C2.500 10.700 6 7 10 1.500z" fill="currentColor"/></svg>';
  const COAL = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M4 9l5-6 7 1 5 7-3 8-9 1-6-4z" fill="#0d1615" stroke="#d9b46a" stroke-width="1.300" stroke-linejoin="round"/><path d="M4 9l6 2 6-7M10 11l-1 9M10 11l8 8" fill="none" stroke="#d9b46a" stroke-opacity=".55"/></svg>';
  const LAMP = '<svg viewBox="0 0 24 30" aria-hidden="true" fill="none" stroke="#d9b46a" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7a4 4 0 0 1 8 0M7 8h10l1.500 4h-13zM6 26h12M7 12v11h10V12M9 23v3M15 23v3"/><circle cx="12" cy="17.500" r="3.200" fill="#ffd68a" stroke="none"/></svg>';
  const BACK = '<svg viewBox="0 0 28 24" aria-hidden="true" fill="none" stroke="#d9b46a" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4L4 9l5 5M4 9h12.500a6 6 0 0 1 0 12H10"/></svg>';
  const WHISTLE = '<svg viewBox="0 0 30 26" aria-hidden="true"><path d="M12 24v-5h6v5M10 19h10M12.500 19V9.500a2.500 2.500 0 0 1 5 0V19M15 7V4" fill="none" stroke="#8a5a33" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 7c2-1 2-3 4-3M22.500 11h5M8 7C6 6 6 4 4 4M7.500 11h-5" stroke="#a9473b" stroke-width="1.600" stroke-linecap="round" fill="none"/></svg>';
  const WHEEL = '<svg class="wh" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.600" fill="#1a2321" stroke="#59615c" stroke-width="2.200"/><path d="M10 3v14M3 10h14M5 5l10 10M15 5L5 15" stroke="#59615c" stroke-width="1.100"/><circle cx="10" cy="10" r="2.400" fill="#c79a4f"/></svg>';
  const PRICE = { undo: 10, hint: 20, coal: 30, hong: 150, lan: 300 }, SKINS = ['lv', 'hong', 'lan'], MORE = 6, PEN = 2;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  window.HC_UI = function (A) {
    const { $app, I, esc, n, lang, S, save, say, toast, ink, inkLeft, spend, up, swapTo } = A, P0 = '#/game/huoche';
    const T = (k, v) => { let s = (TX[lang()] || TX.my)[k]; for (const x in v || {}) s = s.replace('{' + x + '}', n(v[x])); return s; };
    const mean = L => lang() === 'my' ? L.m : L.e, tip = L => (TIP[L.t] || [])[{ my: 0, en: 1, zh: 2 }[lang()] || 0] || '';
    const G = () => { const s = S(); if (!s.huoche) s.huoche = {}; const h = s.huoche; ['st', 'best', 'tk', 'buy', 'use', 'own', 'seen'].forEach(k => { h[k] = h[k] || {}; }); return h; };
    const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bag = k => Math.max(0, (G().buy[k] || 0) - (G().use[k] || 0)), skin = () => SKINS.includes(G().skin) ? G().skin : 'lv';
    let run = null;

    /* ---------- sound effects, made in the browser ---------- */
    let ac = null, nz = null;
    function snd(kind) {
      if (G().mute) return;
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); const t = ac.currentTime + .005;
        if (!nz) { nz = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
        const hiss = (at, d, hz, q, v) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nz; s.loop = true; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q; g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(v, at + d * .2); g.gain.exponentialRampToValueAtTime(.0005, at + d); s.connect(f).connect(g).connect(ac.destination); s.start(at, Math.random() * .5); s.stop(at + d); };
        const tone = (at, d, hz, v, type, end) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(hz, at); if (end) o.frequency.exponentialRampToValueAtTime(end, at + d); g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0005, at + d); o.connect(g).connect(ac.destination); o.start(at); o.stop(at + d); };
        if (kind === 'pick') tone(t, .05, 1500, .05);
        else if (kind === 'roll') { hiss(t, .34, 260, .8, .16); [0, .09, .2].forEach(x => tone(t + x, .05, 170, .1, 'sine', 90)); tone(t + .36, .09, 900, .07, 'triangle', 640); tone(t + .37, .12, 1370, .035); tone(t + .36, .08, 150, .22, 'sine', 70); }
        else if (kind === 'go') { // steam whistle: three pipes a little out of tune, then the engine pulling away
          [[330, .07], [392, .06], [494, .045]].forEach(([hz, v]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(hz * .94, t); o.frequency.linearRampToValueAtTime(hz, t + .09); o.frequency.setValueAtTime(hz, t + .5); o.frequency.linearRampToValueAtTime(hz * .95, t + .75); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .07); g.gain.setValueAtTime(v, t + .5); g.gain.exponentialRampToValueAtTime(.0005, t + .78); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .8); });
          hiss(t, .7, 2400, .7, .035); let x = .45; for (let i = 0; i < 9; i++) { hiss(t + x, .15, 420, .9, .13 * (1 - i / 11)); x += .24 - i * .014; }
        }
        else if (kind === 'win') [392, 523.25, 587.33, 783.99].forEach((hz, k) => { tone(t + k * .12, .9, hz, .12, 'triangle'); tone(t + k * .12, .5, hz * 2, .03); });
        else if (kind === 'lose') [440, 392, 293.66].forEach((hz, k) => tone(t + k * .18, .7, hz / 2, .16, 'triangle'));
        else if (kind === 'no') { tone(t, .13, 150, .25, 'sine', 80); tone(t + .14, .13, 130, .2, 'sine', 70); }
        else if (kind === 'coin') [587.33, 880].forEach((hz, k) => tone(t + k * .08, .4, hz, .09, 'triangle'));
      } catch (e) { /* no audio */ }
    }

    /* ---------- shared pieces ---------- */
    const chOf = i => D().st[i][0];
    const shell = (cls, html, ch) => {
      stop(); document.body.classList.add('hc-on');
      $app.innerHTML = `<div class="hc ${cls} sk-${skin()}" lang="${lang()}"><div class="hc-in"><div class="hc-land l${ch}"><div class="hc-pic"><span class="hc-mini"><i class="lo"></i><i></i><i></i><i></i></span></div></div>${html}</div></div>`;
      return $app.querySelector('.hc-in');
    };
    const bar = (title, right) => `<header class="hc-bar"><button class="hc-ic" data-hc="back" aria-label="${T('quit')}">${I('arrow_back')}</button><b>${title}</b>${right || '<span class="hc-ic ghost"></span>'}</header>`;
    const bold = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    const starRow = k => `<span class="hc-stars">${[1, 2, 3].map(i => `<i class="${i <= k ? 'on' : ''}">${I('star', 'fill')}</i>`).join('')}</span>`;
    const open = i => i % 10 === 0 || G().st[i] > 0 || G().st[i - 1] > 0;
    const nextStage = () => { for (let i = 0; i < D().st.length; i++) if (!G().st[i] && open(i)) return i; return D().st.length - 1; };
    const inkChip = () => `<button class="hc-ink" data-hc="shop" aria-label="${T('shop')}">${DROP}<b>${n(inkLeft())}</b></button>`;
    const board = s => `<span class="hc-board"><b class="zh">${s[1]}</b><i>${esc(s[2])}</i></span>`;
    const place = s => lang() === 'my' ? s[3] : '';
    function sheet(html, cls) { const d = document.createElement('div'); d.className = 'hc-sheet ' + (cls || ''); d.innerHTML = `<div class="hc-card" role="dialog">${html}</div>`; $app.querySelector('.hc-in').appendChild(d); return d; }
    // the little train on the far bridge
    function mini(k) { const m = $app.querySelector('.hc-mini'); if (!m || still()) return; m.getAnimations().forEach(a => a.cancel()); m.animate([{ left: '93%', opacity: 0 }, { left: '88%', opacity: 1, offset: .08 }, { left: '30%', opacity: 1, offset: .92 }, { left: '25%', opacity: 0 }], { duration: k || 5200, easing: 'linear' }); }

    /* ---------- start screen ---------- */
    function home() {
      const g = G(), k = nextStage(), s = D().st[k], lit = Object.keys(g.st).length, tk = D().ln.filter(L => g.tk[L.z]).length;
      shell('hc-home', `${bar('', inkChip())}
        <div class="hc-title"><h1 class="zh">火车调度</h1>${lang() === 'zh' ? '' : `<h2>${T('name')}</h2>`}<p>${T('tag')}</p></div>
        <div class="hc-stand"><i class="hc-loco"></i><span class="hc-rail"></span></div>
        <div class="hc-menu"><a class="hc-btn pap" href="${P0}/s-${k + 1}">${board(s)}<span><b>${T('play')}</b><small>${place(s) || 'HSK ' + s[0]}</small></span></a>
          <div class="hc-panel">
            <a class="hc-row" href="${P0}/map"><b>${T('map')}</b><small>${n(lit)} / ${n(D().st.length)}</small>${I('chevron_right')}</a>
            <a class="hc-row" href="${P0}/book"><b>${T('book')}</b><small>${n(tk)} / ${n(D().ln.length)}</small>${I('chevron_right')}</a>
            <button class="hc-row" data-hc="shop"><b>${T('shop')}</b><small>${T('shop_i')}</small>${I('chevron_right')}</button>
            <button class="hc-row" data-hc="how"><b>${T('how')}</b><small></small>${I('chevron_right')}</button>
            <div class="hc-end"><div><b>${T('endless')}</b><small>${T('endless_s')}</small></div>
              <div class="hc-lv">${[1, 2, 3].map(l => `<a href="${P0}/e-${l}"><b>HSK ${l}</b><small>${g.best[l] ? T('best', { n: g.best[l] }) : '–'}</small></a>`).join('')}</div></div>
          </div></div>`, s[0]);
      setTimeout(() => mini(7000), 500);
    }
    function map() {
      const g = G();
      shell('hc-scroll', `${bar(T('map'))}${[1, 2, 3].map(lv => `<section class="hc-ch"><div class="hc-chh l${lv}"><b>HSK ${lv}</b><span>${T('ch' + lv)}</span></div><div class="hc-line">${D().st.map((s, i) => s[0] !== lv ? '' : open(i)
        ? `<a class="hc-st ${g.st[i] ? 'done' : 'now'}" href="${P0}/s-${i + 1}"><i class="dot"></i>${board(s)}<span class="nm">${esc(place(s))}</span>${g.st[i] ? starRow(g.st[i]) : I('chevron_right')}</a>`
        : `<button class="hc-st off" data-hc="locked"><i class="dot"></i>${board(s)}<span class="nm">${esc(place(s))}</span>${I('lock', 'fill')}</button>`).join('')}</div></section>`).join('')}`, chOf(nextStage()));
      const now = $app.querySelector('.hc-st.now'); if (now) now.scrollIntoView({ block: 'center' });
    }
    const ticket = (L, note) => `<button class="hc-tk" data-hc="say" data-w="${esc(L.z)}"><span class="py">${esc(L.p)}</span><b class="zh">${L.z}</b><small>${esc(mean(L))}</small>${note || ''}<em>${I('volume_up')}</em></button>`;
    function book() {
      const g = G(), k = D().ln.filter(L => g.tk[L.z]).length;
      shell('hc-scroll', `${bar(T('book'))}<p class="hc-sub">${T('book_s', { a: k, b: D().ln.length })}</p>${[1, 2, 3].map(lv => `<section class="hc-ch"><h2>HSK ${lv}</h2>${D().st.filter(s => s[0] === lv).flatMap(s => s[6]).map(j => D().ln[j]).map(L => g.tk[L.z] ? ticket(L, `<span class="tp">${esc(tip(L))}</span>`) : `<span class="hc-tk off"><small>${esc(mean(L))}</small></span>`).join('')}</section>`).join('')}`, chOf(nextStage()));
    }
    function how() { sheet(`<h3>${T('how')}</h3><ul class="hc-how">${[1, 2, 3, 4, 5, 6].map(i => `<li>${bold(T('h' + i))}</li>`).join('')}</ul><button class="hc-btn" data-hc="shut">${T('close')}</button>`); }

    /* ---------- shop ---------- */
    function shop() {
      const old = $app.querySelector('.hc-sheet.shop'), g = G();
      const item = (k, ic) => `<div class="hc-it"><span class="ic">${ic}</span><span class="tx"><b>${T('it_' + k)}</b><small>${T('it_' + k + '_s')}</small><small class="hv">${T('have', { n: bag(k) + (run ? run.free[k] : 0) })}</small></span><button data-hc="buy" data-k="${k}">${DROP}${n(PRICE[k])}</button></div>`;
      const html = `<h3>${T('shop')}</h3><p class="hc-bal">${T('shop_s')} <b>${DROP}${n(inkLeft())}</b></p>${item('undo', BACK)}${item('hint', LAMP)}
        ${run ? '' : `<p class="hc-kt">${T('skins')}</p><div class="hc-skins">${SKINS.map(k => { const own = k === 'lv' || g.own[k], on = skin() === k; return `<div class="sk-${k}"><i class="hc-loco"></i><b>${T('sk_' + k)}</b><button data-hc="${own ? 'skin' : 'buy'}" data-k="${k}" ${on ? 'disabled' : ''}>${on ? T('using') : own ? T('use') : DROP + n(PRICE[k])}</button></div>`; }).join('')}</div>`}
        <p class="hc-sm">${T('shop_n')}</p><button class="hc-btn ln" data-hc="shut">${T('close')}</button>`;
      if (old) { old.querySelector('.hc-card').innerHTML = html; return; }
      const d = sheet(html, 'shop'); if (run && !run.over && !run.pause) { run.pause = true; d.dataset.resume = 1; }
    }
    function buy(k) {
      const g = G(); if (!spend(PRICE[k])) { snd('no'); return toast(T('poor', { n: PRICE[k] - inkLeft() }), 'info'); }
      if (SKINS.includes(k)) { g.own[k] = 1; g.skin = k; reskin(); } else g.buy[k] = (g.buy[k] || 0) + 1;
      save(); snd('coin'); toast(T('bought'), 'ok'); shop(); if (run) run.act.dock(); const c = $app.querySelector('.hc-ink b'); if (c) c.textContent = n(inkLeft());
    }
    const reskin = () => { const h = $app.querySelector('.hc'); SKINS.forEach(k => h.classList.toggle('sk-' + k, k === skin())); };

    /* ---------- a round ---------- */
    function stop() { if (run) { run.dead = true; cancelAnimationFrame(run.raf); run = null; } }
    function play(mode, k) {
      const st = mode === 's' ? D().st[k] : null, lv = st ? st[0] : k, tmr = mode === 'e';
      const el = shell('hc-play', `
        <div class="hc-top"><button class="hc-ic" data-hc="pause" aria-label="${T('pause')}">${I('pause', 'fill')}</button>
          <div class="hc-prog">${st ? board(st) : `<b>HSK ${lv}</b>`}<span class="hc-dots"></span></div>
          <div class="hc-coal" aria-label="${T(tmr ? 'time' : 'coal')}">${tmr ? '' : COAL}<b></b></div></div>
        <div class="hc-view"><div class="hc-coach"></div></div>
        <div class="hc-yard"></div>
        <div class="hc-dock">
          <button class="hc-slot" data-hc="undo"><span>${BACK}</span><em>${T('undo')}</em><i class="ct"></i></button>
          <button class="hc-go" data-hc="go">${WHISTLE}<b>${T('go')}</b></button>
          <button class="hc-slot" data-hc="hint"><span>${LAMP}</span><em>${T('hint')}</em><i class="ct"></i></button>
        </div><canvas class="hc-fx"></canvas>`, lv);
      const q = s => el.querySelector(s), $yard = q('.hc-yard'), $coach = q('.hc-coach'), cv = q('.hc-fx'), cx = cv.getContext('2d');
      const R = run = { mode, k, lv, el, busy: true, pause: false, over: false, dead: false, sel: null, hist: [], used: 0, i: -1, sent: [], free: { undo: 3, hint: 1 }, parts: [], uid: 0, t: 90 };
      if (st) { const s = station(k); R.tr = s.tr; R.par = s.par; R.coal = s.coal; }
      const total = st ? R.tr.length : 0; let P = null, W = 390, H = 700;
      const has = k2 => R.free[k2] + bag(k2), take1 = k2 => { if (R.free[k2]) R.free[k2]--; else { G().use[k2] = (G().use[k2] || 0) + 1; save(); } };
      const txt = g => g.map(t => t.map(c => c.w));
      let coT; const coach = (x, ms) => { clearTimeout(coT); $coach.innerHTML = x ? `<span>${esc(x)}</span>` : ''; if (ms) coT = setTimeout(() => { $coach.innerHTML = ''; }, ms); };
      const once = (key, x) => { if (G().seen[key]) return false; G().seen[key] = 1; save(); coach(x, 5200); return true; };

      /* the next train(s) come in */
      function pickLine() {
        const pool = D().st.filter(s => s[0] === lv).flatMap(s => s[6]).map(j => D().ln[j]).filter(L => !R.sent.slice(-12).some(x => x.L === L)), d = R.i;
        const fit = pool.filter(L => d < 3 ? L.c.length < 5 && !L.x.length : d < 6 ? !L.x.length : true); return rnd(fit.length ? fit : pool);
      }
      function nextTrain() {
        R.i++; if (!st) { const p = make([pickLine()], R.i < 5 ? [6, 6] : R.i < 10 ? [3, 3] : [3, 2]); R.cur = Object.assign({ P: p }, deal(p, p.n + 1 + Math.min(3, R.i / 4 | 0))); } else R.cur = R.tr[R.i];
        P = R.cur.P; R.P = P; const T0 = P.k + 3; R.hist = []; R.sel = null; R.uses = 0;
        const lab = [...Array(P.k).fill('out'), 's1', 's2', 'inn'];
        $yard.innerHTML = lab.map((l, i) => `${i < P.k ? `<div class="hc-sign" data-i="${i}"><span>${esc(mean(P.lines[i]))}</span>${P.lines[i].x.length ? `<em>${T('extra', { n: P.lines[i].x.length })}</em>` : ''}</div>` : ''}<div class="hc-tr t-${l}" data-t="${i}"><span class="rail"></span><span class="lb">${T(l)}${/^s/.test(l) && P.cap[i - P.k] < P.all.length ? `<i class="cp">${'<u></u>'.repeat(P.cap[i - P.k])}</i>` : ''}</span></div>`).join('') + '<svg class="hc-lad" aria-hidden="true"></svg><div class="hc-cars"></div>';
        const py = {}; P.lines.forEach(L => { L.c.forEach((c, j) => { py[c] = L.y[j]; }); L.x.forEach(x => { py[x[0]] = x[1]; }); });
        const $cars = q('.hc-cars'), mk = w => { const e = document.createElement('div'); e.className = 'hc-car'; e.innerHTML = `<span class="bd"></span><span class="tx"><small>${esc(py[w])}</small><b class="zh">${w}</b></span>${WHEEL}${WHEEL}<i class="hk"></i>`; $cars.appendChild(e); return { w, py: py[w], el: e, id: ++R.uid }; };
        R.g = R.cur.g.map(t => t.map(mk)); R.loco = Array.from({ length: P.k }, () => { const e = document.createElement('i'); e.className = 'hc-loco'; $cars.appendChild(e); return e; });
        dots(); dock(); size();
        const cars = R.g[T0 - 1], ms = still() ? 1 : 620; cars.forEach((c, j) => c.el.animate([{ transform: `translate(${c.x + W}px,${c.y}px)` }, { transform: `translate(${c.x}px,${c.y}px)` }], { duration: ms, delay: j * 30, easing: 'cubic-bezier(.15,.7,.25,1)', fill: 'backwards' }));
        R.loco.forEach(e => e.animate([{ transform: `translate(${-W * .6}px,${e._y}px)` }, { transform: `translate(${e._x}px,${e._y}px)` }], { duration: ms, easing: 'cubic-bezier(.15,.7,.25,1)', fill: 'backwards' })); spin(cars, ms); snd('roll');
        R.busy = false;
        if (st && k === 0 && R.i === 0 && !G().seen.first) { R.teach = true; guide(true); }
        else { R.teach = false; if (st && k === 0 && R.i === 1 && once('free', T('c_free'))) return; if (P.k > 1 && once('two', T('c_two'))) return; if (P.lines[0].x.length && once('extra', T('c_extra'))) return; if (P.cap[1] < 6 && once('cap', T('c_cap'))) return; coach(''); }
      }
      // first train ever: show every move, each with its reason
      function guide(first) { if (!R.teach) return; const r = solve(P, txt(R.g)); if (!r) return coach(T('stuck')); if (!r.n) { point(null); q('.hc-go').classList.add('gl'); return coach(T('c_go')); } point(r); coach(T(first ? 'c_first' : r.t < P.k ? 'c_out' : 'c_side')); }
      function point(r) { el.querySelectorAll('.gl').forEach(x => x.classList.remove('gl')); if (!r) return; const c = R.g[r.f][R.g[r.f].length - 1]; c.el.classList.add('gl'); q(`.hc-tr[data-t="${r.t}"]`).classList.add('gl'); }

      /* layout: one font size for the whole yard, so that the longest track fits */
      function size() {
        if (!P) return; const b = el.getBoundingClientRect(); W = b.width; H = b.height; const rows = P.k + 3, two = P.k > 1;
        const sg = two ? 34 : 50, rh = Math.max(56, Math.min(two ? 74 : 82, (H - 50 - 78 - sg * P.k - H * .2) / rows)), top = [];
        let y = 6; for (let i = 0; i < rows; i++) { if (i < P.k) { const s = q(`.hc-sign[data-i="${i}"]`); s.style.top = y + 'px'; s.style.height = sg - 4 + 'px'; y += sg; const x = s.firstElementChild; let z = two ? 14 : 15.5; x.style.whiteSpace = 'nowrap'; x.style.fontSize = z + 'px'; while (z > 12 && s.scrollWidth > s.clientWidth) x.style.fontSize = (z -= .5) + 'px'; if (s.scrollWidth > s.clientWidth) x.style.whiteSpace = ''; } top.push(y); const t = q(`.hc-tr[data-t="${i}"]`); t.style.top = y + 'px'; t.style.height = rh + 'px'; y += rh; }
        $yard.style.height = y + 4 + 'px'; const ch = rh - 15, all = R.g.flat();
        // roomy cars if the longest track allows it, otherwise tighter ones: [padding, gap, smallest pinyin]
        let PADX, GAP, PM, f; const wid = (c, z) => Math.max([...c.w].length * z, c.py.length * Math.max(PM, z * .5) * .6, 20) + PADX;
        const need = z => Math.max(all.reduce((s, c) => s + wid(c, z) + GAP, 0) + 22, ...P.lines.map(L => L.c.reduce((s, w) => s + wid(all.find(c => c.w === w), z) + GAP, 0) + ch * .95));
        for ([PADX, GAP, PM] of [[19, 4, 9], [15, 3, 8.5], [13, 2, 7.5]]) { f = Math.min(25, ch * .4); while (f > 11 && need(f) > W - 8) f -= .5; if (f >= 16) break; }
        $yard.style.setProperty('--f', f + 'px'); $yard.style.setProperty('--p', Math.max(PM, f * .5) + 'px'); $yard.style.setProperty('--ch', ch + 'px'); all.forEach(c => { c.wd = wid(c, f); c.el.style.width = c.wd + 'px'; });
        R.geo = { top, rh, ch, GAP, lw: ch * 1.98 }; R.loco.forEach(e => { e.style.width = R.geo.lw + 'px'; });
        q('.hc-lad').innerHTML = (() => { const X = W - 5, y0 = top[0] + rh - 9, y1 = top[rows - 1] + rh - 9; return `<path d="M${X} ${y0}V${y1}" />` + top.map(t => `<path d="M${X - 16} ${t + rh - 9}q14 0 16 ${t === top[rows - 1] ? -12 : 12}"/>`).join(''); })();
        const vis = b.height - y - 4 - 78 - 50, pic = q('.hc-pic'), pw = Math.max(W * 1.5, 620), ph = pw / 1.5; pic.style.width = pw + 'px'; pic.style.height = ph + 'px'; pic.style.left = (W - pw) * .42 + 'px'; pic.style.top = Math.min(0, 50 + vis * .8 - ph * .46) + 'px';
        cv.width = W * (R.dpr = Math.min(2, devicePixelRatio || 1)); cv.height = H * R.dpr; R.yt = $yard.offsetTop; lay(true);
      }
      // where every car stands. OUT: right behind the engine, which draws forward when the train gets long
      function lay(now) {
        const { top, rh, ch, GAP, lw } = R.geo;
        R.g.forEach((t, i) => {
          let x = 16; if (i < P.k) { const len = t.reduce((s, c) => s + c.wd + GAP, 0); let lx = Math.min(4, W - 14 - lw - len); const e = R.loco[i]; e._x = lx; e._y = top[i] + rh - 10 - lw * 216 / 420; e.style.transition = now || still() ? 'none' : 'transform .35s cubic-bezier(.3,.7,.3,1)'; e.style.transform = `translate(${lx}px,${e._y}px)`; x = lx + lw + 1; }
          t.forEach((c, j) => { const ox = c.x, oy = c.y; c.x = x; c.y = top[i] + rh - 10 - ch; c.tr = i; x += c.wd + GAP; if (c.moving) return; c.el.style.transition = now || still() ? 'none' : 'transform .35s cubic-bezier(.3,.7,.3,1)'; c.el.style.transform = `translate(${c.x + (R.sel === i && j === t.length - 1 ? 7 : 0)}px,${c.y}px)`; });
        });
        // the track name gives way to a long train
        R.g.forEach((t, i) => { const c = t[t.length - 1]; q(`.hc-tr[data-t="${i}"] .lb`).style.opacity = c && c.x + c.wd > W - 92 ? 0 : 1; });
        el.querySelectorAll('.hc-car').forEach(e => e.classList.remove('pk')); if (R.sel != null) { const c = R.g[R.sel][R.g[R.sel].length - 1]; if (c) c.el.classList.add('pk'); }
        el.querySelectorAll('.hc-tr').forEach((e, i) => e.classList.toggle('ok', R.sel != null && can(P, R.g, R.sel, i)));
      }
      const spin = (cars, ms) => { if (still()) return; cars.forEach(c => c.el.querySelectorAll('.wh').forEach(w => w.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-540deg)' }], { duration: ms, easing: 'ease-out' }))); };

      /* moves */
      function move(f, t, from) {
        const c = R.g[f].pop(); R.g[t].push(c); R.sel = null; const { rh } = R.geo, x0 = from ? from[0] : c.x, y0 = from ? from[1] : c.y; c.moving = true; lay(); c.moving = false;
        c.el.style.transition = 'none'; c.el.style.transform = `translate(${c.x}px,${c.y}px)`; c.el.style.zIndex = 5;
        if (!still()) { const xr = Math.max(x0, Math.min(W - c.wd * .55, Math.max(x0 + 26, c.x + 26))), kf = from ? [{ transform: `translate(${x0}px,${y0}px)` }, { transform: `translate(${c.x + 14}px,${c.y}px)`, offset: .55 }, { transform: `translate(${c.x}px,${c.y}px)` }] : [{ transform: `translate(${x0}px,${y0}px)`, easing: 'ease-in' }, { transform: `translate(${xr}px,${y0}px)`, offset: .28, easing: 'ease-in-out' }, { transform: `translate(${Math.max(xr, c.x + 20)}px,${c.y}px)`, offset: .62, easing: 'ease-out' }, { transform: `translate(${c.x}px,${c.y}px)` }];
          const a = c.el.animate(kf, { duration: from ? 220 : 400 }); a.onfinish = () => { c.el.style.zIndex = ''; }; spin([c], 420); }
        snd('roll'); if (navigator.vibrate) navigator.vibrate(8);
      }
      function act(f, t, from) {
        if (R.busy || R.pause || R.over || R.dead) return;
        if (!can(P, R.g, f, t)) { if (t === f) { R.sel = null; return lay(); } R.sel = null; lay(); snd('no'); return coach(T(t === P.k + 2 ? 'nogo' : 'full'), 1800); }
        if (st && R.coal < 1) { R.sel = null; lay(); return dry(); }
        el.querySelectorAll('.bad').forEach(x => x.classList.remove('bad')); point(null); if (!R.teach) coach('');
        R.hist.push([f, t]); R.used++; R.uses++; if (st) R.coal--; move(f, t, from); dock();
        if (R.teach) guide(); else if (st && !R.coal && !right(P, txt(R.g))) setTimeout(() => { if (!R.dead && !R.pause && !R.over && !R.coal && !right(P, txt(R.g))) dry(); }, 520);
      }
      function undo() {
        if (R.busy || R.over || !R.hist.length) return; if (!has('undo')) return shop(); take1('undo'); const [f, t] = R.hist.pop(); R.used--; if (st) R.coal++; move(t, f); point(null); el.querySelectorAll('.bad').forEach(x => x.classList.remove('bad')); coach(''); dock(); if (R.teach) guide();
      }
      function hint() {
        if (R.busy || R.over) return; const r = solve(P, txt(R.g)); if (r && !r.n) { q('.hc-go').classList.add('gl'); return coach(T('ready'), 2600); }
        if (!has('hint')) return shop(); if (!r) return coach(T('stuck'), 3000); take1('hint'); dock(); point(r); snd('pick'); coach(T(r.t < P.k ? 'c_out' : 'c_side'), 3000);
      }
      // coal is gone: say so and offer every way on
      function dry() {
        if (R.over || R.pause) return; R.pause = true; snd('no');
        const ways = (R.hist.length && has('undo') ? `<button class="hc-btn" data-hc="r_undo">${T('r_undo')}</button>` : '') + (inkLeft() >= PRICE.coal ? `<button class="hc-btn ln" data-hc="r_coal">${T('r_coal')}<span class="hc-pr">${DROP}${n(PRICE.coal)}</span></button>` : '');
        if (!ways) { R.pause = false; return end(false); }
        sheet(`<h3>${T('dry_t')}</h3><p class="hc-ls">${T('dry_s')}<br>${T('lose_s', { n: left() })}</p><div class="hc-acts">${ways}<button class="hc-btn ln" data-hc="restart">${T('restart')}</button><button class="hc-btn tx" data-hc="r_end">${T('giveup')}</button></div>`);
      }
      const left = () => R.tr.slice(R.i).reduce((s, x) => s + x.P.k, 0);
      async function go() {
        if (R.busy || R.pause || R.over) return; R.sel = null; lay(); point(null); const g = txt(R.g);
        if (!right(P, g)) {
          if (P.or.every((_, i) => !g[i].length)) { snd('no'); return coach(T('w_empty'), 2000); }
          snd('no'); if (navigator.vibrate) navigator.vibrate([30, 40, 30]); let red = false; P.or.forEach((_, i) => { const j = wrongAt(P, g, i); if (j >= 0) { red = true; R.g[i][j].el.classList.add('bad'); } }); coach(T(red ? 'w_here' : 'w_miss'), 3200);
          if (st) { R.coal = Math.max(0, R.coal - PEN); R.used += PEN; dock(); if (!R.coal) setTimeout(() => { if (!R.dead && !R.pause && !R.over) dry(); }, 1500); } else R.t = Math.max(.1, R.t - 8);
          return;
        }
        R.busy = true; coach(''); if (R.teach) { G().seen.first = 1; R.teach = false; } snd('go');
        const L0 = P.lines, alt = L0.map((L, i) => !same(L.c, g[i])); L0.forEach((L, i) => { R.sent.push({ L, alt: alt[i] }); G().tk[L.z] = (G().tk[L.z] || 0) + 1; }); save();
        if (!st) { const add = (9 + R.cur.par * 2.4) * Math.max(.5, Math.pow(.95, R.i)); R.t = Math.min(120, R.t + add); }
        // the engine takes up the slack, then every car follows a moment after the one in front
        R.loco.forEach((e, i) => { const y = e._y, x = e._x, T1 = 1500, d0 = 330 + i * 160; steam(i, d0);
          const run1 = (o, x1, y1, d) => { o.style.transition = 'none'; o.animate([{ transform: `translate(${x1}px,${y1}px)`, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: `translate(${x1 - W * 1.5}px,${y1}px)` }], { duration: still() ? 200 : T1, delay: still() ? 0 : d, fill: 'both' }); };
          run1(e, x, y, d0); R.g[i].forEach((c, j) => { run1(c.el, c.x, c.y, d0 + 40 + j * 38); if (!still()) c.el.querySelectorAll('.wh').forEach(w => w.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-1600deg)' }], { duration: T1, delay: d0 + j * 38, easing: 'cubic-bezier(.6,0,.9,.6)' })); }); });
        R.g.slice(P.k).flat().forEach(c => c.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 900, fill: 'forwards' }));
        await wait(still() ? 100 : 620); if (R.dead) return;
        const t = document.createElement('div'); t.className = 'hc-pass'; t.innerHTML = L0.map((L, i) => `<div><span class="py">${esc(L.p)}</span><b class="zh">${L.z}</b><small>${esc(mean(L))}</small>${alt[i] ? `<em>${T('alt')}</em>` : ''}</div>`).join(''); $yard.appendChild(t); mini(); dots(R.i + 1);
        let skip = false; t.addEventListener('pointerdown', () => { skip = true; }); const t0 = Date.now(), min = 1700 + 1500 * L0.length;
        (async () => { for (const L of L0) { if (R.dead || skip) return; await Promise.race([say(L.z), wait(4500)]); } })();
        while (!R.dead && Date.now() - t0 < min && !(skip && Date.now() - t0 > 900)) await wait(60);
        if (R.dead) return; if (st && R.i + 1 >= total) return end(true); if (!st && R.t <= 0) return end(true); nextTrain();
      }
      async function end(win) {
        if (R.over) return; R.over = true; R.busy = true; coach(''); await wait(win ? 250 : 350); if (R.dead) return;
        const g = G(); let s3 = 0, got, best = false;
        if (st) { s3 = win ? stars(R.used, R.par) : 0; got = win ? (g.st[k] ? 5 : 15) + s3 * 3 : Math.min(5, R.sent.length * 2); if (win) g.st[k] = Math.max(g.st[k] || 0, s3); }
        else { got = Math.min(40, R.sent.length * 3); if (R.sent.length > (g.best[lv] || 0)) { best = g.best[lv] > 0; g.best[lv] = R.sent.length; } }
        if (got) ink(got); save(); snd(win && R.sent.length ? 'win' : 'lose'); if (win) mini();
        sheet(`<h3>${T(st ? (win ? 'win' : 'lose') : 'over')}</h3>${st ? (win ? `<div class="hc-big">${starRow(s3)}</div>` : `<p class="hc-ls">${T('lose_s', { n: left() })}</p>`) : ''}
          <div class="hc-nums"><span><b>${n(R.sent.length)}</b>${T('trains')}</span>${st ? `<span><b>${n(R.used)}</b>${T('moves')}</span>` : ''}${got ? `<span><b>+${n(got)}</b>${T('ink')}</span>` : ''}</div>${st && win ? `<p class="hc-min">${T('min', { n: R.par })}</p>` : ''}${best ? `<p class="hc-nb">${T('newbest')}</p>` : ''}
          <p class="hc-kt">${T(R.sent.length ? 'made' : 'none')}</p><div class="hc-made">${R.sent.map(x => ticket(x.L, `<span class="tp">${esc(tip(x.L))}</span>`)).join('')}</div>
          <div class="hc-acts">${st && win && k + 1 < D().st.length ? `<button class="hc-btn" data-hc="next" data-i="${k + 2}">${T('nextst')}</button><button class="hc-btn ln" data-hc="restart">${T('again')}</button>` : `<button class="hc-btn" data-hc="restart">${T(st && !win ? 'restart' : 'again')}</button>`}<button class="hc-btn tx" data-hc="quit">${T('quit')}</button></div>`, 'end');
      }

      /* screen updates */
      const fmt = v => { v = Math.max(0, Math.ceil(v)); return n((v / 60 | 0) + ':' + String(v % 60).padStart(2, '0')); };
      function dots(d) { q('.hc-dots').innerHTML = st ? R.tr.map((_, i) => `<i class="${i < (d == null ? R.i : d) ? 'on' : i === R.i ? 'cur' : ''}"></i>`).join('') : `<span>${T('trains')} ${n(R.sent.length)}</span>`; }
      function dock() {
        const c = q('.hc-coal'); if (st) { c.querySelector('b').textContent = n(R.coal); c.classList.toggle('low', R.coal <= 3); }
        ['undo', 'hint'].forEach(x => { const b = q(`[data-hc="${x}"]`), v = has(x); b.querySelector('.ct').textContent = v ? n(v) : '+'; b.classList.toggle('none', x === 'undo' ? !R.hist.length : false); }); q('.hc-go').classList.remove('gl');
        q('.hc-go').classList.toggle('on', !!P && P.or.every((_, i) => R.g[i].length));
      }
      /* steam: soft and see-through, never cartoon puffs */
      function steam(i, d0) { if (still()) return; const { lw } = R.geo, e = R.loco[i], t0 = performance.now() + d0 - 260; for (let j = 0; j < 26; j++) { const at = t0 + j * 62, u = Math.max(0, (at - t0 - 260) / 1500), dx = -W * 1.5 * Math.pow(u, 2.4); R.parts.push({ at, x: e._x + lw * .235 + dx, y: R.yt + e._y + 4, vx: 10 + Math.random() * 16, vy: -26 - Math.random() * 20, z: 5 + Math.random() * 4, l: 1.1 + Math.random() * .5 }); } }
      let last = performance.now(), shown = '';
      const loop = now => {
        if (R.dead) return; const dt = Math.min(.05, (now - last) / 1000); last = now;
        if (R.parts.length || R.drawn) { cx.setTransform(R.dpr, 0, 0, R.dpr, 0, 0); cx.clearRect(0, 0, W, H); R.drawn = R.parts.length > 0;
          R.parts = R.parts.filter(p => (now - p.at) / 1000 < p.l); for (const p of R.parts) { const u = (now - p.at) / 1000 / p.l; if (u < 0) continue; const t = u * p.l, x = p.x + p.vx * t, y = p.y + p.vy * t, z = p.z * (1 + u * 2.6), g = cx.createRadialGradient(x, y, 0, x, y, z); g.addColorStop(0, `rgba(236,232,220,${.3 * (1 - u)})`); g.addColorStop(1, 'rgba(236,232,220,0)'); cx.fillStyle = g; cx.fillRect(x - z, y - z, z * 2, z * 2); } }
        if (tmr && !R.over) { if (!R.pause && !R.busy && !document.hidden) R.t -= dt; const s = fmt(R.t); if (s !== shown) { shown = s; q('.hc-coal b').textContent = s; q('.hc-coal').classList.toggle('low', R.t <= 15); } if (R.t <= 0 && !R.busy) { R.t = 0; end(true); } }
        R.raf = requestAnimationFrame(loop);
      };

      /* input: tap a car then a track, or drag the car */
      const trackAt = y => { const { top, rh } = R.geo; for (let i = top.length - 1; i >= 0; i--) if (y >= top[i] - (i < P.k ? 50 : 0)) return i; return 0; };
      let dn = null; const pt = e => { const b = $yard.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
      $yard.addEventListener('pointerdown', e => { if (R.busy || R.pause || R.over || e.target.closest('.hc-pass')) return; e.preventDefault(); const [x, y] = pt(e), t = trackAt(y); dn = { x, y, t, was: R.sel }; try { $yard.setPointerCapture(e.pointerId); } catch (z) { /* mouse */ } if (R.sel == null && R.g[t].length) { R.sel = t; snd('pick'); lay(); } });
      $yard.addEventListener('pointermove', e => {
        if (!dn || R.busy) return; const [x, y] = pt(e); if (!dn.drag && Math.hypot(x - dn.x, y - dn.y) > 9 && R.g[dn.t].length) { dn.drag = R.g[dn.t][R.g[dn.t].length - 1]; R.sel = dn.t; lay(); dn.drag.el.style.zIndex = 6; dn.ox = dn.drag.x + 7 - dn.x; dn.oy = dn.drag.y - dn.y; }
        if (dn.drag) { const c = dn.drag; dn.at = [x + dn.ox, y + dn.oy]; c.el.style.transition = 'none'; c.el.style.transform = `translate(${dn.at[0]}px,${dn.at[1]}px)`; const t = trackAt(y); el.querySelectorAll('.hc-tr').forEach((r, i) => r.classList.toggle('ov', i === t && can(P, R.g, dn.t, t))); }
      });
      const upp = e => {
        if (!dn) return; const d = dn; dn = null; el.querySelectorAll('.ov').forEach(x => x.classList.remove('ov')); if (R.busy || R.pause) { R.sel = null; if (P) lay(); return; } const [, y] = pt(e), t = trackAt(y);
        if (d.drag) { d.drag.el.style.zIndex = ''; if (e.type === 'pointercancel' || t === d.t) { R.sel = null; return lay(); } return act(d.t, t, d.at); }
        if (d.was == null) return; act(d.was, t);
      };
      $yard.addEventListener('pointerup', upp); $yard.addEventListener('pointercancel', upp);
      R.act = { undo, hint, go, dock, r_undo() { R.pause = false; undo(); }, r_coal() { R.pause = false; if (!spend(PRICE.coal)) return; R.coal += MORE; save(); snd('coin'); dock(); }, r_end() { R.pause = false; end(false); },
        pause() { if (R.over || R.pause) return; R.pause = true; sheet(`<h3>${T('pause')}</h3><div class="hc-acts"><button class="hc-btn" data-hc="resume">${T('resume')}</button><button class="hc-btn ln" data-hc="how">${T('how')}</button><button class="hc-btn ln" data-hc="mute">${T(G().mute ? 'sound_on' : 'sound_off')}</button><button class="hc-btn ln" data-hc="restart">${T('restart')}</button><button class="hc-btn tx" data-hc="quit">${T('quit')}</button></div>`); } };
      R.size = size; R.next = nextTrain; R.tap = act; R.txt = () => txt(R.g); nextTrain(); R.raf = requestAnimationFrame(loop);
    }

    /* ---------- taps and keys ---------- */
    $app.addEventListener('click', e => {
      const b = e.target.closest('[data-hc]'); if (!b || !$app.querySelector('.hc')) return; const a = b.dataset.hc, sh = b.closest('.hc-sheet');
      if (a === 'say') return say(b.dataset.w); if (a === 'locked') return toast(T('lock'), 'lock'); if (a === 'how') return how();
      if (a === 'shut') { if (sh.dataset.resume && run) run.pause = false; return sh.remove(); }
      if (a === 'back') return up($app.querySelector('.hc-home') ? '#/game' : P0); if (a === 'quit') return up(P0); if (a === 'next') return swapTo(P0 + '/s-' + b.dataset.i);
      if (a === 'shop') return shop(); if (a === 'buy') return buy(b.dataset.k); if (a === 'skin') { G().skin = b.dataset.k; save(); reskin(); return shop(); }
      if (/^r_/.test(a) && run) { sh.remove(); return run.act[a](); } if (a === 'resume') { run.pause = false; return sh.remove(); }
      if (a === 'mute') { G().mute = G().mute ? 0 : 1; save(); b.textContent = T(G().mute ? 'sound_on' : 'sound_off'); return; }
      if (a === 'restart') return play(run.mode, run.k); if (run && run.act[a] && !run.pause) run.act[a]();
    });
    addEventListener('resize', () => { if (run) run.size(); });
    addEventListener('keydown', e => { if (!run || run.pause || run.over || !run.el.isConnected) return; if (e.key === 'Escape') run.act.pause(); else if (e.key === 'Enter') run.act.go(); else if (e.key === 'Backspace') run.act.undo(); else return; e.preventDefault(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && run && !run.over && !run.busy) run.act.pause(); });
    addEventListener('hashchange', () => { if (!/^#\/game\/huoche/.test(location.hash)) { stop(); document.body.classList.remove('hc-on'); } });
    window.HC_RUN = () => run;   // for tests

    if (!document.getElementById('hccss')) { const c = document.createElement('style'); c.id = 'hccss'; c.textContent = CSS; document.head.appendChild(c); }
    return k => {
      const m = /^([se])-(\d+)$/.exec(k || '');
      if (m) { const i = +m[2]; if (m[1] === 'e' && i <= 3 && i) return play('e', i); if (m[1] === 's' && D().st[i - 1]) return open(i - 1) ? play('s', i - 1) : map(); }
      if (k === 'map') return map(); if (k === 'book') return book(); home();
    };
  };

  const CSS = `
@font-face { font-family: 'HC Song'; src: url(fonts/huoche-serif.woff2) format('woff2'); font-weight: 700; font-display: block; }
body.hc-on { overflow: hidden; background: #1c2b29; } body.hc-on .toast { top: 120px; bottom: auto; } body.hc-on .toast.warn { display: none; }
.hc { --pap: #f4ebdd; --tx: #26312e; --tx2: #66716a; --gold: #d9b46a; --line: rgba(217, 180, 106, .34); --song: 'HC Song', 'Noto Serif SC', 'Songti SC', 'SimSun', serif; position: fixed; inset: 0; z-index: 60; background: #1c2b29; color: var(--pap); display: flex; justify-content: center; font-family: 'Plus Jakarta Sans', 'Noto Sans SC', 'Noto Sans Myanmar', 'Padauk', sans-serif; font-weight: 500; -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; }
.hc[lang="my"] { font-family: 'Noto Sans Myanmar', 'Padauk', 'Noto Sans SC', sans-serif; } .hc * { box-sizing: border-box; } .hc .zh { font-family: var(--song); font-weight: 700; }
.hc a { color: inherit; text-decoration: none; } .hc button { font: inherit; color: inherit; border: 0; background: none; padding: 0; cursor: pointer; } .hc button:focus-visible, .hc a:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
.sk-lv { --lo: url(img/game/loco.webp); --car: url(img/game/car.webp); } .sk-hong { --lo: url(img/game/loco-hong.webp); --car: url(img/game/car-hong.webp); } .sk-lan { --lo: url(img/game/loco-lan.webp); --car: url(img/game/car-lan.webp); }
.hc-in { position: relative; width: 100%; max-width: 480px; height: 100%; display: flex; flex-direction: column; padding: env(safe-area-inset-top) 0 env(safe-area-inset-bottom); overflow: hidden; isolation: isolate; }
.hc-land { position: absolute; inset: 0; z-index: -1; background: #1c2b29; overflow: hidden; } .hc-pic { position: absolute; left: -22%; top: 0; width: 160%; aspect-ratio: 3 / 2; background: center / 100% 100% no-repeat; -webkit-mask-image: linear-gradient(#000 78%, transparent); mask-image: linear-gradient(#000 78%, transparent); }
.l1 .hc-pic, .hc-chh.l1 { background-image: url(img/game/rail1.webp); } .l2 .hc-pic, .hc-chh.l2 { background-image: url(img/game/rail2.webp); } .l3 .hc-pic, .hc-chh.l3 { background-image: url(img/game/rail3.webp); }
.hc-mini { position: absolute; left: 90%; bottom: 54.2%; display: flex; align-items: flex-end; opacity: 0; } .hc-mini i { width: 15px; height: 8px; margin-left: 1px; background: linear-gradient(#24443a 26%, #e9d7ab 26%, #e9d7ab 72%, #15211f 72%); border-radius: 1.5px 1.5px 0 0; } .hc-mini .lo { width: 27px; height: 14px; background: var(--lo) 0 100% / 100% auto no-repeat; border-radius: 0; margin: 0; }
.hc-loco { display: block; aspect-ratio: 420 / 216; background: var(--lo) center / 100% 100% no-repeat; }
.hc-ic { width: 44px; height: 44px; display: grid !important; place-items: center; flex: none; } .hc-ic .msr { font-size: 24px; } .hc-ic.ghost { visibility: hidden; }
.hc-bar { display: flex; align-items: center; gap: 10px; padding: 8px 10px; } .hc-bar > b { flex: 1; text-align: center; font-size: 17px; line-height: 1.6; font-weight: 600; }
.hc-ink { display: inline-flex !important; align-items: center; gap: 6px; min-height: 44px; padding: 0 10px !important; } .hc-ink svg { width: 12px; color: var(--gold); } .hc-ink b { font-size: 16px; font-weight: 600; }
/* station board */
.hc-board { display: inline-flex; flex-direction: column; align-items: center; min-width: 58px; padding: 3px 9px 2px; background: var(--pap); color: var(--tx); border-radius: 3px; box-shadow: inset 0 -3px 0 #2d554a, 0 2px 5px rgba(6, 14, 13, .35); } .hc-board b { font-size: 15px; line-height: 1.25; letter-spacing: .06em; } .hc-board i { font-style: normal; font-size: 9.5px; line-height: 1.35; padding-bottom: 3px; color: #5d6761; font-family: 'Plus Jakarta Sans', 'Noto Sans SC', sans-serif; white-space: nowrap; }
/* play */
.hc-play { touch-action: none; } .hc-top { display: flex; align-items: center; gap: 4px; height: 50px; flex: none; padding: 2px 14px 0 4px; background: linear-gradient(rgba(12, 24, 24, .5), transparent); } .hc-prog { flex: 1; display: flex; align-items: center; gap: 14px; }
.hc-dots { display: flex; gap: 9px; font-size: 14px; } .hc-dots i { width: 9px; height: 9px; border-radius: 50%; box-shadow: inset 0 0 0 1.5px rgba(244, 235, 221, .7); } .hc-dots i.cur { box-shadow: inset 0 0 0 1.5px #ffd68a, 0 0 0 3px rgba(255, 214, 138, .25); } .hc-dots i.on { background: #ffd68a; box-shadow: 0 0 9px 2px rgba(255, 206, 128, .6); }
.hc-coal { display: flex; align-items: center; gap: 7px; background: rgba(18, 32, 30, .72); border-radius: 6px; box-shadow: inset 0 0 0 1px var(--line); padding: 5px 11px; min-width: 62px; justify-content: center; } .hc-coal svg { width: 20px; } .hc-coal b { font-size: 18px; line-height: 1.35; font-weight: 700; font-variant-numeric: tabular-nums; } .hc-coal.low { box-shadow: inset 0 0 0 1.5px #d0705f; } .hc-coal.low b { color: #ffb8a6; }
.hc-view { flex: 1; min-height: 0; position: relative; } .hc-coach { position: absolute; left: 16px; right: 16px; bottom: 10px; text-align: center; pointer-events: none; z-index: 8; } .hc-coach span { display: inline-block; background: var(--pap); color: var(--tx); font-size: 14px; font-weight: 600; line-height: 1.75; padding: 8px 16px; border-radius: 6px; box-shadow: inset 0 0 0 4px var(--pap), inset 0 0 0 5px rgba(177, 138, 69, .38), 0 10px 26px rgba(6, 14, 13, .5); animation: hcin .25s ease-out; } @keyframes hcin { from { opacity: 0; transform: translateY(6px); } }
.hc-yard { position: relative; flex: none; touch-action: none; cursor: pointer; background: linear-gradient(#20322f, #182624); box-shadow: 0 -1px 0 var(--line), 0 -16px 34px rgba(12, 22, 21, .55); overflow: hidden; }
.hc-sign { position: absolute; left: 12px; right: 12px; background: var(--pap); color: var(--tx); border-radius: 4px; display: flex; align-items: center; justify-content: center; gap: 10px; padding: 0 12px; box-shadow: inset 0 0 0 3px var(--pap), inset 0 0 0 4px rgba(177, 138, 69, .42); z-index: 2; pointer-events: none; } .hc-sign span { font-size: 15.5px; font-weight: 700; line-height: 1.45; text-align: center; } .hc-sign em { flex: none; font-style: normal; font-size: 11px; line-height: 1.5; font-weight: 600; color: #a03c30; border-left: 1px solid rgba(177, 138, 69, .5); padding-left: 10px; } 
.hc-tr { position: absolute; left: 0; right: 0; } .hc-tr::before { content: ''; position: absolute; inset: 1px 0 0; background: transparent; transition: background .15s; } .hc-tr.ok::before { background: rgba(240, 215, 156, .06); } .hc-tr.ov::before { background: rgba(240, 215, 156, .16); }
.hc-tr .rail { position: absolute; left: 8px; right: 20px; bottom: 5px; height: 7px; background: linear-gradient(#7d8883, #56605b) 0 0 / 100% 1.5px no-repeat, repeating-linear-gradient(90deg, #33443f 0 5px, transparent 5px 12px) 0 2px / 100% 4px no-repeat; } .hc-tr.ok .rail { background: linear-gradient(#f0d79c, #d9b46a) 0 0 / 100% 1.5px no-repeat, repeating-linear-gradient(90deg, #4b5a4c 0 5px, transparent 5px 12px) 0 2px / 100% 4px no-repeat; }
.hc-tr:not(.t-out) .rail::before { content: ''; position: absolute; left: -2px; bottom: 4px; width: 5px; height: 17px; border-radius: 1px; background: linear-gradient(#a9473b 38%, #e9dfcd 38% 62%, #a9473b 62%); }
.hc-tr .lb { transition: opacity .2s; position: absolute; right: 30px; top: 50%; transform: translateY(-62%); display: grid; justify-items: end; gap: 3px; font-size: 11.5px; line-height: 1.5; color: #8fa39a; pointer-events: none; } .hc-tr .cp { display: flex; gap: 3px; } .hc-tr .cp u { width: 13px; height: 7px; border-radius: 1.5px; box-shadow: inset 0 0 0 1px #8fa39a; } .hc-tr.t-inn { background: rgba(10, 18, 17, .28); }
.hc-tr.gl::before { background: rgba(240, 215, 156, .13); box-shadow: inset 0 0 0 1.5px #f0d79c; animation: hcgl 1.1s ease-in-out infinite alternate; } @keyframes hcgl { from { opacity: .35; } }
.hc-lad { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; } .hc-lad path { fill: none; stroke: #5d6863; stroke-width: 1.6; }
.hc-cars { position: absolute; inset: 0; pointer-events: none; } .hc-cars .hc-loco { position: absolute; left: 0; top: 0; filter: drop-shadow(0 4px 4px rgba(6, 14, 13, .4)); }
.hc-car { position: absolute; left: 0; top: 0; height: var(--ch); will-change: transform; } .hc-car .bd { position: absolute; left: -1px; right: -1px; top: 0; bottom: 6px; border-style: solid; border-width: calc(var(--ch) * .17) 9px calc(var(--ch) * .11); border-image: var(--car) 78 68 50 fill / calc(var(--ch) * .17) 9px calc(var(--ch) * .11) stretch; filter: drop-shadow(0 3px 3px rgba(6, 14, 13, .4)); }
.hc-car .tx { position: absolute; left: 0; right: 0; top: calc(var(--ch) * .19); bottom: calc(6px + var(--ch) * .11); display: flex; flex-direction: column; align-items: center; justify-content: center; color: var(--tx); white-space: nowrap; } .hc-car small { font-size: var(--p); line-height: 1.15; color: #6b5a3c; font-weight: 600; font-family: 'Plus Jakarta Sans', 'Noto Sans SC', sans-serif; } .hc-car b { font-size: var(--f); line-height: 1.1; }
.hc-car .wh { position: absolute; bottom: -1px; width: 13px; height: 13px; } .hc-car .wh:nth-of-type(1) { left: 5px; } .hc-car .wh:nth-of-type(2) { right: 5px; } .hc-car .hk { position: absolute; left: -5px; bottom: 8px; width: 6px; height: 2.5px; background: #b98c46; border-radius: 1px; }
.hc-car.pk .bd, .hc-car.gl .bd { filter: drop-shadow(0 0 1px #f3d999) drop-shadow(0 0 8px rgba(240, 215, 156, .8)); } .hc-car.bad .bd { filter: drop-shadow(0 0 1px #e2705d) drop-shadow(0 0 8px rgba(226, 112, 93, .9)); } .hc-car.bad b { color: #a03c30; }
.hc-dock { display: grid; grid-template-columns: 1fr 1.9fr 1fr; gap: 10px; align-items: center; height: 78px; flex: none; padding: 7px 14px 9px; background: #182624; z-index: 2; } .hc-slot { position: relative; height: 62px; display: flex !important; flex-direction: column; align-items: center; justify-content: center; gap: 2px; border-radius: 8px; box-shadow: inset 0 0 0 1px var(--line); } .hc-slot svg { height: 25px; display: block; } .hc-slot em { font-style: normal; font-size: 11.5px; line-height: 1.6; color: #b9c6be; } .hc-slot .ct { position: absolute; right: 9px; top: 5px; font-style: normal; font-size: 13px; font-weight: 700; color: #ffe2ab; } .hc-slot.none span { opacity: .4; }
.hc-go { height: 62px; display: flex !important; align-items: center; justify-content: center; gap: 10px; border-radius: 8px; background: #cfc6b6 !important; color: var(--tx) !important; box-shadow: inset 0 0 0 4px #cfc6b6, inset 0 0 0 5px rgba(120, 95, 50, .4); transition: background .2s; } .hc-go.on { background: var(--pap) !important; box-shadow: inset 0 0 0 4px var(--pap), inset 0 0 0 5px rgba(177, 138, 69, .55), 0 0 18px rgba(255, 214, 138, .25); } .hc-go svg { width: 32px; } .hc-go b { font-size: 17px; font-weight: 700; line-height: 1.6; } .hc-go:active { filter: brightness(.92); } .hc-go.gl { box-shadow: inset 0 0 0 4px var(--pap), inset 0 0 0 5.5px #b9853a, 0 0 22px rgba(255, 214, 138, .7); }
.hc-fx { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 6; }
/* ticket shown while the train leaves */
.hc-pass { position: absolute; inset: 0; z-index: 7; display: grid; align-content: center; justify-items: center; gap: 12px; padding: 0 18px; animation: hcfade .3s .25s both; background: rgba(20, 34, 32, .6); } @keyframes hcfade { from { opacity: 0; } }
.hc-pass > div, .hc-tk { position: relative; width: 100%; max-width: 400px; background: radial-gradient(circle at 0 50%, transparent 7px, var(--pap) 7.5px) left / 51% 100% no-repeat, radial-gradient(circle at 100% 50%, transparent 7px, var(--pap) 7.5px) right / 51% 100% no-repeat !important; color: var(--tx) !important; text-align: center; padding: 14px 24px 13px !important; filter: drop-shadow(0 8px 18px rgba(6, 14, 13, .45)); } .hc-pass > div::before, .hc-tk::before { content: ''; position: absolute; left: 14px; right: 14px; top: 5px; bottom: 5px; border: 1px solid rgba(169, 71, 59, .4); border-width: 1px 0; pointer-events: none; }
.hc-pass .py, .hc-tk .py { display: block; font-size: 13px; line-height: 1.5; color: #8a5a33; font-family: 'Plus Jakarta Sans', 'Noto Sans SC', sans-serif; } .hc-pass b { display: block; font-size: 25px; line-height: 1.4; } .hc-pass small { display: block; font-size: 14px; line-height: 1.75; font-weight: 600; } .hc-pass em { font-style: normal; font-size: 12.5px; line-height: 1.7; color: #2d6a4e; font-weight: 600; }
/* start, route, tickets */
.hc-home .hc-pic { width: 175%; left: -30%; } .hc-title { text-align: center; padding: 0 20px; } .hc-title h1 { margin: 0; font-size: 46px; line-height: 1.25; letter-spacing: .1em; margin-right: -.1em; color: #fff9ef; text-shadow: 0 2px 16px rgba(10, 22, 24, .75); } .hc-title h2 { font-size: 19px; line-height: 1.7; margin: 0; font-weight: 600; text-shadow: 0 1px 10px #0c1816; } .hc-title p { margin: 0 auto; max-width: 320px; font-size: 13.5px; line-height: 1.85; color: #edf0e8; text-shadow: 0 0 10px #0c1816, 0 0 4px #0c1816; }
.hc-stand { margin-top: auto; padding: 0 18px; } .hc-stand .hc-loco { width: 172px; margin: 0 auto -1px; filter: drop-shadow(0 8px 10px rgba(6, 14, 13, .5)); } .hc-rail { display: block; height: 8px; background: linear-gradient(#a8b0a9, #6c7772) 0 0 / 100% 2px no-repeat, repeating-linear-gradient(90deg, #3c4d47 0 7px, transparent 7px 16px) 0 2px / 100% 5px no-repeat; }
.hc-menu { padding: 12px 18px 18px; display: grid; gap: 12px; } .hc-btn { display: flex !important; align-items: center; justify-content: center; gap: 10px; min-height: 48px; border-radius: 7px; background: #2d554a !important; color: var(--pap) !important; font-size: 15.5px !important; font-weight: 600 !important; line-height: 1.7 !important; box-shadow: inset 0 0 0 4px #2d554a, inset 0 0 0 5px rgba(230, 201, 141, .4); padding: 6px 18px !important; width: 100%; } .hc-btn:active { filter: brightness(.88); }
.hc-btn.pap { background: var(--pap) !important; color: var(--tx) !important; min-height: 66px; gap: 18px; box-shadow: inset 0 0 0 4px var(--pap), inset 0 0 0 5px rgba(177, 138, 69, .5), 0 8px 22px rgba(6, 14, 13, .45); } .hc-btn.pap > span:last-child { display: grid; } .hc-btn.pap > span > b:not(.zh) { font-size: 18px; font-weight: 700; } .hc-btn.pap small { font-size: 13px; color: #8a5a33; } .hc-btn .hc-board { box-shadow: inset 0 0 0 1px rgba(38, 49, 46, .3), inset 0 -4px 0 #2d554a; }
.hc-btn.ln { background: none !important; color: #2d554a !important; box-shadow: inset 0 0 0 1px rgba(45, 85, 74, .5); } .hc-btn.tx { background: none !important; color: var(--tx2) !important; box-shadow: none; min-height: 44px; } .hc-pr { display: inline-flex; align-items: center; gap: 4px; color: #8a5a33; } .hc-pr svg { width: 11px; }
.hc-panel { border-radius: 10px; background: rgba(22, 37, 34, .86); box-shadow: inset 0 0 0 1px var(--line); padding: 2px 16px 13px; } .hc-row { display: flex !important; align-items: center; gap: 10px; min-height: 45px; width: 100%; text-align: left; border-bottom: 1px solid rgba(217, 180, 106, .16) !important; } .hc-row > b { flex: 1; font-size: 15px; font-weight: 600; line-height: 1.7; } .hc-row small { font-size: 12.5px; color: #b9c6be; } .hc-row .msr { color: var(--gold); font-size: 20px; }
.hc-end { padding-top: 9px; } .hc-end > div:first-child b { display: block; } .hc-end b { font-size: 15px; font-weight: 600; line-height: 1.7; } .hc-end small { font-size: 12px; color: #b9c6be; line-height: 1.7; } .hc-lv { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 7px; } .hc-lv a { border-radius: 6px; padding: 5px 4px; text-align: center; box-shadow: inset 0 0 0 1px var(--line); } .hc-lv b { display: block; font-size: 14.5px; } .hc-lv small { display: block; font-size: 11.5px; }
.hc-scroll .hc-in { overflow-y: auto; display: block; } .hc-scroll .hc-land { position: fixed; left: 50%; right: auto; width: min(100%, 480px); transform: translateX(-50%); } .hc-scroll .hc-land::after { content: ''; position: absolute; inset: 0; background: rgba(24, 38, 36, .86); } .hc-scroll .hc-bar { position: sticky; top: 0; z-index: 3; background: #182624; } .hc-ch { padding: 10px 18px 20px; } .hc-ch h2 { font-size: 15px; font-weight: 600; color: var(--gold); margin: 6px 0 10px; } .hc-sub { text-align: center; margin: 10px 0 0; font-size: 14px; line-height: 1.7; }
.hc-chh { height: 104px; border-radius: 8px; background: 40% 38% / cover; display: flex; align-items: flex-end; gap: 12px; padding: 0 14px 9px; box-shadow: inset 0 -60px 44px -20px rgba(14, 26, 25, .88), inset 0 0 0 1px var(--line); } .hc-chh b { font-size: 17px; line-height: 1.6; } .hc-chh span { font-size: 13px; line-height: 1.9; color: #e9e2d0; }
.hc-line { position: relative; padding: 10px 0 0 6px; } .hc-line::before { content: ''; position: absolute; left: 13px; top: 6px; bottom: 26px; width: 3px; background: repeating-linear-gradient(#8c958f 0 9px, #33443f 9px 13px); } .hc-st { position: relative; display: flex !important; align-items: center; gap: 13px; width: 100%; min-height: 58px; text-align: left; padding: 5px 4px 5px 30px !important; } .hc-st .dot { position: absolute; left: 1px; top: 50%; width: 15px; height: 15px; margin-top: -8px; border-radius: 50%; background: #1c2b29; box-shadow: inset 0 0 0 2.5px #8c958f; } .hc-st.done .dot { background: #ffd68a; box-shadow: inset 0 0 0 2.5px #b9853a, 0 0 10px rgba(255, 206, 128, .5); } .hc-st.now .dot { box-shadow: inset 0 0 0 3px #ffd68a, 0 0 0 5px rgba(255, 214, 138, .22); } .hc-st .hc-board { min-width: 92px; } .hc-st .hc-board b { font-size: 18px; } .hc-st .nm { flex: 1; font-size: 14px; line-height: 1.7; } .hc-st .msr { font-size: 20px; color: var(--gold); } .hc-st.off .hc-board { background: none; color: #a9b7af; box-shadow: inset 0 0 0 1px rgba(217, 180, 106, .25); } .hc-st.off .hc-board i { color: #8fa39a; } .hc-st.off .nm { color: #8fa39a; } .hc-st.off .msr { font-size: 15px; color: #8fa39a; }
.hc-stars { display: inline-flex; } .hc-stars i { display: grid; color: rgba(150, 150, 130, .35); } .hc-stars i.on, .hc-stars i.on .msr { color: #e0b257; } .hc-st .hc-stars i:not(.on) .msr { color: rgba(150, 160, 150, .4); } .hc-stars .msr { font-size: 17px; } .hc-big .msr { font-size: 38px !important; } .hc-big i.on { animation: hcin .45s ease-out backwards; } .hc-big i:nth-child(2) { animation-delay: .16s !important; } .hc-big i:nth-child(3) { animation-delay: .32s !important; }
.hc-tk { display: block !important; margin: 0 0 10px; padding: 11px 44px 10px 24px !important; text-align: left; filter: drop-shadow(0 3px 6px rgba(6, 14, 13, .35)); } .hc-tk b { display: block; font-size: 20px; line-height: 1.4; } .hc-tk small { display: block; font-size: 13.5px; line-height: 1.75; } .hc-tk .tp { display: block; font-size: 12.5px; line-height: 1.75; color: #2d6a4e; margin-top: 3px; } .hc-tk em { position: absolute; right: 20px; top: 50%; margin-top: -12px; color: #2d554a; } .hc-tk .msr { font-size: 22px; } .hc-tk.off { background: none !important; color: #9fb2a9 !important; box-shadow: inset 0 0 0 1px rgba(217, 180, 106, .2); border-radius: 5px; filter: none; padding-right: 24px !important; } .hc-tk.off::before { display: none; }
/* paper sheets */
.hc-sheet { position: absolute; inset: 0; z-index: 30; display: grid; place-items: center; padding: 18px; background: rgba(10, 20, 18, .62); animation: hcfade .25s; overflow-y: auto; } .hc-card { width: 100%; max-width: 368px; background: var(--pap); color: var(--tx); border-radius: 8px; padding: 24px 22px 18px; text-align: center; box-shadow: inset 0 0 0 6px var(--pap), inset 0 0 0 7px rgba(177, 138, 69, .42), 0 24px 60px rgba(6, 14, 13, .6); animation: hcup .35s ease-out; } @keyframes hcup { from { transform: translateY(12px); } } .hc-card h3 { margin: 0 0 6px; font-size: 19px; font-weight: 700; line-height: 1.7; }
.hc-acts { display: grid; gap: 9px; margin-top: 14px; } .hc-nums { display: flex; justify-content: center; margin: 10px 0 4px; } .hc-nums span { font-size: 12.5px; line-height: 1.7; color: var(--tx2); padding: 0 18px; } .hc-nums span + span { border-left: 1px solid rgba(177, 138, 69, .35); } .hc-nums b { display: block; font-size: 22px; font-weight: 700; line-height: 1.4; color: var(--tx); } .hc-min { margin: 0; font-size: 12.5px; line-height: 1.7; color: var(--tx2); } .hc-nb { color: #a03c30; font-weight: 600; margin: 0; } .hc-ls { margin: 0; line-height: 1.8; font-size: 14.5px; }
.hc-kt { font-size: 13px; font-weight: 600; margin: 12px 0 6px; line-height: 1.7; color: #8a5a33; } .hc-made { max-height: 34vh; overflow-y: auto; border-top: 1px solid rgba(177, 138, 69, .3); } .hc-made .hc-tk { background: none !important; filter: none; margin: 0; padding: 9px 34px 9px 4px !important; border-bottom: 1px solid rgba(177, 138, 69, .3) !important; } .hc-made .hc-tk::before { display: none; } .hc-made .hc-tk em { right: 4px; }
.hc-how { text-align: left; margin: 0 0 16px; padding: 0 0 0 18px; font-size: 13.5px; line-height: 1.9; } .hc-how li { margin-bottom: 4px; } .hc-how b { color: #8a5a33; }
.hc-bal { margin: 0 0 10px; font-size: 14px; color: var(--tx2); line-height: 1.7; } .hc-bal b { font-size: 19px; color: var(--tx); margin-left: 6px; } .hc-bal svg, .hc-it button svg, .hc-skins button svg { width: 11px; color: #8a5a33; margin-right: 5px; vertical-align: -1px; } .hc-it { display: flex; align-items: center; gap: 12px; text-align: left; padding: 9px 0; border-top: 1px solid rgba(177, 138, 69, .3); } .hc-it .ic svg { width: 28px; height: 28px; display: block; filter: brightness(.72); } .hc-it .tx { flex: 1; } .hc-it b { font-size: 14.5px; font-weight: 700; line-height: 1.7; } .hc-it small { display: block; font-size: 12.5px; line-height: 1.65; color: var(--tx2); } .hc-it small.hv { color: #8a5a33; }
.hc-it button, .hc-skins button { min-height: 38px; min-width: 66px; padding: 0 10px !important; border-radius: 6px; box-shadow: inset 0 0 0 1px rgba(45, 85, 74, .55); font-size: 13.5px; font-weight: 600; color: #2d554a !important; } .hc-skins { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; } .hc-skins > div { display: grid; justify-items: center; gap: 5px; } .hc-skins .hc-loco { width: 92px; } .hc-skins b { font-size: 12px; line-height: 1.7; } .hc-skins button:disabled { box-shadow: none; color: var(--tx2) !important; } .hc-sm { font-size: 12.5px; line-height: 1.8; color: var(--tx2); margin: 14px 0; }
@media (max-height: 700px) { .hc-title h1 { font-size: 34px; } .hc-title p { display: none; } .hc-stand .hc-loco { width: 112px; } .hc-row { min-height: 39px; } .hc-menu { padding: 8px 18px 12px; gap: 8px; } .hc-btn.pap { min-height: 58px; } }
@media (max-width: 350px) { .hc-go { gap: 5px; } .hc-go svg { width: 24px; } .hc-go b { font-size: 14.5px; } .hc-row > b { white-space: nowrap; } .hc-row small { font-size: 11.5px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; } .hc-dock { padding: 7px 10px 9px; gap: 7px; } }
.hc-home .hc-in { overflow-y: auto; } .hc-home .hc-in > * { flex-shrink: 0; }
@media (prefers-reduced-motion: reduce) { .hc *, .hc { animation: none !important; } }
`;
})();
