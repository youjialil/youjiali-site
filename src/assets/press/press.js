{
  const root = document.querySelector('#archive');
  const input = root.querySelector('input'),
    empty = root.querySelector('.empty');
  const filters = [...root.querySelectorAll('.filters button')];
  const rows = [...root.querySelectorAll('.record')];
  root.querySelector('.tools').hidden = false;
  let selected = 0;
  function update() {
    const words = input.value.toLowerCase().trim().split(/\s+/);
    let count = 0;
    filters.forEach((btn, i) =>
      btn.setAttribute('aria-pressed', i === selected),
    );
    for (const row of rows) {
      row.hidden =
        (selected !== 0 &&
          !row.dataset.tech.split(',').includes(String(selected))) ||
        !words.every((word) => row.textContent.toLowerCase().includes(word));
      if (!row.hidden) count++;
    }
    empty.hidden = count > 0;
    root.querySelector('output').textContent =
      count + ' / ' + rows.length + ' 项';
  }
  filters.forEach(
    (btn, i) =>
      (btn.onclick = () => {
        selected = i;
        update();
      }),
  );
  input.oninput = update;
  empty.querySelector('button').onclick = () => {
    selected = 0;
    input.value = '';
    update();
    input.focus();
  };

  update();
}
// Centerlines in plate coordinates. Pressure follows the direction of the nib.
function writeCover(stock) {
  const sheet=document.createElement('canvas')
  sheet.width=1585; sheet.height=992
  const ctx=sheet.getContext('2d')
  ctx.fillStyle=ctx.createPattern(stock,'repeat')
  ctx.fillRect(0,0,sheet.width,sheet.height)
  ctx.globalCompositeOperation='multiply'
  ctx.strokeStyle='#dc341ce0'
  for(let i=0;i<153;i++){
    ctx.beginPath()
    ctx.ellipse(748,-138,630-i*3.8,473-i*2.75,-.105,0,Math.PI*2)
    ctx.lineWidth=1.25+Math.min(2.8,i*.043)
    ctx.stroke()
  }
  for(let i=0;i<23;i++){
    ctx.beginPath()
    ctx.moveTo(137+i*5,-12)
    ctx.bezierCurveTo(80+i*4,440,1190-i*18,531,768-i*4,646)
    ctx.bezierCurveTo(245+i*14,782,831-i*9,834,686+i*26,1060)
    ctx.lineWidth=1.45
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(768-i*4,646)
    ctx.bezierCurveTo(982+i*12,598+i*6,1335+i*9,597+i*12,1610,755+i*11)
    ctx.stroke()
  }
  ctx.globalCompositeOperation='source-over'
  const lines=[
   'M35 416 C86 376 123 297 148 310 C171 324 68 479 123 497 C173 514 253 348 270 305 C248 359 171 647 74 648 C-17 649 111 550 202 486 Q263 441 339 340',
   'M405 337 C413 266 299 334 287 443 C274 561 401 465 418 354 C434 248 320 344 394 377 Q444 396 523 305',
   'M524 304 C501 367 431 510 496 492 C549 477 611 339 624 300 C609 345 531 537 620 475 Q682 427 757 297 C721 418 640 653 545 640 C480 631 602 546 686 482 Q755 424 863 295',
   'M863 295 C827 377 745 550 883 445 Q920 412 970 332',
   'M1057 339 C1060 255 944 304 914 430 C887 553 1016 426 1077 285 C1044 372 969 558 1125 420 C1190 363 1337 105 1280 130 C1216 157 1080 505 1173 472 Q1237 450 1367 282',
   'M1367 282 C1309 393 1260 568 1424 412 Q1498 339 1555 328',
   'M797 196 l-10 18','M899 190 l-9 19','M1407 173 l-11 19'
  ]
  const path=document.createElementNS('http://www.w3.org/2000/svg','path')
  const marks=[]
  let clock=130
  for(const [index,line] of lines.entries()){
    path.setAttribute('d',line)
    const length=path.getTotalLength()
    for(let d=0;d<length;d+=1.3){
      const a=path.getPointAtLength(d), b=path.getPointAtLength(d+3)
      const pressure=Math.max(0,(b.y-a.y-.27*(b.x-a.x))/3)
      const taper=Math.min(1,.22+Math.min(d,length-d)/35)
      const radius=index>=6?18:(4.6+20*pressure)*taper
      marks.push([clock,a.x,a.y,radius])
      clock+=index>=6?5:.82+.39*pressure
    }
    clock+=index>=5?165:58
  }
  const live=sheet.cloneNode()
  live.setAttribute('aria-hidden','true')
  live.id='writing'
  const pen=live.getContext('2d')
  pen.drawImage(sheet,0,0)
  canvas.after(live)
  function stroke(c,from,to){
    c.fillStyle='#191411'
    c.beginPath()
    for(let i=from;i<to;i++){
      const [,x,y,r]=marks[i]
      c.moveTo(x+r,y)
      c.arc(x,y,r,0,Math.PI*2)
    }
    c.fill()
  }
  stroke(ctx,0,marks.length)
  const pixels=ctx.getImageData(0,0,1585,992)
  for(let i=0;i<pixels.data.length;i+=4){
    if(pixels.data[i]>48)continue
    const grain=(Math.random()-.5)*10
    for(let j=0;j<3;j++)pixels.data[i+j]+=grain
  }
  ctx.putImageData(pixels,0,0)
  img.src=sheet.toDataURL('image/webp',.96)
  const ready=img.decode()
  ready.then(()=>img.dataset.written="")
  // One pass per document. Count only time with the cover on screen.
  const duration=2000, endTime=marks[marks.length-1][0]
  let next=0,elapsed=0,lastTime,pending=0
  function visibleCover(){
    return !document.hidden && !cover.inert && !dialog.open
  }
  function sync(){
    if(!visibleCover()){
      cancelAnimationFrame(pending)
      pending=0
      lastTime=undefined
    }else if(!pending)pending=requestAnimationFrame(advance)
  }
  function advance(time){
    pending=0
    if(!visibleCover())return sync()
    elapsed+=Math.min(80,time-(lastTime??time))
    lastTime=time
    const progress=Math.min(1,elapsed/duration)
    const inkTime=endTime*(progress+.56*progress*(1-progress))
    const prev=next
    while(next<marks.length && inkTime>=marks[next][0])next++
    if(prev!==next)stroke(pen,prev,next)
    if(next<marks.length)return sync()
    document.removeEventListener('visibilitychange',sync)
    dialog.removeEventListener('toggle',sync)
    syncWriting=null
    live.remove()
    wake()
  }
  ready.then(()=>{
    syncWriting=sync
    document.addEventListener('visibilitychange',sync)
    dialog.addEventListener('toggle',sync)
    sync()
  })
  return ready
}

// Repeat an unprinted corner of the same stock, mirrored for continuous seams.
function paperGrain(plate) {
  const tile = document.createElement('canvas');
  tile.width = 640;
  tile.height = 398;
  const ctx = tile.getContext('2d');
  for (const x of [1, -1])
    for (const y of [1, -1]) {
      ctx.setTransform(x, 0, 0, y, x < 0 ? 640 : 0, y < 0 ? 398 : 0);
      ctx.drawImage(plate, 16, 784, 200, 170, 0, 0, 320, 199);
    }
  document.body.style.setProperty(
    '--grain',
    'url(' +
      tile.toDataURL('image/webp', 0.92) +
      ') 0 0 / clamp(390px,40vw,690px) auto',
  );
  return tile
}

const dialog = document.querySelector('dialog'),
  button = document.querySelector('#light'),
  canvas = document.querySelector('#cover canvas'),
  img = document.querySelector('#cover img');
dialog.onclick = (e) => {
  if (e.target === dialog || e.target.closest('button')) dialog.close();
};
// Keep real URLs for deep links, modified clicks and offline fallback.
let pendingRead;
document.addEventListener('click', async (e) => {
  const link = e.target.closest('a');
  if (
    !link ||
    link.target ||
    link.origin !== location.origin ||
    e.defaultPrevented ||
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.altKey ||
    e.button ||
    !dialog.showModal
  )
    return;
  if (!/^\/(projects|writing|about)\//.test(link.pathname)) return;
  e.preventDefault();
  pendingRead?.abort();
  const controller = (pendingRead = new AbortController());
  try {
    const response = await fetch(link.href, { signal: controller.signal });
    if (!response.ok) throw Error('Page unavailable');
    const page = new DOMParser()
      .parseFromString(await response.text(), 'text/html')
      .querySelector('#main');
    if (!page) throw Error('Missing content');
    if (controller.signal.aborted) return;
    const full = document.createElement('a');
    full.href = link.href;
    full.textContent = '打开独立页面 ↗';
    full.target = '_blank';
    full.rel = 'noopener';
    full.className = 'full';
    dialog.querySelector('.reader').replaceChildren(...page.childNodes, full);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  } catch (error) {
    if (!controller.signal.aborted) location.assign(link.href);
  }
});
dialog.onclose = () => {
  pendingRead?.abort();
  schedule();
};
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const modes = ['哑光', '柔光', '强光'];
const spread = document.querySelector('#archive');
const main = document.querySelector('#main');
const cover = document.querySelector('#cover');
let syncWriting, draw, ready=false, resized=true
let mode=motion.matches?0:2, frame=0, last=0, t=0, until=0
function foreground(){
  return !document.hidden && document.hasFocus() && !dialog.open
}
function wake(){
  if(!ready || !mode || (syncWriting && !cover.inert) || (cover.inert && spread.inert) || !foreground())return
  until=performance.now()+6000
  if(!frame)frame=requestAnimationFrame(tick)
}
function schedule(){
  cancelAnimationFrame(frame)
  frame=0
  canvas.hidden=!mode || !draw
  button.dataset.mode=modes[mode]
  button.title='当前为'+modes[mode]+'，点击切换到'+modes[(mode+2)%3]
  button.setAttribute('aria-label',button.title)
  spread.style.setProperty('--shine',mode===2?'#645d54':'#39342f')
  if(!mode)spread.style.removeProperty('--beam')
  wake()
}
function tick(now){
  frame=0
  if(now>=until || !foreground() || (cover.inert && spread.inert))return
  if(now-last>=49 || (!cover.inert && resized)){
    t+=Math.min(65,now-last)*.001
    last=now
    if(!cover.inert){
      if(!draw){
        try{init()}catch(e){console.warn(e);fallback();return}
      }
      draw(t)
      canvas.hidden=false
    }else{
      const beam=50-45*Math.sin(.39*t-.47)
      spread.style.setProperty('--beam',beam.toFixed(2)+'%')
    }
  }
  frame=requestAnimationFrame(tick)
}

button.onclick = () => {
  mode = (mode + 2) % 3;
  schedule();
};
motion.onchange = () => {
  mode = motion.matches ? 0 : 2;
  schedule();
};
document.addEventListener('visibilitychange', schedule);
dialog.addEventListener('toggle', schedule);
// The sheets overlap geometrically. Only the settled sheet is interactive.
for(const event of ['focus','blur','pageshow'])addEventListener(event,schedule)
for(const event of ['pointerdown','keydown','wheel','touchmove'])
  addEventListener(event,wake,{passive:true})
function resizeLight(){resized=true;wake()}
new ResizeObserver(resizeLight).observe(img)
addEventListener('resize',resizeLight)

function init() {
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'})
  if(!gl)throw Error('WebGL unavailable')
  const p = twgl.createProgramInfo(gl, [
    'attribute vec2 pos; varying vec2 uv; void main(){uv=vec2(pos.x,-pos.y)*.5+.5;gl_Position=vec4(pos,0.,1.);}',
    `precision highp float;
 varying vec2 uv;
 uniform sampler2D printTex;
 uniform float time, boost;
 void main(){
   vec3 col=texture2D(printTex,uv).rgb;
   float ink=1.-smoothstep(.19,.43,col.r);
   if(ink>.001){
     vec2 px=vec2(1./1586.,1./992.);
     float a=texture2D(printTex,uv-px).r;
     float b=texture2D(printTex,uv+px).r;
     float slope=clamp((a-b)*12.,-.85,.85);
     float x=uv.x+.21*(uv.y-.4)+.016*sin(uv.y*18.+uv.x*7.);
     float ray=x-(.5+.58*sin(.39*time-.47));
     float glint=ray+.074*slope+.014*sin(uv.y*36.+time*.8);
     float shine=.12*exp(-95.*glint*glint)+.18*exp(-700.*glint*glint);
     // A broad softbox and a slower reflected light share the paper's relief.
     float bounce=x-(.53+.39*cos(time*.29+.31))+.058*slope-.15*(uv.y-.4);
     shine+=boost*(.18*exp(-34.*glint*glint)+.12*exp(-360.*glint*glint)
                   +.24*exp(-65.*bounce*bounce)+.065*exp(-520.*bounce*bounce));
     shine=min(shine,.61);
     float detail=clamp(.52+.52*slope+(col.r-.09)*5.,.17,1.2);
     col+=ink*vec3(1.,.97,.92)*shine*detail;
   }
   gl_FragColor=vec4(col,1.);
 }`,
  ]);
  const quad = twgl.createBufferInfoFromArrays(gl, {
    pos: { numComponents: 2, data: [-1, -1, 3, -1, -1, 3] },
  });
  const tex = twgl.createTexture(gl, {
    src: img,
    minMag: gl.LINEAR,
    wrap: gl.CLAMP_TO_EDGE,
    auto: false,
  });
  gl.useProgram(p.program);
  twgl.setBuffersAndAttributes(gl, p, quad);
  draw = (time) => {
    if(resized){
      resized=false
      const scale=Math.min(devicePixelRatio,2)
      const w=Math.min(img.naturalWidth,Math.max(1,Math.round(img.clientWidth*scale)))
      const h=Math.min(img.naturalHeight,Math.max(1,Math.round(img.clientHeight*scale)))
      if(canvas.width!==w)canvas.width=w
      if(canvas.height!==h)canvas.height=h
      gl.viewport(0,0,w,h)
    }
    twgl.setUniforms(p, {
      printTex: tex,
      time,
      boost: mode === 2 ? 1 : 0,
    });
    twgl.drawBufferInfo(gl, quad);
  };
}
function fallback() {
  ready=false
  mode = 0;
  button.style.display = 'none';
  schedule();
}
canvas.addEventListener('webglcontextlost', fallback);
const plateReady=img.decode().then(()=>writeCover(paperGrain(img)))
plateReady.then(() => {
    button.hidden=false
    ready=true
    schedule()
  })
  .catch((e) => {
    console.warn(e);
    img.dataset.written = '';
    document.getElementById('writing')?.remove();
    fallback();
  });
