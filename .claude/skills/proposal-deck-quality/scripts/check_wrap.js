// node check_wrap.js deck.html
// 短い言葉（3〜10字）が2行に折れている所、左上のラベルが2行になっている所、最終行が1〜2字だけの段落を出す。
const { open } = require('./fit');
(async () => {
  const { b, p } = await open(process.argv[2]);
  const r = await p.evaluate(() => {
    const out = [];
    [...document.querySelectorAll('.page')].forEach((pg, pi) => {
      const l = pg.querySelector('.lbl'); if (l && l.getBoundingClientRect().height > 22) out.push(`${pi + 1}\tラベルが2行\t${l.textContent.trim().slice(0, 30)}`);
      const w = document.createTreeWalker(pg, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) {
        const n = w.currentNode; const t = n.textContent.trim();
        const el = n.parentElement; if (el.closest('.foot')) continue;
        const rg = document.createRange(); rg.selectNodeContents(n);
        const rs = [...rg.getClientRects()].filter(q => q.width > 1);
        const tops = [...new Set(rs.map(q => Math.round(q.top / 3)))];
        if (t.length >= 3 && t.length <= 10 && el.childNodes.length === 1 && tops.length > 1) out.push(`${pi + 1}\t短い言葉の折れ\t${t}`);
        if (t.length > 12 && tops.length > 1) {
          const last = rs.filter(q => Math.round(q.top / 3) === tops[tops.length - 1]);
          const wd = last.reduce((s, q) => s + q.width, 0); const fs = parseFloat(getComputedStyle(el).fontSize);
          if (wd < fs * 2.2) out.push(`${pi + 1}\t最終行が短い\t…${t.slice(-6)}`);
        }
      }
    });
    return out;
  });
  console.log(r.join('\n')); await b.close();
})();
