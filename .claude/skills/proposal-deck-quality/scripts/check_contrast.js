// node check_contrast.js deck.html
// 文字色と下地のコントラスト比が足りない文字を出す（小さい字4.5未満、大きい字・太字3未満）。
const { open } = require('./fit');
(async () => {
  const { b, p } = await open(process.argv[2]);
  const r = await p.evaluate(() => {
    const parse = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(',').map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
    const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const out = [];
    [...document.querySelectorAll('.page')].forEach((pg, pi) => {
      const w = document.createTreeWalker(pg, NodeFilter.SHOW_TEXT); const seen = new Set();
      while (w.nextNode()) {
        const t = w.currentNode; const txt = t.textContent.trim(); if (txt.length < 2) continue;
        const el = t.parentElement; if (seen.has(el)) continue; seen.add(el);
        const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
        const fg = parse(cs.color); if (!fg) continue;
        let bg = null, e = el, img = false;
        while (e) { const s = getComputedStyle(e); if (s.backgroundImage && s.backgroundImage !== 'none') { img = true; break; } const c = parse(s.backgroundColor); if (c && c.a > 0.5) { bg = c; break; } e = e.parentElement; }
        if (img || !bg) continue;
        const L1 = lum(fg), L2 = lum(bg); const cr = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
        const size = parseFloat(cs.fontSize); const bold = +cs.fontWeight >= 700;
        if (cr < ((size >= 18 || (bold && size >= 14)) ? 3 : 4.5)) out.push(`${pi + 1}\t${cr.toFixed(2)}\t${size}px\t${txt.slice(0, 24)}`);
      }
    });
    return out;
  });
  console.log(r.join('\n')); await b.close();
})();
