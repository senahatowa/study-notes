// 使い方: node render.js  → out/ に6枚のPNGを書き出す
const { chromium } = require('playwright');
const path = require('path');
const sizes = { feed: [1080, 1350], sq: [1080, 1080], story: [1080, 1920] };
const names = { feed: '4x5_feed', sq: '1x1_feed', story: '9x16_story' };
(async () => {
  const browser = await chromium.launch();
  for (const v of ['a', 'b']) for (const [s, [w, h]] of Object.entries(sizes)) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await page.goto('file://' + path.join(__dirname, 'creative.html') + `?v=${v}&s=${s}`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    // はみ出し検査
    const over = await page.evaluate(() => [...document.querySelectorAll('.eyebrow,h1 .l,.sub1,.sub2,.chart')]
      .filter(e => { const r = e.getBoundingClientRect(); return r.left < 70 || r.right > 1010; }).map(e => e.textContent.slice(0, 12)));
    const out = path.join(__dirname, 'out', `nahadai_${v.toUpperCase()}_${names[s]}.png`);
    await page.locator('#ad').screenshot({ path: out });
    console.log(out, over.length ? 'OVERFLOW:' + over.join('|') : 'ok');
    await page.close();
  }
  await browser.close();
})();
