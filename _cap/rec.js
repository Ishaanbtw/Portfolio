// The real web build of the app, driven through one flow on a clock we own: every frame is exactly 1/60 s.
const p=require('puppeteer-core'),fs=require('fs');
const CLOCK=()=>{
  if(window.__ck)return;const R={raf:requestAnimationFrame.bind(window),st:setTimeout.bind(window),D:Date};
  let now=0,id=1,rafs=new Map(),ts=new Map();const t0=new Date(2026,11,31,9,41).getTime();
  performance.now=()=>now;
  window.requestAnimationFrame=f=>{rafs.set(++id,f);return id};window.cancelAnimationFrame=i=>rafs.delete(i);
  window.setTimeout=(f,d,...a)=>{if(typeof f!=='function')return 0;ts.set(++id,{at:now+Math.max(0,+d||0),f,a});return id};
  window.setInterval=(f,d,...a)=>{d=Math.max(4,+d||0);ts.set(++id,{at:now+d,f,a,ev:d});return id};
  window.clearTimeout=window.clearInterval=i=>ts.delete(i);
  Date.now=()=>t0+now;
  const seen=new WeakMap();
  window.__ck={step(dt){
    const to=now+dt;
    for(let g=0;g<400;g++){let b=null,bi;for(const[i,t]of ts)if(t.at<=to&&(!b||t.at<b.at)){b=t;bi=i}if(!b)break;now=Math.max(now,b.at);if(b.ev)b.at+=b.ev;else ts.delete(bi);try{b.f(...b.a)}catch(e){console.error(e)}}
    now=to;const r=[...rafs.values()];rafs.clear();for(const f of r)try{f(now)}catch(e){console.error(e)}
    for(const a of document.getAnimations()){if(!seen.has(a)){if(a.playState==='finished')continue;seen.set(a,now);a.pause()}
      const el=now-seen.get(a),e=a.effect&&a.effect.getComputedTiming().endTime;if(e!==undefined&&el>=e){try{a.finish()}catch(_){a.currentTime=el}}else a.currentTime=el}
  },now:()=>now};
};
const BAR=fs.readFileSync(__dirname+'/bar.txt','utf8');
const HOST=(t)=>`<!doctype html><meta charset=utf8><style>html,body{margin:0;background:#000;overflow:hidden}iframe{position:absolute;inset:0;width:402px;height:874px;border:0}
.bar{position:absolute;left:0;right:0;top:0;height:54px;padding:8px 27px 0 46px;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;pointer-events:none;color:#fff;transition:color .3s;z-index:3}.on-light{color:#000}.bar b{font:600 17px/1 -apple-system,Inter,sans-serif;letter-spacing:-.02em}.bar svg{width:78px;height:14px}.home{position:absolute;left:131px;bottom:8px;width:140px;height:5px;border-radius:3px;background:#000;z-index:3;mix-blend-mode:normal}.bar:not(.on-light)~.home{background:#fff}
#tap{position:absolute;width:44px;height:44px;margin:-22px;border-radius:50%;background:rgba(120,120,120,.45);box-shadow:0 0 0 1px rgba(255,255,255,.4);opacity:0;z-index:4;pointer-events:none}</style>
${BAR.replace('9:41',t||'9:41')}<i class=home></i><iframe src="/punch-app"></iframe><div id=tap></div><script>addEventListener('message',e=>{if(e.data&&'punchLock' in e.data)document.querySelector('.bar b').style.opacity=e.data.punchLock?0:1;if(e.data&&e.data.punchBar)document.querySelector('.bar').classList.toggle('on-light',e.data.punchBar==='dark')})</script>`;
const PAGE=fs.readFileSync(process.env.SITE+'/punch-app/index.html','utf8');
module.exports=async function(o){
  const b=await p.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',protocolTimeout:600000,args:['--no-sandbox','--no-proxy-server','--force-color-profile=srgb','--disable-lcd-text','--font-render-hinting=none']});
  const g=await b.newPage();await g.setViewport({width:402,height:874,deviceScaleFactor:o.dpr||2});
  await g.setRequestInterception(true);g.on('request',r=>r.url().endsWith('/__h')?r.respond({status:200,contentType:'text/html',body:HOST(o.time)})
    :/\/__f\//.test(r.url())?r.respond({status:200,contentType:'font/otf',body:fs.readFileSync(__dirname+'/'+r.url().split('/').pop())})
    :/punch-app\/?$/.test(r.url())?r.respond({status:200,contentType:'text/html',body:PAGE}):r.continue());
  g.on('pageerror',e=>console.log('ERR',e.message.slice(0,200)));
  await g.evaluateOnNewDocument(CLOCK);
  await g.goto('http://localhost:8124/__h',{waitUntil:'load'});
  const app=()=>g.frames().find(f=>/punch-app/.test(f.url())||f!==g.mainFrame());
  const fonts=async()=>console.log('fonts',JSON.stringify(await app().evaluate(()=>{const w=f=>{const c=document.createElement('canvas').getContext('2d');c.font='40px '+f;return c.measureText('Review and edit the plan').width.toFixed(2)};return{app:w('"HelveticaNeue-Medium"'),neue:w('500 1px serif'),arial:w('Arial')}})));const real=ms=>new Promise(r=>setTimeout(r,ms));
  let n=0,on=false,taps=[];const marks={};if(o.out)fs.mkdirSync(o.out,{recursive:true});
  const cdp=g._client();
  const S=async(fr=1)=>{for(let i=0;i<fr;i++){
    const f=app();await Promise.all([g.evaluate(()=>window.__ck&&__ck.step(1000/60)),f.evaluate(()=>window.__ck&&__ck.step(1000/60)).catch(()=>{})]);
    if(taps.length){const t=taps[0];t.k++;const u=t.k,op=u<8?u/8:u<18?1:Math.max(0,1-(u-18)/12),s=u<8?1.25-.25*u/8:1;await g.evaluate((x,y,op,s)=>{tap.style.cssText=`left:${x}px;top:${y}px;opacity:${op};transform:scale(${s})`},t.x,t.y,op,s);if(u>=30)taps.shift()}
    if(on&&o.out){const r=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:95,optimizeForSpeed:true});fs.writeFileSync(`${o.out}/${String(n).padStart(5,'0')}.jpg`,Buffer.from(r.data,'base64'));n++;}
    else{n+=on?1:0;await f.evaluate(()=>0).catch(()=>{})}}};
  const find=async(text,nth=0)=>{for(let k=0;k<200;k++){const r=await app().evaluate((t,nth)=>{const m=t instanceof Object?null:t;const h=[...document.querySelectorAll('div,span')].filter(n=>!n.children.length&&(m.endsWith('…')?n.textContent.trim().startsWith(m.slice(0,-1)):n.textContent.trim()===m)&&n.getBoundingClientRect().width);const e=h[nth<0?h.length+nth:nth];if(!e)return null;const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},text,nth).catch(()=>null);if(r)return r;await S(3);await real(15)}throw Error('not found '+text)};
  const api={S,sec:s=>S(Math.round(s*60)),g,app,real,marks,mark:k=>{marks[k]=n;console.log(k,n)},n:()=>n,start:()=>{on=true;n=0},stop:()=>{on=false},
    go:async(path)=>{await app().evaluate(p=>{history.pushState({},'','/punch-app'+p);dispatchEvent(new PopStateEvent('popstate',{state:{}}))},path);await S(6)},
    find,shot:f=>g.screenshot({path:f}),
    async at(x,y){taps.push({x,y,k:0});await S(8);await g.mouse.move(x,y);await g.mouse.down();await S(4);await g.mouse.up();await S(2)},
    async tap(t,nth,dx=0,dy=0){const[x,y]=await find(t,nth);await api.at(x+dx,y+dy)},
    async drag(x0,y0,x1,y1,fr=30,hold=0){taps=[];const show=(x,y,op)=>g.evaluate((x,y,op)=>{tap.style.cssText=`left:${x}px;top:${y}px;opacity:${op}`},x,y,op);await show(x0,y0,1);await g.mouse.move(x0,y0);await g.mouse.down();await S(6);for(let i=1;i<=fr;i++){const u=i/fr,e=u<.5?2*u*u:1-2*(1-u)*(1-u),x=x0+(x1-x0)*e,y=y0+(y1-y0)*e;await show(x,y,1);await g.mouse.move(x,y);await S(1)}await S(hold);await g.mouse.up();await show(x1,y1,0);await S(2)},
    async scroll(dy,fr=50){for(let i=1;i<=fr;i++){await app().evaluate((dy,a,b)=>{const E=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;let best=null;for(const d of document.querySelectorAll('div'))if(d.scrollHeight>d.clientHeight+8&&d.clientHeight>300&&/auto|scroll/.test(getComputedStyle(d).overflowY)&&d.getBoundingClientRect().width>200&&d.getBoundingClientRect().left>-10&&d.getBoundingClientRect().left<20)best=d;if(best)best.scrollTop+=dy*(E(b)-E(a))+(best.__r||0)},dy,(i-1)/fr,i/fr);await S(1)}},
    async type(ds,gap=9){for(const d of ds){const[x,y]=await find(d,-1);await g.mouse.move(x,y);await g.mouse.down();await S(3);await g.mouse.up();await S(gap)}},
    time:t=>g.evaluate(t=>{document.querySelector('.bar b').textContent=t},t),home:v=>g.evaluate(v=>{document.querySelector('.home').style.display=v?'':'none'},v),
    text:()=>app().evaluate(()=>document.body.innerText.slice(0,700))};
  try{await o.run(api)}finally{if(o.out)fs.writeFileSync(o.out+'.json',JSON.stringify({n,marks}));await b.close()}
};
