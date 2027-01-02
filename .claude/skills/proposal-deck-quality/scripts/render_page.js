// node render_page.js deck.html N out.png [scale]
// 1ページだけをPDFと同じ調整で画像にする。出力「N:倍率/空き」。倍率<0.93 か 空き<0 なら詰め込みすぎ、倍率1.32で空き120超なら目でスカスカでないか見る。
const { open } = require('./fit');
(async () => {
  const [,, html, n, out, sc] = process.argv;
  const { b, p } = await open(html, { deviceScaleFactor: +(sc || 1.3) });
  const r = await p.evaluate((n) => { const bd = document.querySelectorAll('.page')[n - 1].querySelector('.body'); return n + ':' + (bd && bd.dataset.fit || '-'); }, +n);
  console.log(r);
  await p.locator('.page').nth(+n - 1).screenshot({ path: out });
  await b.close();
})();
