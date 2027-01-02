// node build_pdf.js deck.html deck.pdf
// 全ページを調整してPDFにし、ページごとの「N:倍率/空き」を出す。0.93未満・マイナスの行を直す。
const { open } = require('./fit');
(async () => {
  const [,, html, pdf] = process.argv;
  const { b, p } = await open(html);
  const log = await p.evaluate(() => [...document.querySelectorAll('.page')].map((pg, i) => { const bd = pg.querySelector('.body'); if (!bd || !bd.dataset.fit) return null; const [z, f] = bd.dataset.fit.split('/').map(Number); return { i: i + 1, z, f }; }).filter(Boolean));
  const full = log.filter(x => x.z < 0.93 || x.f < 0), sparse = log.filter(x => x.z >= 1.31 && x.f > 120);
  console.log(log.map(x => `${x.i}:${x.z.toFixed(2)}/${x.f}`).join(' '));
  if (full.length) console.log('TOO_FULL（分ける）' + full.map(x => x.i).join(','));
  if (sparse.length) console.log('SPARSE（空きが大きい：画像で見て、間が空きすぎなら要素を大きく・図を足す・別ページと合わせる）' + sparse.map(x => x.i).join(','));
  if (!full.length && !sparse.length) console.log('fit ok');
  await p.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true });
  await b.close();
})();
