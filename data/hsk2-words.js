/* HSK 2 — word data: lesson list, 生词 (vocab per lesson), English glosses, speaker names.
   Loaded when HSK 2 words are needed. Lesson content (课文/grammar/exercises/videos) is in hsk2-lessons.js. */
/* HSK 2 — 《新HSK教程2》 lessons. All 15 lessons done.
   Same shapes as hsk1-lessons.js. Vocab entries carry their own pinyin/meaning (o) because the
   HSK 2 word list is not in the app's word data yet. Audio: audio/L-k.mp3 and video/H2-LNN.mp4 in the hsk2-media site (jadehsk/hsk2-media). */
window.HSK2_PEOPLE = { bjyan: { zh: '白家月、安妮', py: 'Bái Jiāyuè, Ānnī' } };

window.HSK2_LIST = [
  { n: 1, zh: '她请我们吃了北京烤鸭', py: 'Tā qǐng wǒmen chīle Běijīng Kǎoyā', my: 'သူက ငါတို့ကို ပေကျင်းဘဲကင် ကျွေးတယ်', en: 'She treated us to Peking Duck' },
  { n: 2, zh: '还是打车去北大吧', py: 'Háishi dǎchē qù Běidà ba', my: 'တက္ကစီနဲ့ပဲ ပေကျင်းတက္ကသိုလ် သွားရအောင်', en: 'Let’s take a taxi to Peking University instead' },
  { n: 3, zh: '我想去西安旅游', py: 'Wǒ xiǎng qù Xī’ān lǚyóu', my: 'ရှီအန်းကို ခရီးသွားချင်တယ်', en: 'I want to visit Xi’an' },
  { n: 4, zh: '你穿红色的很好看', py: 'Nǐ chuān hóngsè de hěn hǎokàn', my: 'အနီရောင် ဝတ်တာ လှတယ်', en: 'You look nice in red' },
  { n: 5, zh: '第一次去中国朋友家', py: 'Dì-yī cì qù Zhōngguó péngyou jiā', my: 'တရုတ်သူငယ်ချင်းအိမ်ကို ပထမဆုံး သွားလည်ခြင်း', en: 'First visit to a Chinese friend’s home' },
  { n: 6, zh: '小雪，生日快乐！', py: 'Xiǎoxuě, shēngrì kuàilè!', my: 'ရှောင်ရွှဲ၊ မွေးနေ့ ပျော်ရွှင်ပါစေ!', en: 'Happy birthday, Xiaoxue!' },
  { n: 7, zh: '他篮球打得很好', py: 'Tā lánqiú dǎ de hěn hǎo', my: 'သူ ဘတ်စကက်ဘော ကောင်းကောင်း ကစားတယ်', en: 'He plays basketball well' },
  { n: 8, zh: '虽然你忘了，但是我记得', py: 'Suīrán nǐ wàng le, dànshì wǒ jìde', my: 'မင်း မေ့သွားပေမယ့် ငါ မှတ်မိတယ်', en: 'You forgot, but I remember' },
  { n: 9, zh: '我去买杯奶茶', py: 'Wǒ qù mǎi bēi nǎichá', my: 'နို့လက်ဖက်ရည် တစ်ခွက် သွားဝယ်မယ်', en: 'I’ll go and buy a milk tea' },
  { n: 10, zh: '就要考试了', py: 'Jiù yào kǎoshì le', my: 'စာမေးပွဲ ဖြေရတော့မယ်', en: 'The exam is coming' },
  { n: 11, zh: '我最喜欢吃中国菜', py: 'Wǒ zuì xǐhuan chī Zhōngguó cài', my: 'တရုတ်ဟင်း စားရတာ အကြိုက်ဆုံးပဲ', en: 'I like Chinese food best' },
  { n: 12, zh: '这里比北京冷多了', py: 'Zhèlǐ bǐ Běijīng lěng duō le', my: 'ဒီမှာ ပေကျင်းထက် အများကြီး ပိုအေးတယ်', en: 'It’s much colder here than in Beijing' },
  { n: 13, zh: '我们爱上中文课', py: 'Wǒmen ài shàng Zhōngwén kè', my: 'ငါတို့ တရုတ်စာ အတန်းတက်ရတာ ကြိုက်တယ်', en: 'We love our Chinese class' },
  { n: 14, zh: '一个人过年多没意思啊', py: 'Yí ge rén guònián duō méi yìsi a', my: 'တစ်ယောက်တည်း နှစ်သစ်ကူးရတာ ဘယ်လောက် ပျင်းစရာကောင်းလဲ', en: 'How dull to spend the New Year alone' },
  { n: 15, zh: '我想再去一次中国', py: 'Wǒ xiǎng zài qù yí cì Zhōngguó', my: 'တရုတ်ကို နောက်တစ်ခေါက် ထပ်သွားချင်တယ်', en: 'I want to go to China again' }
];

window.HSK2_VOCAB = {
  1: [
    { track: '1-2', words: [
      { hz: '就', o: { py: 'jiù', my: 'ပဲ (အတိအကျ)၊ …ဆိုရင် (တန်း)', pos: 'ကြိယာဝိသေသန' }, n: '你们就是她的学生 = မင်းတို့ပဲ သူ့ကျောင်းသားတွေ။ 有事就找我 = ကိစ္စရှိရင် ငါ့ကို ရှာ။' },
      { hz: '给', at: '给我打电话', o: { py: 'gěi', my: '…ကို (…အတွက်)', pos: 'ဝိဘတ်' }, n: '给 + လူ + ကြိယာ: 给我打电话 = ငါ့ကို ဖုန်းဆက်။ (HSK 1 မှာ 给 = ပေးသည်)' },
      { hz: '让', o: { py: 'ràng', my: 'ခိုင်းသည်၊ …ခွင့်ပြုသည်', pos: 'ကြိယာ' }, n: '让 + လူ + ကြိယာ = …ကို …ခိုင်းတယ်။' },
      { hz: '接', star: true, o: { py: 'jiē', my: 'ကြိုသည်', pos: 'ကြိယာ' }, i: 'waving_hand' }
    ] },
    { track: '1-4', words: [
      { hz: '次', o: { py: 'cì', my: 'ကြိမ်၊ ခေါက်', pos: 'ရေတွက်ပုံ' }, n: '第一次 = ပထမအကြိမ်။' },
      { hz: '旅游', o: { py: 'lǚyóu', my: 'ခရီးသွားသည် (အလည်အပတ်)', pos: 'ကြိယာ' }, i: 'luggage', n: 'lǚ — ü အသံ (နှုတ်ခမ်းဝိုင်းပြီး “ယီ”)။' }
    ] },
    { track: '1-6', words: [
      { hz: '帮忙', o: { py: 'bāngmáng', my: 'ကူညီသည်', pos: 'ကြိယာ' }, i: 'handshake', n: 'ခွဲလို့ရတဲ့ စကားလုံး — 帮个忙、帮帮忙။' },
      { hz: '不好意思', o: { py: 'bù hǎoyìsi', my: 'အားနာပါတယ်၊ ဆောရီး', pos: 'စကားစု' }, n: '对不起 ထက် ပေါ့တယ် — သေးသေးလေး အားနာရင် သုံးတယ်။' },
      { hz: '已经', o: { py: 'yǐjīng', my: '…ပြီးပြီ (ရှိနှင့်ပြီ)', pos: 'ကြိယာဝိသေသန' }, n: '已经……了 တွဲသုံးလေ့ရှိ: 我已经到北京了။' },
      { hz: '那', at: '那我给他', o: { py: 'nà', my: 'ဒါဆိုရင်', pos: 'သမ္ဗန္ဓ' } }
    ] },
    { track: '1-8', words: [
      { hz: '介绍', o: { py: 'jièshào', my: 'မိတ်ဆက်သည်၊ ရှင်းပြသည်', pos: 'ကြိယာ' }, n: '给你介绍一下 = မိတ်ဆက်ပေးမယ်။' },
      { hz: '有时', o: { py: 'yǒushí', my: 'တစ်ခါတလေ', pos: 'ကြိယာဝိသေသန' } },
      { hz: '懂', o: { py: 'dǒng', my: 'နားလည်သည်', pos: 'ကြိယာ' }, i: 'lightbulb' },
      { hz: '意思', o: { py: 'yìsi', my: 'အဓိပ္ပာယ်၊ ဆိုလိုရင်း', pos: 'နာမ်' }, n: '思 ကို အသံပေါ့ (yìsi)။' }
    ], proper: [{ zh: '北京烤鸭', py: 'Běijīng Kǎoyā', my: 'ပေကျင်းဘဲကင်' }] }
  ],
  2: [
    { track: '2-2', words: [
      { hz: '公交车', o: { py: 'gōngjiāochē', my: 'ဘတ်စ်ကား', pos: 'နာမ်' }, i: 'directions_bus' },
      { hz: '但', o: { py: 'dàn', my: 'ဒါပေမယ့်', pos: 'သမ္ဗန္ဓ' } },
      { hz: '车站', o: { py: 'chēzhàn', my: 'ကားမှတ်တိုင်၊ ဘူတာ', pos: 'နာမ်' }, i: 'signpost' },
      { hz: '远', o: { py: 'yuǎn', my: 'ဝေးသော', pos: 'နာမဝိသေသန' }, n: '离……远 = …နဲ့ ဝေးတယ် (သင်ခန်းစာ ၉)။' },
      { hz: '打车', o: { py: 'dǎchē', my: 'တက္ကစီ ငှားစီးသည်', pos: 'ကြိယာ' }, i: 'local_taxi' },
      { hz: '还是', o: { py: 'háishi', my: '…ပဲ …တာ ကောင်းမယ်', pos: 'ကြိယာဝိသေသန' }, n: '还是……吧 = ရွေးချယ်တာ/အကြံပေးတာ။' }
    ], proper: [{ zh: '北京大学', py: 'Běijīng Dàxué', my: 'ပေကျင်းတက္ကသိုလ် (北大 Běidà)' }] },
    { track: '2-4', words: [
      { hz: '啊', o: { py: 'a', my: '(အာမေဍိတ်) …ပဲ/…ပေါ့', pos: 'ပစ္စည်း' }, n: 'စာကြောင်းဆုံးမှာ အံ့သြတာ၊ သဘောတူတာ — 人真多啊!、是啊。' },
      { hz: '万', o: { py: 'wàn', my: 'သောင်း (၁၀,၀၀၀)', pos: 'ဂဏန်း' }, n: '四万 = ၄၀,၀၀၀။ တရုတ်က 万 နဲ့ ရေတွက်တယ် — 十万 = တစ်သိန်း။' },
      { hz: '名', o: { py: 'míng', my: 'ယောက် (လူ ရေတွက်ပုံ)', pos: 'ရေတွက်ပုံ' }, n: '个 ထက် ပိုတရားဝင်တယ်: 四万多名学生။' },
      { hz: '网上', o: { py: 'wǎngshang', my: 'အင်တာနက်ပေါ်၊ အွန်လိုင်း', pos: 'နာမ်' }, i: 'language' },
      { hz: '外国', o: { py: 'wàiguó', my: 'နိုင်ငံခြား', pos: 'နာမ်' }, i: 'public' },
      { hz: '间', o: { py: 'jiān', my: 'ခန်း (အခန်း ရေတွက်ပုံ)', pos: 'ရေတွက်ပုံ' }, n: '一间教室 = စာသင်ခန်း တစ်ခန်း။' },
      { hz: '教室', o: { py: 'jiàoshì', my: 'စာသင်ခန်း', pos: 'နာမ်' }, i: 'meeting_room' }
    ] },
    { track: '2-6', words: [
      { hz: '票', o: { py: 'piào', my: 'လက်မှတ်', pos: 'နာမ်' }, i: 'confirmation_number', n: '电影票 = ရုပ်ရှင်လက်မှတ်၊ 车票 = ကားလက်မှတ်။' },
      { hz: '别', o: { py: 'bié', my: 'မ…နဲ့', pos: 'ကြိယာဝိသေသန' }, n: '别……了 = မ…တော့နဲ့။ 不要 နဲ့ အဓိပ္ပာယ်တူ။' }
    ] },
    { track: '2-8', words: [
      { hz: '过来', o: { py: 'guòlái', my: 'ဒီဘက် လာသည်', pos: 'ကြိယာ' }, n: 'ပြောသူဆီ ဦးတည်လာတာ။' }
    ] }
  ],
  3: [
    { track: '3-2', words: [
      { hz: '回来', o: { py: 'huílái', my: 'ပြန်လာသည်', pos: 'ကြိယာ' }, i: 'home' },
      { hz: '这么', o: { py: 'zhème', my: 'ဒီလောက်', pos: 'နာမ်စား' }, n: '这么晚 = ဒီလောက် နောက်ကျ။' },
      { hz: '完', o: { py: 'wán', my: 'ပြီးဆုံးသည်', pos: 'ကြိယာ' }, n: 'ကြိယာ + 完 = …လို့ ပြီး: 做完、吃完။' }
    ] },
    { track: '3-4', words: [
      { hz: '一起', o: { py: 'yìqǐ', my: 'အတူတူ', pos: 'ကြိယာဝိသေသန' }, i: 'group', n: '一 + tone 3 → yì။' },
      { hz: '出去', o: { py: 'chūqù', my: 'အပြင်ထွက်သည်', pos: 'ကြိယာ' }, i: 'logout' }
    ] },
    { track: '3-6', words: [
      { hz: '洗', o: { py: 'xǐ', my: 'ဆေးသည်၊ လျှော်သည်', pos: 'ကြိယာ' }, i: 'wash' },
      { hz: '自己', o: { py: 'zìjǐ', my: 'ကိုယ်တိုင်', pos: 'နာမ်စား' }, n: 'z — လျှာကို သွားနောက်မှာ ထောက် (zh နဲ့ မရောနဲ့)။' },
      { hz: '拿', o: { py: 'ná', my: 'ယူသည်၊ ကိုင်သည်', pos: 'ကြိယာ' }, i: 'back_hand' },
      { hz: '手', o: { py: 'shǒu', my: 'လက်', pos: 'နာမ်' }, i: 'pan_tool' },
      { hz: '为什么', o: { py: 'wèi shénme', my: 'ဘာကြောင့်', pos: 'စကားစု' }, n: '为 ကို wèi (tone 4) လို့ ဖတ်တယ်။' },
      { hz: '不错', o: { py: 'búcuò', my: 'မဆိုးဘူး၊ ကောင်းတယ်', pos: 'နာမဝိသေသန' }, n: '不 + tone 4 → bú။' }
    ] },
    { track: '3-8', words: [
      { hz: '送', o: { py: 'sòng', my: 'လိုက်ပို့သည်၊ လက်ဆောင်ပေးသည်', pos: 'ကြိယာ' }, n: 'ဒီမှာ “ကလေးကို ကျောင်းလိုက်ပို့” — 送孩子去学校။' },
      { hz: '回去', o: { py: 'huíqù', my: 'ပြန်သွားသည်', pos: 'ကြိယာ' }, n: '回来 (ပြောသူဆီ ပြန်လာ) ↔ 回去 (ဟိုဘက် ပြန်သွား)။' },
      { hz: '每', o: { py: 'měi', my: 'တိုင်း', pos: 'နာမ်စား' }, n: '每天都…… = နေ့တိုင်း… (每 နဲ့ 都 တွဲလေ့ရှိ)။' },
      { hz: '累', o: { py: 'lèi', my: 'ပင်ပန်းသော', pos: 'နာမဝိသေသန' }, i: 'bedtime' }
    ] }
  ]
};

/* short English glosses (for the “meaning in English” setting and search) */
window.HSK2_EN = {
  就: 'exactly; then', 给: 'to; for', 让: 'let; ask (sb to do)', 接: 'pick up; meet', 次: 'time (occurrence)', 旅游: 'travel', 帮忙: 'help', 不好意思: 'sorry; excuse me',
  已经: 'already', 那: 'then; in that case', 介绍: 'introduce', 有时: 'sometimes', 懂: 'understand', 意思: 'meaning',
  公交车: 'bus', 但: 'but', 车站: 'stop; station', 远: 'far', 打车: 'take a taxi', 还是: 'had better', 啊: '(particle of exclamation)', 万: 'ten thousand',
  名: '(measure word for people)', 网上: 'online', 外国: 'foreign country', 间: '(measure word for rooms)', 教室: 'classroom', 票: 'ticket', 别: "don't", 过来: 'come over',
  回来: 'come back', 这么: 'so; this', 完: 'finish', 一起: 'together', 出去: 'go out', 洗: 'wash', 自己: 'oneself', 拿: 'take; hold', 手: 'hand',
  为什么: 'why', 不错: 'not bad; pretty good', 送: 'take (sb somewhere); give', 回去: 'go back', 每: 'every', 累: 'tired'
};

/* ---------- Lessons 4–6 ---------- */
window.HSK2_PEOPLE.lyy = { zh: '刘爷爷', py: 'Liú yéye' };


Object.assign(window.HSK2_VOCAB, {
  4: [
    { track: '4-2', words: [
      { hz: '过', at: '来过', o: { py: 'guo', my: '…ဖူးသည် (အတိတ် အတွေ့အကြုံ)', pos: 'ပစ္စည်း' }, n: 'ကြိယာနောက်မှာ ကပ်ပြီး အသံပေါ့ (guo) ဖတ်တယ်: 来过、吃过။ အငြင်း: 没 + ကြိယာ + 过။' },
      { hz: '商场', o: { py: 'shāngchǎng', my: 'ကုန်တိုက်', pos: 'နာမ်' }, i: 'storefront', n: 'sh — လျှာဖျားကို နောက်နည်းနည်း ကော့ (s နဲ့ မရောနဲ့)။' },
      { hz: '进去', o: { py: 'jìnqù', my: '(အထဲ) ဝင်သွားသည်', pos: 'ကြိယာ' }, i: 'login' },
      { hz: '条', at: '买条', o: { py: 'tiáo', my: 'ထည်/ကောင် (ရှည်မျောမျော ပစ္စည်း ရေတွက်ပုံ)', pos: 'ရေတွက်ပုံ' }, n: '一条裤子 (ဘောင်းဘီ)၊ 一条鱼 (ငါး)၊ 一条路 (လမ်း)။' },
      { hz: '裤子', o: { py: 'kùzi', my: 'ဘောင်းဘီ', pos: 'နာမ်' }, i: 'apparel' }
    ] },
    { track: '4-4', words: [
      { hz: '白色', o: { py: 'báisè', my: 'အဖြူရောင်', pos: 'နာမ်' }, i: 'circle' },
      { hz: '因为', o: { py: 'yīnwèi', my: '…ကြောင့်၊ …လို့', pos: 'သမ္ဗန္ဓ' }, n: '因为…，所以… — အကြောင်းရင်းကို အရင်ပြော။' },
      { hz: '试', star: true, at: '试试', o: { py: 'shì', my: 'စမ်းသည်၊ (ဝတ်) ကြည့်သည်', pos: 'ကြိယာ' }, n: '试试 = စမ်းကြည့်။ ဒီမှာ “ဝတ်ကြည့်” ဆိုတဲ့ အဓိပ္ပာယ်။' },
      { hz: '红色', o: { py: 'hóngsè', my: 'အနီရောင်', pos: 'နာမ်' }, i: 'favorite' },
      { hz: '所以', o: { py: 'suǒyǐ', my: 'ဒါကြောင့်', pos: 'သမ္ဗန္ဓ' }, n: '所 tone 3 + 以 tone 3 → suó yǐ လို့ ဖတ်တယ် (tone 3 နှစ်လုံးဆက်ရင် ရှေ့က tone 2)။' }
    ] },
    { track: '4-6', words: [
      { hz: '书包', o: { py: 'shūbāo', my: 'ကျောင်းလွယ်အိတ်', pos: 'နာမ်' }, i: 'backpack' },
      { hz: '过去', o: { py: 'guòqù', my: '(ဟိုဘက်) ကူးသွားသည်', pos: 'ကြိယာ' }, n: '过来 (ဒီဘက် လာ) ↔ 过去 (ဟိုဘက် သွား)။' },
      { hz: '绿色', o: { py: 'lǜsè', my: 'အစိမ်းရောင်', pos: 'နာမ်' }, i: 'eco', n: 'ü — “ယူ” ပြောတဲ့ နှုတ်ခမ်းပုံနဲ့ “အီ” ဖတ် (lù နဲ့ မရောနဲ့)။' },
      { hz: '黑色', o: { py: 'hēisè', my: 'အနက်ရောင်', pos: 'နာမ်' }, i: 'dark_mode' },
      { hz: '更', star: true, o: { py: 'gèng', my: 'ပို၍', pos: 'ကြိယာဝိသေသန' }, n: '更好看 = ပိုလှတယ်။ နှိုင်းယှဉ်ရာမှာ 很 အစား 更 သုံး။' }
    ] },
    { track: '4-8', words: [
      { hz: '颜色', o: { py: 'yánsè', my: 'အရောင်', pos: 'နာမ်' }, i: 'palette', n: '什么颜色？ = ဘာအရောင်လဲ။' }
    ] }
  ],
  5: [
    { track: '5-2', words: [
      { hz: '快', at: '快下来', o: { py: 'kuài', my: 'မြန်မြန်၊ မြန်သော', pos: 'ကြိယာဝိသေသန' }, n: '快 + ကြိယာ = မြန်မြန် …: 快下来、快进来။' },
      { hz: '下来', o: { py: 'xiàlái', my: 'ဆင်းလာသည်', pos: 'ကြိယာ' }, i: 'south' },
      { hz: '上来', o: { py: 'shànglái', my: 'တက်လာသည်', pos: 'ကြိယာ' }, i: 'north' },
      { hz: '上去', o: { py: 'shàngqù', my: 'တက်သွားသည်', pos: 'ကြိယာ' }, n: 'ပြောသူ အောက်မှာ ရှိရင် 上去၊ အပေါ်မှာ ရှိရင် 上来။' },
      { hz: '下面', o: { py: 'xiàmian', my: 'အောက်ဘက်', pos: 'နာမ်' }, n: '上面 (အပေါ်)၊ 下面 (အောက်)၊ 里面 (အထဲ)၊ 外面 (အပြင်)။' },
      { hz: '面', at: '下面', o: { py: 'miàn', my: '…ဘက် (နေရာပြ နောက်ဆက်)', pos: 'နောက်ဆက်' }, n: '上/下/里/外/前/后 + 面 = နေရာပြ နာမ်။' },
      { hz: '等', o: { py: 'děng', my: 'စောင့်သည်', pos: 'ကြိယာ' }, i: 'hourglass_top' },
      { hz: '一会儿', o: { py: 'yíhuìr', my: 'ခဏ၊ ခဏနေ', pos: 'ရေတွက်ပုံ' }, n: '“一” + tone 4 (会) → yí။ 一会儿就… = ခဏနေ (ချက်ချင်း)…။' },
      { hz: '下去', o: { py: 'xiàqù', my: 'ဆင်းသွားသည်', pos: 'ကြိယာ' } }
    ] },
    { track: '5-4', words: [
      { hz: '进来', o: { py: 'jìnlái', my: '(အထဲ) ဝင်လာသည်', pos: 'ကြိယာ' }, i: 'door_open' },
      { hz: '爷爷', o: { py: 'yéye', my: 'အဘိုး', pos: 'နာမ်' }, i: 'elderly', n: 'အဖေ့ဘက်က အဘိုး။ အသက်ကြီးသူကို “姓 + 爷爷” လို့လည်း ခေါ်တယ် (刘爷爷)။' },
      { hz: '奶奶', o: { py: 'nǎinai', my: 'အဘွား', pos: 'နာမ်' }, i: 'elderly_woman' },
      { hz: '礼物', star: true, o: { py: 'lǐwù', my: 'လက်ဆောင်', pos: 'နာမ်' }, i: 'redeem' },
      { hz: '准备', o: { py: 'zhǔnbèi', my: 'ပြင်ဆင်သည်', pos: 'ကြိယာ' }, n: 'zh — လျှာဖျား ကော့ (z နဲ့ မရောနဲ့)။' }
    ] },
    { track: '5-6', words: [
      { hz: '奶茶', o: { py: 'nǎichá', my: 'နို့လက်ဖက်ရည် (ပုလဲ)', pos: 'နာမ်' }, i: 'local_cafe' },
      { hz: '跟', at: '跟我', o: { py: 'gēn', my: '…နဲ့၊ နောက်က လိုက်သည်', pos: 'ဝိဘတ်' }, n: '跟我去 = ငါနဲ့ (ငါ့နောက် လိုက်ပြီး) သွား။' }
    ] },
    { track: '5-8', words: [
      { hz: '走', o: { py: 'zǒu', my: 'လမ်းလျှောက်သည်၊ သွားသည်', pos: 'ကြိယာ' }, i: 'directions_walk' },
      { hz: '酒店', o: { py: 'jiǔdiàn', my: 'ဟိုတယ်', pos: 'နာမ်' }, i: 'hotel', n: '酒 (အရက်) ပါပေမယ့် “ဟိုတယ်” လို့ အဓိပ္ပာယ်ရတယ်။' }
    ] }
  ],
  6: [
    { track: '6-2', words: [
      { hz: '生日', o: { py: 'shēngrì', my: 'မွေးနေ့', pos: 'နာမ်' }, i: 'cake' },
      { hz: '忘', o: { py: 'wàng', my: 'မေ့သည်', pos: 'ကြိယာ' }, n: '别忘了 = မမေ့နဲ့နော်။' },
      { hz: '画', o: { py: 'huà', my: 'ပုံဆွဲသည်၊ ပုံ', pos: 'ကြိယာ' }, i: 'brush', n: '画画 = ပုံဆွဲ (ပထမ 画 ကြိယာ၊ ဒုတိယ 画 နာမ်)။' },
      { hz: '画笔', star: true, o: { py: 'huàbǐ', my: 'ရောင်စုံခဲတံ၊ ပန်းချီစုတ်တံ', pos: 'နာမ်' }, i: 'stylus' },
      { hz: '蛋糕', star: true, o: { py: 'dàngāo', my: 'ကိတ်မုန့်', pos: 'နာမ်' }, i: 'cake' }
    ] },
    { track: '6-4', words: [
      { hz: '快乐', o: { py: 'kuàilè', my: 'ပျော်ရွှင်သော', pos: 'နာမဝိသေသန' }, i: 'sentiment_very_satisfied', n: '生日快乐！ = မွေးနေ့ ပျော်ရွှင်ပါစေ!' },
      { hz: '打开', o: { py: 'dǎkāi', my: 'ဖွင့်သည်', pos: 'ကြိယာ' }, i: 'package_2' }
    ] },
    { track: '6-6', words: [
      { hz: '长', at: '长长', o: { py: 'cháng', my: 'ရှည်သော', pos: 'နာမဝိသေသန' }, n: '多音字: cháng (ရှည်) ↔ zhǎng (ကြီးထွား၊ 长大)။ ဒီမှာ cháng။' },
      { hz: '鱼', o: { py: 'yú', my: 'ငါး', pos: 'နာမ်' }, i: 'set_meal', n: 'yu = ü အသံ (“ယူ” နှုတ်ခမ်းနဲ့ “အီ”)။' },
      { hz: '肉', o: { py: 'ròu', my: 'အသား', pos: 'နာမ်' }, i: 'kebab_dining' },
      { hz: '过', at: '过生日', o: { py: 'guò', my: '(နေ့ထူးနေ့မြတ်) ကျင်းပသည်၊ ဖြတ်သန်းသည်', pos: 'ကြိယာ' }, n: '过生日 = မွေးနေ့ ကျင်းပ။ L4 ရဲ့ 过 (guo၊ …ဖူး) နဲ့ မတူဘူး — ဒီမှာ tone 4 guò။' },
      { hz: '地', at: '兴地', o: { py: 'de', my: '…စွာ (ကြိယာရှေ့ ဝိဘတ်)', pos: 'ပစ္စည်း' }, n: '多音字: de (…စွာ) ↔ dì (မြေ၊ 地铁)။ 的/地/得 သုံးလုံးလုံး de လို့ ဖတ်တယ်။' }
    ] },
    { track: '6-8', words: [
      { hz: '床', o: { py: 'chuáng', my: 'ကုတင်', pos: 'နာမ်' }, i: 'bed', n: '上床 = အိပ်ရာဝင်။' },
      { hz: '舒服', o: { py: 'shūfu', my: 'သက်တောင့်သက်သာ ရှိသော', pos: 'နာမဝိသေသန' }, n: 'AABB: 舒舒服服 (shūshūfúfú)။' }
    ] }
  ]
});

Object.assign(window.HSK2_EN, {
  过: 'particle of experience; spend (a day)', 商场: 'shopping mall', 进去: 'go in', 条: '(measure word for long things)', 裤子: 'trousers',
  白色: 'white', 因为: 'because', 试: 'try', 红色: 'red', 所以: 'so; therefore', 书包: 'schoolbag', 过去: 'go over', 绿色: 'green', 黑色: 'black', 更: 'even more', 颜色: 'colour',
  快: 'quickly; fast', 下来: 'come down', 上来: 'come up', 上去: 'go up', 下面: 'below; downstairs', 面: '(suffix of location)', 等: 'wait', 一会儿: 'a moment', 下去: 'go down',
  进来: 'come in', 爷爷: 'grandpa', 奶奶: 'grandma', 礼物: 'gift', 准备: 'prepare', 奶茶: 'milk tea', 跟: 'with; follow', 走: 'walk', 酒店: 'hotel',
  生日: 'birthday', 忘: 'forget', 画: 'draw; painting', 画笔: 'colour pen', 蛋糕: 'cake', 快乐: 'happy', 打开: 'open', 长: 'long', 鱼: 'fish', 肉: 'meat', 地: '(structural particle)', 床: 'bed', 舒服: 'comfortable'
});

Object.assign(window.HSK2_VOCAB, {
  7: [
    { track: '7-2', words: [
      { hz: '从', o: { py: 'cóng', my: '…ကနေ', pos: 'ဝိဘတ်' }, n: '从北京回来 = ပေကျင်းကနေ ပြန်လာ။ c — “ts” လေထွက် (ch နဲ့ မရောနဲ့)။' },
      { hz: '往', o: { py: 'wǎng', my: '…ဘက်ကို (ဦးတည်)', pos: 'ဝိဘတ်' }, n: '往外跑 = အပြင်ဘက်ကို ပြေး။' },
      { hz: '跑', o: { py: 'pǎo', my: 'ပြေးသည်', pos: 'ကြိယာ' }, i: 'directions_run' },
      { hz: '打', at: '打篮球', o: { py: 'dǎ', my: '(ဘော) ကစားသည်', pos: 'ကြိယာ' }, n: '打篮球 (ဘတ်စကက်ဘော)၊ 打车 (တက္ကစီ ငှား)၊ 打电话 (ဖုန်းဆက်) — 打 က အဓိပ္ပာယ် များတယ်။' },
      { hz: '篮球', o: { py: 'lánqiú', my: 'ဘတ်စကက်ဘော', pos: 'နာမ်' }, i: 'sports_basketball' }
    ] },
    { track: '7-4', words: [
      { hz: '运动', o: { py: 'yùndòng', my: 'အားကစား၊ လေ့ကျင့်ခန်း လုပ်သည်', pos: 'နာမ်' }, i: 'fitness_center', n: 'ü: yùn — “ယွင်” နီးပါး။' },
      { hz: '踢', o: { py: 'tī', my: 'ကန်သည်', pos: 'ကြိယာ' }, n: '踢足球 = ဘောလုံးကန်။ ဘောလုံးကို 打 မသုံးဘူး။' },
      { hz: '足球', o: { py: 'zúqiú', my: 'ဘောလုံး (ကန်ဘော)', pos: 'နာမ်' }, i: 'sports_soccer' },
      { hz: '球', at: '踢球', o: { py: 'qiú', my: 'ဘော', pos: 'နာမ်' }, i: 'sports_baseball' },
      { hz: '得', at: '踢得', o: { py: 'de', my: '(ကြိယာ နောက် အခြေအနေ ပြ ဝိဘတ်)', pos: 'ပစ္စည်း' }, n: '多音字: de (跑得快) ↔ dé (得到 ရရှိ) ↔ děi (ရမယ်)။ ဒီမှာ de။' }
    ] },
    { track: '7-6', words: [
      { hz: '跑步', o: { py: 'pǎobù', my: 'အပြေး လေ့ကျင့်သည်', pos: 'ကြိယာ' }, i: 'directions_run', n: '跑步 က ခွဲလို့ရတဲ့ စကားလုံး: 跑步跑得快။' },
      { hz: '游泳', o: { py: 'yóuyǒng', my: 'ရေကူးသည်', pos: 'ကြိယာ' }, i: 'pool' },
      { hz: '游', at: '游得', o: { py: 'yóu', my: 'ကူးသည် (ရေ)', pos: 'ကြိယာ' } }
    ] },
    { track: '7-8', words: [
      { hz: '爱好', o: { py: 'àihào', my: 'ဝါသနာ', pos: 'နာမ်' }, i: 'interests' },
      { hz: '开始', o: { py: 'kāishǐ', my: 'စတင်သည်', pos: 'ကြိယာ' }, i: 'play_arrow', n: '从…开始 = …ကတည်းက စပြီး။' }
    ] }
  ],
  8: [
    { track: '8-2', words: [
      { hz: '手表', o: { py: 'shǒubiǎo', my: 'လက်ပတ်နာရီ', pos: 'နာမ်' }, i: 'watch', n: '一块手表 — နာရီကို 块 နဲ့ ရေတွက်။' },
      { hz: '左边', o: { py: 'zuǒbian', my: 'ဘယ်ဘက်', pos: 'နာမ်' }, i: 'west' },
      { hz: '左', at: '左边', o: { py: 'zuǒ', my: 'ဘယ်', pos: 'နာမ်' } },
      { hz: '比', o: { py: 'bǐ', my: '…ထက်', pos: 'ဝိဘတ်' }, n: 'A 比 B + နာမဝိသေသန = A က B ထက် …။' },
      { hz: '右边', o: { py: 'yòubian', my: 'ညာဘက်', pos: 'နာမ်' }, i: 'east' },
      { hz: '右', at: '右边', o: { py: 'yòu', my: 'ညာ', pos: 'နာမ်' } }
    ] },
    { track: '8-4', words: [
      { hz: '记得', o: { py: 'jìde', my: 'မှတ်မိသည်', pos: 'ကြိယာ' }, n: '记得 ↔ 忘 (မေ့)။' },
      { hz: '爱情片', star: true, o: { py: 'àiqíngpiàn', my: 'အချစ်ဇာတ်ကား', pos: 'နာမ်' }, i: 'movie' },
      { hz: '有意思', o: { py: 'yǒu yìsi', my: 'စိတ်ဝင်စားဖို့ ကောင်းသော', pos: 'နာမဝိသေသန' }, n: '没意思 = ပျင်းစရာ။ 有 tone 3 + 意 → yǒu yìsi။' }
    ] },
    { track: '8-6', words: [
      { hz: '点', at: '点这么多菜', o: { py: 'diǎn', my: '(ဟင်း) မှာသည်', pos: 'ကြိယာ' }, n: '点菜 = ဟင်းမှာ။ 一点儿 (နည်းနည်း)၊ 八点 (နာရီ) နဲ့ အဓိပ္ပာယ် မတူ။' },
      { hz: '虽然', o: { py: 'suīrán', my: '…ပေမယ့်', pos: 'သမ္ဗန္ဓ' } },
      { hz: '但是', o: { py: 'dànshì', my: 'ဒါပေမယ့်', pos: 'သမ္ဗန္ဓ' } },
      { hz: '花', at: '花了', o: { py: 'huā', my: '(ပိုက်ဆံ/အချိန်) သုံးသည်', pos: 'ကြိယာ' }, n: '花 = ပန်း (နာမ်) လည်း ဖြစ်တယ်။ ဒီမှာ 花钱 = ပိုက်ဆံ သုံး။' }
    ] },
    { track: '8-8', words: [
      { hz: '妻子', o: { py: 'qīzi', my: 'ဇနီး', pos: 'နာမ်' } },
      { hz: '丈夫', o: { py: 'zhàngfu', my: 'ခင်ပွန်း', pos: 'နာမ်' } },
      { hz: '饭馆', o: { py: 'fànguǎn', my: 'စားသောက်ဆိုင်', pos: 'နာမ်' }, i: 'restaurant' }
    ] }
  ],
  9: [
    { track: '9-2', words: [
      { hz: '坏', o: { py: 'huài', my: 'ပျက်စီးသော၊ ဆိုးသော', pos: 'နာမဝိသေသန' }, n: '裤子坏了 = ဘောင်းဘီ ပေါက်/ပျက်သွားပြီ။' },
      { hz: '旁边', o: { py: 'pángbiān', my: 'ဘေး', pos: 'နာမ်' } },
      { hz: '男孩儿', o: { py: 'nánháir', my: 'ကောင်လေး', pos: 'နာမ်' }, i: 'boy', n: '女孩儿 = ကောင်မလေး။' },
      { hz: '这样', o: { py: 'zhèyàng', my: 'ဒီလို', pos: 'နာမ်စား' } },
      { hz: '个子', o: { py: 'gèzi', my: 'အရပ်', pos: 'နာမ်' }, i: 'height', n: '个子很高 = အရပ်ရှည်တယ်။' },
      { hz: '那么', at: '那么高', o: { py: 'nàme', my: 'အဲ့လောက်', pos: 'နာမ်စား' } },
      { hz: '高', o: { py: 'gāo', my: 'မြင့်သော', pos: 'နာမဝိသေသန' } }
    ] },
    { track: '9-4', words: [
      { hz: '门口', o: { py: 'ménkǒu', my: 'ဝင်ပေါက်', pos: 'နာမ်' }, i: 'door_front' },
      { hz: '咖啡', o: { py: 'kāfēi', my: 'ကော်ဖီ', pos: 'နာမ်' }, i: 'coffee' },
      { hz: '离', o: { py: 'lí', my: '…ကနေ (အကွာအဝေး)', pos: 'ကြိယာ' }, n: 'A 离 B 远/近 = A က B ကနေ ဝေး/နီး။' }
    ] },
    { track: '9-6', words: [
      { hz: '近', o: { py: 'jìn', my: 'နီးသော', pos: 'နာမဝိသေသန' }, n: '近 ↔ 远 (ဝေး)။' },
      { hz: '走路', o: { py: 'zǒulù', my: 'လမ်းလျှောက်သည်', pos: 'ကြိယာ' }, i: 'directions_walk' }
    ] },
    { track: '9-8', words: [
      { hz: '周', at: '这周', o: { py: 'zhōu', my: 'အပတ်', pos: 'နာမ်' }, i: 'date_range', n: '这周 = ဒီအပတ်၊ 周末 = စနေ တနင်္ဂနွေ။' }
    ] }
  ]
});

Object.assign(window.HSK2_EN, {
  从: 'from', 往: 'towards', 跑: 'run', 打: 'play (ball games)', 篮球: 'basketball', 运动: 'sports; exercise', 踢: 'kick', 足球: 'football', 球: 'ball', 得: '(complement particle)',
  跑步: 'run; jog', 游泳: 'swim', 游: 'swim', 爱好: 'hobby', 开始: 'start',
  手表: 'watch', 左边: 'left side', 左: 'left', 比: 'than', 右边: 'right side', 右: 'right', 记得: 'remember', 爱情片: 'romantic movie', 有意思: 'interesting',
  点: 'order (food)', 虽然: 'although', 但是: 'but', 花: 'spend', 妻子: 'wife', 丈夫: 'husband', 饭馆: 'restaurant',
  坏: 'bad; broken', 旁边: 'side; next to', 男孩儿: 'boy', 这样: 'like this', 个子: 'height', 那么: 'so; like that', 高: 'tall; high', 门口: 'doorway', 咖啡: 'coffee', 离: 'be away from', 近: 'near', 走路: 'walk', 周: 'week'
});

Object.assign(window.HSK2_VOCAB, {
  10: [
    { track: '10-2', words: [
      { hz: '开学', o: { py: 'kāixué', my: 'ကျောင်းဖွင့်သည်', pos: 'ကြိယာ' }, i: 'school' },
      { hz: '门', o: { py: 'mén', my: 'တံခါး', pos: 'နာမ်' }, i: 'door_front' },
      { hz: '后面', o: { py: 'hòumiàn', my: 'နောက်ဘက်', pos: 'နာမ်' } },
      { hz: '笔', o: { py: 'bǐ', my: 'ဘောပင်၊ ခဲတံ', pos: 'နာမ်' }, i: 'edit' },
      { hz: '帮', o: { py: 'bāng', my: 'ကူညီသည်', pos: 'ကြိယာ' }, i: 'volunteer_activism', n: '帮 + လူ + ကြိယာ = …ကို …ပေး: 帮你准备။' }
    ] },
    { track: '10-4', words: [
      { hz: '考试', o: { py: 'kǎoshì', my: 'စာမေးပွဲ (ဖြေသည်)', pos: 'ကြိယာ' }, i: 'quiz' },
      { hz: '词', at: '这些词', o: { py: 'cí', my: 'စကားလုံး', pos: 'နာမ်' }, n: 'c — “ts” လေထွက်။' },
      { hz: '本子', o: { py: 'běnzi', my: 'မှတ်စုစာအုပ်', pos: 'နာမ်' }, i: 'book' },
      { hz: '错', at: '做错', o: { py: 'cuò', my: 'မှားသော', pos: 'နာမဝိသေသန' }, n: 'ကြိယာ + 错 = …မှား: 做错、写错။' },
      { hz: '题', o: { py: 'tí', my: 'မေးခွန်း၊ ပုစ္ဆာ', pos: 'နာမ်' } },
      { hz: '还是', at: '考试还是', o: { py: 'háishi', my: '…လား (ရွေးခိုင်း)', pos: 'သမ္ဗန္ဓ' }, n: 'A 还是 B？ = A လား B လား။ L2 ရဲ့ 还是…吧 (…ပဲ လုပ်ရအောင်) နဲ့ မတူ။' }
    ] },
    { track: '10-6', words: [
      { hz: '考', at: '考得', o: { py: 'kǎo', my: '(စာမေးပွဲ) ဖြေသည်', pos: 'ကြိယာ' } },
      { hz: '快要', o: { py: 'kuàiyào', my: '…တော့မယ်', pos: 'ကြိယာဝိသေသန' }, n: '快要…了 = မကြာခင် …တော့မယ်။' }
    ] },
    { track: '10-8', words: [
      { hz: '笑', o: { py: 'xiào', my: 'ရယ်သည်၊ ပြုံးသည်', pos: 'ကြိယာ' }, i: 'mood' }
    ] }
  ],
  11: [
    { track: '11-2', words: [
      { hz: '头', o: { py: 'tóu', my: 'ခေါင်း', pos: 'နာမ်' }, i: 'face' },
      { hz: '疼', o: { py: 'téng', my: 'နာကျင်သော၊ ကိုက်သော', pos: 'နာမဝိသေသန' }, n: '头疼 = ခေါင်းကိုက်။' },
      { hz: '经常', o: { py: 'jīngcháng', my: 'ခဏခဏ', pos: 'ကြိယာဝိသေသန' } },
      { hz: '动', o: { py: 'dòng', my: 'လှုပ်သည်', pos: 'ကြိယာ' } },
      { hz: '着', at: '坐着', o: { py: 'zhe', my: '…နေ/…ထား (ဆက်ဖြစ်နေ)', pos: 'ပစ္စည်း' }, n: '多音字: zhe (坐着) ↔ zháo (睡着 အိပ်ပျော်)။ ဒီမှာ zhe။' }
    ] },
    { track: '11-4', words: [
      { hz: '路上', o: { py: 'lùshang', my: 'လမ်းပေါ်မှာ', pos: 'နာမ်' }, i: 'add_road' },
      { hz: '慢', o: { py: 'màn', my: 'နှေးသော', pos: 'နာမဝိသေသန' }, i: 'slow_motion_video', n: '慢 ↔ 快။' }
    ] },
    { track: '11-6', words: [
      { hz: '进', at: '请进', o: { py: 'jìn', my: 'ဝင်သည်', pos: 'ကြိယာ' }, n: '请进 = ဝင်ပါ။' },
      { hz: '药', o: { py: 'yào', my: 'ဆေး', pos: 'နာမ်' }, i: 'medication' },
      { hz: '身体', o: { py: 'shēntǐ', my: 'ကိုယ်ခန္ဓာ၊ ကျန်းမာရေး', pos: 'နာမ်' }, i: 'accessibility_new' },
      { hz: '时', at: '舒服时', o: { py: 'shí', my: '…တဲ့အချိန်', pos: 'နာမ်' }, n: '…时 = …的时候။' },
      { hz: '最', o: { py: 'zuì', my: 'အ…ဆုံး', pos: 'ကြိယာဝိသေသန' } }
    ] },
    { track: '11-8', words: [
      { hz: '药店', o: { py: 'yàodiàn', my: 'ဆေးဆိုင်', pos: 'နာမ်' }, i: 'local_pharmacy' }
    ] }
  ],
  12: [
    { track: '12-2', words: [
      { hz: '事情', o: { py: 'shìqing', my: 'ကိစ္စ', pos: 'နာမ်' } },
      { hz: '晴', o: { py: 'qíng', my: 'နေသာသော', pos: 'နာမဝိသေသန' }, i: 'sunny', n: '晴天 = နေသာတဲ့နေ့။' },
      { hz: '正', at: '正下着', o: { py: 'zhèng', my: '…နေတုန်း', pos: 'ကြိယာဝိသေသန' }, n: '正 + ကြိယာ (+着) + 呢 = …နေတုန်း။' }
    ] },
    { track: '12-4', words: [
      { hz: '外面', o: { py: 'wàimiàn', my: 'အပြင်ဘက်', pos: 'နာမ်' } },
      { hz: '阴', o: { py: 'yīn', my: 'မိုးအုံ့သော', pos: 'နာမဝိသေသန' }, i: 'cloud' }
    ] },
    { track: '12-6', words: [
      { hz: '从小', o: { py: 'cóngxiǎo', my: 'ငယ်ငယ်ကတည်းက', pos: 'ကြိယာဝိသေသန' } },
      { hz: '地铁', o: { py: 'dìtiě', my: 'မြေအောက်ရထား', pos: 'နာမ်' }, i: 'subway', n: '地 ကို ဒီမှာ dì လို့ ဖတ် (地 de နဲ့ မတူ)။' },
      { hz: '楼', o: { py: 'lóu', my: 'အဆောက်အအုံ၊ ထပ်', pos: 'နာမ်' }, i: 'apartment', n: '楼下 = အောက်ထပ်/အဆောက်အအုံ အောက်။' }
    ] },
    { track: '12-8', words: [
      { hz: '站', at: '两站', o: { py: 'zhàn', my: 'ဘူတာ၊ မှတ်တိုင်', pos: 'နာမ်' }, n: '坐两站地铁 = မြေအောက်ရထား နှစ်ဘူတာ စီး။' },
      { hz: '小时候', o: { py: 'xiǎoshíhou', my: 'ငယ်ငယ်တုန်းက', pos: 'နာမ်' } },
      { hz: '好', at: '好高兴', o: { py: 'hǎo', my: 'အရမ်း (ကြိယာဝိသေသန)', pos: 'ကြိယာဝိသေသန' }, n: '好 + နာမဝိသေသန = အရမ်း …: 好高兴、好高。' }
    ] }
  ]
});

Object.assign(window.HSK2_EN, {
  开学: 'school starts', 门: 'door', 后面: 'back; behind', 笔: 'pen', 帮: 'help', 考试: 'exam; take an exam', 词: 'word', 本子: 'notebook', 错: 'wrong', 题: 'question', 还是: 'had better; or', 考: 'take an exam', 快要: 'about to', 笑: 'laugh; smile',
  头: 'head', 疼: 'hurt; ache', 经常: 'often', 动: 'move', 着: '(continuous particle)', 路上: 'on the road', 慢: 'slow', 进: 'enter', 药: 'medicine', 身体: 'body; health', 时: 'time; when', 最: 'most', 药店: 'pharmacy',
  事情: 'matter', 晴: 'sunny', 正: 'in the middle of', 外面: 'outside', 阴: 'cloudy', 从小: 'since childhood', 地铁: 'subway', 楼: 'building', 站: 'stop; station', 小时候: 'childhood', 好: 'very; good'
});

Object.assign(window.HSK2_VOCAB, {
  13: [
    { track: '13-2', words: [
      { hz: '新年', star: true, o: { py: 'xīnnián', my: 'နှစ်သစ်', pos: 'နာမ်' }, i: 'celebration', n: '新年快乐！ = နှစ်သစ် ပျော်ရွှင်ပါစေ!' },
      { hz: '教', o: { py: 'jiāo', my: 'သင်ပေးသည်', pos: 'ကြိယာ' }, i: 'school', n: '多音字: jiāo (教 + လူ + ဘာသာ၊ 教我们中文) ↔ jiào (教室)။' },
      { hz: '花', at: '送给她花', o: { py: 'huā', my: 'ပန်း', pos: 'နာမ်' }, i: 'local_florist', n: 'L8 မှာ 花 = (ပိုက်ဆံ) သုံး (ကြိယာ)။ ဒီမှာ နာမ် “ပန်း”။' },
      { hz: '希望', o: { py: 'xīwàng', my: 'မျှော်လင့်သည်', pos: 'ကြိယာ' } }
    ] },
    { track: '13-4', words: [
      { hz: '上面', o: { py: 'shàngmiàn', my: 'အပေါ်မျက်နှာပြင်', pos: 'နာမ်' } },
      { hz: '洗手间', o: { py: 'xǐshǒujiān', my: 'အိမ်သာ၊ ရေချိုးခန်း', pos: 'နာမ်' }, i: 'wc' },
      { hz: '里面', o: { py: 'lǐmiàn', my: 'အထဲ', pos: 'နာမ်' } },
      { hz: '笔', at: '一笔', o: { py: 'bǐ', my: 'ချက် (စာလုံး စုတ်ချက်)', pos: 'ရေတွက်ပုံ' }, n: 'L10 မှာ 笔 = ဘောပင် (နာမ်)။ ဒီမှာ စုတ်ချက် ရေတွက်ပုံ: 多一笔။' }
    ] },
    { track: '13-6', words: [
      { hz: '可能', o: { py: 'kěnéng', my: '…ဖြစ်နိုင်သည်', pos: 'ကြိယာ' } },
      { hz: '上网', o: { py: 'shàngwǎng', my: 'အင်တာနက် သုံးသည်', pos: 'ကြိယာ' }, i: 'wifi' },
      { hz: '那样', o: { py: 'nàyàng', my: 'အဲ့လို', pos: 'နာမ်စား' } }
    ] },
    { track: '13-8', words: [
      { hz: '告诉', o: { py: 'gàosu', my: 'ပြောပြသည်', pos: 'ကြိယာ' }, n: '告诉 + လူ + အကြောင်းအရာ။' },
      { hz: '班', o: { py: 'bān', my: 'အတန်း', pos: 'နာမ်' }, i: 'groups' }
    ] }
  ],
  14: [
    { track: '14-2', words: [
      { hz: '站', at: '站着', o: { py: 'zhàn', my: 'ရပ်သည်', pos: 'ကြိယာ' }, n: 'L12 မှာ 站 = ဘူတာ (နာမ်)။ ဒီမှာ ကြိယာ “ရပ်”။' },
      { hz: '包', o: { py: 'bāo', my: 'အိတ်', pos: 'နာမ်' }, i: 'shopping_bag' }
    ] },
    { track: '14-4', words: [
      { hz: '过年', o: { py: 'guònián', my: '(တရုတ်) နှစ်သစ် ကူးသည်', pos: 'ကြိယာ' } },
      { hz: '没意思', o: { py: 'méi yìsi', my: 'ပျင်းစရာကောင်းသော', pos: 'နာမဝိသေသန' }, n: '有意思 ↔ 没意思။' },
      { hz: '位', o: { py: 'wèi', my: 'ဦး (လူကို ယဉ်ကျေးစွာ ရေတွက်)', pos: 'ရေတွက်ပုံ' }, n: '这位 = ဒီလူကြီးမင်း၊ 几位？ = ဘယ်နှစ်ယောက်လဲ (ဆိုင်မှာ)။' },
      { hz: '前面', o: { py: 'qiánmiàn', my: 'ရှေ့ဘက်', pos: 'နာမ်' } }
    ] },
    { track: '14-6', words: [
      { hz: '房子', star: true, o: { py: 'fángzi', my: 'အိမ်', pos: 'နာမ်' }, i: 'house' },
      { hz: '小孩儿', o: { py: 'xiǎoháir', my: 'ကလေး', pos: 'နာမ်' }, i: 'child_care' },
      { hz: '女孩儿', o: { py: 'nǚháir', my: 'ကောင်မလေး', pos: 'နာမ်' }, i: 'girl', n: 'nǚ — ü အသံ (nǔ နဲ့ မရောနဲ့)။' }
    ] },
    { track: '14-8', words: [
      { hz: '姓', o: { py: 'xìng', my: 'မျိုးရိုးအမည် …ဖြစ်သည်', pos: 'ကြိယာ' }, n: '我姓李 = ကျွန်တော့် မျိုးရိုးအမည် လီ။ 您贵姓？ = ယဉ်ကျေးစွာ မေး။' },
      { hz: '眼睛', o: { py: 'yǎnjing', my: 'မျက်လုံး', pos: 'နာမ်' }, i: 'visibility' },
      { hz: '跳舞', o: { py: 'tiàowǔ', my: 'ကသည်', pos: 'ကြိယာ' }, i: 'nightlife', n: '跳舞 ခွဲလို့ရ: 跳舞跳得不错။' }
    ] }
  ],
  15: [
    { track: '15-2', words: [
      { hz: '姓名', o: { py: 'xìngmíng', my: 'အမည် (မျိုးရိုး + နာမည်)', pos: 'နာမ်' }, i: 'badge' }
    ] },
    { track: '15-4', words: [
      { hz: '出国', o: { py: 'chūguó', my: 'နိုင်ငံခြား သွားသည်', pos: 'ကြိယာ' }, i: 'flight_takeoff' },
      { hz: '门票', o: { py: 'ménpiào', my: 'ဝင်ကြေး လက်မှတ်', pos: 'နာမ်' }, i: 'confirmation_number' },
      { hz: '高中', o: { py: 'gāozhōng', my: 'အထက်တန်းကျောင်း', pos: 'နာမ်' } },
      { hz: '出门', o: { py: 'chūmén', my: 'အိမ်က ထွက်သည်၊ ခရီးထွက်သည်', pos: 'ကြိယာ' } },
      { hz: '路', at: '条路', o: { py: 'lù', my: 'လမ်း', pos: 'နာမ်' }, i: 'route', n: '多个朋友多条路 = သူငယ်ချင်း များရင် လမ်း များတယ် (စကားပုံ)။' }
    ], proper: [{ zh: '颐和园', py: 'Yíhé Yuán', my: 'ယီဟယွမ် — ပေကျင်းက နွေရာသီ နန်းတော်' }] },
    { track: '15-6', words: [
      { hz: '机场', o: { py: 'jīchǎng', my: 'လေဆိပ်', pos: 'နာမ်' }, i: 'local_airport' },
      { hz: '机票', o: { py: 'jīpiào', my: 'လေယာဉ်လက်မှတ်', pos: 'နာမ်' }, i: 'airplane_ticket' },
      { hz: '飞', o: { py: 'fēi', my: 'ပျံသည်၊ (လေယာဉ်) စီးသွားသည်', pos: 'ကြိယာ' }, i: 'flight' }
    ] },
    { track: '15-8', words: [
      { hz: '好像', star: true, o: { py: 'hǎoxiàng', my: '…နဲ့ တူသည်', pos: 'ကြိယာ' }, n: '我们好像小鸟 = ငါတို့ ငှက်ကလေးတွေလိုပဲ။' },
      { hz: '鸟', o: { py: 'niǎo', my: 'ငှက်', pos: 'နာမ်' }, i: 'flutter_dash' }
    ] }
  ]
});

Object.assign(window.HSK2_EN, {
  新年: 'New Year', 教: 'teach', 希望: 'hope', 上面: 'top; surface', 洗手间: 'restroom', 里面: 'inside', 可能: 'probably', 上网: 'go online', 那样: 'like that', 告诉: 'tell', 班: 'class',
  站: 'stand; stop', 包: 'bag', 过年: 'celebrate the Spring Festival', 没意思: 'boring', 位: '(polite measure word for people)', 前面: 'front', 房子: 'house', 小孩儿: 'child', 女孩儿: 'girl', 姓: 'be surnamed', 眼睛: 'eye', 跳舞: 'dance',
  姓名: 'name', 出国: 'go abroad', 门票: 'entrance ticket', 高中: 'high school', 出门: 'go out', 路: 'road; way', 机场: 'airport', 机票: 'air ticket', 飞: 'fly', 好像: 'be like', 鸟: 'bird',
  花: 'spend; flower', 笔: 'pen; stroke'
});

/* Our own example sentence for each word (key 汉字#lesson) — written for this app, not from the book;
   only words of HSK 1–2. */
window.HSK2_EX = {"就#1":[{"zh":"我家就在前边。","py":"Wǒ jiā jiù zài qiánbian.","my":"ကျွန်တော့်အိမ်က ရှေ့နားမှာပဲ။"}],
"给#1":[{"zh":"晚上我给妈妈打电话。","py":"Wǎnshang wǒ gěi māma dǎ diànhuà.","my":"ညကျရင် အမေ့ဆီ ဖုန်းဆက်မယ်။"}],
"让#1":[{"zh":"妈妈让我多喝水。","py":"Māma ràng wǒ duō hē shuǐ.","my":"အမေက ရေများများ သောက်ခိုင်းတယ်။"}],
"接#1":[{"zh":"你到了给我打电话，我去车站接你。","py":"Nǐ dào le gěi wǒ dǎ diànhuà, wǒ qù chēzhàn jiē nǐ.","my":"ရောက်ရင် ဖုန်းဆက်လိုက်၊ ဘူတာမှာ လာကြိုမယ်။"}],
"次#1":[{"zh":"我去过两次北京。","py":"Wǒ qùguo liǎng cì Běijīng.","my":"ပေကျင်းကို နှစ်ခါ ရောက်ဖူးတယ်။"}],
"旅游#1":[{"zh":"我想去中国旅游。","py":"Wǒ xiǎng qù Zhōngguó lǚyóu.","my":"တရုတ်ပြည်ကို ခရီးသွားချင်တယ်။"}],
"帮忙#1":[{"zh":"谢谢你来帮忙！","py":"Xièxie nǐ lái bāngmáng!","my":"လာကူညီပေးလို့ ကျေးဇူးပဲ။"}],
"不好意思#1":[{"zh":"不好意思，我来晚了。","py":"Bù hǎoyìsi, wǒ lái wǎn le.","my":"အားနာပါတယ်၊ နောက်ကျသွားလို့။"}],
"已经#1":[{"zh":"我已经吃饭了。","py":"Wǒ yǐjīng chī fàn le.","my":"ကျွန်တော် ထမင်းစားပြီးပြီ။"}],
"那#1":[{"zh":"你不去？那我也不去了。","py":"Nǐ bú qù? Nà wǒ yě bú qù le.","my":"မင်း မသွားဘူးလား။ ဒါဆို ငါလည်း မသွားတော့ဘူး။"}],
"介绍#1":[{"zh":"我来介绍一下，这是我朋友李文。","py":"Wǒ lái jièshào yíxià, zhè shì wǒ péngyou Lǐ Wén.","my":"မိတ်ဆက်ပေးမယ်၊ ဒါက ကျွန်တော့်သူငယ်ချင်း လီဝမ်ပါ။"}],
"有时#1":[{"zh":"我有时坐公交车上班。","py":"Wǒ yǒushí zuò gōngjiāochē shàngbān.","my":"တစ်ခါတလေ ဘတ်စ်ကားစီးပြီး အလုပ်သွားတယ်။"}],
"懂#1":[{"zh":"你说慢一点儿，我听不懂。","py":"Nǐ shuō màn yìdiǎnr, wǒ tīng bu dǒng.","my":"ဖြည်းဖြည်းပြောပါ၊ နားမလည်ဘူး။"}],
"意思#1":[{"zh":"这个字是什么意思？","py":"Zhège zì shì shénme yìsi?","my":"ဒီစာလုံးက ဘာအဓိပ္ပာယ်လဲ။"}],
"公交车#2":[{"zh":"我每天坐公交车去学校。","py":"Wǒ měitiān zuò gōngjiāochē qù xuéxiào.","my":"နေ့တိုင်း ဘတ်စ်ကားစီးပြီး ကျောင်းသွားတယ်။"}],
"但#2":[{"zh":"这件衣服很好看，但太贵了。","py":"Zhè jiàn yīfu hěn hǎokàn, dàn tài guì le.","my":"ဒီအင်္ကျီ လှတယ်၊ ဒါပေမယ့် ဈေးကြီးလွန်းတယ်။"}],
"车站#2":[{"zh":"车站离这儿不远。","py":"Chēzhàn lí zhèr bù yuǎn.","my":"ကားမှတ်တိုင်က ဒီကနေ မဝေးဘူး။"}],
"远#2":[{"zh":"你家离公司远吗？","py":"Nǐ jiā lí gōngsī yuǎn ma?","my":"မင်းအိမ်က ကုမ္ပဏီနဲ့ ဝေးလား။"}],
"打车#2":[{"zh":"太晚了，我们打车回家吧。","py":"Tài wǎn le, wǒmen dǎchē huí jiā ba.","my":"နောက်ကျလှပြီ၊ တက္ကစီငှားပြီး အိမ်ပြန်ကြရအောင်။"}],
"还是#2":[{"zh":"下雨了，你还是别出去了。","py":"Xià yǔ le, nǐ háishi bié chūqù le.","my":"မိုးရွာနေပြီ၊ အပြင် မထွက်တာ ကောင်းမယ်။"}],
"啊#2":[{"zh":"今天天气多好啊！","py":"Jīntiān tiānqì duō hǎo a!","my":"ဒီနေ့ ရာသီဥတု သိပ်ကောင်းတာပဲ။"}],
"万#2":[{"zh":"这个电脑要一万块。","py":"Zhège diànnǎo yào yíwàn kuài.","my":"ဒီကွန်ပျူတာက တစ်သောင်း (ယွမ်) ကျတယ်။"}],
"名#2":[{"zh":"我们班有二十名学生。","py":"Wǒmen bān yǒu èrshí míng xuésheng.","my":"ကျွန်တော်တို့ အတန်းမှာ ကျောင်းသား နှစ်ဆယ် ရှိတယ်။"}],
"网上#2":[{"zh":"我经常在网上买东西。","py":"Wǒ jīngcháng zài wǎngshang mǎi dōngxi.","my":"အွန်လိုင်းမှာ ပစ္စည်း ခဏခဏ ဝယ်တယ်။"}],
"外国#2":[{"zh":"他是外国人，但是汉语说得很好。","py":"Tā shì wàiguó rén, dànshì Hànyǔ shuō de hěn hǎo.","my":"သူက နိုင်ငံခြားသားပေမယ့် တရုတ်စကားကို အရမ်းကောင်းကောင်း ပြောတတ်တယ်။"}],
"间#2":[{"zh":"这间教室很大。","py":"Zhè jiān jiàoshì hěn dà.","my":"ဒီစာသင်ခန်းက ကျယ်တယ်။"}],
"教室#2":[{"zh":"教室里有很多学生。","py":"Jiàoshì li yǒu hěn duō xuésheng.","my":"စာသင်ခန်းထဲမှာ ကျောင်းသား အများကြီး ရှိတယ်။"}],
"票#2":[{"zh":"你买票了吗？","py":"Nǐ mǎi piào le ma?","my":"လက်မှတ် ဝယ်ပြီးပြီလား။"}],
"别#2":[{"zh":"别说话，老师来了。","py":"Bié shuōhuà, lǎoshī lái le.","my":"စကားမပြောနဲ့၊ ဆရာ လာပြီ။"}],
"过来#2":[{"zh":"你过来一下，我有事。","py":"Nǐ guòlái yíxià, wǒ yǒu shì.","my":"ဒီဘက် ခဏလာပါဦး၊ ကိစ္စရှိလို့။"}],
"回来#3":[{"zh":"爸爸晚上八点回来。","py":"Bàba wǎnshang bā diǎn huílái.","my":"အဖေ ညရှစ်နာရီ ပြန်လာမယ်။"}],
"这么#3":[{"zh":"今天怎么这么热？","py":"Jīntiān zěnme zhème rè?","my":"ဒီနေ့ ဘာလို့ ဒီလောက် ပူနေတာလဲ။"}],
"完#3":[{"zh":"这本书我看完了。","py":"Zhè běn shū wǒ kànwán le.","my":"ဒီစာအုပ်ကို ဖတ်ပြီးသွားပြီ။"}],
"一起#3":[{"zh":"我们一起去吃饭吧。","py":"Wǒmen yìqǐ qù chī fàn ba.","my":"အတူတူ ထမင်းသွားစားကြရအောင်။"}],
"出去#3":[{"zh":"我出去买一些水果，一会儿就回来。","py":"Wǒ chūqù mǎi yìxiē shuǐguǒ, yíhuìr jiù huílái.","my":"အပြင်ထွက်ပြီး အသီးနည်းနည်း ဝယ်လိုက်ဦးမယ်၊ ခဏနေ ပြန်လာမယ်။"}],
"洗#3":[{"zh":"吃饭前要洗手。","py":"Chī fàn qián yào xǐ shǒu.","my":"ထမင်းမစားခင် လက်ဆေးရမယ်။"}],
"自己#3":[{"zh":"这是我自己做的饭。","py":"Zhè shì wǒ zìjǐ zuò de fàn.","my":"ဒါက ကိုယ်တိုင် ချက်ထားတဲ့ ထမင်းဟင်းပါ။"}],
"拿#3":[{"zh":"你帮我拿一下这个包。","py":"Nǐ bāng wǒ ná yíxià zhège bāo.","my":"ဒီအိတ်ကို ခဏ ကိုင်ပေးပါဦး။"}],
"手#3":[{"zh":"他手里拿着一本书。","py":"Tā shǒu li názhe yì běn shū.","my":"သူ့လက်ထဲမှာ စာအုပ်တစ်အုပ် ကိုင်ထားတယ်။"}],
"为什么#3":[{"zh":"你为什么不高兴？","py":"Nǐ wèi shénme bù gāoxìng?","my":"မင်း ဘာလို့ စိတ်မကောင်းဖြစ်နေတာလဲ။"}],
"不错#3":[{"zh":"这家饭馆的菜很不错。","py":"Zhè jiā fànguǎn de cài hěn búcuò.","my":"ဒီစားသောက်ဆိုင်က ဟင်းတွေ တော်တော်ကောင်းတယ်။"}],
"送#3":[{"zh":"我送你去车站吧。","py":"Wǒ sòng nǐ qù chēzhàn ba.","my":"ဘူတာအထိ လိုက်ပို့ပေးမယ်။"}],
"回去#3":[{"zh":"太晚了，我要回去了。","py":"Tài wǎn le, wǒ yào huíqù le.","my":"နောက်ကျပြီ၊ ပြန်တော့မယ်။"}],
"每#3":[{"zh":"他每个星期都去看爷爷。","py":"Tā měi ge xīngqī dōu qù kàn yéye.","my":"သူ အပတ်တိုင်း အဘိုးဆီ သွားလည်တယ်။"}],
"累#3":[{"zh":"工作了一天，我很累。","py":"Gōngzuò le yì tiān, wǒ hěn lèi.","my":"တစ်နေ့လုံး အလုပ်လုပ်ထားလို့ အရမ်းပင်ပန်းတယ်။"}],
"过#4":[{"zh":"你吃过北京烤鸭吗？","py":"Nǐ chīguo Běijīng kǎoyā ma?","my":"ပေကျင်းဘဲကင် စားဖူးလား။"}],
"商场#4":[{"zh":"商场里的东西有点儿贵。","py":"Shāngchǎng li de dōngxi yǒudiǎnr guì.","my":"ကုန်တိုက်ထဲက ပစ္စည်းတွေ နည်းနည်း ဈေးကြီးတယ်။"}],
"进去#4":[{"zh":"门开着，我们进去吧。","py":"Mén kāizhe, wǒmen jìnqù ba.","my":"တံခါးပွင့်နေတယ်၊ ဝင်ကြရအောင်။"}],
"条#4":[{"zh":"我想买一条裤子。","py":"Wǒ xiǎng mǎi yì tiáo kùzi.","my":"ဘောင်းဘီ တစ်ထည် ဝယ်ချင်တယ်။"}],
"裤子#4":[{"zh":"这条裤子有点儿长。","py":"Zhè tiáo kùzi yǒudiǎnr cháng.","my":"ဒီဘောင်းဘီ နည်းနည်း ရှည်တယ်။"}],
"白色#4":[{"zh":"我喜欢白色的衣服。","py":"Wǒ xǐhuan báisè de yīfu.","my":"အဖြူရောင် အဝတ်အစားကို ကြိုက်တယ်။"}],
"因为#4":[{"zh":"我没去上课，因为我生病了。","py":"Wǒ méi qù shàngkè, yīnwèi wǒ shēngbìng le.","my":"နေမကောင်းလို့ စာသင်ချိန်ကို မသွားဖြစ်ဘူး။"}],
"试#4":[{"zh":"这件衣服我能试试吗？","py":"Zhè jiàn yīfu wǒ néng shìshi ma?","my":"ဒီအင်္ကျီ ဝတ်ကြည့်လို့ ရလား။"}],
"红色#4":[{"zh":"过年的时候，中国人喜欢穿红色的衣服。","py":"Guònián de shíhou, Zhōngguó rén xǐhuan chuān hóngsè de yīfu.","my":"နှစ်သစ်ကူးချိန်မှာ တရုတ်လူမျိုးတွေ အနီရောင် ဝတ်ရတာ ကြိုက်ကြတယ်။"}],
"所以#4":[{"zh":"今天下雨，所以我在家休息。","py":"Jīntiān xià yǔ, suǒyǐ wǒ zài jiā xiūxi.","my":"ဒီနေ့ မိုးရွာလို့ အိမ်မှာပဲ နားတယ်။"}],
"书包#4":[{"zh":"我的书包里有三本书。","py":"Wǒ de shūbāo li yǒu sān běn shū.","my":"ကျွန်တော့် ကျောင်းလွယ်အိတ်ထဲမှာ စာအုပ် သုံးအုပ် ရှိတယ်။"}],
"过去#4":[{"zh":"商店就在那边，我们走过去吧。","py":"Shāngdiàn jiù zài nàbiān, wǒmen zǒu guòqù ba.","my":"ဆိုင်က ဟိုဘက်မှာပဲ၊ လမ်းလျှောက်ပြီး ကူးသွားကြရအောင်။"}],
"绿色#4":[{"zh":"我的手机是绿色的。","py":"Wǒ de shǒujī shì lǜsè de.","my":"ကျွန်တော့်ဖုန်းက အစိမ်းရောင်။"}],
"黑色#4":[{"zh":"他穿着一件黑色的衣服。","py":"Tā chuānzhe yí jiàn hēisè de yīfu.","my":"သူ အနက်ရောင် အင်္ကျီတစ်ထည် ဝတ်ထားတယ်။"}],
"更#4":[{"zh":"我觉得这件更好看。","py":"Wǒ juéde zhè jiàn gèng hǎokàn.","my":"ဒီတစ်ထည်က ပိုလှတယ်လို့ ထင်တယ်။"}],
"颜色#4":[{"zh":"你喜欢什么颜色？","py":"Nǐ xǐhuan shénme yánsè?","my":"ဘာအရောင် ကြိုက်လဲ။"}],
"快#5":[{"zh":"快走吧，要上课了！","py":"Kuài zǒu ba, yào shàngkè le!","my":"မြန်မြန်သွား၊ စာသင်ချိန် စတော့မယ်။"}],
"下来#5":[{"zh":"你快下来，我们在楼下等你。","py":"Nǐ kuài xiàlái, wǒmen zài lóu xià děng nǐ.","my":"မြန်မြန် ဆင်းလာခဲ့၊ ငါတို့ အောက်ထပ်မှာ စောင့်နေတယ်။"}],
"上来#5":[{"zh":"我在五楼，你上来吧。","py":"Wǒ zài wǔ lóu, nǐ shànglái ba.","my":"ငါက ငါးလွှာမှာ၊ တက်လာခဲ့။"}],
"上去#5":[{"zh":"楼上有人吗？我上去看看。","py":"Lóu shang yǒu rén ma? Wǒ shàngqù kànkan.","my":"အပေါ်ထပ်မှာ လူရှိလား။ တက်ကြည့်လိုက်ဦးမယ်။"}],
"下面#5":[{"zh":"桌子下面有一个书包。","py":"Zhuōzi xiàmian yǒu yí ge shūbāo.","my":"စားပွဲအောက်မှာ ကျောင်းလွယ်အိတ် တစ်လုံး ရှိတယ်။"}],
"面#5":[{"zh":"超市在医院左面。","py":"Chāoshì zài yīyuàn zuǒmiàn.","my":"စူပါမားကက်က ဆေးရုံရဲ့ ဘယ်ဘက်မှာ။"}],
"等#5":[{"zh":"我在门口等你。","py":"Wǒ zài ménkǒu děng nǐ.","my":"ဝင်ပေါက်မှာ စောင့်နေမယ်။"}],
"一会儿#5":[{"zh":"我们休息一会儿吧。","py":"Wǒmen xiūxi yíhuìr ba.","my":"ခဏ နားကြရအောင်။"}],
"下去#5":[{"zh":"你下去看看，谁来了。","py":"Nǐ xiàqù kànkan, shéi lái le.","my":"အောက်ဆင်းပြီး ဘယ်သူလာလဲ ကြည့်လိုက်ပါဦး။"}],
"进来#5":[{"zh":"外面很冷，快进来吧。","py":"Wàimiàn hěn lěng, kuài jìnlái ba.","my":"အပြင်မှာ အေးတယ်၊ မြန်မြန် ဝင်လာခဲ့။"}],
"爷爷#5":[{"zh":"我爷爷今年八十岁了。","py":"Wǒ yéye jīnnián bāshí suì le.","my":"ကျွန်တော့်အဘိုး ဒီနှစ် အသက် ရှစ်ဆယ် ရှိပြီ။"}],
"奶奶#5":[{"zh":"奶奶做的饺子最好吃。","py":"Nǎinai zuò de jiǎozi zuì hǎochī.","my":"အဘွားလုပ်တဲ့ ဖက်ထုပ်က အစားကောင်းဆုံးပဲ။"}],
"礼物#5":[{"zh":"这是我送你的生日礼物。","py":"Zhè shì wǒ sòng nǐ de shēngrì lǐwù.","my":"ဒါက မင်းကို ပေးတဲ့ မွေးနေ့လက်ဆောင်ပါ။"}],
"准备#5":[{"zh":"明天考试，你准备好了吗？","py":"Míngtiān kǎoshì, nǐ zhǔnbèi hǎo le ma?","my":"မနက်ဖြန် စာမေးပွဲ၊ ပြင်ဆင်ပြီးပြီလား။"}],
"奶茶#5":[{"zh":"我想喝一杯奶茶。","py":"Wǒ xiǎng hē yì bēi nǎichá.","my":"နို့လက်ဖက်ရည် တစ်ခွက် သောက်ချင်တယ်။"}],
"跟#5":[{"zh":"你跟我一起去吧。","py":"Nǐ gēn wǒ yìqǐ qù ba.","my":"ငါနဲ့ အတူ လိုက်ခဲ့ပါ။"}],
"走#5":[{"zh":"从这儿走到学校要十分钟。","py":"Cóng zhèr zǒu dào xuéxiào yào shí fēnzhōng.","my":"ဒီကနေ ကျောင်းအထိ လမ်းလျှောက်ရင် ဆယ်မိနစ် ကြာတယ်။"}],
"酒店#5":[{"zh":"我们住在机场旁边的酒店。","py":"Wǒmen zhù zài jīchǎng pángbiān de jiǔdiàn.","my":"ကျွန်တော်တို့ လေဆိပ်ဘေးက ဟိုတယ်မှာ တည်းတယ်။"}],
"生日#6":[{"zh":"今天是我妈妈的生日。","py":"Jīntiān shì wǒ māma de shēngrì.","my":"ဒီနေ့က အမေ့ မွေးနေ့ပါ။"}],
"忘#6":[{"zh":"对不起，我忘了你的名字。","py":"Duìbuqǐ, wǒ wàng le nǐ de míngzi.","my":"ဆောရီး၊ မင်းနာမည် မေ့သွားတယ်။"}],
"画#6":[{"zh":"她画的猫很漂亮。","py":"Tā huà de māo hěn piàoliang.","my":"သူမ ဆွဲထားတဲ့ ကြောင်ပုံ အရမ်းလှတယ်။"}],
"画笔#6":[{"zh":"我想买一些新的画笔。","py":"Wǒ xiǎng mǎi yìxiē xīn de huàbǐ.","my":"ပန်းချီစုတ်တံ အသစ် တချို့ ဝယ်ချင်တယ်။"}],
"蛋糕#6":[{"zh":"我给妹妹买了一个生日蛋糕。","py":"Wǒ gěi mèimei mǎi le yí ge shēngrì dàngāo.","my":"ညီမလေးအတွက် မွေးနေ့ကိတ်မုန့် တစ်လုံး ဝယ်ပေးခဲ့တယ်။"}],
"快乐#6":[{"zh":"和朋友在一起，我很快乐。","py":"Hé péngyou zài yìqǐ, wǒ hěn kuàilè.","my":"သူငယ်ချင်းတွေနဲ့ အတူရှိရင် ပျော်တယ်။"}],
"打开#6":[{"zh":"请打开你们的书。","py":"Qǐng dǎkāi nǐmen de shū.","my":"စာအုပ်တွေ ဖွင့်ကြပါ။"}],
"长#6":[{"zh":"这条路很长。","py":"Zhè tiáo lù hěn cháng.","my":"ဒီလမ်းက ရှည်တယ်။"}],
"鱼#6":[{"zh":"我不太喜欢吃鱼。","py":"Wǒ bú tài xǐhuan chī yú.","my":"ငါး သိပ်မကြိုက်ဘူး။"}],
"肉#6":[{"zh":"他不吃肉，只吃菜。","py":"Tā bù chī ròu, zhǐ chī cài.","my":"သူ အသားမစားဘူး၊ ဟင်းသီးဟင်းရွက်ပဲ စားတယ်။"}],
"过#6":[{"zh":"今年你在哪儿过生日？","py":"Jīnnián nǐ zài nǎr guò shēngrì?","my":"ဒီနှစ် မွေးနေ့ကို ဘယ်မှာ ကျင်းပမလဲ။"}],
"地#6":[{"zh":"孩子们高兴地唱歌。","py":"Háizimen gāoxìng de chàng gē.","my":"ကလေးတွေ ပျော်ပျော်ရွှင်ရွှင် သီချင်းဆိုနေကြတယ်။"}],
"床#6":[{"zh":"我的床很小，但是很舒服。","py":"Wǒ de chuáng hěn xiǎo, dànshì hěn shūfu.","my":"ကျွန်တော့်ကုတင်က သေးပေမယ့် အိပ်လို့ကောင်းတယ်။"}],
"舒服#6":[{"zh":"今天我身体不太舒服。","py":"Jīntiān wǒ shēntǐ bú tài shūfu.","my":"ဒီနေ့ နေသိပ်မကောင်းဘူး။"}],
"从#7":[{"zh":"我从八点到十二点上课。","py":"Wǒ cóng bā diǎn dào shí'èr diǎn shàngkè.","my":"ရှစ်နာရီကနေ ဆယ့်နှစ်နာရီအထိ စာသင်တယ်။"}],
"往#7":[{"zh":"往前走，就到了。","py":"Wǎng qián zǒu, jiù dào le.","my":"ရှေ့ကို ဆက်လျှောက်ရင် ရောက်ပြီ။"}],
"跑#7":[{"zh":"他跑得很快。","py":"Tā pǎo de hěn kuài.","my":"သူ ပြေးတာ အရမ်းမြန်တယ်။"}],
"打#7":[{"zh":"我们下午去打球吧。","py":"Wǒmen xiàwǔ qù dǎ qiú ba.","my":"မွန်းလွဲ ဘောသွားကစားကြရအောင်။"}],
"篮球#7":[{"zh":"我哥哥篮球打得很好。","py":"Wǒ gēge lánqiú dǎ de hěn hǎo.","my":"အစ်ကိုက ဘတ်စကက်ဘော အရမ်းတော်တယ်။"}],
"运动#7":[{"zh":"你喜欢什么运动？","py":"Nǐ xǐhuan shénme yùndòng?","my":"ဘာအားကစား ကြိုက်လဲ။"}],
"踢#7":[{"zh":"孩子们在外面踢球。","py":"Háizimen zài wàimiàn tī qiú.","my":"ကလေးတွေ အပြင်မှာ ဘောကန်နေကြတယ်။"}],
"足球#7":[{"zh":"爸爸喜欢看足球。","py":"Bàba xǐhuan kàn zúqiú.","my":"အဖေက ဘောလုံးပွဲ ကြည့်ရတာ ကြိုက်တယ်။"}],
"球#7":[{"zh":"这个球是谁的？","py":"Zhège qiú shì shéi de?","my":"ဒီဘောလုံးက ဘယ်သူ့ဟာလဲ။"}],
"得#7":[{"zh":"你汉字写得真好！","py":"Nǐ Hànzì xiě de zhēn hǎo!","my":"မင်း တရုတ်စာလုံး ရေးတာ တကယ်လှတယ်။"}],
"跑步#7":[{"zh":"爷爷每天早上去跑步。","py":"Yéye měitiān zǎoshang qù pǎobù.","my":"အဘိုး မနက်တိုင်း အပြေးလေ့ကျင့်တယ်။"}],
"游泳#7":[{"zh":"你会游泳吗？","py":"Nǐ huì yóuyǒng ma?","my":"ရေကူးတတ်လား။"}],
"游#7":[{"zh":"她游得比我快。","py":"Tā yóu de bǐ wǒ kuài.","my":"သူမ ရေကူးတာ ငါ့ထက် မြန်တယ်။"}],
"爱好#7":[{"zh":"你有什么爱好？","py":"Nǐ yǒu shénme àihào?","my":"မင်းမှာ ဘာဝါသနာတွေ ရှိလဲ။"}],
"开始#7":[{"zh":"电影七点开始。","py":"Diànyǐng qī diǎn kāishǐ.","my":"ရုပ်ရှင် ခုနစ်နာရီ စမယ်။"}],
"手表#8":[{"zh":"这块手表是爸爸送我的。","py":"Zhè kuài shǒubiǎo shì bàba sòng wǒ de.","my":"ဒီလက်ပတ်နာရီက အဖေ ပေးထားတာ။"}],
"左边#8":[{"zh":"洗手间在左边。","py":"Xǐshǒujiān zài zuǒbian.","my":"အိမ်သာက ဘယ်ဘက်မှာ။"}],
"左#8":[{"zh":"往左走，第二个门就是。","py":"Wǎng zuǒ zǒu, dì-èr ge mén jiù shì.","my":"ဘယ်ဘက်ကို သွားပါ၊ ဒုတိယတံခါးပဲ။"}],
"比#8":[{"zh":"今天比昨天冷。","py":"Jīntiān bǐ zuótiān lěng.","my":"ဒီနေ့ မနေ့ကထက် အေးတယ်။"}],
"右边#8":[{"zh":"坐在我右边的是我同学。","py":"Zuò zài wǒ yòubian de shì wǒ tóngxué.","my":"ငါ့ညာဘက်မှာ ထိုင်နေတဲ့သူက ငါ့အတန်းဖော်။"}],
"右#8":[{"zh":"到了前面往右走。","py":"Dào le qiánmiàn wǎng yòu zǒu.","my":"ရှေ့ရောက်ရင် ညာဘက်ကို ချိုးပါ။"}],
"记得#8":[{"zh":"你还记得我吗？","py":"Nǐ hái jìde wǒ ma?","my":"ငါ့ကို မှတ်မိသေးလား။"}],
"爱情片#8":[{"zh":"我妻子很喜欢看爱情片。","py":"Wǒ qīzi hěn xǐhuan kàn àiqíngpiàn.","my":"ကျွန်တော့်ဇနီး အချစ်ဇာတ်ကား ကြည့်ရတာ အရမ်းကြိုက်တယ်။"}],
"有意思#8":[{"zh":"这本书很有意思。","py":"Zhè běn shū hěn yǒu yìsi.","my":"ဒီစာအုပ် အရမ်းစိတ်ဝင်စားဖို့ ကောင်းတယ်။"}],
"点#8":[{"zh":"我们点两个菜吧。","py":"Wǒmen diǎn liǎng ge cài ba.","my":"ဟင်း နှစ်ခွက် မှာကြရအောင်။"}],
"虽然#8":[{"zh":"虽然很累，但是我很高兴。","py":"Suīrán hěn lèi, dànshì wǒ hěn gāoxìng.","my":"ပင်ပန်းပေမယ့် ပျော်တယ်။"}],
"但是#8":[{"zh":"我想去，但是没有时间。","py":"Wǒ xiǎng qù, dànshì méiyǒu shíjiān.","my":"သွားချင်ပေမယ့် အချိန်မရှိဘူး။"}],
"花#8":[{"zh":"这次旅游花了很多钱。","py":"Zhè cì lǚyóu huā le hěn duō qián.","my":"ဒီခရီးမှာ ပိုက်ဆံ အများကြီး ကုန်သွားတယ်။"}],
"妻子#8":[{"zh":"他妻子是医生。","py":"Tā qīzi shì yīshēng.","my":"သူ့ဇနီးက ဆရာဝန်။"}],
"丈夫#8":[{"zh":"她丈夫在公司工作。","py":"Tā zhàngfu zài gōngsī gōngzuò.","my":"သူမ ခင်ပွန်းက ကုမ္ပဏီမှာ အလုပ်လုပ်တယ်။"}],
"饭馆#8":[{"zh":"学校旁边有一家小饭馆。","py":"Xuéxiào pángbiān yǒu yì jiā xiǎo fànguǎn.","my":"ကျောင်းဘေးမှာ စားသောက်ဆိုင်လေး တစ်ဆိုင် ရှိတယ်။"}],
"坏#9":[{"zh":"我的手机坏了。","py":"Wǒ de shǒujī huài le.","my":"ကျွန်တော့်ဖုန်း ပျက်သွားပြီ။"}],
"旁边#9":[{"zh":"坐在我旁边吧。","py":"Zuò zài wǒ pángbiān ba.","my":"ငါ့ဘေးမှာ ထိုင်ပါ။"}],
"男孩儿#9":[{"zh":"那个男孩儿是我弟弟。","py":"Nàge nánháir shì wǒ dìdi.","my":"အဲ့ကောင်လေးက ငါ့ညီလေး။"}],
"这样#9":[{"zh":"这个字要这样写。","py":"Zhège zì yào zhèyàng xiě.","my":"ဒီစာလုံးကို ဒီလို ရေးရတယ်။"}],
"个子#9":[{"zh":"他个子很高。","py":"Tā gèzi hěn gāo.","my":"သူ အရပ်ရှည်တယ်။"}],
"那么#9":[{"zh":"你没有他那么高。","py":"Nǐ méiyǒu tā nàme gāo.","my":"မင်းက သူ့လောက် အရပ်မရှည်ဘူး။"}],
"高#9":[{"zh":"这个楼很高。","py":"Zhège lóu hěn gāo.","my":"ဒီအဆောက်အအုံက မြင့်တယ်။"}],
"门口#9":[{"zh":"学校门口有很多人。","py":"Xuéxiào ménkǒu yǒu hěn duō rén.","my":"ကျောင်းဝင်ပေါက်မှာ လူအများကြီး ရှိတယ်။"}],
"咖啡#9":[{"zh":"我早上喜欢喝咖啡。","py":"Wǒ zǎoshang xǐhuan hē kāfēi.","my":"မနက်ပိုင်း ကော်ဖီ သောက်ရတာ ကြိုက်တယ်။"}],
"离#9":[{"zh":"我家离学校很近。","py":"Wǒ jiā lí xuéxiào hěn jìn.","my":"ကျွန်တော့်အိမ်က ကျောင်းနဲ့ နီးတယ်။"}],
"近#9":[{"zh":"超市很近，走路五分钟。","py":"Chāoshì hěn jìn, zǒulù wǔ fēnzhōng.","my":"စူပါမားကက်က နီးတယ်၊ လမ်းလျှောက်ရင် ငါးမိနစ်ပဲ။"}],
"走路#9":[{"zh":"我每天走路去上班。","py":"Wǒ měitiān zǒulù qù shàngbān.","my":"နေ့တိုင်း လမ်းလျှောက်ပြီး အလုပ်သွားတယ်။"}],
"周#9":[{"zh":"这周我很忙。","py":"Zhè zhōu wǒ hěn máng.","my":"ဒီအပတ် ကျွန်တော် အရမ်းအလုပ်များတယ်။"}],
"开学#10":[{"zh":"九月一号开学。","py":"Jiǔyuè yī hào kāixué.","my":"စက်တင်ဘာ ၁ ရက်နေ့ ကျောင်းဖွင့်မယ်။"}],
"门#10":[{"zh":"门外边有人找你。","py":"Mén wàibian yǒu rén zhǎo nǐ.","my":"တံခါးအပြင်ဘက်မှာ မင်းကို လူတစ်ယောက် လာရှာနေတယ်။"}],
"后面#10":[{"zh":"学校后面有一个超市。","py":"Xuéxiào hòumiàn yǒu yí ge chāoshì.","my":"ကျောင်းနောက်ဘက်မှာ စူပါမားကက် တစ်ခု ရှိတယ်။"}],
"笔#10":[{"zh":"我的笔不见了。","py":"Wǒ de bǐ bú jiàn le.","my":"ကျွန်တော့်ဘောပင် ပျောက်သွားပြီ။"}],
"帮#10":[{"zh":"你能帮我一下吗？","py":"Nǐ néng bāng wǒ yíxià ma?","my":"ခဏ ကူညီပေးနိုင်မလား။"}],
"考试#10":[{"zh":"下个星期有汉语考试。","py":"Xià ge xīngqī yǒu Hànyǔ kǎoshì.","my":"နောက်အပတ်မှာ တရုတ်စာ စာမေးပွဲ ရှိတယ်။"}],
"词#10":[{"zh":"今天我们学了十个新词。","py":"Jīntiān wǒmen xué le shí ge xīn cí.","my":"ဒီနေ့ စကားလုံးအသစ် ဆယ်လုံး သင်ခဲ့တယ်။"}],
"本子#10":[{"zh":"我买了三个本子。","py":"Wǒ mǎi le sān ge běnzi.","my":"မှတ်စုစာအုပ် သုံးအုပ် ဝယ်ခဲ့တယ်။"}],
"错#10":[{"zh":"对不起，我说错了。","py":"Duìbuqǐ, wǒ shuōcuò le.","my":"ဆောရီး၊ မှားပြောမိသွားတယ်။"}],
"题#10":[{"zh":"这个题我不会做。","py":"Zhège tí wǒ bú huì zuò.","my":"ဒီပုစ္ဆာကို မဖြေတတ်ဘူး။"}],
"还是#10":[{"zh":"你喝茶还是喝咖啡？","py":"Nǐ hē chá háishi hē kāfēi?","my":"ရေနွေးကြမ်း သောက်မလား၊ ကော်ဖီ သောက်မလား။"}],
"考#10":[{"zh":"这次考试你考得怎么样？","py":"Zhè cì kǎoshì nǐ kǎo de zěnmeyàng?","my":"ဒီတစ်ခါ စာမေးပွဲ ဘယ်လို ဖြေနိုင်ခဲ့လဲ။"}],
"快要#10":[{"zh":"快要下雨了。","py":"Kuàiyào xià yǔ le.","my":"မိုးရွာတော့မယ်။"}],
"笑#10":[{"zh":"你笑什么？","py":"Nǐ xiào shénme?","my":"ဘာကို ရယ်နေတာလဲ။"}],
"头#11":[{"zh":"我头有点儿疼，想休息一下。","py":"Wǒ tóu yǒudiǎnr téng, xiǎng xiūxi yíxià.","my":"ခေါင်း နည်းနည်းကိုက်လို့ ခဏ နားချင်တယ်။"}],
"疼#11":[{"zh":"你哪儿疼？","py":"Nǐ nǎr téng?","my":"ဘယ်နေရာ နာလဲ။"}],
"经常#11":[{"zh":"他经常来晚。","py":"Tā jīngcháng lái wǎn.","my":"သူ ခဏခဏ နောက်ကျတယ်။"}],
"动#11":[{"zh":"别动，我给你看一下。","py":"Bié dòng, wǒ gěi nǐ kàn yíxià.","my":"မလှုပ်နဲ့၊ ကြည့်ပေးမယ်။"}],
"着#11":[{"zh":"他在椅子上坐着。","py":"Tā zài yǐzi shang zuòzhe.","my":"သူ ကုလားထိုင်ပေါ်မှာ ထိုင်နေတယ်။"}],
"路上#11":[{"zh":"路上车很多，你开车慢一点儿。","py":"Lùshang chē hěn duō, nǐ kāichē màn yìdiǎnr.","my":"လမ်းပေါ်မှာ ကားတွေ များတယ်၊ ဖြည်းဖြည်း မောင်းနော်။"}],
"慢#11":[{"zh":"他吃饭吃得很慢。","py":"Tā chī fàn chī de hěn màn.","my":"သူ ထမင်းစားတာ အရမ်းနှေးတယ်။"}],
"进#11":[{"zh":"请进，请坐。","py":"Qǐng jìn, qǐng zuò.","my":"ဝင်ပါ၊ ထိုင်ပါ။"}],
"药#11":[{"zh":"这个药一天吃三次。","py":"Zhège yào yì tiān chī sān cì.","my":"ဒီဆေးကို တစ်နေ့ သုံးကြိမ် သောက်ရမယ်။"}],
"身体#11":[{"zh":"爷爷身体很好。","py":"Yéye shēntǐ hěn hǎo.","my":"အဘိုး ကျန်းမာရေး ကောင်းတယ်။"}],
"时#11":[{"zh":"吃饭时别说话。","py":"Chī fàn shí bié shuōhuà.","my":"ထမင်းစားနေတုန်း စကားမပြောနဲ့။"}],
"最#11":[{"zh":"你最喜欢什么水果？","py":"Nǐ zuì xǐhuan shénme shuǐguǒ?","my":"ဘာအသီးကို အကြိုက်ဆုံးလဲ။"}],
"药店#11":[{"zh":"药店在医院旁边。","py":"Yàodiàn zài yīyuàn pángbiān.","my":"ဆေးဆိုင်က ဆေးရုံဘေးမှာ။"}],
"事情#12":[{"zh":"我有一件事情要告诉你。","py":"Wǒ yǒu yí jiàn shìqing yào gàosu nǐ.","my":"မင်းကို ပြောစရာ ကိစ္စတစ်ခု ရှိတယ်။"}],
"晴#12":[{"zh":"明天天气晴。","py":"Míngtiān tiānqì qíng.","my":"မနက်ဖြန် ရာသီဥတု နေသာမယ်။"}],
"正#12":[{"zh":"我给他打电话的时候，他正吃饭呢。","py":"Wǒ gěi tā dǎ diànhuà de shíhou, tā zhèng chī fàn ne.","my":"သူ့ကို ဖုန်းဆက်တုန်းက သူ ထမင်းစားနေတုန်း။"}],
"外面#12":[{"zh":"孩子们都在外面玩。","py":"Háizimen dōu zài wàimiàn wán.","my":"ကလေးတွေ အားလုံး အပြင်မှာ ကစားနေကြတယ်။"}],
"阴#12":[{"zh":"天阴了，可能要下雨。","py":"Tiān yīn le, kěnéng yào xià yǔ.","my":"မိုးအုံ့လာပြီ၊ မိုးရွာဖို့ ရှိတယ်။"}],
"从小#12":[{"zh":"他从小就喜欢画画。","py":"Tā cóngxiǎo jiù xǐhuan huà huà.","my":"သူ ငယ်ငယ်ကတည်းက ပုံဆွဲရတာ ဝါသနာပါတယ်။"}],
"地铁#12":[{"zh":"坐地铁去机场很快。","py":"Zuò dìtiě qù jīchǎng hěn kuài.","my":"မြေအောက်ရထားစီးပြီး လေဆိပ်သွားရင် မြန်တယ်။"}],
"楼#12":[{"zh":"这个楼里有很多公司。","py":"Zhège lóu li yǒu hěn duō gōngsī.","my":"ဒီအဆောက်အအုံထဲမှာ ကုမ္ပဏီ အများကြီး ရှိတယ်။"}],
"站#12":[{"zh":"下一站是北京南站。","py":"Xià yí zhàn shì Běijīng Nán Zhàn.","my":"နောက်မှတ်တိုင်က ပေကျင်းတောင်ဘူတာ။"}],
"小时候#12":[{"zh":"小时候我住在奶奶家。","py":"Xiǎoshíhou wǒ zhù zài nǎinai jiā.","my":"ငယ်ငယ်တုန်းက အဘွားအိမ်မှာ နေခဲ့တယ်။"}],
"好#12":[{"zh":"今天好热啊！","py":"Jīntiān hǎo rè a!","my":"ဒီနေ့ အရမ်းပူတာပဲ။"}],
"新年#13":[{"zh":"新年的时候，我们一家人在一起。","py":"Xīnnián de shíhou, wǒmen yì jiā rén zài yìqǐ.","my":"နှစ်သစ်ရောက်ရင် ကျွန်တော်တို့ မိသားစုလိုက် အတူရှိကြတယ်။"}],
"教#13":[{"zh":"王老师教我们汉语。","py":"Wáng lǎoshī jiāo wǒmen Hànyǔ.","my":"ဆရာ ဝမ်က ကျွန်တော်တို့ကို တရုတ်စာ သင်ပေးတယ်။"}],
"花#13":[{"zh":"这些花真漂亮！","py":"Zhèxiē huā zhēn piàoliang!","my":"ဒီပန်းတွေ တကယ်လှတယ်။"}],
"希望#13":[{"zh":"我希望明年能去中国。","py":"Wǒ xīwàng míngnián néng qù Zhōngguó.","my":"နောက်နှစ် တရုတ်ပြည် သွားနိုင်မယ်လို့ မျှော်လင့်တယ်။"}],
"上面#13":[{"zh":"桌子上面有一个苹果。","py":"Zhuōzi shàngmiàn yǒu yí ge píngguǒ.","my":"စားပွဲပေါ်မှာ ပန်းသီး တစ်လုံး ရှိတယ်။"}],
"洗手间#13":[{"zh":"请问，洗手间在哪儿？","py":"Qǐngwèn, xǐshǒujiān zài nǎr?","my":"ခွင့်ပြုပါ၊ အိမ်သာက ဘယ်မှာလဲ။"}],
"里面#13":[{"zh":"包里面有什么？","py":"Bāo lǐmiàn yǒu shénme?","my":"အိတ်ထဲမှာ ဘာရှိလဲ။"}],
"笔#13":[{"zh":"这个字有几笔？","py":"Zhège zì yǒu jǐ bǐ?","my":"ဒီစာလုံးမှာ စုတ်ချက် ဘယ်နှစ်ချက် ရှိလဲ။"}],
"可能#13":[{"zh":"他今天可能不来了。","py":"Tā jīntiān kěnéng bù lái le.","my":"သူ ဒီနေ့ မလာလောက်တော့ဘူး။"}],
"上网#13":[{"zh":"你家能上网吗？","py":"Nǐ jiā néng shàngwǎng ma?","my":"မင်းအိမ်မှာ အင်တာနက် သုံးလို့ရလား။"}],
"那样#13":[{"zh":"别那样说，他会不高兴的。","py":"Bié nàyàng shuō, tā huì bù gāoxìng de.","my":"အဲ့လို မပြောနဲ့၊ သူ စိတ်ဆိုးလိမ့်မယ်။"}],
"告诉#13":[{"zh":"请告诉我你的手机号。","py":"Qǐng gàosu wǒ nǐ de shǒujī hào.","my":"မင်းရဲ့ ဖုန်းနံပါတ် ပြောပြပါ။"}],
"班#13":[{"zh":"我们班有很多外国学生。","py":"Wǒmen bān yǒu hěn duō wàiguó xuésheng.","my":"ကျွန်တော်တို့ အတန်းမှာ နိုင်ငံခြား ကျောင်းသား အများကြီး ရှိတယ်။"}],
"站#14":[{"zh":"别站着，坐吧。","py":"Bié zhànzhe, zuò ba.","my":"မတ်တပ် မရပ်နေနဲ့၊ ထိုင်ပါ။"}],
"包#14":[{"zh":"这个包是我妈妈的。","py":"Zhège bāo shì wǒ māma de.","my":"ဒီအိတ်က အမေ့ဟာ။"}],
"过年#14":[{"zh":"过年的时候你回家吗？","py":"Guònián de shíhou nǐ huí jiā ma?","my":"နှစ်သစ်ကူးချိန် အိမ်ပြန်မလား။"}],
"没意思#14":[{"zh":"这个电影太没意思了。","py":"Zhège diànyǐng tài méi yìsi le.","my":"ဒီရုပ်ရှင် ပျင်းစရာကောင်းလွန်းတယ်။"}],
"位#14":[{"zh":"这位是我们的新老师。","py":"Zhè wèi shì wǒmen de xīn lǎoshī.","my":"ဒီပုဂ္ဂိုလ်က ကျွန်တော်တို့ရဲ့ ဆရာအသစ်ပါ။"}],
"前面#14":[{"zh":"前面就是车站。","py":"Qiánmiàn jiù shì chēzhàn.","my":"ရှေ့နားမှာပဲ ကားမှတ်တိုင် ရှိတယ်။"}],
"房子#14":[{"zh":"他们家的房子很大。","py":"Tāmen jiā de fángzi hěn dà.","my":"သူတို့အိမ်က ကြီးတယ်။"}],
"小孩儿#14":[{"zh":"这个小孩儿几岁了？","py":"Zhège xiǎoháir jǐ suì le?","my":"ဒီကလေး အသက် ဘယ်လောက် ရှိပြီလဲ။"}],
"女孩儿#14":[{"zh":"那个女孩儿是谁？","py":"Nàge nǚháir shì shéi?","my":"အဲ့ကောင်မလေး ဘယ်သူလဲ။"}],
"姓#14":[{"zh":"我姓李，叫李文。","py":"Wǒ xìng Lǐ, jiào Lǐ Wén.","my":"ကျွန်တော့် မျိုးရိုးက လီ၊ နာမည်က လီဝမ်။"}],
"眼睛#14":[{"zh":"她的眼睛很大很漂亮。","py":"Tā de yǎnjing hěn dà hěn piàoliang.","my":"သူမ မျက်လုံးတွေ ကြီးပြီး လှတယ်။"}],
"跳舞#14":[{"zh":"我妹妹很喜欢唱歌跳舞。","py":"Wǒ mèimei hěn xǐhuan chàng gē tiàowǔ.","my":"ညီမလေးက သီချင်းဆိုတာ၊ ကတာ အရမ်းကြိုက်တယ်။"}],
"姓名#15":[{"zh":"请写一下你的姓名。","py":"Qǐng xiě yíxià nǐ de xìngmíng.","my":"မင်းရဲ့ အမည်ကို ရေးပေးပါ။"}],
"出国#15":[{"zh":"他明年想出国学习。","py":"Tā míngnián xiǎng chūguó xuéxí.","my":"သူ နောက်နှစ် နိုင်ငံခြားမှာ ပညာသင်ချင်တယ်။"}],
"门票#15":[{"zh":"门票多少钱？","py":"Ménpiào duōshao qián?","my":"ဝင်ကြေးလက်မှတ် ဘယ်လောက်လဲ။"}],
"高中#15":[{"zh":"我妹妹在读高中。","py":"Wǒ mèimei zài dú gāozhōng.","my":"ညီမလေး အထက်တန်းကျောင်း တက်နေတယ်။"}],
"出门#15":[{"zh":"我早上七点出门。","py":"Wǒ zǎoshang qī diǎn chūmén.","my":"မနက် ခုနစ်နာရီ အိမ်က ထွက်တယ်။"}],
"路#15":[{"zh":"这条路车很少。","py":"Zhè tiáo lù chē hěn shǎo.","my":"ဒီလမ်းမှာ ကား နည်းတယ်။"}],
"机场#15":[{"zh":"从这儿到机场要多长时间？","py":"Cóng zhèr dào jīchǎng yào duō cháng shíjiān?","my":"ဒီကနေ လေဆိပ်အထိ ဘယ်လောက် ကြာလဲ။"}],
"机票#15":[{"zh":"我在网上买了机票。","py":"Wǒ zài wǎngshang mǎi le jīpiào.","my":"အွန်လိုင်းမှာ လေယာဉ်လက်မှတ် ဝယ်ထားတယ်။"}],
"飞#15":[{"zh":"明天我飞北京。","py":"Míngtiān wǒ fēi Běijīng.","my":"မနက်ဖြန် ပေကျင်းကို လေယာဉ်နဲ့ သွားမယ်။"}],
"好像#15":[{"zh":"他好像不在家。","py":"Tā hǎoxiàng bú zài jiā.","my":"သူ အိမ်မှာ မရှိပုံရတယ်။"}],
"鸟#15":[{"zh":"天上有很多鸟。","py":"Tiān shang yǒu hěn duō niǎo.","my":"ကောင်းကင်ပေါ်မှာ ငှက်တွေ အများကြီး။"}]};
