/* Stroke-type naming from Hanzi Writer median lines (coordinates: 1024 box, y points up).
   Heuristic: splits each stroke's median into direction segments and maps the pattern to a
   standard stroke name (横、竖、撇、点、捺、提、横折、竖钩 …). Accuracy is high for common
   strokes; unusual compound strokes may get a close-but-generic name. */
(function () {
  const PY = { 横: 'héng', 竖: 'shù', 撇: 'piě', 点: 'diǎn', 捺: 'nà', 提: 'tí', 钩: 'gōu', 折: 'zhé', 弯: 'wān', 斜: 'xié', 卧: 'wò' };
  // note: 横撇 etc. read as compound names
  const MY = { 横: 'အလျား', 竖: 'ဒေါင်', 撇: 'ဘယ်စောင်း', 点: 'အစက်', 捺: 'ညာစောင်း', 提: 'ပင့်', 钩: 'ချိတ်', 折: 'ချိုး', 弯: 'ကွေး', 斜: 'စောင်း', 卧: 'လှဲ' };
  const TABLE = {
    'H': '横', 'T': '提', 'D': '竖', 'P': '撇', 'N': '捺',
    'H D': '横折', 'H P': '横撇', 'H G': '横钩', 'H T': '横折提',
    'D H': '竖折', 'D T': '竖提', 'D G': '竖钩', 'D P': '竖撇',
    'P H': '撇折', 'P T': '撇折', 'P N': '撇点',
    'N G': '斜钩', 'N H': '捺', 'H N': '横撇',
    'H D G': '横折钩', 'H D T': '横折提', 'H D H': '横折折', 'H P G': '横折钩', 'H N G': '横折弯钩',
    'D H G': '竖弯钩', 'D H D': '竖折折', 'D N G': '竖弯钩', 'D T G': '竖弯钩',
    'H D H G': '横折弯钩', 'H D H D': '横折折折', 'H P H P': '横折折撇', 'H D H P': '横折折撇',
    'D H D G': '竖折折钩', 'D H P G': '竖折折钩', 'H P H G': '横折折折钩', 'H D H D G': '横折折折钩', 'H P H P G': '横折折折钩',
  };
  function dirOf(a, len) {
    // a: degrees, 0 = right, -90 = down
    if (a > -25 && a <= 25) return 'H';
    if (a > 25 && a <= 75) return 'T';
    if (a > -65 && a <= -25) return 'N';
    if (a > -115 && a <= -65) return 'D';
    if (a <= -115 || a > 165) return 'P';
    return 'G'; // up / up-left (75..165)
  }
  function segments(m) {
    const segs = [];
    for (let i = 1; i < m.length; i++) {
      const dx = m[i][0] - m[i - 1][0], dy = m[i][1] - m[i - 1][1];
      const len = Math.hypot(dx, dy);
      if (len < 1) continue;
      const a = Math.atan2(dy, dx) * 180 / Math.PI;
      const last = segs[segs.length - 1];
      if (last) {
        let diff = Math.abs(a - last.a); if (diff > 180) diff = 360 - diff;
        if (diff < 38) { last.dx += dx; last.dy += dy; last.len += len; last.a = Math.atan2(last.dy, last.dx) * 180 / Math.PI; continue; }
      }
      segs.push({ dx, dy, len, a });
    }
    return segs;
  }
  function classify(median) {
    let segs = segments(median);
    const total = segs.reduce((s, x) => s + x.len, 0) || 1;
    // drop tiny wobble segments, but keep a short final hook
    segs = segs.filter((s, i) => s.len > total * 0.12 || (i === segs.length - 1 && i > 0 && s.len > 28));
    if (!segs.length) return '点';
    let codes = segs.map(s => dirOf(s.a, s.len));
    // merge consecutive identical codes
    codes = codes.filter((c, i) => i === 0 || c !== codes[i - 1]);
    // a final short leftward/downward-left flick after a vertical is a hook
    if (codes.length >= 2) {
      const ls = segs[segs.length - 1];
      if (codes[codes.length - 1] === 'P' && ls.len < total * 0.25 && codes[codes.length - 2] !== 'H') codes[codes.length - 1] = 'G';
    }
    const key = codes.join(' ');
    if (key === 'N') return total < 330 ? '点' : '捺';
    if (key === 'P' && total < 170) return '点';
    if (key === 'N G') return segs[0].a > -45 ? '卧钩' : '斜钩';
    if (TABLE[key]) return TABLE[key];
    // generic: first stroke + 折 for middle turns + final hook/flick
    const base = { H: '横', D: '竖', P: '撇', N: '点', T: '提', G: '钩' };
    let name = base[codes[0]];
    for (let i = 1; i < codes.length; i++) {
      const c = codes[i];
      if (i === codes.length - 1 && c === 'G') name += '钩';
      else if (i === codes.length - 1 && c === 'T') name += '提';
      else name += '折';
    }
    return name;
  }
  function pinyin(name) { return Array.from(name).map(c => PY[c] || '').join(''); }
  function burmese(name) { return Array.from(name).map(c => MY[c] || '').filter(Boolean).join('·'); }
  // Preferred: per-character stroke-type data (data/stroke-types.js); geometry only breaks ties
  function namesFor(ch, medians) {
    const codes = window.STROKE_TYPES && window.STROKE_TYPES[ch];
    if (!codes || codes.length !== medians.length) return medians.map(classify);
    const fix = (window.STROKE_FIX && window.STROKE_FIX[ch]) || {};
    return Array.from(codes).map((c, i) => {
      if (fix[i]) return fix[i];
      const opt = (window.STROKE_TABLE[c] || '').split('|');
      if (opt.length < 2) return opt[0] || classify(medians[i]);
      const segs = segments(medians[i]).filter(x => x.len > 25);
      const dirs = segs.map(x => dirOf(x.a));
      if (c === 'e') { const first = segs[0], last = segs[segs.length - 1]; return segs.length > 1 && last.len < first.len * 0.6 ? '横钩' : '横撇'; }
      if (c === 'y') return segs[0] && segs[0].a > -42 ? '卧钩' : '斜钩';
      if (c === 'w') return dirs[1] === 'P' || dirs[1] === 'N' ? '横撇弯钩' : '横折折折钩';
      return opt[0];
    });
  }
  window.StrokeNames = { classify, namesFor, pinyin, burmese };
})();
