// Showpieces v0.3. Optional: copy after kit.js, and only when the page uses one of them.
Object.assign(Kit, (() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const OUT = 'cubic-bezier(.23,1,.32,1)';
  const canMorph = () => !!document.startViewTransition && !reduced.matches;

  // Living gradient in a .mesh, in the project's three colours. One per page.
  // Shader adapted from "mesh-gradient" in Paper Shaders (paper-design/shaders, Apache 2.0):
  // shortened, three colours plus the ground, follows the pointer, fine noise against banding.
  function glow(el) {
    const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'low-power' });
    if (!gl) return;
    const make = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, make(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p, make(gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;
uniform float time, wide; uniform vec2 at; uniform vec3 c[5];
in vec2 v; out vec4 o;
vec2 place(int i, float t) {
  float n = float(i), a = n * .37, b = .6 + fract(n / 3.) * .9, d = .8 + fract((n + 1.) / 4.);
  return .5 + .5 * vec2(sin(t * b + a), cos(t * d + a * 1.5));
}
void main() {
  vec2 uv = (v - .5) * vec2(mix(1., wide, .35), 1.) + .5;
  float t = .5 * (time + 41.5), r = smoothstep(0., 1., length(uv - .5)), m = 1. - r;
  uv += (at - .5) * .16 * m;
  for (float i = 1.; i <= 2.; i++) {
    uv.x += .8 * m / i * sin(t + i * .4 * smoothstep(0., 1., uv.y)) * cos(.2 * t + i * 2.4 * smoothstep(0., 1., uv.y));
    uv.y += .8 * m / i * cos(t + i * 2. * smoothstep(0., 1., uv.x));
  }
  float g = -.3 * r; uv = mat2(cos(g), -sin(g), sin(g), cos(g)) * (uv - .5) + .5;
  vec3 sum = vec3(0.); float all = 0.;
  for (int i = 0; i < 5; i++) { float w = 1. / (pow(length(uv - place(i, t)), 3.5) + 1e-3); sum += c[i] * w; all += w; }
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  o = vec4(sum / all + (n - .5) / 90., 1.);
}`));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const u = n => gl.getUniformLocation(p, n), U = { time: u('time'), wide: u('wide'), at: u('at'), c: u('c') };
    const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); probe.canvas.width = probe.canvas.height = 1;
    const seen = new Map();
    const rgb = s => { if (!seen.has(s)) { if (seen.size > 400) seen.clear(); probe.fillStyle = s; probe.fillRect(0, 0, 1, 1); seen.set(s, [...probe.getImageData(0, 0, 1, 1).data].slice(0, 3).map(x => x / 255)); } return seen.get(s); };
    const css = getComputedStyle(document.documentElement), at = [.5, .5], to = [.5, .5];
    let id = 0, visible = false, clock = 0, last = 0;
    function draw(now = performance.now()) {
      clock += Math.min(50, now - last) / 1000; last = now;
      at[0] += (to[0] - at[0]) * .04; at[1] += (to[1] - at[1]) * .04;
      const k = n => rgb(css.getPropertyValue(n).trim()), bg = k('--bg');
      gl.uniform3fv(U.c, [...k('--g1'), ...k('--g2'), ...bg, ...k('--g3'), ...k('--g1')]);
      gl.uniform1f(U.time, clock * .32); gl.uniform1f(U.wide, canvas.width / canvas.height); gl.uniform2f(U.at, at[0], at[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (visible && !reduced.matches && !document.hidden) id = requestAnimationFrame(draw); else id = 0;
    }
    const wake = () => { if (!id) { last = performance.now(); id = requestAnimationFrame(draw); } };
    new ResizeObserver(() => { canvas.width = Math.max(1, el.clientWidth / 2); canvas.height = Math.max(1, el.clientHeight / 2); gl.viewport(0, 0, canvas.width, canvas.height); wake(); }).observe(el);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(el);
    document.addEventListener('visibilitychange', wake);
    document.documentElement.addEventListener('transitionend', wake); // still picture catches up after a colour change
    addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); if (e.clientY < r.bottom) { to[0] = (e.clientX - r.left) / r.width; to[1] = 1 - (e.clientY - r.top) / r.height; } }, { passive: true });
    canvas.addEventListener('webglcontextlost', () => { visible = false; canvas.remove(); el.classList.remove('live'); });
    el.append(canvas); el.classList.add('live');
    return { wake };
  }

  // Light on the edges of the panels in a group, near the pointer.
  function edge(group) {
    const panels = [...group.children]; panels.forEach(x => x.classList.add('edge'));
    group.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      group.classList.add('lit');
      for (const x of panels) { const r = x.getBoundingClientRect(); x.style.setProperty('--x', e.clientX - r.left + 'px'); x.style.setProperty('--y', e.clientY - r.top + 'px'); }
    }, { passive: true });
    group.addEventListener('pointerleave', () => group.classList.remove('lit'));
  }

  // Picture that grows into <dialog class="story"> and shrinks back. Returns open(img, fill).
  function story(d) {
    Kit.dialog(d); let from, running;
    const close = d.close.bind(d);
    const morph = (a, b, change) => {
      running?.skipTransition();
      a.style.viewTransitionName = 'opened'; d.classList.add('still');
      const run = running = document.startViewTransition(() => { a.style.viewTransitionName = ''; change(); b.style.viewTransitionName = 'opened'; });
      run.finished.finally(() => { a.style.viewTransitionName = b.style.viewTransitionName = ''; if (running === run) { running = null; d.classList.remove('still'); } });
      run.ready.catch(() => {});
    };
    const seen = () => { const r = from?.getBoundingClientRect(); return r && r.width && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; };
    d.close = () => { if (d.open && canMorph() && seen()) morph(d.querySelector('img'), from, close); else close(); };
    d.addEventListener('cancel', e => { e.preventDefault(); d.close(); });
    return (img, fill) => {
      from = img; const show = () => { fill(); d.showModal(); d.scrollTop = 0; };
      canMorph() ? morph(img, d.querySelector('img'), show) : show();
    };
  }

  // Runs change() while the new look spreads out in a circle from an element.
  function spread(el, change) {
    if (!canMorph()) return change();
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)), root = document.documentElement;
    root.classList.add('turning');
    const run = document.startViewTransition(change);
    run.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 620, easing: 'cubic-bezier(.77,0,.175,1)', pseudoElement: '::view-transition-new(root)' }), () => {});
    run.finished.finally(() => root.classList.remove('turning'));
  }

  // Row of icons that swell under the pointer. Neighbours make room.
  function dock(el) {
    const items = [...el.children], size = items.map(() => 1); let x = null, id = 0;
    const base = items.map(b => b.offsetLeft + b.offsetWidth / 2), W = items[0].offsetWidth;
    const step = () => {
      let moving = false;
      items.forEach((b, i) => { const d = x == null ? 1 : Math.min(1, Math.abs(x - base[i]) / 130), goal = 1 + .5 * (Math.cos(d * Math.PI) + 1) / 2; size[i] += (goal - size[i]) * .2; if (Math.abs(goal - size[i]) > .001) moving = true; });
      const extra = size.map(s => (s - 1) * W), half = extra.reduce((a, b) => a + b, 0) / 2; let run = -half; el.style.setProperty('--more', half + 'px');
      items.forEach((b, i) => { b.style.transform = `translateX(${run + extra[i] / 2}px) scale(${size[i]})`; run += extra[i]; });
      id = moving ? requestAnimationFrame(step) : 0;
    };
    const go = () => { if (!id && !reduced.matches) id = requestAnimationFrame(step); };
    el.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { x = e.clientX - el.getBoundingClientRect().left; go(); } });
    el.addEventListener('pointerleave', () => { x = null; go(); });
  }

  // Words come into focus one after the other. For one title, once.
  function reveal(el) {
    if (reduced.matches) return;
    const text = el.textContent; el.setAttribute('aria-label', text);
    el.replaceChildren(...text.split(/(?<= )/).map((w, i) => {
      const s = document.createElement('span'); s.className = 'word-in'; s.ariaHidden = 'true'; s.textContent = w;
      s.animate({ opacity: [0, 1], filter: ['blur(10px)', 'blur(0)'], transform: ['translateY(.25em)', 'none'] }, { duration: 700, delay: 80 + i * 70, easing: OUT, fill: 'backwards' }); return s;
    }));
  }

  // Answer that writes itself. Resolves when done.
  async function write(el, text) {
    const mine = el.run = {}; el.replaceChildren();
    if (reduced.matches) { el.textContent = text; return; }
    for (const w of text.split(/(?<= )/)) {
      if (el.run !== mine) return;
      const s = document.createElement('span'); s.textContent = w; el.append(s); s.animate({ opacity: [0, 1] }, { duration: 260 });
      await new Promise(r => setTimeout(r, 38));
    }
  }

  // <form class="ask"> with a textarea and a send button. answer(text) returns a promise.
  function ask(form, answer) {
    const box = form.querySelector('textarea'), send = form.querySelector('.btn'); let busy = false;
    const ready = () => send.disabled = busy || !box.value.trim();
    box.addEventListener('input', ready); ready();
    box.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
    form.addEventListener('submit', async e => {
      e.preventDefault(); const text = box.value.trim(); if (!text || busy) return;
      busy = true; box.value = ''; ready(); form.classList.add('busy'); form.setAttribute('aria-busy', 'true');
      try { await answer(text); } finally { busy = false; form.classList.remove('busy'); form.removeAttribute('aria-busy'); ready(); }
    });
  }

  // <div class="compare"><img><img><input type="range"><i></i><span>Before</span><span>After</span></div>
  function compare(el) { const r = el.querySelector('input'), go = () => el.style.setProperty('--p', r.value); r.addEventListener('input', go); go(); }

  // Pile of pictures. Throw the top one, or call the returned next().
  function deck(el) {
    let cards = [...el.children], down = null, busy = false;
    const lay = () => cards.forEach((c, i) => { c.style.zIndex = cards.length - i; c.style.opacity = i > 2 ? 0 : 1; c.style.transform = `translateY(${Math.min(i, 3) * 14}px) scale(${1 - Math.min(i, 3) * .055})`; c.inert = i > 0; });
    const next = (dir = 1) => {
      if (busy) return; const c = cards[0]; c.classList.remove('held');
      const back = () => { cards.push(cards.shift()); lay(); busy = false; };
      if (reduced.matches) return back();
      busy = true; c.style.transform = `translate(${dir * 118}%,-4%) rotate(${dir * 14}deg)`; c.style.opacity = 0; setTimeout(back, 260);
    };
    el.addEventListener('pointerdown', e => { if (busy || e.button) return; down = { x: e.clientX, t: e.timeStamp, d: 0 }; el.setPointerCapture(e.pointerId); cards[0].classList.add('held'); });
    el.addEventListener('pointermove', e => { if (!down) return; down.d = e.clientX - down.x; cards[0].style.transform = `translateX(${down.d}px) rotate(${down.d / 22}deg)`; });
    const up = e => { if (!down) return; const { d, t } = down; down = null; cards[0].classList.remove('held'); const v = Math.abs(d) / Math.max(1, e.timeStamp - t); if (e.type === 'pointerup' && (Math.abs(d) > 90 || (v > .45 && Math.abs(d) > 20))) next(Math.sign(d)); else lay(); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); next(e.key === 'ArrowRight' ? 1 : -1); } });
    el.tabIndex = 0; lay(); return next;
  }

  return { glow, edge, story, spread, dock, reveal, write, ask, compare, deck };
})());
