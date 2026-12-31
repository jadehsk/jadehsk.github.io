/* Game › 小店老板 (the shopkeeper). Loaded with data/xiaodian.js on first open; app.js only passes its helpers in — see shopPage there.
   Routes: #/game/xiaodian (start) | …/map | …/s-<day 1–30> | …/e-<1|2|3> (never closes) | …/book (goods). #/game = list of games.
   Look: the family of 合字 and 火车调度 (ink lacquer, wood, paper, thin gold lines, 宋体). Pictures: img/game/shop1–3.webp (window), shop-people, shop-goods, shop-things (made by tools/xiaodian/art.py).
   In one line: customers SPEAK, nothing is written. Pick what they ask for from the shelf, hand it over, give change. Asking again costs patience; the second time the words are shown too.
   Three customers walking out = the shop closes. Stars count how many were understood without mistakes and without reading.
   Who speaks: only the customer that is selected, and only as an answer to something — on being selected for the first time, when the goods are handed over (change of mind, bargaining), when paying. Nobody goes on talking alone.
   Paying is done by hand: phone = type the amount on the till and charge; cash = take the notes, then give change from the drawer. The amount is always exactly the price tags (or the price agreed on); nothing is added to it.
   Sound: audio/xiaodian/<voice><hash>.mp3 (tools/xiaodian/audio.py, edge-tts, eight voices). The phone's own voice is never used: if a file is missing the words are shown instead.
   Saved in S.xiaodian = { st: {day: stars}, best: {HSK: customers}, won: yuan ever taken in, up: {thing: level}, kn: {goods: times sold}, buy/use: {tea}, own: {curtain: 1}, skin, seen, mute } (cloud.js merges it).
   Money in the till = won − what the things cost, so it survives a merge of two devices. window.XD_CORE = rules without a screen, for tools/xiaodian/sim.js. */
(function () {
  const D = () => window.HSK_XIAODIAN;
  /* ---------- rules ---------- */
  const base = t => t.split('.')[0], price = t => { const [g, v] = t.split('.'); return D().goods[g].v[v || ''] || D().goods[g].v['']; };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // is the tray what was asked for? A wish without a colour (苹果) takes any colour
  function fits(want, tray) {
    const left = Object.assign({}, tray), any = [];
    for (const t in want) { if (t.includes('.') || (left[t] != null && !Object.keys(left).some(x => x !== t && base(x) === t))) { if ((left[t] || 0) < want[t]) return false; left[t] -= want[t]; } else any.push(t); }
    for (const g of any) { let n = want[g]; for (const x in left) if (base(x) === g) { const k = Math.min(n, left[x]); left[x] -= k; n -= k; } if (n) return false; }
    return Object.values(left).every(n => !n);
  }
  const person = j => { const [v, lines, want, total, cost, kind, x] = D().ln[j]; return { j, v, lines, want, total, cost, kind, off: x.off, first: x.w0 }; };
  // the customers of a day: a mix without the same goods-and-kind twice in a row; the first ones are easy
  function cast(day, n, lv) {
    const pool = shuffle(D().days[day][6]).map(person), hard = p => (p.kind ? 2 : 0) + Object.keys(p.want).length; let o = pool.slice(0, n);
    if (day % 10 === 0 || lv) o.sort((a, b) => hard(a) - hard(b)); else { const e = o.reduce((m, p, i) => hard(p) < hard(o[m]) ? i : m, 0); o.unshift(o.splice(e, 1)[0]); }
    // new kinds of customers of this day really turn up
    if (day === 4) { const a = pool.filter(p => p.kind === 'ask'); if (a.length && !o.some(p => p.kind === 'ask')) o[Math.min(3, o.length - 1)] = a[0]; }
    for (let i = 1; i < o.length; i++) if (o[i].v === o[i - 1].v) { const k = o.findIndex((p, q) => q > i && p.v !== o[i - 1].v); if (k > 0) [o[i], o[k]] = [o[k], o[i]]; }
    return o;
  }
  const NOTES = [100, 50, 20, 10, 5, 1];
  // the note a customer pays with; 0 = pays by phone
  function note(total, share) { const c = [5, 10, 20, 50, 100, 200].filter(a => a > total); if (!c.length || Math.random() > share) return 0; return c[c.length > 1 && c[1] < total * 3 && Math.random() < .3 ? 1 : 0]; }
  const COST = { again: .08, read: .12, wrong: .25, change: .15, none: .18 };
  const stars = (pts, n) => pts >= n * 2 * .85 ? 3 : pts >= n * 2 * .6 ? 2 : 1;
  const UP = { chair: [100, 400, 1500], sign: [150, 600, 2200], note: [300], till: [500], cat: [1200] };
  window.XD_CORE = { fits, cast, person, note, price, base, COST, stars, NOTES, UP };

  /* ---------- texts ---------- */
  const TX = {
    my: { name: 'ဆိုင်ရှင်', tag: 'ဝယ်သူပြောတာကို နားထောင်ပြီး ပစ္စည်းထုတ်ပေးပါ', play: 'ဆိုင်ဖွင့်မယ်', day: 'ရက် {n}', map: 'ဆိုင်ဖွင့်ရက်များ', book: 'ကုန်ပစ္စည်း စာရင်း', shop: 'ဆိုင်တိုးချဲ့မယ်', shop_i: 'ခုံ၊ ဆိုင်းဘုတ်၊ ကြောင်ရုပ်', how: 'ကစားနည်း', endless: 'မပိတ်တဲ့ဆိုင်', endless_s: 'ဝယ်သူ ၃ ယောက် ထွက်သွားတဲ့အထိ ရောင်းပါ', best: 'အများဆုံး {n} ယောက်',
      ch1: 'မြို့ဟောင်းလမ်းက ဆိုင်လေး', ch2: 'ဘူတာရှေ့က ဆိုင်', ch3: 'ညဈေးက ဆိုင်', today: 'ဒီနေ့ရောင်းမယ့် ပစ္စည်းတွေ', today_s: 'နှိပ်ပြီး နားထောင်ကြည့်ပါ', open: 'ဆိုင်ဖွင့်မယ်', nw: 'အသစ်',
      again: 'ထပ်မေး', none: 'မရှိဘူး', give: 'ပေးမယ်', clear: 'ပြန်ထား', tea: 'ရေနွေးတိုက်', pay: 'ပြန်အမ်းမယ်', total: 'ကျသင့်ငွေ', got: 'ပေးငွေ', back: 'ပြန်အမ်းရမှာ', cost: 'အနည်းဆုံးဈေး', ok: 'ရတယ်', no: 'မရဘူး', empty: 'ပစ္စည်းကို စင်ပေါ်က ရွေးပါ', drawer: 'ငွေအံဆွဲ', hear: 'နားထောင်ပါ',
      pause: 'ခဏရပ်', resume: 'ဆက်ရောင်းမယ်', restart: 'အစကပြန်စ', quit: 'ထွက်မယ်', sound_on: 'အသံဖွင့်', sound_off: 'အသံပိတ်', close: 'ပိတ်မယ်', lock: 'ရှေ့ရက်ကို အရင်ပြီးအောင် ရောင်းပါ', nextst: 'နောက်ရက်', replay: 'ထပ်ရောင်းမယ်', giveup: 'ဒီမှာ ရပ်မယ်',
      win: 'ဒီနေ့ ဆိုင်ပိတ်ပြီ', lose: 'ဝယ်သူ ၃ ယောက် ထွက်သွားပြီ', lose_s: 'ဒီနေ့ ဆက်ရောင်းလို့ မရတော့ဘူး', rescue: 'နောက်ဆုံးဝယ်သူကို ပြန်ခေါ်မယ်', served: 'ရောင်းရသူ', pure: 'နားနဲ့ပဲ', profit: 'ရောင်းရငွေ', charge: 'ငွေတောင်း', take: 'ငွေကို နှိပ်ပြီး ယူပါ', agreed: 'ညှိထားတဲ့ဈေး', byphone: 'ဖုန်းနဲ့ ရှင်းမယ်', cash: 'ငွေသား', noaudio: 'အသံဖိုင် မရှိသေးဘူး', c_total: 'ကျသင့်ငွေ ¥{n} ကို ရိုက်ပြီး “ငွေတောင်း” ကို နှိပ်ပါ', c_pos: 'ပစ္စည်းဖိုးကို ပေါင်းပြီး ရိုက်ထည့်ပါ', c_deal: 'သဘောတူထားတဲ့ဈေးကို ရိုက်ထည့်ပါ', c_take: 'ဝယ်သူပေးတဲ့ငွေကို နှိပ်ပြီး ယူပါ', c_back: 'ပိုတဲ့ငွေကို အံဆွဲထဲက ယူပြီး ပြန်အမ်းပါ', c_tap: 'စောင့်နေတဲ့ ဝယ်သူကို နှိပ်ရင် သူ ပြောလိမ့်မယ်', ink: 'မှင်', newbest: 'မှတ်တမ်းအသစ်', made: 'ဒီနေ့က ဝယ်သူတွေ', left: 'ထွက်သွား', readit: 'စာကြည့်',
      c_hear: 'ဝယ်သူ ပြောတာကို နားထောင်ပါ', c_pick: 'မီးလင်းနေတဲ့ ပစ္စည်းကို ပြောတဲ့အရေအတွက်အတိုင်း နှိပ်ပါ', c_give: 'ပြည့်ပြီ။ “ပေးမယ်” ကို နှိပ်ပါ', c_free: 'အခု ကိုယ်တိုင် နားထောင်ကြည့်ပါ။ မကြားလိုက်ရင် “ထပ်မေး” ကို နှိပ်ပါ', c_cash: 'ကျသင့်ငွေကို နုတ်ပြီး ပိုတဲ့ငွေကို အံဆွဲထဲက ပြန်အမ်းပါ', c_ask: 'ဆိုင်မှာ မရှိတာ မေးရင် “မရှိဘူး” ကို နှိပ်ပါ', c_two: 'ဝယ်သူ တစ်ယောက်ထက်ပိုလာမယ်။ ဝယ်သူကို နှိပ်ပြီး ပြောင်းလို့ရတယ်', c_chg: 'တချို့က စိတ်ပြောင်းတတ်တယ်။ ဆုံးအောင် နားထောင်ပါ', c_bar: 'ဈေးဆစ်နေတယ်။ သူပေးမယ့်ဈေးက အနည်းဆုံးဈေးထက် များရင် “ရတယ်”', c_money: 'ငွေပမာဏနဲ့ ဝယ်တဲ့သူလာမယ်။ ဈေးနှုန်းကိုကြည့်ပြီး ဘယ်နှခုရလဲ တွက်ပါ', c_deaf: 'ဒီနေ့ကစပြီး ပေးငွေကို စာနဲ့ မပြတော့ဘူး။ နားထောင်ပါ',
      h1: 'ဝယ်သူက တရုတ်လို **ပြော**တယ်၊ စာမပြဘူး။ ပြောတဲ့ပစ္စည်းကို စင်ပေါ်က နှိပ်ယူပြီး **ပေးမယ်** ကို နှိပ်ပါ။', h2: 'မကြားလိုက်ရင် **ထပ်မေး** ကို နှိပ်ပါ။ ဝယ်သူရဲ့ စိတ်ရှည်မှု နည်းနည်း ကျမယ်။ ဒုတိယအကြိမ်မှာ စာပါ ပြတယ်။', h3: 'ဖုန်းနဲ့ရှင်းရင် ကျသင့်ငွေကို ရိုက်ပြီး **ငွေတောင်း** ပါ။ ငွေသားဆိုရင် ငွေကို နှိပ်ယူပြီး **ပြန်အမ်း** ပါ။', h4: 'ဆိုင်မှာ မရှိတာ မေးရင် **မရှိဘူး** ကို နှိပ်ပါ။', h5: 'ဈေးဆစ်ရင် သူပေးမယ့်ဈေးနဲ့ **အနည်းဆုံးဈေး** ကို နှိုင်းပြီး ဆုံးဖြတ်ပါ။', h6: 'ဝယ်သူ **၃ ယောက်** စိတ်မရှည်လို့ ထွက်သွားရင် ရှုံးတယ်။ စောင့်နေသူကို နှိပ်မှ သူ ပြောမယ်။',
      till: 'ဆိုင်ပိုက်ဆံ', shop_n: 'ဆိုင်ပိုက်ဆံက ဒီဂိမ်းထဲမှာ ရောင်းရတဲ့ငွေပါ။ မှင်နဲ့ မရောပါဘူး။', u_chair: 'ထိုင်ခုံ', u_chair_s: 'ဝယ်သူ ပိုစောင့်နိုင်တယ်', u_sign: 'ဆိုင်းဘုတ်', u_sign_s: 'တစ်ရက်မှာ ဝယ်သူ ၁ ယောက် ပိုလာတယ်', u_note: 'မှတ်စုအုပ်', u_note_s: 'ပထမတစ်ခါ ထပ်မေးတာ စိတ်ရှည်မှု မကျဘူး', u_till: 'ပေသီး', u_till_s: 'ကျသင့်ငွေနဲ့ ပြန်အမ်းငွေကို တွက်ပေးတယ်', u_cat: 'ကြောင်ရုပ်', u_cat_s: 'တစ်ရက်မှာ ပထမဆုံးအမှားကို ခွင့်လွှတ်တယ်', lvl: 'အဆင့် {a} / {b}', have: 'ရှိပြီး', full: 'ပြည့်ပြီ',
      inkshop: 'မှင်နဲ့ ဝယ်ရန်', it_tea: 'ရေနွေးကြမ်း', it_tea_s: 'စောင့်နေသူအားလုံး စိတ်ပြန်ရှည်လာတယ်', cnt: 'ရှိ {n}', skins: 'ခန်းဆီးအရောင်', sk_lv: 'မှင်စိမ်း', sk_hong: 'ဟင်္သပြဒါးနီ', sk_lan: 'ကျောက်ပြာ', use: 'သုံးမယ်', using: 'သုံးနေတယ်', poor: 'မှင် {n} လိုသေးတယ်', poor2: '{n} ယွမ် လိုသေးတယ်', bought: 'ဝယ်ပြီးပြီ', book_s: 'ရောင်းဖူးတာ {a} / {b} မျိုး', sold: 'ရောင်းပြီး {n} ကြိမ်' },
    en: { name: 'Shopkeeper', tag: 'Listen to the customers and hand over what they ask for', play: 'Open the shop', day: 'Day {n}', map: 'Days', book: 'Goods', shop: 'Improve the shop', shop_i: 'Stools, sign, lucky cat', how: 'How to play', endless: 'The shop that never closes', endless_s: 'Keep selling until 3 customers have walked out', best: 'Best: {n}',
      ch1: 'Shop in the old street', ch2: 'Shop at the station', ch3: 'Shop in the night market', today: 'On the shelf today', today_s: 'Tap to listen', open: 'Open the shop', nw: 'New',
      again: 'Again?', none: 'Sold out', give: 'Hand over', clear: 'Put back', tea: 'Serve tea', pay: 'Give change', total: 'Total', got: 'Paid', back: 'Change', cost: 'Lowest price', ok: 'Deal', no: 'No', empty: 'Pick the goods from the shelf', drawer: 'Cash drawer', hear: 'Listen',
      pause: 'Paused', resume: 'Continue', restart: 'Start over', quit: 'Leave', sound_on: 'Turn sound on', sound_off: 'Turn sound off', close: 'Close', lock: 'Finish the day before this one first', nextst: 'Next day', replay: 'Play again', giveup: 'Stop here',
      win: 'Closing time', lose: 'Three customers walked out', lose_s: 'The shop has to close for today', rescue: 'Call the last customer back', served: 'Served', pure: 'By ear alone', profit: 'Takings', charge: 'Charge', take: 'Tap the money to take it', agreed: 'Agreed price', byphone: 'Paying by phone', cash: 'Cash', noaudio: 'No sound file yet', c_total: 'Type the total, ¥{n}, then tap “Charge”', c_pos: 'Add up the prices and type the total', c_deal: 'Type the price you agreed on', c_take: 'Tap the money to take it', c_back: 'Give the difference back from the drawer', c_tap: 'Tap a waiting customer to hear them', ink: 'Ink', newbest: 'New best', made: 'Customers of this day', left: 'left', readit: 'read',
      c_hear: 'Listen to the customer', c_pick: 'Tap the glowing goods as many times as the customer said', c_give: 'That is all. Tap “Hand over”', c_free: 'Now listen for yourself. Tap “Again?” if you missed it', c_cash: 'Take off the total and give the rest back from the drawer', c_ask: 'If someone asks for goods you do not have, tap “Sold out”', c_two: 'More than one customer can come now. Tap a customer to switch', c_chg: 'Some customers change their mind. Listen to the end', c_bar: 'They are bargaining. Agree if the offer is above your lowest price', c_money: 'Some buy for an amount of money. Look at the price and work out how many', c_deaf: 'From today the money paid is no longer shown. Listen',
      h1: 'Customers **speak** Chinese and nothing is written. Tap the goods on the shelf, then **Hand over**.', h2: 'Missed it? Tap **Again?**. It costs a little patience. The second time you see the words too.', h3: 'By phone: type the total and tap **Charge**. Cash: tap the money to take it, then **give change**.', h4: 'If you do not have what they ask for, tap **Sold out**.', h5: 'When they bargain, compare the offer with your **lowest price**.', h6: 'If **three** customers run out of patience and leave, you lose. A waiting customer speaks when you tap them.',
      till: 'Shop money', shop_n: 'Shop money is what you took in in this game. It is separate from ink.', u_chair: 'Stools', u_chair_s: 'Customers wait longer', u_sign: 'Shop sign', u_sign_s: 'One more customer a day', u_note: 'Notebook', u_note_s: 'The first “Again?” costs no patience', u_till: 'Abacus', u_till_s: 'Works out the total and the change', u_cat: 'Lucky cat', u_cat_s: 'Forgives the first mistake of a day', lvl: 'Level {a} of {b}', have: 'Yours', full: 'Complete',
      inkshop: 'For ink', it_tea: 'Tea', it_tea_s: 'Everyone waiting gets patience back', cnt: 'You have {n}', skins: 'Curtain colour', sk_lv: 'Ink green', sk_hong: 'Cinnabar', sk_lan: 'Azurite', use: 'Use', using: 'In use', poor: '{n} more ink needed', poor2: '{n} more yuan needed', bought: 'Bought', book_s: '{a} of {b} goods sold', sold: 'sold {n} times' },
    zh: { name: '小店老板', tag: '听顾客说话，把他们要的东西拿出来', play: '开门营业', day: '第 {n} 天', map: '营业日历', book: '商品图鉴', shop: '扩大小店', shop_i: '凳子、招牌、招财猫', how: '玩法', endless: '不打烊', endless_s: '一直卖到三位顾客离开', best: '最多 {n} 位',
      ch1: '老街小店', ch2: '车站小店', ch3: '夜市小店', today: '今天的货', today_s: '点一点，听一听', open: '开门', nw: '新',
      again: '再说一遍', none: '没有', give: '给顾客', clear: '放回', tea: '请喝茶', pay: '找钱', total: '一共', got: '收', back: '应找', cost: '最低价', ok: '可以', no: '不行', empty: '从货架上拿东西', drawer: '钱柜', hear: '请听',
      pause: '暂停', resume: '继续', restart: '重新开始', quit: '离开', sound_on: '打开声音', sound_off: '关闭声音', close: '关闭', lock: '先完成前一天', nextst: '下一天', replay: '再玩一次', giveup: '到此为止',
      win: '今天打烊了', lose: '三位顾客走了', lose_s: '今天不能再营业了', rescue: '把最后一位顾客请回来', served: '接待', pure: '只靠听', profit: '营业额', charge: '收款', take: '点一下，把钱收下', agreed: '讲好的价钱', byphone: '手机付款', cash: '现金', noaudio: '还没有声音文件', c_total: '输入总价 ¥{n}，再点“收款”', c_pos: '把价钱加起来，输入总价', c_deal: '输入刚才讲好的价钱', c_take: '点一下顾客给的钱，把它收下', c_back: '从钱柜里找钱给顾客', c_tap: '点正在等的顾客，他就会说话', ink: '墨水', newbest: '新纪录', made: '今天的顾客', left: '走了', readit: '看了字',
      c_hear: '听顾客说什么', c_pick: '点亮着的商品，顾客说几个就点几下', c_give: '够了，点“给顾客”', c_free: '现在自己听。没听清就点“再说一遍”', c_cash: '减去一共的钱，多的从钱柜里找给顾客', c_ask: '顾客要的东西店里没有，就点“没有”', c_two: '现在会同时来几位顾客，点顾客可以切换', c_chg: '有的顾客会改主意，要听到最后', c_bar: '顾客在讲价。出的价比最低价高就答应', c_money: '有人按钱数买，看看价格，算算是几个', c_deaf: '从今天起不再显示顾客给了多少钱，要仔细听',
      h1: '顾客用中文**说**，不显示文字。点货架上的东西，再点**给顾客**。', h2: '没听清就点**再说一遍**，顾客的耐心会少一点。第二次会显示文字。', h3: '手机付款：输入总价，点**收款**。现金：先点钱收下，再**找钱**。', h4: '店里没有的东西，点**没有**。', h5: '讲价时，把出价和**最低价**比一比。', h6: '**三位**顾客等不及走了就输了。点一下正在等的顾客，他才会说话。',
      till: '店里的钱', shop_n: '店里的钱是这个游戏的营业额，和墨水分开。', u_chair: '凳子', u_chair_s: '顾客愿意多等一会儿', u_sign: '招牌', u_sign_s: '每天多来一位顾客', u_note: '小本子', u_note_s: '第一次“再说一遍”不减耐心', u_till: '算盘', u_till_s: '帮你算总价和找零', u_cat: '招财猫', u_cat_s: '每天第一次出错不算', lvl: '{a} / {b} 级', have: '已有', full: '已满级',
      inkshop: '用墨水买', it_tea: '茶', it_tea_s: '等着的顾客都恢复耐心', cnt: '有 {n} 杯', skins: '门帘颜色', sk_lv: '墨绿', sk_hong: '朱砂', sk_lan: '石青', use: '使用', using: '使用中', poor: '还差 {n} 墨水', poor2: '还差 {n} 元', bought: '已购买', book_s: '卖过 {a} / {b} 种', sold: '卖过 {n} 次' }
  };
  // one line about how a customer spoke, shown after the day: [Burmese, English, Chinese]
  const TIP = {
    chg: ['“不要了” = မလိုတော့ဘူး။ နောက်ဆုံးပြောတာက အတည်', '“不要了” = I no longer want it. The last thing said counts', '“不要了”表示改主意，以后面说的为准'], add: ['“再来 / 还要” = ထပ်ယူမယ် (အရင်ပြောတာလည်း လိုတုန်း)', '“再来 / 还要” = in addition to the first order', '“再来、还要”是在前面的基础上加'], ask: ['“有没有…？” = ရှိလား', '“有没有…？” = do you have …?', '“有没有……？”是问店里有没有'], money: ['“…块钱的…” = … ယွမ်ဖိုး။ ဈေးနဲ့ စားရမယ်', '“…块钱的…” = … yuan worth of …: divide by the price', '“……块钱的……”要用钱数除以价格'],
    half: ['“一半…，一半…” = တစ်ဝက်စီ', '“一半…，一半…” = half and half', '“一半……，一半……”就是各占二分之一'], rest: ['“别的都要…” = ကျန်တာအကုန်', '“别的都要…” = all the rest', '“别的都要……”指剩下的全部'], each: ['“都要两个” = တစ်မျိုးကို ၂ ခုစီ', '“都要两个” = two of every kind', '“都要两个”是每种两个'], notw: ['“不要…，要…” — 要 နောက်ကဟာကိုပဲ ယူ', '“不要…，要…”: only what follows 要', '“不要……，要……”，拿后面的'], bar: ['“…块可以吗？” = … ယွမ်နဲ့ ရမလား', '“…块可以吗？” = is … yuan all right?', '“……块可以吗？”是在讲价'], two: ['မျိုးပြစကားလုံး ရှေ့မှာ 二 မဟုတ်ဘဲ 两 သုံးတယ်', 'Before a measure word, “two” is 两, not 二', '量词前用“两”，不用“二”']
  };
  const DROP = '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1.500c4 5.500 7.500 9.200 7.500 13.500a7.500 7.500 0 0 1-15 0C2.500 10.700 6 7 10 1.500z" fill="currentColor"/></svg>';
  const COLD = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round"><path d="M10 2v16M3.100 6l13.800 8M16.900 6L3.100 14M10 5l-2-2M10 5l2-2M10 15l-2 2M10 15l2 2"/></svg>';
  const HOT = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"><path d="M6 17c-2-3 2-4 0-7s1-4 0-6M10.500 17c-2-3 2-4 0-7s1-4 0-6M15 17c-2-3 2-4 0-7s1-4 0-6"/></svg>';
  const PRICE = { tea: 20, back: 40, hong: 150, lan: 300 }, SKINS = ['lv', 'hong', 'lan'], THINGS = ['chair', 'sign', 'note', 'till', 'cat', 'tea'];
  const wait = ms => new Promise(r => setTimeout(r, ms));

  window.XD_UI = function (A) {
    const { $app, I, esc, n, lang, S, save, say, toast, ink, inkLeft, spend, up, swapTo, hush } = A, P0 = '#/game/xiaodian';
    const T = (k, v) => { let s = (TX[lang()] || TX.my)[k]; for (const x in v || {}) s = s.replace('{' + x + '}', n(v[x])); return s; };
    const mean = L => lang() === 'my' ? n(L[2]) : L[3], tip = k => (TIP[k] || [])[{ my: 0, en: 1, zh: 2 }[lang()] || 0] || '';
    const G = () => { const s = S(); if (!s.xiaodian) s.xiaodian = {}; const h = s.xiaodian; ['st', 'best', 'up', 'kn', 'buy', 'use', 'own', 'seen'].forEach(k => { h[k] = h[k] || {}; }); h.won = h.won || 0; return h; };
    const lvl = k => Math.min(UP[k].length, G().up[k] || 0), spent = () => Object.keys(UP).reduce((s, k) => s + UP[k].slice(0, lvl(k)).reduce((a, x) => a + x, 0), 0), till = () => Math.max(0, G().won - spent());
    const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches, bag = k => Math.max(0, (G().buy[k] || 0) - (G().use[k] || 0)), skin = () => SKINS.includes(G().skin) ? G().skin : 'lv';
    let run = null;

    /* ---------- voices ---------- */
    const vo = new Audio(), gone = new Set(); let voEnd = null, primed = false;
    // iPhones only let an element play that the learner has started once
    const prime = () => { if (primed) return; primed = true; if (voEnd) return; vo.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA='; vo.play().catch(() => { }); };
    function quiet() { if (voEnd) voEnd(); try { vo.pause(); } catch (e) { /* nothing playing */ } if (hush) hush(); }
    let told = false;
    function voice(key, zh, rate) {
      quiet(); return new Promise(res => {
        let done = false; const url = 'audio/xiaodian/' + key + '.mp3', end = () => { if (!done) { done = true; if (voEnd === end) voEnd = null; res(); } }; voEnd = end;
        const silent = () => { if (done || voEnd !== end) return; gone.add(key); if (!told) { told = true; toast(T('noaudio'), 'info'); } if (run && run.words) run.words(); setTimeout(end, 900 + zh.length * 160); };
        if (gone.has(key)) return silent();
        const mine = f => () => { if (!done && vo.src.endsWith(url)) f(); }; // events of the clip before may still arrive
        vo.onended = mine(end); vo.onerror = mine(silent); vo.onplaying = mine(() => { const l = (vo.duration - vo.currentTime) / vo.playbackRate - .55; if (l > 0 && l < 30) setTimeout(end, l * 1000); }); // every file ends in silence
        vo.src = url; vo.playbackRate = rate || 1; vo.play().catch(e => { if (!done && e && e.name === 'NotSupportedError') silent(); else if (e && e.name === 'NotAllowedError') end(); });
        setTimeout(() => { if (!done && vo.paused) end(); }, 9000);
      });
    }
    /* ---------- sound effects, made in the browser ---------- */
    let ac = null;
    function snd(kind) {
      if (G().mute) return;
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); const t = ac.currentTime + .005;
        const tone = (at, d, hz, v, type, end) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(hz, at); if (end) o.frequency.exponentialRampToValueAtTime(end, at + d); g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0005, at + d); o.connect(g).connect(ac.destination); o.start(at); o.stop(at + d); };
        if (kind === 'pick') { tone(t, .07, 520, .09, 'triangle', 380); tone(t, .03, 1800, .02); }
        else if (kind === 'put') tone(t, .08, 330, .08, 'triangle', 240);
        else if (kind === 'bell') { tone(t, 1.1, 1318.5, .06); tone(t, .8, 2637, .025); tone(t + .13, 1, 1046.5, .05); }
        else if (kind === 'coin') [987.8, 1318.5].forEach((hz, k) => tone(t + k * .07, .35, hz, .07, 'triangle'));
        else if (kind === 'beep') [1046.5, 1568].forEach((hz, k) => tone(t + k * .1, .22, hz, .07));
        else if (kind === 'note') tone(t, .06, 760, .05, 'triangle', 620);
        else if (kind === 'no') { tone(t, .13, 150, .22, 'sine', 80); tone(t + .14, .13, 130, .18, 'sine', 70); }
        else if (kind === 'left') [392, 311].forEach((hz, k) => tone(t + k * .16, .4, hz / 2, .15, 'triangle'));
        else if (kind === 'win') [392, 523.25, 587.33, 783.99].forEach((hz, k) => { tone(t + k * .12, .9, hz, .11, 'triangle'); tone(t + k * .12, .5, hz * 2, .03); });
        else if (kind === 'lose') [440, 392, 293.66].forEach((hz, k) => tone(t + k * .18, .7, hz / 2, .16, 'triangle'));
      } catch (e) { /* no audio */ }
    }

    /* ---------- shared pieces ---------- */
    const chOf = i => (i / 10 | 0) + 1;
    const shell = (cls, html, ch) => { stop(); document.body.classList.add('xd-on'); $app.innerHTML = `<div class="xd ${cls} c${ch} sk-${skin()}" lang="${lang()}"><div class="xd-in"><div class="xd-land"><div class="xd-view"><i class="cu"></i></div></div>${html}</div></div>`; return $app.querySelector('.xd-in'); };
    const bar = (title, right) => `<header class="xd-bar"><button class="xd-ic" data-xd="back" aria-label="${T('quit')}">${I('arrow_back')}</button><b>${title}</b>${right || '<span class="xd-ic ghost"></span>'}</header>`;
    const bold = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    const starRow = k => `<span class="xd-stars">${[1, 2, 3].map(i => `<i class="${i <= k ? 'on' : ''}">${I('star', 'fill')}</i>`).join('')}</span>`;
    const isOpen = i => i % 10 === 0 || G().st[i] > 0 || G().st[i - 1] > 0;
    const nextDay = () => { for (let i = 0; i < 30; i++) if (!G().st[i] && isOpen(i)) return i; return 29; };
    const yuan = v => `<b class="yu">¥${Math.round(v)}</b>`;
    const pic = (t, c) => { const i = D().pic[t] != null ? D().pic[t] : D().pic[base(t)], v = t.split('.')[1] || ''; return `<i class="xd-g ${c || ''} v-${v}" style="background-position:${i % 8 / 7 * 100}% ${(i / 8 | 0) / 6 * 100}%"></i>${v === 'bing' ? `<i class="tg co">${COLD}</i>` : v === 're' ? `<i class="tg ho">${HOT}</i>` : ''}`; };
    const face = (v, m) => `<i class="xd-p" style="background-position:${v / 7 * 100}% ${(m || 0) * 50}%"></i>`, thing = k => `<i class="xd-t" style="background-position:${THINGS.indexOf(k) / 5 * 100}% 0"></i>`;
    function sheet(html, cls) { const d = document.createElement('div'); d.className = 'xd-sheet ' + (cls || ''); d.innerHTML = `<div class="xd-card" role="dialog">${html}</div>`; $app.querySelector('.xd-in').appendChild(d); return d; }
    const money = () => `<button class="xd-ink" data-xd="shop" aria-label="${T('shop')}">${yuan(till())}</button>`;

    /* ---------- start, days, goods ---------- */
    function home() {
      const g = G(), k = nextDay(), kn = Object.keys(D().goods).filter(x => g.kn[x]).length, done = Object.keys(g.st).length;
      shell('xd-home', `${bar('', money())}
        <div class="xd-title"><h1 class="zh">小店老板</h1>${lang() === 'zh' ? '' : `<h2>${T('name')}</h2>`}<p>${T('tag')}</p></div>
        <div class="xd-stand">${['chair', 'note', 'till', 'cat'].map(x => lvl(x) ? `<span class="s-${x}">${thing(x)}</span>` : '').join('')}</div>
        <div class="xd-menu"><a class="xd-btn pap" href="${P0}/s-${k + 1}"><span class="xd-cal"><small>HSK ${chOf(k)}</small><b>${n(k + 1)}</b></span><span class="tx"><b>${T('play')}</b><small>${T('day', { n: k + 1 })} · ${T('ch' + chOf(k))}</small></span></a>
          <div class="xd-panel">
            <a class="xd-row" href="${P0}/map"><b>${T('map')}</b><small>${n(done)} / ${n(30)}</small>${I('chevron_right')}</a>
            <button class="xd-row" data-xd="shop"><b>${T('shop')}</b><small>${T('shop_i')}</small>${I('chevron_right')}</button>
            <a class="xd-row" href="${P0}/book"><b>${T('book')}</b><small>${n(kn)} / ${n(Object.keys(D().goods).length)}</small>${I('chevron_right')}</a>
            <button class="xd-row" data-xd="how"><b>${T('how')}</b><small></small>${I('chevron_right')}</button>
            <div class="xd-end"><div><b>${T('endless')}</b><small>${T('endless_s')}</small></div>
              <div class="xd-lv">${[1, 2, 3].map(l => `<a href="${P0}/e-${l}"><b>HSK ${l}</b><small>${g.best[l] ? T('best', { n: g.best[l] }) : '–'}</small></a>`).join('')}</div></div>
          </div></div>`, chOf(k));
    }
    function map() {
      const g = G(), nx = nextDay();
      shell('xd-scroll', `${bar(T('map'))}${[1, 2, 3].map(c => `<section class="xd-ch"><div class="xd-chh c${c}"><b>HSK ${c}</b><span>${T('ch' + c)}</span></div><div class="xd-days">${Array.from({ length: 10 }, (_, j) => (c - 1) * 10 + j).map(i => {
        const sh = D().days[i][0], in_ = `<b>${n(i + 1)}</b><span class="pp">${[...new Set(sh.map(base))].slice(0, 3).map(x => `<em>${pic(sh.find(t => base(t) === x))}</em>`).join('')}</span>`;
        return isOpen(i) ? `<a class="xd-day ${i === nx ? 'now' : ''}" href="${P0}/s-${i + 1}">${in_}${starRow(g.st[i] || 0)}</a>` : `<button class="xd-day off" data-xd="locked">${in_}${I('lock', 'fill')}</button>`; }).join('')}</div></section>`).join('')}`, chOf(nx));
      const now = $app.querySelector('.xd-day.now'); if (now) now.scrollIntoView({ block: 'center' });
    }
    const good = (g, extra) => { const x = D().goods[g]; return `<button class="xd-gd" data-xd="hear" data-k="${x.a}" data-w="${esc(x.one[0])}"><span class="im">${pic(extra || g)}</span><span class="tx"><small class="py">${esc(x.one[1])}</small><b class="zh">${x.one[0]}</b><small>${esc(lang() === 'my' ? x.m : lang() === 'en' ? x.e : '¥' + x.v[''][0])}</small></span>${I('volume_up')}</button>`; };
    function book() {
      const g = G(), all = Object.keys(D().goods), first = {}; D().days.forEach((d, i) => d[0].forEach(t => { if (first[base(t)] == null) first[base(t)] = chOf(i); }));
      shell('xd-scroll', `${bar(T('book'))}<p class="xd-sub">${T('book_s', { a: all.filter(x => g.kn[x]).length, b: all.length })}</p>${[1, 2, 3].map(c => `<section class="xd-ch"><h2>HSK ${c} · ${T('ch' + c)}</h2><div class="xd-gds g3">${all.filter(x => first[x] === c).map(x => g.kn[x] ? good(x) : `<span class="xd-gd off"><span class="im">${pic(x)}</span><span class="tx"><small>？</small></span></span>`).join('')}</div></section>`).join('')}`, chOf(nextDay()));
    }
    function how() { sheet(`<h3>${T('how')}</h3><ul class="xd-how">${[1, 2, 3, 4, 5, 6].map(i => `<li>${bold(T('h' + i))}</li>`).join('')}</ul><button class="xd-btn" data-xd="shut">${T('close')}</button>`); }

    /* ---------- improving the shop ---------- */
    function shop() {
      const old = $app.querySelector('.xd-sheet.shop'), g = G();
      const row = k => { const l = lvl(k), m = UP[k].length; return `<div class="xd-it">${thing(k)}<span class="tx"><b>${T('u_' + k)}</b><small>${T('u_' + k + '_s')}</small>${m > 1 ? `<small class="hv">${T('lvl', { a: l, b: m })}</small>` : ''}</span>${l < m ? `<button data-xd="grow" data-k="${k}" class="${till() < UP[k][l] ? 'far' : ''}">¥${(UP[k][l])}</button>` : `<em>${T(m > 1 ? 'full' : 'have')}</em>`}</div>`; };
      const html = `<h3>${T('shop')}</h3><p class="xd-bal">${T('till')} ${yuan(till())}</p>${Object.keys(UP).map(row).join('')}<p class="xd-sm">${T('shop_n')}</p>
        <p class="xd-kt">${T('inkshop')} <span class="dr">${DROP}${n(inkLeft())}</span></p><div class="xd-it">${thing('tea')}<span class="tx"><b>${T('it_tea')}</b><small>${T('it_tea_s')}</small><small class="hv">${T('cnt', { n: bag('tea') })}</small></span><button data-xd="buy" data-k="tea">${DROP}${n(PRICE.tea)}</button></div>
        <p class="xd-kt">${T('skins')}</p><div class="xd-skins">${SKINS.map(k => { const own = k === 'lv' || g.own[k], on = skin() === k; return `<div class="sk-${k}"><i class="cu"></i><b>${T('sk_' + k)}</b><button data-xd="${own ? 'skin' : 'buy'}" data-k="${k}" ${on ? 'disabled' : ''}>${on ? T('using') : own ? T('use') : DROP + n(PRICE[k])}</button></div>`; }).join('')}</div><button class="xd-btn ln" data-xd="shut">${T('close')}</button>`;
      if (old) old.querySelector('.xd-card').innerHTML = html; else sheet(html, 'shop');
    }
    function grow(k) { const c = UP[k][lvl(k)]; if (till() < c) { snd('no'); return toast(T('poor2', { n: c - Math.round(till()) }), 'info'); } G().up[k] = lvl(k) + 1; save(); snd('coin'); toast(T('bought'), 'ok'); if ($app.querySelector('.xd-home')) home(); shop(); }
    function buy(k) {
      const g = G(); if (!spend(PRICE[k])) { snd('no'); return toast(T('poor', { n: PRICE[k] - inkLeft() }), 'info'); }
      if (SKINS.includes(k)) { g.own[k] = 1; g.skin = k; reskin(); } else g.buy[k] = (g.buy[k] || 0) + 1; save(); snd('coin'); toast(T('bought'), 'ok'); shop();
    }
    const reskin = () => { const h = $app.querySelector('.xd'); SKINS.forEach(k => h.classList.toggle('sk-' + k, k === skin())); };

    /* ---------- before opening: the goods of the day, each with its sound ---------- */
    function morning(day) {
      const sh = D().days[day][0], bs = [...new Set(sh.map(base))], was = new Set(D().days.slice(0, day).flatMap(d => d[0]).map(base)), nw = bs.filter(x => !was.has(x)), old = bs.filter(x => was.has(x));
      if (!nw.length) return play('s', day);
      shell('xd-scroll xd-morn', `${bar(T('day', { n: day + 1 }))}<p class="xd-sub"><b>${T('today')}</b><br>${T('today_s')}</p><section class="xd-ch"><h2>${T('nw')}</h2><div class="xd-gds">${nw.map(x => good(x, sh.find(t => base(t) === x))).join('')}</div>${old.length ? `<div class="xd-old">${sh.filter(t => old.includes(base(t))).map(t => `<em>${pic(t)}</em>`).join('')}</div>` : ''}</section><div class="xd-foot"><button class="xd-btn pap" data-xd="open" data-i="${day}"><b>${T('open')}</b></button></div>`, chOf(day));
    }

    /* ---------- a day in the shop ---------- */
    function stop() { if (run) { run.dead = true; cancelAnimationFrame(run.raf); run = null; quiet(); } }
    function play(mode, k) {
      const st = mode === 's', lv = st ? chOf(k) : k; let day = st ? k : (lv - 1) * 10 + 2;
      const el = shell('xd-play', `
        <div class="xd-top"><button class="xd-ic" data-xd="pause" aria-label="${T('pause')}">${I('pause', 'fill')}</button><div class="xd-prog"><b>${st ? T('day', { n: k + 1 }) : 'HSK ' + lv}</b><span class="xd-dots"></span></div><span class="xd-hp"></span><div class="xd-cash"></div></div>
        <div class="xd-win"><div class="xd-line"></div><div class="xd-coach"></div></div>
        <div class="xd-desk"><div class="xd-tray"></div><div class="xd-act"></div></div>
        <div class="xd-shelf"></div>`, lv);
      const q = s => el.querySelector(s), $line = q('.xd-line'), $tray = q('.xd-tray'), $act = q('.xd-act'), $shelf = q('.xd-shelf'), $coach = q('.xd-coach');
      const R = run = { mode, k, lv, el, pause: false, over: false, dead: false, line: [], sel: null, hp: 3, got: 0, base: 0, pts: 0, streak: 0, done: [], come: 0, next: .6, tea: 1, cat: lvl('cat'), queue: [], talk: null, t: 0 };
      const all = st ? D().days[k][1] + lvl('sign') : 0; let cust = st ? cast(k, all) : [];
      const cfg = () => D().days[day], room = () => st ? cfg()[2] : Math.min(3, 1 + (R.come / 5 | 0)), pat = () => cfg()[3] * (1 + .1 * lvl('chair')) * (st ? 1 : Math.max(.62, Math.pow(.985, R.come))), gap = () => st ? cfg()[4] : Math.max(5.5, 10 - R.come * .15);
      let coT; const coach = (x, ms) => { clearTimeout(coT); $coach.innerHTML = x ? `<span>${esc(x)}</span>` : ''; if (ms) coT = setTimeout(() => { $coach.innerHTML = ''; }, ms); };
      const once = (key, x) => { if (G().seen[key]) return false; G().seen[key] = 1; save(); coach(x, 6500); return true; };
      R.teach = st && k === 0 && !G().seen.first;

      /* the voices take turns: one customer speaks at a time */
      function tell(c, key, zh, o) { return new Promise(res => { R.queue.push({ c, key, zh, rate: (o || {}).rate, res }); if ((o || {}).now) R.queue.unshift(R.queue.pop()); pump(); }); }
      async function pump() {
        if (R.talk || R.dead || R.pause) return; const m = R.queue.shift(); if (!m) return; R.talk = m; draw(); await voice(m.key, m.zh, m.rate); if (R.dead) return;
        if (R.pause && !R.over) { R.queue.unshift(m); R.talk = null; return; } // the game was paused in the middle: say it again afterwards
        R.talk = null; draw(); m.res(); setTimeout(pump, 120);
      }
      const utter = (c, i, o) => { const L = c.lines[i]; return tell(c, L[4], L[0], o); }, short = (c, k2, o) => { const s = D().say[k2]; return tell(c, c.v + s.a, s.z, o); };

      function arrive() {
        if (!cust.length && !st) { const block = (lv - 1) * 10, i = Math.min(9, 1 + (R.come / 6 | 0) + (Math.random() * 3 | 0)); day = block + i; R.shelf = null; cust = cast(day, 6); if (!R.line.length) shelf(); else { cust = []; return; } }
        const at = cust.findIndex(x => !R.line.some(y => y.v === x.v)), p = cust.splice(Math.max(0, at), 1)[0]; if (!p) return; const c = Object.assign(p, { p: 1, tray: {}, step: 'in', again: 0, read: false, bad: 0, heard: 0, out: [], typed: '' }); R.come++; R.line.push(c); snd('bell'); if (!R.sel) R.sel = c; draw();
        setTimeout(() => { if (R.dead) return; c.step = 'order'; if (c === R.sel) open_(c); else { draw(); if (st) once('tap', T('c_tap')); } }, still() ? 50 : 450);
      }
      // a customer speaks when it is his turn: the first time he is selected
      async function open_(c) { if (c.told || c.step !== 'order') return; c.told = true; await utter(c, 0); if (R.dead || !R.line.includes(c)) return; c.heard = Math.max(1, c.heard); draw(); if (c === R.sel) lesson(c); }
      function pickPerson(c) { if (!c || c === R.sel) return; if (R.talk) quiet(); R.queue = []; R.sel = c; coach(''); snd('put'); draw(); open_(c); }
      function lesson(c) {
        if (R.teach) return guide();
        if (st && k === 0 && R.come === 2 && once('free', T('c_free'))) return; if (c.kind === 'ask' && once('ask', T('c_ask'))) return; if (c.kind === 'money' && once('money', T('c_money'))) return; 
      }
      // first customer ever: the goods glow until the order is complete
      function guide() { const c = R.sel; if (!R.teach || !c) return; if (c.step === 'pos') { const w = String(c.sum); R.glow = c.typed === w ? 'charge' : w.startsWith(c.typed) ? 'k' + w[c.typed.length] : 'kx'; coach(T('c_total', { n: c.sum })); return draw(); } if (c.step !== 'order') return; const t = Object.keys(c.want)[0], more = c.want[t] - (c.tray[t] || 0); R.glow = more > 0 ? t : 'give'; coach(T(more > 0 ? 'c_pick' : 'c_give')); draw(); }

      /* second sentences: a change of mind, one thing more */
      const second = async c => { if (c.two || !c.lines[1] || c.kind === 'bar') return false; c.two = true; if (c.kind === 'chg') once('chg', T('c_chg')); draw(); await utter(c, 1, { now: true }); c.heard = 2; draw(); return true; };

      function take(t) { const c = R.sel; if (!c || R.pause || R.over || c.step !== 'order') return; if (Object.values(c.tray).reduce((a, x) => a + x, 0) >= 15) return snd('no'); c.tray[t] = (c.tray[t] || 0) + 1; snd('pick'); if (navigator.vibrate) navigator.vibrate(6); if (R.teach) guide(); else draw(); toss($shelf.querySelector(`[data-t="${t}"] .xd-g`), $tray.querySelector(`[data-r="${t}"]`)); }
      // a picture flies from one place to another
      function toss(a, b, to) { if (!a || !b || still()) return; const o = el.getBoundingClientRect(), x = a.getBoundingClientRect(), y = b.getBoundingClientRect(), g = a.cloneNode(true); g.className += ' xd-toss'; g.style.cssText += `;left:${x.left - o.left}px;top:${x.top - o.top}px;width:${x.width}px;height:${x.height}px`; el.appendChild(g); const k2 = (to || y.width) / x.width; g.animate([{ transform: 'none' }, { transform: `translate(${(y.left + y.width / 2 - x.left - x.width / 2) * .5}px,${(y.top + y.height / 2 - x.top - x.height / 2) * .5 - 34}px) scale(${(1 + k2) / 2})`, offset: .5 }, { transform: `translate(${y.left + y.width / 2 - x.left - x.width / 2}px,${y.top + y.height / 2 - x.top - x.height / 2}px) scale(${k2})` }], { duration: 260, easing: 'ease-in-out' }).onfinish = () => g.remove(); }
      function drop(t) { const c = R.sel; if (!c || c.step !== 'order') return; if (--c.tray[t] < 1) delete c.tray[t]; snd('put'); if (R.teach) guide(); else draw(); }
      const hurt = (c, v, own) => { if (own && R.cat) { R.cat = 0; const m = q('.xd-cat'); if (m) m.classList.add('off'); return; } c.p = Math.max(0, c.p - v); };
      function miss(c) { c.sour = 1; setTimeout(() => { c.sour = 0; if (!R.dead) draw(); }, 1600); c.bad++; R.streak = 0; snd('no'); if (navigator.vibrate) navigator.vibrate([30, 40, 30]); const e = $line.querySelector(`[data-j="${c.j}"] .xd-p`); if (e && !still()) e.animate([{ transform: 'none' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'none' }], { duration: 260 }); }
      async function give() {
        const c = R.sel; if (!c || R.pause || R.over || c.step !== 'order' || c.busy || !Object.keys(c.tray).length) return; coach('');
        c.busy = true; if (await second(c)) { c.busy = false; return draw(); } if (R.dead || !R.line.includes(c)) return;
        if (c.kind === 'ask' || !fits(c.want, c.tray)) { miss(c); hurt(c, COST.wrong, true); if (c.bad > 1) c.read = c.show = true; draw(); await short(c, 'no', { now: true }); c.busy = false; return draw(); }
        c.busy = false; snd('put'); $tray.querySelectorAll('.xd-ti .xd-g').forEach(g => toss(g, $line.querySelector(`[data-j="${c.j}"] .xd-p`), 26));
        if (c.kind === 'bar') { c.step = 'bar'; draw(); once('bar', T('c_bar')); await utter(c, 1, { now: true }); c.heard = 2; return draw(); }
        checkout(c, c.total);
      }
      async function deal(yes) {
        const c = R.sel; if (!c || c.step !== 'bar' || c.heard < 2 || R.pause) return; coach(''); const fair = c.off >= c.cost;
        if (yes) { if (!fair) { c.bad++; R.streak = 0; } c.step = 'wait'; await short(c, 'deal', { now: true }); return checkout(c, c.off); }
        if (!fair) { c.step = 'wait'; await short(c, 'pay', { now: true }); return checkout(c, c.total); }
        c.bad++; R.streak = 0; c.step = 'wait'; draw(); await short(c, 'leave', { now: true }); finish(c, 0, true);
      }
      /* paying. phone: type the amount and charge. cash: take the notes, then give change */
      async function checkout(c, sum) {
        if (R.dead) return; c.sum = sum; c.cash = R.teach ? 0 : note(sum, cfg()[5]); c.typed = ''; c.out = [];
        if (!c.cash) { c.step = 'pos'; if (R.teach) guide(); else { draw(); if (c.sum !== c.total) coach(T('c_deal'), 5000); else once('pos', T('c_pos')); } return short(c, 'scan', { now: true }); }
        c.step = 'pay'; c.took = false; draw(); once('cash', T('c_take')); return short(c, 'c' + c.cash, { now: true });
      }
      function takeCash() { const c = R.sel; if (!c || c.step !== 'pay' || c.took || R.pause) return; c.took = true; snd('coin'); coach(''); draw(); once('back', T('c_back')); }
      function key(v) { const c = R.sel; if (!c || c.step !== 'pos' || R.pause || c.busy) return; if (v === 'x') c.typed = c.typed.slice(0, -1); else if (c.typed.length < 4 && (c.typed || v !== '0')) c.typed += v; snd('note'); if (R.teach) guide(); else draw(); }
      async function charge() {
        const c = R.sel; if (!c || c.step !== 'pos' || R.pause || c.busy || !c.typed) return; const v = +c.typed; coach('');
        if (v !== c.sum) { miss(c); hurt(c, COST.change, true); c.busy = true; c.typed = ''; draw(); await short(c, v < c.sum ? 'less' : 'more', { now: true }); c.busy = false; return R.teach ? guide() : draw(); }
        if (R.teach) { R.teach = false; R.glow = null; G().seen.first = 1; } c.step = 'wait'; c.paid = true; snd('beep'); draw(); await wait(still() ? 0 : 420); finish(c, c.sum);
      }
      async function change() {
        const c = R.sel; if (!c || c.step !== 'pay' || !c.took || R.pause || c.busy) return; const s = c.out.reduce((a, x) => a + x, 0), due = c.cash - c.sum; coach(''); if (!s) return snd('no');
        if (s !== due) { miss(c); hurt(c, COST.change, true); c.busy = true; c.out = []; draw(); await short(c, s < due ? 'less' : 'more', { now: true }); c.busy = false; return draw(); }
        c.step = 'wait'; finish(c, c.sum);
      }
      async function none() {
        const c = R.sel; if (!c || c.step !== 'order' || R.pause || c.busy || !c.heard) return; coach(''); c.busy = true;
        if (c.kind === 'ask') { c.step = 'wait'; draw(); await short(c, 'none', { now: true }); return finish(c, 0, true); }
        miss(c); hurt(c, COST.none, true); draw(); await short(c, 'have', { now: true }); c.busy = false; draw();
      }
      async function again() {
        const c = R.sel; if (!c || R.pause || c.busy || !c.heard || (R.talk && R.talk.c === c)) return; const i = c.heard - 1;
        c.again++; if (!(c.again === 1 && lvl('note'))) hurt(c, c.again === 1 ? COST.again : COST.read); if (c.again > 1) { c.show = true; c.read = true; } draw();
        if (c.step === 'pay') return short(c, 'c' + c.cash, { now: true, rate: .85 }).then(draw);
        if (c.step === 'order') { await utter(c, 0, { now: true, rate: .85 }); if (R.dead || !R.line.includes(c) || c !== R.sel) return; } if (i > 0) await utter(c, i, { now: true, rate: .85 }); draw();
      }
      function tea() { if (R.pause || R.over || !R.line.length) return; if (!R.tea && !bag('tea')) { snd('no'); if (!spend(PRICE.tea)) return toast(T('poor', { n: PRICE.tea - inkLeft() }), 'info'); save(); } else if (R.tea) R.tea--; else { G().use.tea = (G().use.tea || 0) + 1; save(); } R.line.forEach(c => { c.p = Math.min(1, c.p + .45); }); snd('coin'); short(R.sel || R.line[0], 'tea'); draw(); }

      function finish(c, gain, plain) {
        if (R.dead || !R.line.includes(c)) return; const good_ = !c.bad, clean = good_ && !c.read; R.pts += clean ? 2 : 1; if (good_) R.streak++;
        R.got += gain; c.glad = !!gain || c.kind === 'ask'; R.done.push({ c, clean, gone: false }); if (c.kind !== 'ask') Object.keys(c.want).forEach(t => { const g = base(t); G().kn[g] = (G().kn[g] || 0) + 1; }); save();
        c.step = 'out'; if (gain) { snd('coin'); fly(c, gain); } if (!plain) short(c, 'bye'); draw(); setTimeout(() => leave(c), still() || plain ? 0 : 520);
      }
      function walk(c) { // out of patience
        R.hp--; R.streak = 0; c.step = 'out'; R.done.push({ c, gone: true }); snd('left'); R.queue = R.queue.filter(m => m.c !== c); if (R.talk && R.talk.c === c) quiet(); short(c, 'go', { now: true }); leave(c); if (R.hp < 1) setTimeout(() => { if (!R.dead) lost(); }, 1500);
      }
      function leave(c) { if (R.dead || !R.line.includes(c)) return; if (R.teach) { R.teach = false; R.glow = null; coach(''); } const e = $line.querySelector(`[data-j="${c.j}"]`); R.line = R.line.filter(x => x !== c); if (R.sel === c) R.sel = R.line.slice().sort((a, b) => a.p - b.p)[0] || null; if (e) { e.classList.add('bye'); setTimeout(() => e.remove(), still() ? 0 : 420); } R.next = Math.min(R.next, R.line.length ? 3 : 1.1); draw(); if (R.sel) { const w = R.sel; setTimeout(() => { if (!R.dead && R.sel === w) open_(w); }, 700); } if (!st) dots(); if (st && !cust.length && !R.line.length && R.hp > 0) setTimeout(() => end(true), 1500); }
      function fly(c, v) { const e = $line.querySelector(`[data-j="${c.j}"]`); if (!e) return; const f = document.createElement('span'); f.className = 'xd-fly'; f.innerHTML = `+¥${(Math.round(v))}${R.streak > 2 ? `<small>×${n(R.streak)}</small>` : ''}`; f.style.left = e.offsetLeft + e.offsetWidth / 2 + 'px'; q('.xd-win').appendChild(f); setTimeout(() => f.remove(), 1300); }

      function lost() {
        if (R.over || R.pause) return; if (inkLeft() < PRICE.back || R.saved) return end(false); R.pause = true; quiet(); snd('no');
        sheet(`<h3>${T('lose')}</h3><p class="xd-ls">${T('lose_s')}</p><div class="xd-acts"><button class="xd-btn" data-xd="r_back">${T('rescue')}<span class="xd-pr">${DROP}${n(PRICE.back)}</span></button><button class="xd-btn ln" data-xd="restart">${T('restart')}</button><button class="xd-btn tx" data-xd="r_end">${T('giveup')}</button></div>`);
      }
      function end(win) {
        if (R.over || R.dead) return; R.over = true; quiet(); R.queue = []; coach(''); const g = G(), num = R.done.filter(d => !d.gone).length, tot = st ? all : R.done.length, clean = R.done.filter(d => d.clean).length; let s3 = 0, got = 0, best = false;
        if (st) { s3 = win ? stars(R.pts, tot) : 0; got = win ? (g.st[k] ? 5 : 15) + s3 * 3 : Math.min(5, clean); if (win) g.st[k] = Math.max(g.st[k] || 0, s3); }
        else { got = Math.min(40, num * 2); if (num > (g.best[lv] || 0)) { best = g.best[lv] > 0; g.best[lv] = num; } }
        g.won += Math.round(R.got); if (got) ink(got); save(); snd(win || (!st && num > 4) ? 'win' : 'lose');
        const rowOf = d => { const c = d.c, t = TIP[c.kind] ? tip(c.kind) : c.lines[0][0].includes('两') && !d.clean ? tip('two') : ''; return `<div class="xd-tk ${d.gone ? 'gone' : d.clean ? 'ok' : ''}">${face(c.v, d.gone ? 2 : d.clean ? 1 : 0)}<div>${c.lines.map(L => `<button data-xd="hear" data-k="${L[4]}" data-w="${esc(L[0])}"><span class="py">${esc(L[1])}</span><b class="zh">${L[0]}</b><small>${esc(mean(L))}</small>${I('volume_up')}</button>`).join('')}${t ? `<span class="tp">${esc(t)}</span>` : ''}</div>${d.gone ? `<em>${T('left')}</em>` : c.read ? `<em>${T('readit')}</em>` : ''}</div>`; };
        const miss1 = d => d.gone ? 0 : d.clean ? 2 : 1, rows = R.done.slice().sort((a, b) => miss1(a) - miss1(b));
        sheet(`<h3>${T(win ? 'win' : 'lose')}</h3>${st && win ? `<div class="xd-big">${starRow(s3)}</div>` : ''}<div class="xd-nums"><span><b>${n(num)}${st ? '/' + n(tot) : ''}</b>${T('served')}</span><span><b>${n(clean)}</b>${T('pure')}</span><span><b>¥${(Math.round(R.got))}</b>${T('profit')}</span>${got ? `<span><b>+${n(got)}</b>${T('ink')}</span>` : ''}</div>${best ? `<p class="xd-nb">${T('newbest')}</p>` : ''}
          <div class="xd-acts">${st && win && k < 29 ? `<button class="xd-btn" data-xd="next" data-i="${k + 2}">${T('nextst')}</button><button class="xd-btn ln" data-xd="restart">${T('replay')}</button>` : `<button class="xd-btn" data-xd="restart">${T(win ? 'replay' : 'restart')}</button>`}<button class="xd-btn tx" data-xd="quit">${T('quit')}</button></div>
          ${rows.length ? `<p class="xd-kt">${T('made')}</p><div class="xd-made">${rows.map(rowOf).join('')}</div>` : ''}`, 'end');
        // words the learner had to read or got wrong go to the review list
        if (A.miss) [...new Set(R.done.filter(d => !d.clean && d.c.kind !== 'ask').flatMap(d => Object.keys(d.c.want).map(t => D().goods[base(t)].z)))].slice(0, 4).forEach(w => A.miss(w));
      }

      /* ---------- screen ---------- */
      function dots() { q('.xd-dots').innerHTML = st ? Array.from({ length: all }, (_, i) => { const d = R.done[i]; return `<i class="${d ? d.gone ? 'gone' : d.clean ? 'on' : 'half' : ''}"></i>`; }).join('') : `<span>${T('served')} ${n(R.done.filter(d => !d.gone).length)}</span>`; q('.xd-hp').innerHTML = [1, 2, 3].map(i => `<i class="${i <= R.hp ? '' : 'off'}">${I('favorite', 'fill')}</i>`).join(''); q('.xd-cash').innerHTML = yuan(R.got); }
      function shelf() {
        const sh = cfg()[0], rows = sh.length > 8 ? 3 : 2; setTimeout(size); R.shelf = sh; $shelf.className = 'xd-shelf r' + rows; $shelf.style.setProperty('--c', sh.length <= 4 ? 2 : sh.length <= 6 || sh.length === 9 ? 3 : 4);
        $shelf.innerHTML = sh.map(t => `<button data-t="${t}" aria-label="¥${price(t)[0]}">${pic(t)}<u>¥${(price(t)[0])}</u></button>`).join('');
      }
      function drawer() { $shelf.className = 'xd-shelf cashbox'; setTimeout(size); $shelf.innerHTML = NOTES.map(v => `<button data-n="${v}" class="nt n${v}"><b>${v}</b><span class="zh">${{ 100: '一百元', 50: '五十元', 20: '二十元', 10: '十元', 5: '五元', 1: '一元' }[v]}</span></button>`).join(''); R.shelf = null; }
      // the window sill of the picture lies on the counter, whatever the height of the screen
      function size() { if (R.dead) return; const b = q('.xd-win').getBoundingClientRect(), y = b.bottom - el.getBoundingClientRect().top, h = Math.max((y - 44) / .738, el.clientWidth / 1.5 * 1.25), v = q('.xd-view'); v.style.width = h * 1.5 + 'px'; v.style.top = y - h * .738 + 'px'; $line.style.setProperty('--pw', (b.height - 38) / 1.3 + 'px'); }
      function keypad() { $shelf.className = 'xd-shelf pos'; $shelf.innerHTML = ['1', '2', '3', 'x', '4', '5', '6', '0', '7', '8', '9'].map(v => `<button data-k2="${v}" class="${v === 'x' ? 'del' : ''}">${v === 'x' ? I('backspace') : v}</button>`).join('') + `<button class="chg" data-xd="charge">${I('contactless')}<b>${T('charge')}</b></button>`; R.shelf = null; setTimeout(size); }
      const ICO = { again: 'hearing', none: 'block', give: 'shopping_bag', tea: 'local_cafe', pay: 'payments', ok: 'check', no: 'close' };
      const btn = (a, cls, dis) => `<button class="xd-b ${cls || ''}" data-xd="${a}" ${dis ? 'disabled' : ''}>${I(ICO[a], 'fill')}<b>${T(a)}</b>${a === 'tea' ? `<i class="ct">${R.tea + bag('tea') ? n(R.tea + bag('tea')) : '+'}</i>` : ''}</button>`;
      function draw() {
        if (R.dead) return; const c = R.sel; dots();
        // people
        R.line.forEach((p, i) => { let e = $line.querySelector(`[data-j="${p.j}"]:not(.bye)`); if (!e) { e = document.createElement('button'); e.className = 'xd-c in'; e.dataset.j = p.j; e.innerHTML = `<span class="bb"></span>${face(p.v)}<span class="pa"><i></i></span>`; $line.appendChild(e); requestAnimationFrame(() => requestAnimationFrame(() => e.classList.remove('in'))); }
          e.classList.toggle('sel', p === c); e.style.left = [50, 50, 50][0] + (i - (R.line.length - 1) / 2) * (R.line.length > 2 ? 32 : 36) + '%'; const talk = R.talk && R.talk.c === p; e.classList.toggle('talk', !!talk); const md = p.glad ? 1 : p.step === 'out' || p.sour || p.p < .3 ? 2 : 0, f = e.querySelector('.xd-p'), y = md * 50 + '%'; if (f.style.backgroundPositionY !== y) f.style.backgroundPositionY = y;
          const b = e.querySelector('.bb'), w = talk ? '<i class="wv"><u></u><u></u><u></u><u></u></i>' : p.glad ? I('favorite', 'fill') : p.step === 'order' && !p.told ? '<b class="xq">!</b>' : p.step === 'order' && p.heard ? '…' : p.step === 'pay' ? I('payments', 'fill') : p.step === 'pos' ? '<i class="ph"></i>' : p.step === 'bar' ? '¥?' : ''; if (b.dataset.w !== w) { b.dataset.w = w; b.innerHTML = w; } b.classList.toggle('no', !w); });
        // the words, when they have been asked for twice
        let tx = q('.xd-say'); const lines = c && c.show && c.step === 'pay' ? [D().say['c' + c.cash]].map(s => [s.z, s.p]) : c && c.show ? c.lines.slice(c.step === 'bar' ? 1 : 0, Math.max(1, c.heard)) : [];
        if (lines.length) { if (!tx) { tx = document.createElement('div'); tx.className = 'xd-say'; q('.xd-win').appendChild(tx); } const h = lines.map(L => `${lv < 3 ? `<span class="py">${esc(L[1])}</span>` : ''}<b class="zh">${L[0]}</b>`).join(''); if (tx.innerHTML !== h) tx.innerHTML = h; } else if (tx) tx.remove();
        // tray and buttons
        const pay = c && c.step === 'pay', pos = c && (c.step === 'pos' || (c.step === 'wait' && c.paid)), bg = c && c.step === 'bar', deal = c && c.sum != null && c.sum !== c.total, helped = c && (lvl('till') || (st && day < 2));
        const bill = c && (pay || pos) ? deal ? `<span class="xd-bill"><em>${T('agreed')}</em>${pos && !c.show && !lvl('till') ? '<b class="yu">？</b>' : yuan(c.sum)}</span>` : `<span class="xd-bill">${Object.keys(c.tray).map(t => `<i class="bi">${pic(t)}<u>¥${price(t)[0]}${c.tray[t] > 1 ? '×' + c.tray[t] : ''}</u></i>`).join('')}<b class="yu">${pay || helped ? '= ¥' + c.sum : '= ？'}</b></span>` : '';
        if (pos) { $tray.innerHTML = `${bill}<span class="xd-lcd ${c.paid ? 'ok' : ''}">${c.paid ? I('check_circle', 'fill') : ''}¥${c.typed || '0'}</span>`; if (!$shelf.classList.contains('pos')) keypad(); $act.innerHTML = `<span class="xd-how2">${I('smartphone')}${T('byphone')}</span>${deal ? btn('again') : ''}${btn('tea')}`; const b = $shelf.querySelector('.chg'); b.disabled = !c.typed || c.busy || c.paid; }
        else if (pay) { const s = c.out.reduce((a, x) => a + x, 0); if (!c.took) { $tray.innerHTML = `${bill}<button class="nt n${c.cash > 100 ? 100 : c.cash} give" data-cash="1"><b>${c.cash > 100 ? '100' : c.cash}</b>${c.cash > 100 ? '<i>×2</i>' : ''}</button><span class="emp2">${T('take')}</span>`; $act.innerHTML = btn('again', '', !!R.talk) + `<span class="xd-how2">${I('payments')}${T('cash')}</span>` + btn('tea'); if (!R.shelf) shelf(); }
          else { $tray.innerHTML = `<div class="xd-sum"><span>${T('got')}${yuan(c.cash)}</span><span>${T('total')}${yuan(c.sum)}</span>${lvl('till') ? `<span class="du">${T('back')}${yuan(c.cash - c.sum)}</span>` : ''}</div><div class="xd-out">${NOTES.filter(v => c.out.includes(v)).map(v => { const k2 = c.out.filter(x => x === v).length; return `<button data-o="${c.out.indexOf(v)}" class="nt n${v}"><b>${v}</b>${k2 > 1 ? `<i>×${k2}</i>` : ''}</button>`; }).join('')}<b class="yu s">¥${s}</b></div>`; if (!$shelf.classList.contains('cashbox')) drawer(); $act.innerHTML = btn('pay', 'main', !c.out.length || c.busy) + btn('tea'); } }
        else if (bg) { $tray.innerHTML = `<div class="xd-sum"><span>${T('total')}${yuan(c.total)}</span><span class="du">${T('cost')}${yuan(Math.ceil(c.cost))}</span></div>`; $act.innerHTML = btn('again', '', c.heard < 2) + btn('no', 'red', c.heard < 2) + btn('ok', 'main', c.heard < 2); if (!R.shelf) shelf(); }
        else { const ks = c && c.step === 'order' ? Object.keys(c.tray) : []; $tray.innerHTML = ks.length ? ks.map(t => `<button class="xd-ti" data-r="${t}">${pic(t)}<b>${n(c.tray[t])}</b></button>`).join('') : `<span class="emp">${c && c.step === 'order' ? T(c.heard ? 'empty' : 'hear') : ''}</span>`; const on = c && c.step === 'order'; $act.innerHTML = btn('again', '', !on || !c.heard) + btn('none', '', !on || !c.heard) + btn('give', 'main', !on || !ks.length || c.busy) + btn('tea', '', !c); if (!R.shelf) shelf(); }
        el.querySelectorAll('.gl').forEach(x => x.classList.remove('gl')); if (R.teach && R.glow) { const x = R.glow === 'give' ? $act.querySelector('[data-xd="give"]') : R.glow === 'charge' ? $shelf.querySelector('.chg') : /^k.$/.test(R.glow) ? $shelf.querySelector(`[data-k2="${R.glow[1]}"]`) : $shelf.querySelector(`[data-t="${R.glow}"]`); if (x) x.classList.add('gl'); }
      }
      let last = performance.now();
      const loop = now => {
        if (R.dead) return; const dt = Math.min(.1, (now - last) / 1000); last = now;
        if (!R.pause && !R.over && !document.hidden) {
          R.line.slice().forEach(c => {
            const talk = R.talk && R.talk.c === c, rest = (c.told && !c.heard) || talk || c.step === 'wait' || c.step === 'in' || c.step === 'out' || R.teach; if (!rest) { c.p -= dt / pat() * (!c.told ? .5 : c.step === 'order' ? 1 : .6); }
            const e = $line.querySelector(`[data-j="${c.j}"]:not(.bye) .pa i`); if (e) { e.style.width = Math.max(0, c.p * 100) + '%'; e.className = c.p < .25 ? 'lo' : c.p < .55 ? 'mi' : ''; } if (c.p <= 0 && c.step !== 'out' && !talk) walk(c);
          });
          if (R.line.length < room() && (cust.length || !st) && R.hp > 0) { R.next -= dt; if (R.next <= 0) { R.next = gap(); arrive(); } }
        }
        R.raf = requestAnimationFrame(loop);
      };
      el.addEventListener('pointerdown', e => {
        if (R.pause || R.over || R.dead) return; const s = e.target.closest('[data-t]'), r = e.target.closest('[data-r]'), nn = e.target.closest('[data-n]'), k3 = e.target.closest('[data-k2]'), ca = e.target.closest('[data-cash]'), o = e.target.closest('[data-o]'), p = e.target.closest('.xd-c');
        if (k3) key(k3.dataset.k2); else if (ca) takeCash(); else if (s) take(s.dataset.t); else if (r) drop(r.dataset.r); else if (nn && R.sel && R.sel.step === 'pay' && R.sel.took) { if (R.sel.out.length < 12) { R.sel.out.push(+nn.dataset.n); snd('note'); draw(); } } else if (o && R.sel) { R.sel.out.splice(+o.dataset.o, 1); snd('put'); draw(); }
        else if (p && !p.classList.contains('bye')) { const c = R.line.find(x => x.j === +p.dataset.j); pickPerson(c); }
      });
      R.words = () => { const c = R.talk && R.talk.c; if (c && !c.show) { c.show = 2; draw(); } }; R.key = key; R.size = size; R.act = { give, again, none, tea, pay: change, charge, ok: () => deal(true), no: () => deal(false), r_back() { spend(PRICE.back); R.saved = true; R.hp = 1; const d = R.done.map(x => x.gone).lastIndexOf(true), c = R.done.splice(d, 1)[0].c; Object.assign(c, { p: .8, tray: {}, step: 'order', busy: false, out: [], typed: '', sum: null, paid: false, took: false, two: false, heard: 1, told: true, glad: false, sour: 0 }); R.line.unshift(c); R.sel = c; save(); wake(); draw(); }, r_end() { R.pause = false; end(false); },
        pause() { if (R.over || R.pause) return; R.pause = true; quiet(); sheet(`<h3>${T('pause')}</h3><div class="xd-acts"><button class="xd-btn" data-xd="resume">${T('resume')}</button><button class="xd-btn ln" data-xd="how">${T('how')}</button><button class="xd-btn ln" data-xd="mute">${T(G().mute ? 'sound_on' : 'sound_off')}</button><button class="xd-btn ln" data-xd="restart">${T('restart')}</button><button class="xd-btn tx" data-xd="quit">${T('quit')}</button></div>`); } };
      const wake = R.wake = () => { R.pause = false; setTimeout(pump, 60); };
      if (lvl('cat')) q('.xd-desk').insertAdjacentHTML('beforeend', `<span class="xd-cat">${thing('cat')}</span>`);
      if (!st) { const i = 1; day = (lv - 1) * 10 + i; cust = cast(day, 5); }
      shelf(); draw(); if (R.teach) coach(T('c_hear')); R.raf = requestAnimationFrame(loop);
    }

    /* ---------- taps and keys ---------- */
    addEventListener('pointerdown', () => { if (/^#\/game\/xiaodian/.test(location.hash)) prime(); }, true);
    $app.addEventListener('click', e => {
      const b = e.target.closest('[data-xd]'); if (!b || !$app.querySelector('.xd')) return; const a = b.dataset.xd, sh = b.closest('.xd-sheet');
      if (a === 'hear') return voice(b.dataset.k, b.dataset.w); if (a === 'locked') return toast(T('lock'), 'lock'); if (a === 'how') return how(); if (a === 'shut') return sh.remove();
      if (a === 'open') { quiet(); return play('s', +b.dataset.i); }
      if (a === 'back') { quiet(); return up($app.querySelector('.xd-home') ? '#/game' : P0); } if (a === 'quit') return up(P0); if (a === 'next') return swapTo(P0 + '/s-' + b.dataset.i);
      if (a === 'shop') return shop(); if (a === 'grow') return grow(b.dataset.k); if (a === 'buy') return buy(b.dataset.k); if (a === 'skin') { G().skin = b.dataset.k; save(); reskin(); return shop(); }
      if (/^r_/.test(a) && run) { sh.remove(); return run.act[a](); } if (a === 'resume') { sh.remove(); return run.wake(); }
      if (a === 'mute') { G().mute = G().mute ? 0 : 1; save(); b.textContent = T(G().mute ? 'sound_on' : 'sound_off'); return; }
      if (a === 'restart') return play(run.mode, run.k); if (run && run.act[a] && !run.pause && !run.over) run.act[a]();
    });
    addEventListener('keydown', e => { if (!run || run.pause || run.over || !run.el.isConnected) return; if (e.key === 'Escape') run.act.pause(); else if (e.key === 'Enter') { if (run.sel && run.sel.step === 'pay') run.act.pay(); else if (run.sel && run.sel.step === 'pos') run.act.charge(); else run.act.give(); } else if (e.key === ' ') run.act.again(); else if (/^\d$/.test(e.key)) run.key(e.key); else if (e.key === 'Backspace') run.key('x'); else return; e.preventDefault(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && run && !run.over) run.act.pause(); });
    addEventListener('hashchange', () => { if (!/^#\/game\/xiaodian/.test(location.hash)) { stop(); document.body.classList.remove('xd-on'); } });
    addEventListener('resize', () => { if (run) run.size(); });
    window.XD_RUN = () => run;   // for tests

    if (!document.getElementById('xdcss')) { const c = document.createElement('style'); c.id = 'xdcss'; c.textContent = CSS; document.head.appendChild(c); }
    return k => {
      const m = /^([se])-(\d+)$/.exec(k || '');
      if (m) { const i = +m[2]; if (m[1] === 'e' && i <= 3 && i) return play('e', i); if (m[1] === 's' && D().days[i - 1]) return isOpen(i - 1) ? morning(i - 1) : map(); }
      if (k === 'map') return map(); if (k === 'book') return book(); home();
    };
  };

  const CSS = `
@font-face { font-family: 'XD Song'; src: url(fonts/xiaodian-serif.woff2) format('woff2'); font-weight: 700; font-display: block; }
body.xd-on { overflow: hidden; background: #1a2422; } body.xd-on .toast { top: 120px; bottom: auto; } body.xd-on .toast.warn { display: none; }
.xd { --pap: #fbf1dc; --tx: #26312e; --tx2: #66716a; --gold: #d9b46a; --line: rgba(217, 180, 106, .34); --song: 'XD Song', 'Noto Serif SC', 'Songti SC', 'SimSun', serif; position: fixed; inset: 0; z-index: 60; background: #1a2422; color: var(--pap); display: flex; justify-content: center; font-family: 'Plus Jakarta Sans', 'Noto Sans SC', 'Noto Sans Myanmar', 'Padauk', sans-serif; font-weight: 500; -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; }
.xd[lang="my"] { font-family: 'Noto Sans Myanmar', 'Padauk', 'Noto Sans SC', sans-serif; } .xd * { box-sizing: border-box; } .xd .zh { font-family: var(--song); font-weight: 700; } .xd .py { font-family: 'Plus Jakarta Sans', 'Noto Sans SC', sans-serif; }
.xd a { color: inherit; text-decoration: none; } .xd button { font: inherit; color: inherit; border: 0; background: none; padding: 0; cursor: pointer; } .xd button:focus-visible, .xd a:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
.xd-in { position: relative; width: 100%; max-width: 480px; height: 100%; display: flex; flex-direction: column; padding: env(safe-area-inset-top) 0 env(safe-area-inset-bottom); overflow: hidden; isolation: isolate; }
.xd-land { position: absolute; inset: 0; z-index: -1; background: #1a2422; overflow: hidden; } .xd-view { position: absolute; left: 50%; top: 0; width: 640px; aspect-ratio: 3 / 2; transform: translateX(-50%); background: center / 100% 100% no-repeat; } .c1 .xd-view, .xd-chh.c1 { background-image: url(img/game/shop1.webp); } .c2 .xd-view, .xd-chh.c2 { background-image: url(img/game/shop2.webp); } .c3 .xd-view, .xd-chh.c3 { background-image: url(img/game/shop3.webp); }
.xd .cu { background: url(img/game/shop-curtain1.webp) 0 0 / 100% 300% no-repeat; } .c2 .xd-view .cu { background-image: url(img/game/shop-curtain2.webp); } .c3 .xd-view .cu { background-image: url(img/game/shop-curtain3.webp); } .sk-hong .cu { background-position-y: 50%; } .sk-lan .cu { background-position-y: 100%; } .xd-view .cu { position: absolute; left: 22.22%; top: 5.555%; width: 56.67%; height: 20.28%; } .sk-lv > .xd-in .xd-view .cu { display: none; }
.xd-g { display: block; background: url(img/game/shop-goods.webp) 0 0 / 800% 700% no-repeat; aspect-ratio: 1; } .xd-p { display: block; aspect-ratio: 300 / 390; background: url(img/game/shop-people.webp) 0 0 / 800% 300% no-repeat; } .xd-t { display: block; aspect-ratio: 1; background: url(img/game/shop-things.webp) 0 0 / 600% 100% no-repeat; } .v-xiao { transform: scale(.68) translateY(17%); }
.xd .tg { position: absolute; right: 5%; top: 6%; width: 34%; max-width: 24px; aspect-ratio: 1; border-radius: 50%; padding: 4px; display: grid; } .tg.co { background: #e6f1f5; color: #2f6f92; } .tg.ho { background: #f8e3d3; color: #b04a2e; }
.xd-ic { width: 44px; height: 44px; display: grid !important; place-items: center; flex: none; } .xd-ic .msr { font-size: 24px; } .xd-ic.ghost { visibility: hidden; } .yu { font-variant-numeric: tabular-nums; }
.xd-bar { display: flex; align-items: center; gap: 10px; padding: 8px 10px; } .xd-bar > b { flex: 1; text-align: center; font-size: 17px; line-height: 1.6; font-weight: 600; } .xd-ink { min-height: 36px; padding: 0 13px !important; border-radius: 6px; background: rgba(18, 28, 26, .78) !important; box-shadow: inset 0 0 0 1px var(--line); } .xd-ink b { font-size: 16px; color: #ffe2ab; }
/* the shop at work */
.xd-play { touch-action: manipulation; } .xd-top { display: flex; align-items: center; gap: 6px; height: 50px; flex: none; padding: 2px 10px 0 4px; background: linear-gradient(#5a2813, #6b3219); z-index: 4; } .xd-prog { flex: 1; min-width: 0; } .xd-prog > b { display: block; font-size: 13.5px; line-height: 1.55; font-weight: 600; } .xd-dots { display: flex; gap: 5px; font-size: 13px; line-height: 1.5; } .xd-dots i { width: 8px; height: 8px; border-radius: 50%; box-shadow: inset 0 0 0 1.4px rgba(244, 235, 221, .65); } .xd-dots i.on { background: #ffd68a; box-shadow: 0 0 7px 1px rgba(255, 206, 128, .55); } .xd-dots i.half { background: linear-gradient(90deg, #ffd68a 50%, transparent 50%); box-shadow: inset 0 0 0 1.4px #ffd68a; } .xd-dots i.gone { background: #c25a4a; box-shadow: none; }
.xd-hp { display: flex; gap: 1px; } .xd-hp .msr { font-size: 19px; color: #d0604f; } .xd-hp .off .msr { color: rgba(244, 235, 221, .25); } .xd-cash { min-width: 64px; text-align: center; background: #55260f; border-radius: 9px; box-shadow: 0 0 0 2px #e0a04a; padding: 4px 10px; } .xd-cash b { font-size: 17px; line-height: 1.45; color: #ffe2ab; }
.xd-win { flex: 1; min-height: 150px; position: relative; }
.xd-line { position: absolute; inset: 0; overflow: hidden; } .xd-c { position: absolute !important; bottom: 0; width: min(38%, 172px, var(--pw, 172px)); margin-left: calc(min(38%, 172px, var(--pw, 172px)) / -2); display: block; transition: left .4s cubic-bezier(.3, .7, .3, 1), transform .4s ease-out, opacity .35s; filter: brightness(.86); } .xd-c.sel { filter: none; z-index: 2; } .xd-c.in { transform: translateY(24px); opacity: 0; } .xd-c.bye { transform: translateX(60px); opacity: 0; pointer-events: none; }
.xd-c .pa { position: absolute; left: 16%; right: 16%; bottom: 7px; height: 12px; border-radius: 7px; background: #3c1a10; box-shadow: 0 0 0 2px #3c1a10; padding: 1px; } .xd-c .pa i { display: block; height: 100%; border-radius: 6px; background: linear-gradient(#a7e07a, #66b84a); } .xd-c .pa i.mi { background: linear-gradient(#ffd66b, #eba52f); } .xd-c .pa i.lo { background: linear-gradient(#ff8a70, #db4630); }
.xd-c .bb { position: absolute; left: 50%; top: -30px; transform: translateX(-50%); min-width: 46px; height: 32px; padding: 0 11px; border-radius: 13px; background: #fffaf0; color: #3c1a10; display: grid; place-items: center; font-weight: 700; font-size: 16px; line-height: 1; box-shadow: 0 0 0 2.5px #3c1a10; z-index: 3; } .xd-c .bb::after { content: ''; position: absolute; left: 50%; bottom: -5px; width: 11px; height: 11px; margin-left: -6px; background: inherit; transform: rotate(45deg); box-shadow: 2.5px 2.5px 0 #3c1a10; } .xd-c .bb.no { display: none; } .bb .msr { font-size: 19px; color: #8a5a33; }
.wv { display: flex; gap: 3px; align-items: center; height: 18px; } .wv u { width: 3px; height: 100%; border-radius: 2px; background: #a9473b; animation: xdwv .7s ease-in-out infinite alternate; } .wv u:nth-child(2) { animation-delay: -.45s; } .wv u:nth-child(3) { animation-delay: -.2s; } .wv u:nth-child(4) { animation-delay: -.6s; } @keyframes xdwv { from { transform: scaleY(.25); } to { transform: scaleY(1); } }
.xd-coach { position: absolute; left: 14px; right: 14px; top: 8px; text-align: center; pointer-events: none; z-index: 8; } .xd-coach span { display: inline-block; background: var(--pap); color: var(--tx); font-size: 13.5px; font-weight: 600; line-height: 1.75; padding: 7px 15px; border-radius: 6px; box-shadow: inset 0 0 0 4px var(--pap), inset 0 0 0 5px rgba(177, 138, 69, .38), 0 10px 26px rgba(6, 14, 13, .5); animation: xdin .25s ease-out; } @keyframes xdin { from { opacity: 0; transform: translateY(6px); } }
.xd-say { position: absolute; left: 12px; right: 12px; bottom: 24px; z-index: 6; text-align: center; background: rgba(244, 235, 221, .96); color: var(--tx); border-radius: 6px; padding: 8px 12px; box-shadow: 0 8px 22px rgba(6, 14, 13, .45); pointer-events: none; animation: xdin .25s ease-out; } .xd-say .py { display: block; font-size: 12.5px; line-height: 1.45; color: #8a5a33; } .xd-say b { display: block; font-size: 18px; line-height: 1.45; }
.xd-fly { position: absolute; bottom: 42%; transform: translateX(-50%); z-index: 9; font-size: 21px; font-weight: 700; color: #ffe2ab; text-shadow: 0 2px 8px #0c1514, 0 0 3px #0c1514; animation: xdfly 1.25s ease-out both; pointer-events: none; white-space: nowrap; } .xd-fly small { font-size: 14px; margin-left: 6px; } @keyframes xdfly { from { opacity: 0; transform: translate(-50%, 14px); } 20% { opacity: 1; } 75% { opacity: 1; } to { opacity: 0; transform: translate(-50%, -46px); } }
.xd-desk { position: relative; flex: none; padding: 8px 10px 9px; background: linear-gradient(#e08a3c 0 5px, #8f4726 5px, #7a3a20); box-shadow: 0 -3px 0 #3c1a10; z-index: 3; } .xd-tray { height: 62px; display: flex; align-items: center; gap: 7px; overflow-x: auto; border-radius: 6px; background: #55260f; box-shadow: inset 0 3px 0 rgba(30, 10, 4, .45), 0 0 0 2px #3c1a10; padding: 0 9px; } .xd-tray .emp { margin: auto; font-size: 13.5px; line-height: 1.7; color: #f3d7ae; } .xd-ti { position: relative; width: 52px; height: 52px; flex: none; } .xd-ti > b { position: absolute; right: -3px; bottom: -1px; min-width: 21px; height: 21px; padding: 0 4px; border-radius: 11px; background: var(--pap); color: var(--tx); font-size: 14px; line-height: 21px; font-weight: 700; } .xd-ti .tg { max-width: 17px; padding: 3px; right: auto; left: 0; top: 0; }
.xd-act { display: flex; gap: 8px; margin-top: 8px; } .xd-b { position: relative; flex: 1; height: 50px; border-radius: 7px; display: flex !important; flex-direction: column; align-items: center; justify-content: center; background: #f0b45a !important; color: #4a2110 !important; box-shadow: 0 4px 0 #b06a22, 0 0 0 2px #3c1a10; border-radius: 10px; } .xd-b .msr { font-size: 20px; line-height: 1; color: #7a3416; } .xd-b b { font-size: 11.5px; line-height: 1.7; font-weight: 600; white-space: nowrap; } .xd-b.main { flex: 1.7; flex-direction: row; gap: 8px; background: #3f9a5f !important; color: #fffbef !important; box-shadow: 0 4px 0 #235f39, 0 0 0 2px #3c1a10; } .xd-b.main .msr { color: #fff3cf; font-size: 23px; } .xd-b.main b { font-size: 16px; font-weight: 700; } .xd-b.red { flex: 1.3; background: #d9593f !important; color: #fffbef !important; box-shadow: 0 4px 0 #8f2f1e, 0 0 0 2px #3c1a10; } .xd-b.red .msr { color: #fffbef; } .xd-b:active { transform: translateY(3px); } .xd-b:disabled { filter: saturate(.35) brightness(.78); cursor: default; } .xd-b .ct { position: absolute; right: 7px; top: 3px; font-style: normal; font-size: 12px; font-weight: 700; color: #7a3416; } .xd .gl { animation: xdgl 1s ease-in-out infinite alternate; } @keyframes xdgl { from { box-shadow: inset 0 0 0 2px #f0d79c; } to { box-shadow: inset 0 0 0 2.5px #ffe2ab, 0 0 20px 3px rgba(255, 214, 138, .65); } }
.xd-cat { position: absolute; right: 6px; top: -40px; width: 46px; transition: opacity .4s; } .xd-cat.off { opacity: .3; }
.xd-shelf { --rh: clamp(74px, 11.800vh, 104px); flex: none; display: grid; grid-template-columns: repeat(var(--c), 1fr); grid-auto-rows: var(--rh); padding: 0 8px 8px; background: #6b3219; box-shadow: 0 -2px 0 #3c1a10; } .xd-shelf button[data-t] { position: relative; background: linear-gradient(#a55b2f, #c47a42 77%, #5a2813 77.500% 80%, #eba052 80%, #cf7f3b 100%) !important; box-shadow: inset 1px 0 0 rgba(70, 28, 10, .55), inset -1px 0 0 rgba(70, 28, 10, .55); touch-action: manipulation; display: block; } .xd-shelf .xd-g { position: absolute; left: 50%; bottom: 17%; height: 75%; transform: translateX(-50%); filter: drop-shadow(0 3px 3px rgba(20, 12, 6, .5)); } .xd-shelf .v-xiao { transform: translateX(-50%) scale(.7); transform-origin: 50% 100%; } .xd-shelf u { position: absolute; left: 50%; bottom: 1px; transform: translateX(-50%); text-decoration: none; background: var(--pap); color: var(--tx); font-size: 13px; font-weight: 700; line-height: 18px; padding: 0 8px; border-radius: 5px; box-shadow: 0 0 0 1.5px #3c1a10; font-variant-numeric: tabular-nums; } .xd-shelf .tg { right: 7%; top: 8%; } .xd-shelf.r2 { --rh: clamp(92px, 14.500vh, 128px); }
.xd-shelf.cashbox { grid-template-columns: repeat(3, 1fr); --rh: clamp(66px, 10.400vh, 92px); gap: 9px; padding: 12px 12px 14px; background: linear-gradient(#6b3219, #552410); } .xd .nt { border-radius: 8px; color: #fbf4e6 !important; display: grid !important; place-content: center; justify-items: center; box-shadow: inset 0 0 0 3px rgba(255, 255, 255, .1), inset 0 0 0 4px rgba(255, 250, 235, .38), 0 0 0 2px #3c1a10, 0 5px 0 rgba(40, 14, 6, .6); } .cashbox .nt b { font-size: 25px; line-height: 1.2; } .cashbox .nt span { font-size: 12px; line-height: 1.5; opacity: .85; } .nt:active { filter: brightness(1.12); } .n100 { background: #a14a43 !important; } .n50 { background: #4c7566 !important; } .n20 { background: #8c6540 !important; } .n10 { background: #4d6c8c !important; } .n5 { background: #755b84 !important; } .n1 { background: #6d7a4d !important; }
.xd-sum { display: flex; gap: 14px; font-size: 11.5px; line-height: 1.5; color: #f3d7ae; } .xd-sum span { white-space: nowrap; } .xd-sum .yu { display: block; font-size: 18px; line-height: 1.35; color: var(--pap); } .xd-sum .hid .msr { font-size: 21px; color: #ecd3a0; vertical-align: middle; } .xd-sum .du .yu { color: #ffe2ab; } .xd-out { margin-left: auto; display: flex; align-items: center; gap: 4px; min-width: 0; } .xd-out .nt { width: 31px; height: 40px; flex: none; } .xd-out .nt b { font-size: 12px; line-height: 1.3; } .xd-out .nt i { font-style: normal; font-size: 11px; line-height: 1.2; color: #ffe9bd; } .xd-out .s { font-size: 18px; margin-left: 5px; color: #ffe2ab; }
/* till, bill, notes on the counter */
.xd-toss { position: absolute !important; bottom: auto !important; z-index: 20; pointer-events: none; transform: none; }
.xd-bill { display: flex; align-items: center; gap: 6px; min-width: 0; overflow-x: auto; flex: 1; } .xd-bill .bi { position: relative; flex: none; width: 46px; font-style: normal; text-align: center; } .xd-bill .bi .xd-g { width: 34px; margin: 0 auto -3px; } .xd-bill .bi .tg { max-width: 14px; padding: 2px; right: 0; top: 0; } .xd-bill u { display: block; text-decoration: none; font-size: 11.5px; line-height: 1.35; font-weight: 600; white-space: nowrap; } .xd-bill > .yu { font-size: 18px; white-space: nowrap; color: #ffe2ab; } .xd-bill em { font-style: normal; font-size: 12.5px; line-height: 1.6; color: #f3d7ae; }
.xd-lcd { flex: none; min-width: 92px; height: 44px; display: flex; align-items: center; justify-content: flex-end; gap: 5px; padding: 0 10px; border-radius: 5px; background: #b9c9a6; color: #22301f; font-size: 23px; font-weight: 700; font-variant-numeric: tabular-nums; box-shadow: inset 0 2px 5px rgba(20, 30, 16, .45); } .xd-lcd.ok { background: #dff0c0; } .xd-lcd .msr { color: #2d6a4e; font-size: 22px; }
.xd-how2 { flex: 1.7; height: 50px; display: flex; align-items: center; justify-content: center; gap: 7px; font-size: 13.5px; font-weight: 600; color: #ecd3a0; } .xd-how2 .msr { font-size: 22px; } .emp2 { font-size: 12.5px; line-height: 1.6; color: #ecd3a0; max-width: 104px; } .xd .nt.give { width: 74px; height: 46px; flex: none; animation: xdgl 1s ease-in-out infinite alternate; } .nt.give b { font-size: 20px; line-height: 1.1; } .nt.give i { font-style: normal; font-size: 12px; line-height: 1; }
.xd-shelf.pos { grid-template-columns: repeat(4, 1fr); --rh: clamp(56px, 8.800vh, 80px); gap: 8px; padding: 12px 12px 14px; background: linear-gradient(#3f8f86, #2f726b); } .pos button { border-radius: 8px; background: #f4ebdd !important; color: #26312e !important; font-size: 25px !important; font-weight: 700 !important; box-shadow: 0 4px 0 #b9a47f, 0 0 0 2px #1f3f3b; touch-action: manipulation; } .pos button:active { transform: translateY(3px); box-shadow: 0 1px 0 #b9a47f, 0 0 0 2px #1f3f3b; } .pos .del { background: #d9c7a5 !important; } .pos .chg { grid-column: 4; background: #2f7d5b !important; color: #fff8ea !important; box-shadow: 0 4px 0 #1c4f39, 0 0 0 2px #1f3f3b; display: grid; place-content: center; justify-items: center; } .pos .chg b { font-size: 13px; line-height: 1.6; } .pos .chg .msr { font-size: 25px; } .pos .chg:disabled { opacity: .5; }
.xd-c .bb .xq { font-size: 21px; color: #b8432f; } .xd-c .ph { width: 15px; height: 23px; border-radius: 3px; border: 2px solid #26312e; background: conic-gradient(#26312e 25%, #f4ebdd 0 50%, #26312e 0 75%, #f4ebdd 0) 0 0 / 6px 6px; } .xd-c .bb .msr { color: #b8432f; } .xd-c .xd-p { transform-origin: 50% 100%; animation: xdbr 2.6s ease-in-out infinite alternate; } @keyframes xdbr { to { transform: scale(1.012, .985); } }
/* start */
.xd-title { text-align: center; padding: 0 20px 10px; margin: 0 24px; background: rgba(20, 30, 28, .74); border-radius: 8px; box-shadow: inset 0 0 0 1px var(--line); } .xd-title h1 { margin: 0; font-size: 42px; line-height: 1.4; letter-spacing: .1em; margin-right: -.1em; color: #fff9ef; } .xd-title h2 { font-size: 18px; line-height: 1.6; margin: 0; font-weight: 600; } .xd-title p { margin: 2px auto 0; max-width: 320px; font-size: 13.5px; line-height: 1.8; color: #edf0e8; }
.xd-stand { margin-top: auto; min-height: 74px; display: flex; align-items: flex-end; justify-content: center; gap: 10px; padding: 0 20px; } .xd-stand .xd-t { width: 68px; filter: drop-shadow(0 6px 6px rgba(8, 6, 4, .5)); } .xd-menu { padding: 10px 18px 18px; display: grid; gap: 12px; background: linear-gradient(transparent, rgba(30, 20, 14, .8) 30%); }
.xd-btn { display: flex !important; align-items: center; justify-content: center; gap: 10px; min-height: 48px; border-radius: 7px; background: #2d554a !important; color: var(--pap) !important; font-size: 15.5px !important; font-weight: 600 !important; line-height: 1.7 !important; box-shadow: inset 0 0 0 4px #2d554a, inset 0 0 0 5px rgba(230, 201, 141, .4); padding: 6px 18px !important; width: 100%; } .xd-btn:active { filter: brightness(.88); } .xd-btn.pap { background: var(--pap) !important; color: var(--tx) !important; min-height: 66px; gap: 18px; box-shadow: inset 0 0 0 4px var(--pap), inset 0 0 0 5px rgba(177, 138, 69, .5), 0 8px 22px rgba(6, 14, 13, .45); } .xd-btn.pap .tx { display: grid; } .xd-btn.pap .tx b, .xd-btn.pap > b { font-size: 18px; font-weight: 700; } .xd-btn.pap .tx small { font-size: 13px; color: #8a5a33; } .xd-btn.ln { background: none !important; color: #2d554a !important; box-shadow: inset 0 0 0 1px rgba(45, 85, 74, .5); } .xd-btn.tx { background: none !important; color: var(--tx2) !important; box-shadow: none; min-height: 44px; } .xd-pr { display: inline-flex; align-items: center; gap: 4px; color: #ffe2ab; } .xd-pr svg { width: 11px; }
.xd-cal { width: 52px; border-radius: 5px; overflow: hidden; box-shadow: inset 0 0 0 1px rgba(38, 49, 46, .3); text-align: center; flex: none; } .xd-cal small { display: block; background: #a9473b; color: #fbf4e6; font-size: 11px; line-height: 1.7; } .xd-cal b { display: block; font-size: 22px; line-height: 1.5; font-weight: 700; }
.xd-panel { border-radius: 10px; background: rgba(24, 32, 29, .9); box-shadow: inset 0 0 0 1px var(--line); padding: 2px 16px 13px; } .xd-row { display: flex !important; align-items: center; gap: 10px; min-height: 45px; width: 100%; text-align: left; border-bottom: 1px solid rgba(217, 180, 106, .16) !important; } .xd-row > b { flex: 1; font-size: 15px; font-weight: 600; line-height: 1.7; } .xd-row small { font-size: 12.5px; color: #c3cdc5; } .xd-row .msr { color: var(--gold); font-size: 20px; }
.xd-end { padding-top: 9px; } .xd-end > div:first-child b { display: block; } .xd-end b { font-size: 15px; font-weight: 600; line-height: 1.7; } .xd-end small { font-size: 12px; color: #c3cdc5; line-height: 1.7; } .xd-lv { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 7px; } .xd-lv a { border-radius: 6px; padding: 5px 4px; text-align: center; box-shadow: inset 0 0 0 1px var(--line); } .xd-lv b { display: block; font-size: 14.5px; } .xd-lv small { display: block; font-size: 11.5px; }
.xd-home .xd-in { overflow-y: auto; } .xd-home .xd-in > * { flex-shrink: 0; }
/* days, goods */
.xd-scroll .xd-in { overflow-y: auto; display: block; } .xd-scroll .xd-land { position: fixed; left: 50%; right: auto; width: min(100%, 480px); transform: translateX(-50%); } .xd-scroll .xd-land::after { content: ''; position: absolute; inset: 0; background: rgba(26, 36, 34, .88); } .xd-scroll .xd-bar { position: sticky; top: 0; z-index: 5; background: #1a2422; } .xd-ch { padding: 10px 16px 20px; } .xd-ch h2 { font-size: 15px; font-weight: 600; color: var(--gold); margin: 6px 0 10px; line-height: 1.7; } .xd-sub { text-align: center; margin: 10px 0 0; font-size: 14px; line-height: 1.8; } .xd-sub b { font-size: 17px; }
.xd-chh { height: 104px; border-radius: 8px; background: 50% 36% / cover; display: flex; align-items: flex-end; gap: 12px; padding: 0 14px 9px; box-shadow: inset 0 -60px 44px -20px rgba(14, 20, 18, .92), inset 0 0 0 1px var(--line); } .xd-chh b { font-size: 17px; line-height: 1.6; } .xd-chh span { font-size: 13px; line-height: 1.9; color: #e9e2d0; }
.xd-days { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-top: 10px; } .xd-day { position: relative; display: flex !important; align-items: center; gap: 8px; min-height: 62px; border-radius: 7px; background: rgba(62, 43, 30, .85) !important; box-shadow: inset 0 0 0 1px var(--line); padding: 4px 10px !important; } .xd-day > b { font-size: 20px; width: 27px; text-align: center; } .xd-day .pp { flex: 1; display: flex; } .xd-day em { position: relative; width: 27px; } .xd-day em .tg { display: none; } .xd-day > .xd-stars { position: absolute; right: 7px; bottom: 3px; } .xd-day > .xd-stars .msr { font-size: 13px; } .xd-day.now { box-shadow: inset 0 0 0 2px #ffd68a, 0 0 14px rgba(255, 214, 138, .25); } .xd-day.off { background: rgba(30, 38, 35, .8) !important; color: #9aa8a0; } .xd-day.off .xd-g { filter: grayscale(1) brightness(.6); } .xd-day.off > .msr { font-size: 15px; color: #8fa39a; }
.xd-gds { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; } .xd-gds.g3 { grid-template-columns: repeat(3, 1fr); } .g3 b { font-size: 19px; } .xd-gd { position: relative; display: grid !important; justify-items: center; text-align: center; background: var(--pap) !important; color: var(--tx) !important; border-radius: 7px; padding: 10px 6px 9px !important; box-shadow: inset 0 0 0 3px var(--pap), inset 0 0 0 4px rgba(177, 138, 69, .32); } .xd-gd .im { position: relative; width: 76px; border-radius: 6px; background: #8a6a4b; } .xd-gd .im .tg { display: none; } .xd-gd .tx { display: grid; } .xd-gd .py { font-size: 12.5px; line-height: 1.5; color: #8a5a33; margin-top: 5px; } .xd-gd b { font-size: 22px; line-height: 1.35; } .xd-gd small { font-size: 13px; line-height: 1.7; } .xd-gd > .msr { position: absolute; right: 9px; top: 9px; font-size: 19px; color: #2d554a; } .xd-gd.off { background: rgba(30, 38, 35, .8) !important; box-shadow: inset 0 0 0 1px rgba(217, 180, 106, .2); color: #9aa8a0 !important; } .xd-gd.off .im { background: none; } .xd-gd.off .xd-g { filter: brightness(0) opacity(.45); }
.xd-old { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 14px; } .xd-old em { position: relative; width: 46px; border-radius: 6px; background: rgba(110, 80, 54, .8); } .xd-old .tg { max-width: 15px; padding: 2.5px; } .xd-foot { position: sticky; bottom: 0; padding: 14px 16px 16px; background: linear-gradient(transparent, #1a2422 40%); } .xd-morn .xd-in { padding-bottom: env(safe-area-inset-bottom); }
.xd-stars { display: inline-flex; } .xd-stars i { display: grid; color: rgba(160, 160, 140, .35); } .xd-stars i.on, .xd-stars i.on .msr { color: #e0b257; } .xd-stars .msr { font-size: 17px; } .xd-big .msr { font-size: 38px !important; } .xd-big i.on { animation: xdin .45s ease-out backwards; } .xd-big i:nth-child(2) { animation-delay: .16s !important; } .xd-big i:nth-child(3) { animation-delay: .32s !important; }
/* paper sheets */
.xd-sheet { position: absolute; inset: 0; z-index: 30; display: grid; place-items: center; padding: 18px; background: rgba(10, 16, 14, .66); animation: xdfade .25s; overflow-y: auto; } .xd-scroll .xd-sheet { position: fixed; } @keyframes xdfade { from { opacity: 0; } } .xd-card { width: 100%; max-width: 372px; background: var(--pap); color: var(--tx); border-radius: 8px; padding: 24px 20px 18px; text-align: center; box-shadow: inset 0 0 0 6px var(--pap), inset 0 0 0 7px rgba(177, 138, 69, .42), 0 24px 60px rgba(6, 14, 13, .6); animation: xdup .35s ease-out; } @keyframes xdup { from { transform: translateY(12px); } } .xd-card h3 { margin: 0 0 6px; font-size: 19px; font-weight: 700; line-height: 1.7; }
.xd-acts { display: grid; gap: 9px; margin-top: 14px; } .xd-nums { display: flex; justify-content: center; margin: 10px 0 4px; } .xd-nums span { font-size: 12px; line-height: 1.7; color: var(--tx2); padding: 0 11px; } .xd-nums span + span { border-left: 1px solid rgba(177, 138, 69, .35); } .xd-nums b { display: block; font-size: 20px; font-weight: 700; line-height: 1.4; color: var(--tx); } .xd-nb { color: #a03c30; font-weight: 600; margin: 0; } .xd-ls { margin: 0; line-height: 1.8; font-size: 14.5px; } .xd-kt { font-size: 13px; font-weight: 600; margin: 16px 0 6px; line-height: 1.7; color: #8a5a33; } .xd-kt .dr { margin-left: 6px; } .xd-kt svg { width: 11px; vertical-align: -1px; margin-right: 3px; }
.xd-made { border-top: 1px solid rgba(177, 138, 69, .3); text-align: left; } .xd-tk { position: relative; min-height: 92px; display: flex; gap: 9px; padding: 10px 0; border-bottom: 1px solid rgba(177, 138, 69, .3); } .xd-tk > .xd-p { width: 44px; height: 57px; flex: none; } .xd-tk > div { flex: 1; min-width: 0; } .xd-tk button { position: relative; display: block; width: 100%; text-align: left; padding-right: 28px !important; } .xd-tk button + button { margin-top: 5px; } .xd-tk .py { display: block; font-size: 12px; line-height: 1.5; color: #8a5a33; } .xd-tk b { display: block; font-size: 17.5px; line-height: 1.4; } .xd-tk small { display: block; font-size: 13px; line-height: 1.75; } .xd-tk .msr { position: absolute; right: 0; top: 14px; font-size: 21px; color: #2d554a; } .xd-tk .tp { display: block; font-size: 12.5px; line-height: 1.75; color: #2d6a4e; margin-top: 3px; } .xd-tk > em { position: absolute; left: 0; top: 69px; width: 44px; text-align: center; font-style: normal; font-size: 10.5px; line-height: 1.5; font-weight: 600; color: #a03c30; }
.xd-how { text-align: left; margin: 0 0 16px; padding: 0 0 0 18px; font-size: 13.5px; line-height: 1.9; } .xd-how li { margin-bottom: 4px; } .xd-how b { color: #8a5a33; }
.xd-bal { margin: 0 0 8px; font-size: 14px; color: var(--tx2); line-height: 1.7; } .xd-bal b { font-size: 19px; color: var(--tx); margin-left: 6px; } .xd-it { display: flex; align-items: center; gap: 11px; text-align: left; padding: 8px 0; border-top: 1px solid rgba(177, 138, 69, .3); } .xd-it .xd-t { width: 46px; flex: none; } .xd-it .tx { flex: 1; } .xd-it b { font-size: 14.5px; font-weight: 700; line-height: 1.7; } .xd-it small { display: block; font-size: 12.5px; line-height: 1.65; color: var(--tx2); } .xd-it small.hv { color: #8a5a33; } .xd-it em { font-style: normal; font-size: 13px; color: #2d6a4e; font-weight: 600; } .xd-it button, .xd-skins button { min-height: 38px; min-width: 66px; padding: 0 10px !important; border-radius: 6px; box-shadow: inset 0 0 0 1px rgba(45, 85, 74, .55); font-size: 13.5px; font-weight: 600; color: #2d554a !important; white-space: nowrap; } .xd-it button.far { opacity: .5; } .xd-it button svg, .xd-skins button svg { width: 11px; color: #8a5a33; margin-right: 5px; vertical-align: -1px; } .xd-skins { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 16px; } .xd-skins > div { display: grid; justify-items: center; gap: 5px; } .xd-skins .cu { width: 92px; height: 40px; background-size: 340px auto; background-position-x: 50%; } .xd-skins b { font-size: 12px; line-height: 1.7; } .xd-skins button:disabled { box-shadow: none; color: var(--tx2) !important; } .xd-sm { font-size: 12.5px; line-height: 1.8; color: var(--tx2); margin: 10px 0 0; }
@media (max-height: 700px) { .xd-title h1 { font-size: 32px; } .xd-title p { display: none; } .xd-row { min-height: 39px; } .xd-menu { padding: 8px 18px 12px; gap: 8px; } .xd-btn.pap { min-height: 56px; } .xd-stand { min-height: 0; height: 0; visibility: hidden; } .xd-tray { height: 50px; } .xd-ti { width: 44px; height: 44px; } .xd-b { height: 45px; } }
@media (max-width: 350px) { .xd-sum { gap: 9px; font-size: 10px; } .xd-sum .yu { font-size: 16px; } .xd-out { gap: 2px; } .xd-out .nt { width: 25px; } .xd-out .nt b { font-size: 10.5px; } .xd-out .s { font-size: 14px; margin-left: 2px; } .xd-row small { font-size: 11.5px; } .xd-b b { font-size: 10.5px; } .xd-b.main b { font-size: 14px; } .xd-act { gap: 5px; } .xd-nums span { padding: 0 7px; } }
@media (prefers-reduced-motion: reduce) { .xd *, .xd { animation: none !important; } }
`;
})();
