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
let visible = true,
  spreadVisible = false;
let mode = motion.matches ? 0 : 2,
  frame,
  draw,
  last = 0,
  t = 0;
function schedule() {
  const active = mode !== 0;
  cancelAnimationFrame(frame);
  canvas.hidden = !active || !draw;
  canvas.style.visibility = active ? 'visible' : 'hidden';
  button.dataset.mode = modes[mode];
  button.title =
    '当前为' + modes[mode] + '，点击切换到' + modes[(mode + 2) % 3];
  button.setAttribute('aria-label', button.title);
  spread.style.setProperty('--shine', mode === 2 ? '#645d54' : '#39342f');
  if (!active) spread.style.removeProperty('--beam');
  if (
    draw &&
    (visible || spreadVisible) &&
    active &&
    !document.hidden &&
    !dialog.open
  )
    frame = requestAnimationFrame(tick);
}
function tick(now) {
  if (now - last >= 39) {
    t += Math.min(65, now - last) * 0.001;
    last = now;
    if (visible) draw(t);
    if (spreadVisible) {
      // Same phase as the cover's key light, with a softer reflection on type.
      const beam = 50 - 45 * Math.sin(0.39 * t - 0.47);
      spread.style.setProperty('--beam', beam.toFixed(2) + '%');
    }
  }
  frame = requestAnimationFrame(tick);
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
const lightObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.target === img) visible = entry.isIntersecting;
    else spreadVisible = entry.isIntersecting;
  }
  schedule();
});
lightObserver.observe(img);
lightObserver.observe(spread);

function init() {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
  if (!gl) throw Error('WebGL unavailable');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  gl.viewport(0, 0, canvas.width, canvas.height);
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
  button.hidden = false;
  draw = (time) => {
    twgl.setUniforms(p, {
      printTex: tex,
      time,
      boost: mode === 2 ? 1 : 0,
    });
    twgl.drawBufferInfo(gl, quad);
  };
  schedule();
}
function fallback() {
  mode = 0;
  button.style.display = 'none';
  schedule();
}
canvas.addEventListener('webglcontextlost', fallback);
img
  .decode()
  .then(() => {
    paperGrain(img);
    init();
  })
  .catch((e) => {
    console.warn(e);
    fallback();
  });
