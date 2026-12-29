// Pimp My Artifact v0.3. Plain script, no library. Copy into the page before its own script.
const Kit = (() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const OUT = 'cubic-bezier(.23,1,.32,1)';

  // One choice out of several <button data-value>. Returns { set }.
  function choice(el, value, onPick) {
    const mark = Object.assign(document.createElement('span'), { className: 'mark' });
    el.prepend(mark);
    const buttons = [...el.querySelectorAll('button')];
    const place = () => {
      const b = buttons.find(x => x.dataset.value === value);
      mark.style.cssText = `transform:translate(${b.offsetLeft}px,${b.offsetTop}px);width:${b.offsetWidth}px;height:${b.offsetHeight}px`;
    };
    const set = v => {
      value = v;
      buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.value === v));
      place();
    };
    buttons.forEach(b => b.addEventListener('click', () => { if (b.dataset.value !== value) { set(b.dataset.value); onPick(value); } }));
    set(value);
    new ResizeObserver(place).observe(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('ready')));
    return { set };
  }

  // Keyed list. Rows that stay glide to their new place, new ones fade in, old ones fade out.
  // make(item) builds a row once; update(row, item) runs on every call.
  function list(ul, make, update) {
    const rows = new Map();
    let first = true;
    return items => {
      const move = !first && !reduced.matches, fade = !first;
      const after = ul.nextElementSibling;
      const base = ul.getBoundingClientRect().top;
      const was = new Map([...rows].map(([k, r]) => [k, r.getBoundingClientRect().top - base]));
      const afterWas = after?.getBoundingClientRect().top;
      const keep = new Set(items.map(i => i.id));
      for (const [k, r] of rows) if (!keep.has(k)) {
        rows.delete(k); r.remove();
        if (!fade) continue;
        const ghost = r.cloneNode(true);
        ghost.inert = true; ghost.setAttribute('aria-hidden', 'true');
        ghost.style.cssText = `position:absolute;left:0;right:0;top:${was.get(k)}px;z-index:0`;
        ghost.dataset.ghost = ''; ul.append(ghost);
        ghost.animate({ opacity: [1, 0] }, { duration: 160, easing: 'ease', fill: 'forwards' }).finished.then(() => ghost.remove(), () => ghost.remove());
      }
      const ghosts = ul.querySelector('[data-ghost]');
      let fresh = 0;
      for (const item of items) {
        let r = rows.get(item.id);
        const isNew = !r;
        if (isNew) rows.set(item.id, r = make(item));
        update(r, item);
        r.getAnimations().forEach(a => a.cancel());
        ul.insertBefore(r, ghosts);
        if (isNew && fade) r.animate({ opacity: [0, 1], ...(move && { transform: ['translateY(8px)', 'none'] }) }, { duration: 280, delay: Math.min(fresh++, 6) * 35, easing: OUT, fill: 'backwards' });
      }
      if (move) {
        const top = ul.getBoundingClientRect().top;
        for (const [k, r] of rows) if (was.has(k)) {
          const d = was.get(k) - (r.getBoundingClientRect().top - top);
          if (Math.abs(d) > 1) r.animate({ transform: [`translateY(${d}px)`, 'none'] }, { duration: 380, easing: OUT });
        }
        if (after) {
          after.getAnimations().forEach(a => a.cancel());
          const d = afterWas - after.getBoundingClientRect().top;
          if (Math.abs(d) > 1) after.animate({ transform: [`translateY(${d}px)`, 'none'] }, { duration: 380, easing: OUT });
        }
      }
      first = false;
    };
  }

  // Dissolve to another picture, once it is ready to show.
  function stage(el) {
    let want;
    return async src => {
      if (want === src) return;
      want = src;
      const img = new Image(); img.alt = ''; img.src = src;
      try { await img.decode(); } catch {}
      if (want !== src) return;
      const old = [...el.children];
      el.append(img); img.offsetWidth; img.classList.add('on');
      setTimeout(() => old.forEach(o => o.remove()), 700);
    };
  }

  // Swap words with a short dissolve. Fast repeats land on the last one.
  function say(el, text) {
    if (el.textContent === text) return;
    if (!el.textContent) { el.textContent = text; return; }
    el.getAnimations().forEach(a => a.cancel());
    el.textContent = text;
    el.animate({ opacity: [0, 1], ...(!reduced.matches && { transform: ['translateY(6px)', 'none'] }) }, { duration: 320, easing: OUT });
  }

  // Message at the bottom, with an optional action such as Undo. New ones stack on top.
  let pile;
  function toast(text, label, act) {
    if (!pile) { pile = document.createElement('div'); pile.className = 'toasts'; pile.setAttribute('role', 'status'); document.body.append(pile); }
    const box = document.createElement('div'), words = document.createElement('span'); box.className = 'toast'; words.textContent = text; box.append(words);
    const stack = () => [...pile.children].filter(x => !x.gone).forEach((x, i) => { x.style.setProperty('--i', i); x.classList.toggle('old', i > 2); });
    const hide = () => { if (box.gone) return; box.gone = true; box.inert = true; box.classList.remove('on'); stack(); setTimeout(() => box.remove(), 420); };
    if (label) { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { hide(); act(); }; box.append(b); }
    pile.prepend(box); box.offsetWidth; box.classList.add('on'); stack();
    let timer = setTimeout(hide, 6000);
    pile.addEventListener('pointerenter', () => clearTimeout(timer)); pile.addEventListener('pointerleave', () => { clearTimeout(timer); timer = setTimeout(hide, 3000); });
  }

  // Whole number whose digits roll to the new value.
  function roll(el, n) {
    const text = Math.round(n).toLocaleString('en-US'), chars = [...text].reverse();
    if (!el.classList.contains('roll')) { el.textContent = ''; el.classList.add('roll'); } el.setAttribute('role', 'img'); el.setAttribute('aria-label', text);
    const cells = [...el.children].reverse();
    chars.forEach((c, i) => {
      let cell = cells[i];
      if (!cell) {
        cell = document.createElement('span');
        if (c === ',') cell.textContent = ','; else cell.innerHTML = '<i>' + [...'0123456789'].map(d => `<b>${d}</b>`).join('') + '</i>';
        const first = !cells.length; el.prepend(cell);
        if (!first) cell.animate({ opacity: [0, 1] }, 300); else if (c !== ',') cell.firstChild.style.transform = `translateY(${-c * 10}%)`;
        cell.offsetWidth;
      }
      if (c !== ',') cell.firstChild.style.transform = `translateY(${-c * 10}%)`;
    });
    cells.slice(chars.length).forEach(c => c.remove());
  }

  // Small line icons: Kit.icon('plus')
  const PATHS = { plus: 'M9 3v12M3 9h12', x: 'M4 4l10 10M14 4 4 14', check: 'M3.5 9.5 7.2 13 14.5 5', search: 'M8 13A5 5 0 1 0 8 3a5 5 0 0 0 0 10ZM11.7 11.7 15 15', more: 'M4 9h.01M9 9h.01M14 9h.01', down: 'M4.5 7 9 11.5 13.5 7', left: 'M11 4 6 9l5 5', right: 'M7 4l5 5-5 5', up: 'M9 14V4M4.5 8.5 9 4l4.5 4.5', copy: 'M6.5 6.5h8v8h-8zM3.5 11.5v-8h8', trash: 'M3 5h12M7 5V3h4v2M5 5l.7 10h6.6L13 5', minus: 'M3 9h12', edit: 'M3.5 14.5l.7-3L11.5 4l2.5 2.5-7.5 7.3z', play: 'M6 4l8 5-8 5z', bell: 'M4.5 12.5V8a4.5 4.5 0 0 1 9 0v4.5zM3 12.5h12M7.8 15.2h2.4' };
  const icon = n => `<svg class="ico" viewBox="0 0 18 18" aria-hidden="true"><path d="${PATHS[n]}"/></svg>`;

  // Run fn(0..1) over time, eased. Returns a stop function.
  function tween(ms, fn) {
    if (reduced.matches) { fn(1); return () => {}; }
    let id; const t0 = performance.now();
    const go = t => { const x = Math.min(1, Math.max(0, (t - t0) / ms)); fn(1 - (1 - x) ** 4); if (x < 1) id = requestAnimationFrame(go); };
    id = requestAnimationFrame(go);
    return () => cancelAnimationFrame(id);
  }

  // Number that runs to its new value.
  const counts = new WeakMap();
  function count(el, to, fmt = n => Math.round(n).toLocaleString('en-US')) {
    const c = counts.get(el) || { at: to, stop() {} }; counts.set(el, c);
    c.stop(); const from = c.at;
    c.stop = tween(from === to ? 0 : 600, x => el.textContent = fmt(c.at = from + (to - from) * x));
  }

  // Button that shows work: words, spinner, then a short "done" word.
  async function pending(btn, job, doneWord) {
    if (btn.classList.contains('busy')) return;
    let word = btn.querySelector('.word');
    if (!word) {
      word = document.createElement('span'); word.className = 'word'; word.append(...btn.childNodes);
      const spin = document.createElement('span'); spin.className = 'spin'; btn.append(word, spin);
    }
    const was = word.innerHTML;
    btn.style.minWidth = btn.offsetWidth + 'px'; btn.classList.add('busy'); btn.setAttribute('aria-busy', 'true');
    try { await job(); word.textContent = doneWord; setTimeout(() => { word.animate({ opacity: [0, 1] }, 200); word.innerHTML = was; }, 1500); }
    finally { btn.classList.remove('busy'); btn.removeAttribute('aria-busy'); }
  }

  // <dialog class="modal | sheet | search">. Click outside or [data-close] closes it.
  function dialog(d) {
    d.addEventListener('pointerdown', e => {
      const r = d.getBoundingClientRect();
      if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) d.close();
    });
    d.addEventListener('click', e => { if (e.target.closest('[data-close]')) d.close(); });
    return d;
  }

  // Menu that grows out of its button. items: [{ label, icon, act }]
  function menu(btn, items) {
    let at = 0; const m = document.createElement('div');
    m.className = 'menu'; m.popover = 'auto'; m.setAttribute('role', 'menu');
    for (const i of items) {
      const b = document.createElement('button'); b.className = 'item'; b.setAttribute('role', 'menuitem');
      if (i.icon) b.innerHTML = icon(i.icon); b.append(i.label);
      b.onclick = () => { m.hidePopover(); btn.focus({ preventScroll: true }); i.act(); }; m.append(b);
    }
    (btn.closest('dialog') || document.body).append(m);
    btn.setAttribute('aria-haspopup', 'menu'); btn.popoverTargetElement = m;
    m.addEventListener('beforetoggle', e => {
      btn.setAttribute('aria-expanded', e.newState === 'open');
      if (e.newState !== 'open') return;
      const r = btn.getBoundingClientRect(); at = r.top;
      const h = items.length * 42 + 12, up = r.bottom + h + 14 > innerHeight && r.top > h, end = r.left + 212 > innerWidth;
      m.style.cssText = `${end ? `right:${Math.max(8, document.documentElement.clientWidth - r.right)}px` : `left:${r.left}px`};${up ? `bottom:${innerHeight - r.top + 6}px` : `top:${r.bottom + 6}px`};--from:${up ? 'bottom' : 'top'} ${end ? 'right' : 'left'}`;
    });
    m.addEventListener('toggle', e => { if (e.newState === 'open') m.firstChild.focus({ preventScroll: true }); });
    m.addEventListener('keydown', e => {
      const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return;
      e.preventDefault(); const all = [...m.children]; all[(all.indexOf(document.activeElement) + d + all.length) % all.length].focus();
    });
    addEventListener('scroll', () => { if (m.matches(':popover-open') && Math.abs(btn.getBoundingClientRect().top - at) > 24) m.hidePopover(); }, { passive: true });
  }

  // Search over actions. Opens with its button or Ctrl/Cmd K.
  function search(d, actions) {
    dialog(d);
    d.innerHTML = '<input class="field" aria-label="Search" placeholder="Search" autocomplete="off"><ul class="list"></ul><p class="soft" style="padding:0 14px 12px" hidden>Nothing matches. Try another word.</p>';
    const [box, ul, none] = d.children; let at = 0, hits = [];
    const run = a => { d.close(); a.act(); };
    const paint = list(ul, a => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.className = 'item'; b.tabIndex = -1; b.innerHTML = icon(a.icon); b.append(a.label); b.onclick = () => run(a); li.append(b); return li;
    }, () => {});
    const light = () => [...ul.querySelectorAll('li:not([data-ghost]) .item')].forEach((b, i) => b.classList.toggle('at', i === at));
    const show = () => {
      const q = box.value.trim().toLowerCase(); at = 0;
      hits = actions.filter(a => a.label.toLowerCase().includes(q)).slice(0, 7).map(a => ({ ...a, id: a.label }));
      paint(hits); none.hidden = hits.length > 0; light();
    };
    box.oninput = show;
    box.onkeydown = e => {
      const s = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (s && hits.length) { e.preventDefault(); at = (at + s + hits.length) % hits.length; light(); }
      if (e.key === 'Enter' && hits[at]) { e.preventDefault(); run(hits[at]); }
    };
    const open = () => { if (d.open) return; box.value = ''; show(); d.showModal(); box.focus(); };
    addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); d.open ? d.close() : open(); } });
    return open;
  }

  // <div class="fold"><button>Title</button><div><div><p>..</p></div></div></div>
  function fold(el) {
    const b = el.firstElementChild, body = el.children[1];
    b.insertAdjacentHTML('beforeend', icon('down'));
    const set = on => { b.setAttribute('aria-expanded', on); body.inert = !on; };
    set(el.hasAttribute('data-open')); b.onclick = () => set(b.getAttribute('aria-expanded') !== 'true');
  }

  function slider(el, onInput) {
    const go = () => { el.style.setProperty('--v', (el.value - (el.min || 0)) / ((el.max || 100) - (el.min || 0)) * 100); onInput(+el.value); };
    el.addEventListener('input', go); go();
  }

  // Sideways strip with Previous and Next buttons that grey out at the ends.
  function strip(el, prev, next) {
    const go = d => el.scrollBy({ left: d * (el.firstElementChild.offsetWidth + 14), behavior: reduced.matches ? 'auto' : 'smooth' });
    prev.onclick = () => go(-1); next.onclick = () => go(1);
    const ends = () => { prev.disabled = el.scrollLeft < 4; next.disabled = el.scrollLeft > el.scrollWidth - el.clientWidth - 4; };
    el.addEventListener('scroll', ends, { passive: true }); new ResizeObserver(ends).observe(el);
  }

  function drop(el, onFiles) {
    const input = el.querySelector('input');
    input.onchange = () => { if (input.files.length) onFiles([...input.files]); input.value = ''; };
    el.addEventListener('dragover', e => { e.preventDefault(); el.classList.add('over'); });
    el.addEventListener('dragleave', () => el.classList.remove('over'));
    el.addEventListener('drop', e => { e.preventDefault(); el.classList.remove('over'); if (e.dataTransfer.files.length) onFiles([...e.dataTransfer.files]); });
  }

  // Small label that follows the reader over a chart.
  let tag;
  function point(x, y, value, label) {
    if (!tag) { tag = document.createElement('div'); tag.className = 'point'; document.body.append(tag); }
    if (x == null) return tag.classList.remove('on');
    const b = document.createElement('b'); b.textContent = value; tag.replaceChildren(b, ' ' + label);
    const w = tag.offsetWidth; tag.style.transform = `translate(${Math.max(8, Math.min(innerWidth - w - 8, x - w / 2))}px,${y - tag.offsetHeight - 12}px)`; tag.classList.add('on');
  }

  // Bars for one series. data: [{ label, value }]
  function bars(el, data, unit) {
    const max = Math.max(...data.map(d => d.value));
    el.innerHTML = data.map(() => '<button><span><i style="--v:0"></i></span></button>').join('');
    [...el.children].forEach((b, i) => {
      const d = data[i], bar = b.querySelector('i'); b.append(d.label); b.setAttribute('aria-label', `${d.label}: ${d.value} ${unit}`);
      const on = () => { const r = b.firstChild.getBoundingClientRect(); point(r.left + r.width / 2, r.bottom - r.height * d.value / max, d.value, unit); };
      b.onpointerenter = b.onfocus = on; b.onpointerleave = b.onblur = () => point();
      bar.offsetWidth; bar.style.setProperty('--v', d.value / max * 100);
    });
  }

  // Area chart for one series. set([{ label, value }]) glides from the old data to the new.
  let areas = 0;
  function area(el, unit) {
    const id = 'area' + areas++; let data = [], ys = [], top = 1, at = -1, stop = () => {};
    el.tabIndex = 0; el.setAttribute('role', 'img');
    el.innerHTML = `<svg><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="var(--g1)" stop-opacity=".42"/><stop offset=".6" stop-color="var(--g2)" stop-opacity=".16"/><stop offset="1" stop-color="var(--g2)" stop-opacity="0"/></linearGradient></defs><g></g><path fill="url(#${id})"/><path fill="none" stroke="var(--mark)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line class="cross" stroke="var(--soft)" stroke-width="1"/><circle class="dot" r="5" fill="var(--mark)" stroke="var(--top)" stroke-width="2"/></svg>`;
    const svg = el.firstChild, [, grid, fill, line, cross, dot] = svg.children, L = 40, B = 26, T = 10;
    const X = i => L + i / (ys.length - 1) * (el.clientWidth - L - 6), Y = v => T + (1 - v / top) * (el.clientHeight - T - B);
    const nice = m => { const p = 10 ** Math.floor(Math.log10(m)); return [1, 2, 4, 5, 6, 8, 10].find(k => k * p >= m) * p; };
    function draw() {
      if (ys.length < 2 || !el.clientWidth) return;
      const n = ys.length, x = ys.map((_, i) => X(i)), y = ys.map(Y), dx = x[1] - x[0];
      const s = y.slice(1).map((v, i) => (v - y[i]) / dx), m = y.map((_, i) => i === 0 ? s[0] : i === n - 1 ? s[n - 2] : s[i - 1] * s[i] <= 0 ? 0 : 2 * s[i - 1] * s[i] / (s[i - 1] + s[i]));
      const p = 'M' + x[0] + ' ' + y[0] + x.slice(1).map((v, i) => `C${x[i] + dx / 3} ${y[i] + m[i] * dx / 3} ${v - dx / 3} ${y[i + 1] - m[i + 1] * dx / 3} ${v} ${y[i + 1]}`).join('');
      line.setAttribute('d', p); fill.setAttribute('d', `${p}V${Y(0)}H${x[0]}Z`);
      const few = Math.min(el.clientWidth < 420 ? 3 : 5, n), picks = [...Array(few)].map((_, k) => Math.round(k * (n - 1) / (few - 1)));
      grid.innerHTML = [0, .5, 1].map(k => `<line class="grid" x1="${L}" x2="${el.clientWidth}" y1="${Y(top * k)}" y2="${Y(top * k)}"/><text x="0" y="${Y(top * k) + 4}">${Math.round(top * k)}</text>`).join('') + picks.map((i, k) => `<text x="${X(i)}" y="${el.clientHeight - 4}" text-anchor="${k === 0 ? 'start' : k === few - 1 ? 'end' : 'middle'}"></text>`).join('');
      grid.querySelectorAll('text[text-anchor]').forEach((t, k) => t.textContent = data[picks[k]].label);
    }
    function look(i) {
      at = i; el.classList.toggle('on', i >= 0); if (i < 0) return point();
      const x = X(i), y = Y(data[i].value), r = el.getBoundingClientRect();
      cross.setAttribute('x1', x); cross.setAttribute('x2', x); cross.setAttribute('y1', T); cross.setAttribute('y2', Y(0)); dot.setAttribute('cx', x); dot.setAttribute('cy', y);
      point(r.left + x, r.top + y, data[i].value, `${unit}, ${data[i].label}`);
    }
    el.onpointermove = el.onpointerdown = e => { const r = el.getBoundingClientRect(); look(Math.max(0, Math.min(ys.length - 1, Math.round((e.clientX - r.left - L) / (r.width - L - 6) * (ys.length - 1))))); };
    el.onpointerleave = el.onblur = () => look(-1);
    el.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); look(at < 0 ? ys.length - 1 : Math.max(0, Math.min(ys.length - 1, at + d))); } };
    new ResizeObserver(draw).observe(el);
    return next => {
      stop(); look(-1); const to = next.map(d => d.value), n = to.length, old = ys, topWas = top, topTo = nice(Math.max(...to));
      const from = old.length ? to.map((_, i) => { const q = i / (n - 1) * (old.length - 1), a = Math.floor(q), b = Math.min(old.length - 1, a + 1); return old[a] + (old[b] - old[a]) * (q - a); }) : to.map(() => 0);
      data = next; el.setAttribute('aria-label', `${unit}: from ${to[0]} to ${to[n - 1]}, highest ${Math.max(...to)}. Use the arrow keys to read each point.`);
      stop = tween(600, k => { ys = to.map((v, i) => from[i] + (v - from[i]) * k); top = old.length ? topWas + (topTo - topWas) * k : topTo; draw(); });
    };
  }

  // Remember things in this browser, and work without it.
  const store = {
    get(k, or) { try { return JSON.parse(localStorage.getItem(k)) ?? or; } catch { return or; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  return { choice, list, stage, say, toast, roll, store, icon, count, pending, dialog, menu, search, fold, slider, strip, drop, bars, area };
})();
