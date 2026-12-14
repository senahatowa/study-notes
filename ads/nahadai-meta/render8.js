// 課題攻め（求人）版の広告を書き出す：node render8.js
const {chromium}=require('playwright'); const path=require('path');
const SIZES={feed:[1350,'4x5'],sq:[1080,'1x1'],story:[1920,'9x16']};
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920}});
for(const v of ['1','2','3','4'])for(const [s,[h,tag]] of Object.entries(SIZES)){
  await pg.setViewportSize({width:1080,height:h});
  await pg.goto('file://'+path.join(__dirname,'creative8.html')+`?v=${v}&s=${s}`);
  await pg.waitForSelector('body[data-ready]'); await pg.waitForTimeout(300);
  const bad=await pg.evaluate(([s])=>{const out=[];const top=s==='story'?270:56,bot=s==='story'?1920-384:innerHeight-40;
    document.querySelectorAll('.ad *').forEach(e=>{if(e.classList.contains('note')||e.tagName==='SECTION')return;const r=e.getBoundingClientRect();
      if(r.width&&(r.left<60||r.right>1020||r.top<top||r.bottom>bot))out.push(e.className||e.tagName)});return [...new Set(out)]},[s]);
  const f=`out8/nahadai8_kyujin${v}_${tag}.png`;
  await pg.locator('#ad').screenshot({path:path.join(__dirname,f)});
  console.log(f, bad.length?'NG '+bad.join(','):'ok');}
await b.close();})();
