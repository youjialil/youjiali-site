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
      if (!row.hidden) row.classList.toggle('right', count++ % 2 === 1);
    }
    empty.hidden = count > 0;
    root.querySelector('output').textContent =
      count + ' / ' + rows.length + ' 项';
    requestLayout();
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

  const svg = root.querySelector('.river');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia(
    '(max-aspect-ratio:4/5),(max-width:680px) and (orientation:portrait)',
  );
  // Centrelines on the 1585×992 plate, measured at y = 961.5, 971.5 and
  // 981.5. Blend over these 20 rows instead of splicing at a single pixel.
  const exits = [
    [636, 631.6, 626.6],
    [659.4, 657.3, 653.9],
    [686, 685.2, 683.3],
    [712.8, 713.3, 712.8],
    [740.8, 743, 744.7],
    [771, 775.4, 779.3],
    [802.6, 809.4, 815.5],
    [832, 841.1, 850],
    [865.7, 877.7, 889],
    [901.5, 917.2, 932.4],
    [940.9, 961.6, 983.2],
    [983.8, 1014, 1043.5],
    [1033.3, 1070.8, 1107.4],
    [1090.9, 1141.5, 1187.5],
    [1176.1, 1236.7, 1280.1],
    [1286.8, 1334.6, 1369.1],
    [1382.7, 1418.4, 1445.5],
    [1463.7, 1492.1, 1516],
    [1532.5, 1556.6, 1577.2],
  ];
  const cover = document.querySelector('#cover');
  let segments = [],
    pending = 0,
    redraw = 0;
  function requestLayout() {
    if (!pending) pending = requestAnimationFrame(layout);
  }
  function node(tag, props) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const key in props) el.setAttribute(key, props[key]);
    svg.append(el);
    return el;
  }
  function layout() {
    pending = 0;
    const w = root.getBoundingClientRect().width,
      mobile = w <= 800,
      portrait = narrow.matches;
    const ports = rows
      .filter((r) => !r.hidden)
      .map((r) => ({
        x:
          w * (mobile ? 0.08 : r.classList.contains('right') ? 0.4825 : 0.5475),
        y: r.offsetTop + r.offsetHeight / 2,
      }));
    const height = root.offsetHeight;
    const shoulder = root.querySelector('.mast').offsetHeight;
    const count = portrait ? 10 : exits.length - 1;
    const sx = w / 1585;
    const sy = cover.getBoundingClientRect().height / 992;
    const threads = Array.from({ length: count }, (_, i) => {
      if (portrait) {
        // The last phone control point sits 2 units right and 16 above.
        return {
          start: `M${w * (0.53 + 0.03 * i)} 0`,
          x: w * (0.53 + 0.03 * i),
          y: 0,
          slope: -2 / 16,
        };
      }
      const [a, b, c] = exits[i];
      const mid = 2 * b - 0.5 * (a + c);
      return {
        start: `M${a * sx} ${-30.5 * sy} Q${mid * sx} ${-20.5 * sy} ${c * sx} ${-10.5 * sy}`,
        x: c * sx,
        y: -10.5 * sy,
        slope: ((c - mid) * sx) / (10 * sy),
      };
    });
    svg.replaceChildren();
    segments = [];
    if (!portrait) {
      const [a, b, c] = exits.at(-1);
      node('path', {
        d: `M${a * sx} ${-30.5 * sy} Q${(2 * b - 0.5 * (a + c)) * sx} ${-20.5 * sy} ${c * sx} ${-10.5 * sy} l${25 * sx} ${13 * sy}`,
      });
    }
    function bundle(from, to, curve) {
      const lines = Array.from({ length: count }, (_, i) =>
        node('path', { opacity: 0.76 + 0.06 * Math.sin(i * 2) }),
      );
      segments.push({
        from,
        to,
        paint(progress) {
          lines.forEach((line, i) =>
            line.setAttribute('d', curve(i, i / (count - 1) - 0.5, progress)),
          );
        },
      });
    }
    const first = ports[0] || { x: w * 0.8, y: height };
    bundle(0, first.y, (i, n, p) => {
      const thread = threads[i];
      const swing = w * (mobile ? 0.94 : 0.72) + n * w * (0.09 + 0.28 * p);
      const k = mobile ? shoulder * 0.73 : shoulder * 0.5;
      const y = mobile ? shoulder * 0.86 : shoulder * 0.75;
      // Keep the entry tangent fixed while the scroll-dependent fan opens.
      const reach = Math.min(
        k * 0.42,
        (w * 0.105) / Math.max(0.1, Math.abs(thread.slope)),
      );
      const bend = thread.x + thread.slope * reach;
      const approach = mobile
        ? shoulder * (0.79 + 0.12 * n)
        : y + (first.y - y) * (0.07 + 0.36 * (n + 0.5));
      return `${thread.start} C${bend} ${thread.y + reach} ${swing} ${k * 0.4} ${swing} ${k}
              C${swing} ${y} ${first.x} ${approach} ${first.x} ${first.y}`;
    });
    ports.forEach(({ x, y }, j) => {
      const next = ports[j + 1] || { x: w * 1.1, y: height + 60 };
      const h = next.y - y;
      bundle(y, next.y, (i, n, p) => {
        const span = w * (mobile ? 0.13 : 0.27) * (0.65 + 0.35 * p);
        const sign = j % 2 === 0 ? 1 : -1;
        if (!ports[j + 1]) {
          return mobile
            ? `M${x} ${y} C${x} ${y + h * 0.48} ${w * (0.6 + n * 0.2)} ${y + h * 0.5} ${w * 1.2} ${y + h * (0.6 + n * 0.15)}`
            : `M${x} ${y} C${x} ${y + h * 0.3} ${w * (0.77 + n * 0.34)} ${y + h * (0.55 + n * 0.46)} ${w * 1.15} ${y + h * 0.5}`;
        }
        const a = x + sign * span * n;
        const b = next.x + sign * span * n * (j % 2 === 0 ? 0.82 : -0.6);
        return `M${x} ${y} C${a} ${y + h * 0.35} ${b} ${y + h * 0.65} ${next.x} ${next.y}`;
      });
      node('circle', {
        cx: x,
        cy: y,
        r: Math.max(3, w * 0.0045),
        fill: '#cf2710',
      });
    });
    paint(true);
    document.body.classList.toggle('joined', !portrait);
  }
  function paint(all) {
    redraw = 0;
    const top = root.getBoundingClientRect().top;
    for (const part of segments) {
      if (!all && (top + part.to < 0 || top + part.from > innerHeight))
        continue;
      const phase = Math.min(
        1,
        Math.max(0, (innerHeight - top - part.from) / (innerHeight * 0.86)),
      );
      part.paint(reduced.matches ? 1 : phase * phase * (3 - 2 * phase));
    }
  }
  addEventListener(
    'scroll',
    () => {
      if (!redraw && !reduced.matches)
        redraw = requestAnimationFrame(() => paint(false));
    },
    { passive: true },
  );
  const resize = new ResizeObserver(requestLayout);
  resize.observe(root);
  resize.observe(cover);
  narrow.onchange = requestLayout;
  reduced.addEventListener('change', requestLayout);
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
let visible = true;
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
  if (draw && visible && active && !document.hidden && !dialog.open)
    frame = requestAnimationFrame(tick);
}
function tick(now) {
  if (now - last >= 39) {
    t += Math.min(65, now - last) * 0.001;
    last = now;
    draw(t);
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
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  schedule();
}).observe(img);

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
 uniform float time, boost, unfurl;
 void main(){
   vec3 col=texture2D(printTex,uv).rgb;
   // The overprint opens outward within the vermilion disc as the sheet moves.
   if(unfurl>0. && uv.y<.34){
     float radius=length((uv-vec2(.46,-.26))*vec2(1.6,1.));
     float red=smoothstep(.3,.8,col.r-col.g);
     float band=1.-smoothstep(.09,.27,abs(radius-(.26+.36*unfurl)));
     float rings=pow(.5+.5*cos(560.*(radius-.085*unfurl)),5.);
     col=mix(col,vec3(.99,.925,.83),red*band*rings*.65*unfurl);
   }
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
      unfurl: motion.matches
        ? 0
        : Math.min(1, scrollY / (canvas.clientHeight * 0.27)),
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
