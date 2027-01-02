// node check_images.js deck.html
// 表示の大きさに対して解像度が足りない画像（1.6倍未満）を出す。荒れた画像は「手抜き」に見える。
const { open } = require('./fit');
(async () => {
  const { b, p } = await open(process.argv[2]);
  await p.waitForTimeout(800);
  const r = await p.evaluate(async () => {
    const out = []; const nat = {};
    const size = u => nat[u] || (nat[u] = new Promise(res => { const i = new Image(); i.onload = () => res([i.naturalWidth, i.naturalHeight]); i.onerror = () => res([0, 0]); i.src = u; }));
    const pgs = [...document.querySelectorAll('.page')];
    for (let k = 0; k < pgs.length; k++) for (const el of pgs[k].querySelectorAll('*')) {
      let u = null, cover = false;
      if (el.tagName === 'IMG') u = el.src; else { const m = (getComputedStyle(el).backgroundImage || '').match(/url\("(.*?)"\)/); if (m) { u = m[1]; cover = true; } }
      if (!u || u.endsWith('.svg') || u.startsWith('data:image/svg')) continue;
      const rc = el.getBoundingClientRect(); if (rc.width < 30 || rc.height < 30) continue;
      const [w, h] = await size(u); if (!w) { out.push(`${k + 1}\t読めない画像\t${u.slice(-40)}`); continue; }
      const s = (cover || (el.tagName === 'IMG' && getComputedStyle(el).objectFit === 'cover')) ? Math.min(w / rc.width, h / rc.height) : w / rc.width;
      if (s < 1.6) out.push(`${k + 1}\t${s.toFixed(2)}倍\t${Math.round(rc.width)}x${Math.round(rc.height)}\t${w}x${h}\t${u.startsWith('data:') ? 'data' : u.split('/').pop()}`);
    }
    return out;
  });
  console.log(r.join('\n')); await b.close();
})();
