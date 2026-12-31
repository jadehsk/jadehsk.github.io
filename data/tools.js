/* Tools tab — Chinese corner, shown in this order: most useful / most used first (user, 2026-12-31).
   A new tool goes where it belongs by use, not at the end. href = the tool has its own page (games: #/game).
   m = မြန်မာ, e = English. locked:true = no content yet. */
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
      "m": "အသံထွက် အခြေခံကနေ အသံပြောင်းတာအထိ",
      "e": "Tones, initials, finals, spelling and tone changes",
      "z": "声调、声母、韵母、拼写和音变"
    },
    "groups": [{"kind": "pinyin", "src": "data/pinyin.js"}],
    "locked": false
  },
  {
    "id": "game",
    "zh": "游戏",
    "m": "ဂိမ်း",
    "e": "Games",
    "icon": "sports_esports",
    "tint": "butter",
    "ch": "戏",
    "href": "#/game",
    "locked": false
  },
  {
    "id": "measure",
    "zh": "量词",
    "m": "မျိုးပြစကားလုံး",
    "e": "Measure words",
    "icon": "category",
    "tint": "mint",
    "ch": "量",
    "sub": {
      "m": "个、本、张… ဘယ်အရာနဲ့ ဘယ်ဟာ သုံးလဲ",
      "e": "个, 本, 张… which goes with what",
      "z": "个、本、张……搭配什么"
    },
    "groups": [{"kind": "measure", "src": "data/liangci.js"}],
    "locked": false
  },
  {
    "id": "radicals",
    "zh": "偏旁部首",
    "m": "စာလုံးအစိတ်အပိုင်း",
    "e": "Radicals",
    "icon": "extension",
    "tint": "teal",
    "ch": "部",
    "sub": {
      "m": "氵 = ရေ၊ 扌 = လက် — အဓိပ္ပာယ်နဲ့ အသံ ခန့်မှန်းနည်း၊ 部首 နဲ့ စာလုံးရှာ",
      "e": "氵 = water, 扌 = hand — guess meaning and sound, look up by radical",
      "z": "偏旁的意思、名称，声旁，部首查字"
    },
    "groups": [{"kind": "radicals", "src": "data/bushou.js"}],
    "locked": false
  },
  {
    "id": "strokes",
    "zh": "笔画",
    "m": "စုတ်ချက်",
    "e": "Strokes",
    "icon": "gesture",
    "tint": "rose",
    "ch": "笔",
    "sub": {
      "m": "စုတ်ချက်နာမည်၊ ရေးတဲ့အစဉ်၊ ဆင်တူစာလုံး၊ စုတ်ချက်နဲ့ ရှာ",
      "e": "Basic strokes and stroke order",
      "z": "基本笔画和笔顺规则"
    },
    "groups": [{"kind": "strokes", "src": "data/bihua.js"}],
    "locked": false
  },
  {
    "id": "jinfan",
    "zh": "近义词·反义词",
    "m": "ဆင်တူ၊ ဆန့်ကျင်ဘက်",
    "e": "Synonyms & opposites",
    "icon": "compare_arrows",
    "tint": "teal",
    "ch": "反",
    "sub": {
      "m": "ဆင်တူစကားလုံး ဘာကွာလဲ၊ ဆန့်ကျင်ဘက်က ဘာလဲ",
      "e": "How similar words differ, and what the opposite is",
      "z": "近义词辨析和反义词"
    },
    "groups": [{"kind": "jinfan", "src": "data/jinfan.js"}],
    "locked": false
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
    "groups": [{"kind": "polyphone", "src": "data/duoyin.js"}],
    "locked": false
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
    "groups": [{"kind": "redup", "src": "data/chongdie.js"}],
    "locked": false
  },
  {
    "id": "slang",
    "zh": "流行语",
    "m": "ခေတ်စကား၊ ဗန်းစကား",
    "e": "Slang",
    "icon": "forum",
    "tint": "rose",
    "ch": "潮",
    "sub": {
      "m": "လူငယ်တွေနဲ့ အွန်လိုင်းသုံး စကား၊ အတိုကောက်၊ စာပို့စကား",
      "e": "What young people say, short forms and chat language",
      "z": "网络流行语、缩写和聊天用语"
    },
    "groups": [{"kind": "liuxing", "src": "data/liuxing.js"}],
    "locked": false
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
      "m": "နေ့စဉ်ပြောတဲ့ စကားတွေ၊ မြန်မာစကားပုံနဲ့ တွဲပြ",
      "e": "Sayings people use every day",
      "z": "日常常说的俗语"
    },
    "groups": [{"kind": "say", "src": "data/suyu.js"}],
    "locked": false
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
    "groups": [{"kind": "twister", "src": "data/raokou.js"}],
    "locked": false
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
    "groups": [{"kind": "say", "src": "data/mingyan.js"}],
    "locked": false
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
      "m": "唐诗 ၃၀၀ — အဓိပ္ပာယ်၊ နောက်ခံ၊ ဘယ်အချိန်မှာ သုံးလဲ",
      "e": "300 Tang poems with meaning and background",
      "z": "唐诗三百首，有拼音和讲解"
    },
    "groups": [{"kind": "gushi", "src": "data/gushi.js"}],
    "locked": false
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
  }
];
