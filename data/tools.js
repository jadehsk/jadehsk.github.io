/* Tools tab — Chinese corner. All locked for now: content will be added later from collected sources.
   (A first draft of the content is kept outside the app in E:\\hsk-app\\tools-draft\\tools-draft.js.)
   m = မြန်မာ, e = English. Set locked:false and add intro/groups to open a tool. */
window.HSK_TOOLS = [
  {
    "id": "pinyin",
    "zh": "拼音",
    "m": "ပင်ယင်း အသံထွက်",
    "e": "Pinyin",
    "icon": "record_voice_over",
    "tint": "sky",
    "ch": "拼",
    "sub": {
      "m": "အသံ ၄ မျိုး၊ ဗျည်း၊ သရ — နှိပ်ပြီး နားထောင်",
      "e": "Tones, initials, finals — tap to listen",
      "z": "声调、声母、韵母，点一下听"
    },
    "locked": true
  },
  {
    "id": "strokes",
    "zh": "笔画",
    "m": "ရေးချက်",
    "e": "Strokes",
    "icon": "gesture",
    "tint": "rose",
    "ch": "笔",
    "sub": {
      "m": "အခြေခံ ရေးချက်တွေနဲ့ ရေးရမယ့် အစီအစဉ်",
      "e": "Basic strokes and stroke order",
      "z": "基本笔画和笔顺规则"
    },
    "locked": true
  },
  {
    "id": "measure",
    "zh": "量词",
    "m": "ရေတွက်ပုဒ်",
    "e": "Measure words",
    "icon": "category",
    "tint": "mint",
    "ch": "量",
    "sub": {
      "m": "个、本、张… ဘယ်အရာနဲ့ ဘယ်ဟာ သုံးလဲ",
      "e": "个, 本, 张… which goes with what",
      "z": "个、本、张……搭配什么"
    },
    "locked": true
  },
  {
    "id": "polyphone",
    "zh": "多音字",
    "m": "အသံကွဲ စာလုံး",
    "e": "Polyphones",
    "icon": "graphic_eq",
    "tint": "lav",
    "ch": "音",
    "sub": {
      "m": "စာလုံးတစ်လုံး အသံ ၂ မျိုး — 长 cháng/zhǎng",
      "e": "One character, two readings — 长 cháng/zhǎng",
      "z": "一个字两个读音——长 cháng/zhǎng"
    },
    "locked": true
  },
  {
    "id": "redup",
    "zh": "重叠词",
    "m": "ထပ်ကျော့ စကားလုံး",
    "e": "Reduplication",
    "icon": "repeat",
    "tint": "peach",
    "ch": "叠",
    "sub": {
      "m": "看看၊ 休息休息၊ 高高兴兴 — ဘာလို့ ထပ်ပြောလဲ",
      "e": "看看, 休息休息, 高高兴兴 — why repeat?",
      "z": "看看、休息休息、高高兴兴"
    },
    "locked": true
  },
  {
    "id": "idioms",
    "zh": "成语",
    "m": "စကားပုံ",
    "e": "Idioms",
    "icon": "auto_stories",
    "tint": "butter",
    "ch": "成",
    "sub": {
      "m": "အသုံးအများဆုံး 成语 — level၊ ခေါင်းစဉ်၊ ပုံစံအလိုက်",
      "e": "Four-character idioms for everyday use",
      "z": "常用四字成语"
    },
    "intro": {"m": "成语 ဆိုတာ အများအားဖြင့် စာလုံး ၄ လုံးပါတဲ့ ပုံသေစကားတွေပါ။ စာလုံးတစ်လုံးချင်း အဓိပ္ပာယ်ကို ပေါင်းကြည့်ရင် မှတ်ရလွယ်တယ်။ ဒီမှာ နေ့စဉ် အသုံးအများဆုံး 成语 တွေကို HSK level၊ ကောင်း/ဆိုး ဘက်၊ ဝါကျထဲ သုံးပုံနဲ့ ပြထားတယ်။"},
    "groups": [{"kind": "idiom", "src": "data/chengyu.js"}],
    "locked": false
  },
  {
    "id": "sayings",
    "zh": "俗语",
    "m": "ဆိုရိုးစကား",
    "e": "Common sayings",
    "icon": "format_quote",
    "tint": "peach",
    "ch": "俗",
    "sub": {
      "m": "လူတွေ နေ့စဉ် ပြောတဲ့ ဆိုရိုးစကားတွေ",
      "e": "Sayings people use every day",
      "z": "日常常说的俗语"
    },
    "locked": true
  },
  {
    "id": "quotes",
    "zh": "名言",
    "m": "အဆိုအမိန့်",
    "e": "Famous quotes",
    "icon": "lightbulb",
    "tint": "sky",
    "ch": "名",
    "sub": {
      "m": "နာမည်ကျော် 名言/格言 တွေ",
      "e": "Famous quotes and maxims",
      "z": "名言和格言"
    },
    "locked": true
  },
  {
    "id": "stories",
    "zh": "故事",
    "m": "ပုံပြင်",
    "e": "Stories",
    "icon": "menu_book",
    "tint": "teal",
    "ch": "故",
    "sub": {
      "m": "HSK 1–2 စကားလုံးနဲ့ ပုံပြင်တိုလေးတွေ",
      "e": "Short fables in easy Chinese",
      "z": "用简单汉语讲的小故事"
    },
    "locked": true
  },
  {
    "id": "poems",
    "zh": "古诗",
    "m": "ရှေးကဗျာ",
    "e": "Classic poems",
    "icon": "history_edu",
    "tint": "lav",
    "ch": "诗",
    "sub": {
      "m": "တရုတ်လူတိုင်း အလွတ်ရတဲ့ ထန်ခေတ် ကဗျာတိုလေးတွေ",
      "e": "Short Tang poems every Chinese person knows",
      "z": "人人会背的唐诗"
    },
    "locked": true
  },
  {
    "id": "twisters",
    "zh": "绕口令",
    "m": "လျှာလိမ်စကား",
    "e": "Tongue twisters",
    "icon": "speed",
    "tint": "sky",
    "ch": "绕",
    "sub": {
      "m": "အသံထွက် လေ့ကျင့်ရန် — ဖြည်းဖြည်းကနေ မြန်မြန်",
      "e": "Pronunciation drills — slow, then fast",
      "z": "练发音，先慢后快"
    },
    "locked": true
  }
];
