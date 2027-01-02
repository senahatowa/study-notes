// node check_contain.js deck.html
// 枠や背景のある箱から、中の要素が飛び出している所と、ページの左右の余白に食い込む所を出す。
const { open } = require('./fit');
(async () => {
  const { b, p } = await open(process.argv[2]);
  const r = await p.evaluate(() => {
    const out = [];
    [...document.querySelectorAll('.page')].forEach((pg, i) => {
      const seen = new Set(); const PG = pg.getBoundingClientRect();
      pg.querySelectorAll('*').forEach(par => {
        const ps = getComputedStyle(par); const P = par.getBoundingClientRect();
        if (i > 0 && P.width > 2 && (P.right > PG.right - 20 || P.left < PG.left + 20) && ps.position !== 'absolute' && !par.closest('.cover,.divider')) {
          const k = 'pg' + (par.textContent || '').slice(0, 10); if (!seen.has(k)) { seen.add(k); out.push(`${i + 1} 余白に食い込み ${(par.textContent || '').trim().slice(0, 24)}`); }
        }
        const boxed = (ps.borderLeftWidth != '0px' && ps.borderRightWidth != '0px') || ps.backgroundColor != 'rgba(0, 0, 0, 0)' || ps.backgroundImage != 'none';
        if (!boxed || ps.overflow == 'hidden' || ps.overflowX == 'hidden' || P.width < 20 || P.height < 10) return;
        par.querySelectorAll('*').forEach(c => {
          if (getComputedStyle(c).position == 'absolute') return;
          const C = c.getBoundingClientRect(); if (C.width < 2 || C.height < 2) return;
          const o = Math.max(C.right - P.right, P.left - C.left, C.bottom - P.bottom);
          if (o > 2) { const k = (c.textContent || '').trim().slice(0, 24); if (!seen.has(k)) { seen.add(k); out.push(`${i + 1} +${o.toFixed(0)}px ${c.tagName} ${k} ⊂ ${(par.textContent || '').trim().slice(0, 16)}`); } }
        });
      });
    });
    return out;
  });
  console.log(r.join('\n')); await b.close();
})();
