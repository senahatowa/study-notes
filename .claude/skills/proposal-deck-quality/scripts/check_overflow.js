// node check_overflow.js deck.html [from to]
// 文字が枠・背景のある箱の端に触れる／はみ出す所、overflow:hidden で切れている文字を出す。
const { open } = require('./fit');
(async () => {
  const [,, html, a, z] = process.argv;
  const { b, p } = await open(html);
  const out = await p.evaluate(([a, z]) => {
    const res = []; const pgs = [...document.querySelectorAll('.page')];
    for (let n = +a || 1; n <= (+z || pgs.length); n++) {
      const pg = pgs[n - 1]; const seen = new Set();
      for (const el of pg.querySelectorAll('*')) {
        const cs = getComputedStyle(el);
        if ((cs.overflowX === 'hidden' || cs.textOverflow === 'ellipsis') && el.textContent.trim() && el.scrollWidth > el.clientWidth + 1 && !el.querySelector('img,svg'))
          res.push(`p${n} 切れ ${el.scrollWidth - el.clientWidth}px 「${el.textContent.trim().slice(0, 24)}」`);
      }
      const w = document.createTreeWalker(pg, NodeFilter.SHOW_TEXT); let t;
      while ((t = w.nextNode())) {
        const s = t.textContent.trim(); if (!s) continue;
        let host = t.parentElement;
        while (host && host !== pg) {
          const cs = getComputedStyle(host);
          const box = (parseFloat(cs.borderLeftWidth) > 0 && cs.borderLeftStyle !== 'none') || cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.backgroundImage !== 'none';
          if (box && host.getBoundingClientRect().width < pg.getBoundingClientRect().width * 0.97) break;
          host = host.parentElement;
        }
        if (!host || host === pg || getComputedStyle(host).position === 'absolute') continue;
        const r = document.createRange(); r.selectNodeContents(t);
        const hb = host.getBoundingClientRect(); const cs = getComputedStyle(host);
        const pl = parseFloat(cs.borderLeftWidth) + Math.min(parseFloat(cs.paddingLeft), 3) - 0.6, pr = parseFloat(cs.borderRightWidth) + Math.min(parseFloat(cs.paddingRight), 3) - 0.6;
        for (const q of r.getClientRects()) {
          if (q.width < 1) continue;
          const over = Math.max(hb.left + pl - q.left, q.right - (hb.right - pr));
          if (over > 0.5 && !seen.has(s)) { seen.add(s); res.push(`p${n} +${over.toFixed(1)}px 「${s.slice(0, 24)}」`); }
        }
      }
    }
    return res;
  }, [a, z]);
  console.log(out.join('\n')); await b.close();
})();
