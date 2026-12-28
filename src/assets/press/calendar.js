(() =>{
const curl=document.querySelector('#curl'),sheets=[cover,spread,document.querySelector('#end')],list=spread.querySelector('.records')
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b))
const svgNS='http://www.w3.org/2000/svg'
function element(parent,tag,attrs){
 const n=document.createElementNS(svgNS,tag)
 for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v)
 document.getElementById(parent).append(n);return n
}
let returnHome=false,page=0, pos=0,goal=0,frame=0,settle,previous=0,velocity=0,edge=0,force=0,speed=0,release
const letters=[...'PRESS'].map((c,i)=>{
 const glyph=element('letters','text',{'text-anchor':'middle'})
 glyph.textContent=c
 return glyph
})
const lines=Array.from({length:14},(_,i)=>element('threads','path',{'stroke-width':i===0?3:1.15}))
function stretch(){
 const centers=[129,369,629,859,1080]
 letters.forEach((letter,i)=>{
   const x=centers[i],ph=x/1200*Math.PI
   const amount=.18+.82*Math.pow(Math.abs(Math.cos(ph)),1.7)
   const dy=edge*(65+145*amount),angle=-.165*Math.sin(ph*2)*edge
   letter.setAttribute('transform',`translate(${x},${390+32*Math.sin(ph)-dy*.39}) rotate(${angle*57}) scale(.93,${1+edge*amount*.37})`)
 })
 lines.forEach((l,i)=>l.setAttribute('d',`M-30 ${142+6*i-edge*164} C280 ${-30+13*i-edge*120} 768 ${482-18*i+edge*112} 1230 ${84+8*i-edge*182}`))
}
stretch()
const restingInk=document.querySelector('#signature').innerHTML
let gl
let program,mesh,texture,texturePage=-1
function initCurl(){
 if(motion.matches||gl!==undefined||!window.twgl)return
 gl=curl.getContext('webgl',{alpha:true,depth:false,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'})
 if(!gl)return
 program=twgl.createProgramInfo(gl,[
 `attribute vec2 p;
 uniform float progress,aspect,tension;
 varying vec2 uv;
 varying float theta;
 void main(){
   uv=p;
   float t=progress;
   float q=sin(t*3.14159);
   float base=1.-1.23*t + q*(.065*(.5-p.x)+.018*sin(3.14159*p.x));
   float radius=.105+.045*q+.016*(p.x-.5)*q;
   // The binding stays put. The loose corners rise more than the middle.
   float ends=pow(abs(2.*p.x-1.),1.7)*min(aspect,1.);
   base-=tension*.037*ends;
   radius-=tension*.044;
   float distance=p.y-base;
   theta=clamp(distance/radius,0.,3.14159265);
   float y=base+min(distance,0.)+sin(theta)*radius-max(0.,distance-radius*3.14159265);
   // Carry the ink with the paper, including the spring's settling motion.
   float strain=smoothstep(.46,.74,p.y);
   y-=strain*tension*(.012+.061*ends);
   float z=radius*(1.-cos(theta));
   float perspective=1./(1.-z*.27);
   vec2 xy=(vec2(p.x,y)-.5)*perspective;
   xy.x+=z*.038*q/aspect;
   gl_Position=vec4(xy.x*2.,-xy.y*2.,-z,1.);
 }`,
 `precision highp float;
 varying vec2 uv;
 varying float theta;
 uniform sampler2D printMap;
 uniform sampler2D stock;
 void main(){
   vec3 front=texture2D(printMap,uv).rgb;
   float facing=cos(theta);
   vec3 fiber=texture2D(stock,uv*vec2(.115,.15)+vec2(.01,.80)).rgb;
   vec3 reverse=mix(fiber,front,.135);
   float crease=sin(theta);
   vec3 c=facing>0.?front:reverse;
   float shade=facing>0.?1.-.39*crease:1.-.32*crease;
   float shine=pow(max(0.,cos(theta-2.53)),24.)*.115;
   float edge=1.-smoothstep(.0,.005,1.-uv.y);
   gl_FragColor=vec4(c*shade+vec3(1.,.96,.91)*(shine+edge*.045),1.);
 }`])
 const vertices=[]
 for(let y=0;y<300;y++)for(let x=0;x<36;x++){
  const a=x/36,b=(x+1)/36,c=y/300,d=(y+1)/300
  vertices.push(a,c,b,c,a,d,b,c,b,d,a,d)
 }
 mesh=twgl.createBufferInfoFromArrays(gl,{p:{numComponents:2,data:vertices}})
}
// The SVG is rasterized at device resolution. Resolve breakpoints and viewport
// lengths against the live page, before the viewBox scales it for the GPU.
const sheetsCSS = [...document.querySelectorAll('link[rel="stylesheet"][href^="/assets/press/"]')]
  .map(link => link.sheet)
  .filter(Boolean)
function pageStyles(w,h){
  function rules(list){
    return Array.from(list, rule => {
      if(rule instanceof CSSMediaRule)
        return matchMedia(rule.conditionText).matches ? rules(rule.cssRules) : ''
      if(!(rule instanceof CSSStyleRule))return rule.cssText
      return rule.cssText.replace(/([\d.]+)s?v([wh])\b/g, (_,value,axis) =>
        (Number(value) * (axis==='w' ? w : h) / 100) + 'px')
    }).join('\n')
  }
  return sheetsCSS.map(sheet=>rules(sheet.cssRules)).join('\n')
}
let snapshotCSS
const snapshots=new Map()
let partialCover=false
let stock
async function capture(n,includeWriting){
 const node=sheets[n],w=innerWidth,h=innerHeight
 const ratio=Math.min(devicePixelRatio,2,2400/Math.max(w,h),Math.sqrt(3000000/(w*h)))
 const clone=node.cloneNode(true)
 const writing=includeWriting&&n===0&&document.getElementById('writing')
 if(n===0)partialCover=!!writing
 if(writing){
   const plate=clone.querySelector('img')
   plate.src=writing.toDataURL()
   plate.dataset.written=''
 }
 if(n===2)clone.querySelector('#signature').innerHTML=restingInk
 clone.removeAttribute('inert')
 clone.style.cssText='visibility:visible;inset:0;width:100%;height:100%;position:absolute;'
 clone.style.background=getComputedStyle(node).background
 clone.querySelectorAll('canvas').forEach(el=>el.remove())
 clone.querySelectorAll('input').forEach(el=>el.setAttribute('value',node.querySelector('input').value))
 const r=clone.querySelector('.records')
 if(r&&list.scrollTop){
  const inner=document.createElement('div')
  inner.append(...r.childNodes);inner.style.transform='translateY(-'+list.scrollTop+'px)';r.append(inner)
 }
 const wrap=document.createElement('div')
 wrap.id='main'
 const style=document.createElement('style')
 snapshotCSS??=pageStyles(w,h)
 style.textContent=snapshotCSS+`
   #main{position:relative;width:100%;height:100%}
   #main *{animation:none!important;transition:none!important}
   #main #archive{min-height:0}
   #main .records{scrollbar-width:none}
   /* SVG foreignObject can omit text painted with background-clip:text. */
   #archive .mast em,#archive .record b{
     background:none;-webkit-text-fill-color:currentColor;mix-blend-mode:normal
   }`
 wrap.append(style,clone)
 const xml=new XMLSerializer().serializeToString(wrap)
 const markup='<svg xmlns="http://www.w3.org/2000/svg" width="'+Math.round(w*ratio)+'" height="'+Math.round(h*ratio)+'" viewBox="0 0 '+w+' '+h+'"><foreignObject width="100%" height="100%">'+xml+'</foreignObject></svg>'
 const shot=new Image()
 shot.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(markup)
 await shot.decode()
 return shot
}
function cache(n,includeWriting=false){
 if(n>2||motion.matches)return
 initCurl()
 if(!gl)return
 const task=capture(n,includeWriting)
 snapshots.set(n,task)
 task.then(shot=>{if(snapshots.get(n)===task)snapshots.set(n,shot)}).catch(()=>{if(snapshots.get(n)===task)snapshots.delete(n)})
}
function paint(n,p,tension=0){
 const source=snapshots.get(n)
 if(!gl||gl.isContextLost()||!program||!(source instanceof Image)||!img.naturalWidth)return false
 if(texturePage!==n||source!==remembered){
   if(texture)gl.deleteTexture(texture)
   const opts={minMag:gl.LINEAR,wrap:gl.CLAMP_TO_EDGE,auto:false}
   stock??=twgl.createTexture(gl,{...opts,src:img})
   texture=twgl.createTexture(gl,{...opts,src:source})
   texturePage=n;remembered=source
   curl.width=source.naturalWidth;curl.height=source.naturalHeight
   gl.viewport(0,0,curl.width,curl.height)
 }
 gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)
 gl.useProgram(program.program);twgl.setBuffersAndAttributes(gl,program,mesh)
 twgl.setUniforms(program,{printMap:texture,stock,progress:p,tension,aspect:innerWidth/innerHeight})
 twgl.drawBufferInfo(gl,mesh)
 return true
}
let remembered=null
function releasePaper(){
 clearTimeout(release)
 force=0
 run()
}
function unbend(){
 curl.hidden=true
 main.classList.remove('resisting')
}
function dragEnd(){
 const lift=clamp(edge)
 if(!lift||motion.matches){
  unbend()
  stretch()
  return
 }
 let painted=false
 try{painted=paint(2,lift*.216,lift)}catch(error){console.warn(error);program=null}
 if(!painted){unbend();stretch();return}
 main.classList.add('resisting')
 curl.hidden=false
 curl.style.filter='drop-shadow(0 '+(lift*13)+'px '+(lift*19)+'px #190b05a6)'
}
let leavingCover=false,turning=false
function render(){
 if(pos===0)leavingCover=false
 if(pos>0&&pos<1&&!leavingCover){
   leavingCover=true
   if(document.getElementById('writing')||partialCover)cache(0,true)
 }
 if(pos!==2&&(edge||force||speed)){
   clearTimeout(release)
   edge=force=speed=0
   unbend()
   stretch()
 }
 const n=Math.floor(pos),p=pos-n
 let drawn=false
 if(p>0&&p<1&&!motion.matches){
  try{drawn=paint(n,p)}catch(error){console.warn(error);program=null}
 }
 curl.hidden=!drawn
 const shadow=Math.sin(Math.PI*p)
 curl.style.filter='drop-shadow(0 '+(shadow*14)+'px '+(shadow*22)+'px #26160877)'
 sheets.forEach((sheet,i)=>{
  const show=i===n&&!drawn||p>0&&i===n+1
  sheet.style.visibility=show?'visible':'hidden'
  sheet.style.opacity=show?"1":"0"
  sheet.inert=!show||p>0
  sheet.style.clipPath=show&&i===n&&p>0?'inset(0 0 '+p*100+'% 0)':''
 })
 if(!p || !turning){
   syncWriting?.()
   schedule()
 }
 turning=!!p
 if(!p && page===1 && partialCover && !syncWriting)cache(0)
}
function run(){if(!frame&&foreground())frame=requestAnimationFrame(step)}
function syncTurn(){
 if(!foreground()){
  cancelAnimationFrame(frame)
  frame=0
  if(document.hidden && curl.hidden && texture){
   gl.deleteTexture(texture)
   texture=remembered=null
   texturePage=-1
   curl.width=curl.height=1
  }
 }else if(pos!==goal||velocity||force!==edge||speed)run()
}
for(const event of ['focus','blur','pageshow'])addEventListener(event,syncTurn)
document.addEventListener('visibilitychange',syncTurn)
dialog.addEventListener('toggle',syncTurn)
function step(time){
 frame=0
 const dt=Math.min(.034,(time-previous)/1000||.016);previous=time
 if(pos!==goal||velocity){
  const delta=goal-pos,omega=11
  const e=Math.exp(-omega*dt),v=velocity-omega*delta
  pos=clamp(goal+(-delta+v*dt)*e,0,2);velocity=(velocity-omega*v*dt)*e
  if(Math.abs(pos-goal)<.0008&&Math.abs(velocity)<.016){pos=goal;velocity=0}
  if(Number.isInteger(pos))page=pos
  render()
  if(returnHome&&pos===1){returnHome=false;go(0)}
 }
 if(edge!==force||speed){
  const stiffness=force>0?245:168
  speed+=(force-edge)*stiffness*dt
  speed*=Math.exp(-(force>0?20:11)*dt)
  edge+=speed*dt
  if(edge<0){edge=0;speed*=-.35}
  if(Math.abs(edge-force)<.001&&Math.abs(speed)<.01){edge=force;speed=0}
  dragEnd()
 }
 if(pos!==goal||velocity||force!==edge||speed)run()
}
function go(target){
 if(!motion.matches&&page===2&&target===0){go(1);returnHome=true;return}
 clearTimeout(settle);goal=clamp(target,0,2)
 if(motion.matches){pos=goal;page=goal;velocity=0;render();return}
 run()
}
function pull(amount,hold=false){
 if(motion.matches)return
 force=1-(1-force)*Math.exp(-amount/114)
 clearTimeout(release)
 if(!hold)release=setTimeout(releasePaper,185)
 run()
}
let wheelStop=0,scrollRefresh
// Never show a stale filter, scroll position or light label during a turn.
function refreshArchive(){
 snapshots.delete(1)
 clearTimeout(scrollRefresh)
 scrollRefresh=setTimeout(()=>cache(1),60)
}
function drive(delta,touch=false){
 if(!delta||returnHome)return
 if(page===1&&pos===1&&goal===1){
  const max=list.scrollHeight-list.clientHeight
  if((delta>0&&list.scrollTop<max-1)||(delta<0&&list.scrollTop>1)){
   list.scrollTop+=delta
   return
  }
 }
 if(pos===2&&goal===2){
  if(delta>0){pull(delta,touch);return}
  if(touch&&force>0){
   force=clamp(1-(1-force)*Math.exp(-delta/114))
   run()
   return
  }
 }
 if(touch&&Math.abs(pos-startPage)>.98)return
 if(performance.now()<wheelStop)return
 if(motion.matches){go(page+Math.sign(delta));wheelStop=performance.now()+500;return}
 if(Number.isInteger(goal)&&goal!==page)return
 goal=clamp(goal+delta/(touch?innerHeight*.74:Math.min(620,innerHeight*.69)),Math.max(0,page-1),Math.min(2,page+1))
 run()
 if(!touch){
   clearTimeout(settle)
   settle=setTimeout(()=>snap(.065),155)
 }
}
function snap(threshold){
 const d=goal-page
 if(Math.abs(d)>threshold){go(page+Math.sign(d));wheelStop=performance.now()+530}
 else go(page)
}
window.addEventListener('wheel',e=>{
 if(dialog.open||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return
 e.preventDefault()
 drive(e.deltaY*(e.deltaMode===1?24:e.deltaMode===2?innerHeight:1))
},{passive:false})
let finger=null,startPage=0
main.addEventListener('touchstart',e=>{startPage=page;finger=e.touches.length===1?e.touches[0].clientY:null},{passive:true})
main.addEventListener('touchmove',e=>{
 if(finger===null||e.touches.length!==1||dialog.open)return
 e.preventDefault();const y=e.touches[0].clientY;drive(finger-y,true);finger=y
},{passive:false})
function finishTouch(){
 if(force>0)releasePaper()
 if(finger!==null&&!motion.matches&&goal!==page&& !Number.isInteger(goal))snap(.2)
 finger=null
}
main.addEventListener('touchend',finishTouch)
main.addEventListener('touchcancel',finishTouch)
document.addEventListener('keydown',e=>{
 if(dialog.open||e.target.matches('input,textarea')||e.altKey||e.ctrlKey||e.metaKey)return
 const k=e.key
 if(k==='Home')go(0)
 else if(k==='End')go(2)
 else if(['ArrowDown','PageDown','ArrowRight',' '].includes(k)&&!e.target.matches('button'))page===2?pull(300):go(page+1)
 else if(['ArrowUp','PageUp','ArrowLeft'].includes(k))go(page-1)
 else return
 e.preventDefault()
})
main.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');if(!a)return
 e.preventDefault();go(a.hash==='#main'?0:a.hash==='#archive'?1:2)
})
function reset(){
 snapshotCSS=null
 snapshots.clear()
 if(motion.matches)return
 cache(0);cache(1);cache(2)
}
let timer
window.addEventListener('resize',()=>{
 snapshotCSS=null
 snapshots.clear()
 clearTimeout(timer)
 timer=setTimeout(reset,100)
})
button.addEventListener('click',()=>cache(0))
spread.addEventListener('input',refreshArchive)
list.addEventListener('scroll',refreshArchive,{passive:true})
spread.addEventListener('click',e=>{if(e.target.closest('button'))refreshArchive()})
motion.addEventListener('change',reset)
document.documentElement.classList.add('calendar')
if(location.hash==='#archive'||location.hash==='#end'){
 page=pos=goal=location.hash==='#archive'?1:2
}
render()
plateReady.then(()=>document.fonts.ready).then(reset).catch(console.warn)
})()
