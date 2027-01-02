// ページの高さに合わせて本文(.body)を拡大縮小する。PDF化・画像化・検品で同じ計算を使う。
// 返り値：倍率と、本文の下の空き(px)。倍率0.93未満・空き0未満は「多すぎる」。最大倍率でも空き120px超は「スカスカかもしれない」ので目で見る。
module.exports.FIT = (pg) => {
  const bd = pg.querySelector('.body'); if (!bd) return null;
  const free = () => { const k = bd.lastElementChild; return k ? bd.getBoundingClientRect().bottom - k.getBoundingClientRect().bottom : 0; };
  let z = 1.12; bd.style.zoom = z;
  while (free() < 4 && z > 0.95) { z -= 0.01; bd.style.zoom = z; }
  while (free() > 30 && z < 1.32) { z += 0.01; bd.style.zoom = z; if (free() < 4) { z -= 0.01; bd.style.zoom = z; break; } }
  const f0 = Math.round(free());
  // 残った空きは要素の間に配る（通った版と同じ）。空きが大きいページは build_pdf.js が知らせるので、目で見てスカスカなら直す。
  if (f0 > 0) bd.style.justifyContent = 'space-between';
  bd.dataset.fit = z.toFixed(2) + '/' + f0;
  return { z: +z.toFixed(2), free: f0 };
};
module.exports.open = async (html, opts = {}) => {
  const { chromium } = require('playwright');
  const b = await chromium.launch(); const p = await b.newPage(opts);
  await p.goto('file://' + require('path').resolve(html), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.addScriptTag({ content: 'window.__FIT=' + module.exports.FIT.toString() });
  await p.evaluate(() => document.querySelectorAll('.page').forEach(pg => window.__FIT(pg)));
  return { b, p };
};
