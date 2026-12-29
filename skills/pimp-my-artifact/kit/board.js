// Board parts, added to Kit. Optional: only for pages where someone decides, waits or tracks a goal.
Object.assign(Kit, (() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Countdown: "in 2h 14m", then "Due now", then "Missed" once the grace time has passed.
  const clocks = new Map();
  let timer;
  const words = s => s < 60 ? `in ${s}s` : s < 3600 ? `in ${Math.floor(s / 60)}m` : s < 86400 ? `in ${Math.floor(s / 3600)}h ${Math.floor(s % 3600 / 60)}m` : `in ${Math.floor(s / 86400)}d ${Math.floor(s % 86400 / 3600)}h`;
  function tell(el, { time, due, missed, grace }) {
    const s = Math.ceil((time - Date.now()) / 1000), state = s > 0 ? 'soon' : s > -grace ? 'due' : 'missed';
    const text = state === 'soon' ? words(s) : state === 'due' ? due : missed;
    el.dataset.state = state; if (el.textContent !== text) el.textContent = text;
  }
  function until(el, time, { due = 'Due now', missed = 'Missed', grace = 1800 } = {}) {
    const o = { time: +new Date(time), due, missed, grace };
    el.classList.add('due'); clocks.set(el, o); tell(el, o);
    timer ??= setInterval(() => { for (const [e, x] of clocks) e.isConnected ? tell(e, x) : clocks.delete(e); if (!clocks.size) timer = clearInterval(timer); }, 1000);
  }

  // OK / NOT OK. NOT OK asks for a reason first, so the next try is better.
  let last = 0;
  function decide(el, { yes, no, ok = 'OK', not = 'NOT OK', ask = 'What should change?' }) {
    el.className = 'decide';
    el.innerHTML = '<div><button class="btn"></button><button class="btn plain" aria-expanded="false"></button></div><div class="why"><form><input class="field" autocomplete="off"><button class="btn" disabled>Send</button></form></div>';
    const [a, b, send] = el.querySelectorAll('button'), text = el.querySelector('input');
    a.textContent = ok; b.textContent = not; text.placeholder = ask; text.setAttribute('aria-label', ask);
    const once = f => { const now = performance.now(); if (now - last < 450) return; last = now; f(); }; // the next one appears under the finger, so a double tap must not decide it too
    a.onclick = () => once(yes);
    b.onclick = () => { const open = el.classList.toggle('no'); b.setAttribute('aria-expanded', open); if (open) text.focus({ preventScroll: true }); };
    text.oninput = () => send.disabled = !text.value.trim();
    el.querySelector('form').onsubmit = e => { e.preventDefault(); if (text.value.trim()) once(() => no(text.value.trim())); };
  }

  // Road to a goal. goals: [{ at: 500, label: '500' }, ...], lowest first. Returns set(value).
  function road(el, goals) {
    const top = goals.at(-1).at;
    el.classList.add('road'); el.setAttribute('role', 'progressbar'); el.setAttribute('aria-valuemin', 0); el.setAttribute('aria-valuemax', top);
    el.innerHTML = '<div><i></i></div>';
    const marks = goals.map(g => { const s = document.createElement('span'), b = document.createElement('b'); s.style.setProperty('--p', g.at / top); s.classList.toggle('end', g.at === top); b.textContent = g.label; s.append(b); el.firstChild.append(s); return s; });
    return v => { el.querySelector('i').style.setProperty('--v', Math.min(1, v / top)); el.setAttribute('aria-valuenow', Math.min(v, top)); marks.forEach((m, i) => m.classList.toggle('done', v >= goals[i].at)); };
  }

  // Runs change(), and every [data-move="id"] glides from its old place to its new one, also between lists.
  let running;
  function move(change) {
    if (!document.startViewTransition || reduced.matches || document.hidden) return change();
    running?.skipTransition();
    const root = document.documentElement, all = () => document.querySelectorAll('[data-move]');
    const name = () => all().forEach(x => { const r = x.getBoundingClientRect(); x.style.viewTransitionName = r.bottom > -200 && r.top < innerHeight + 200 ? 'move-' + x.dataset.move : ''; });
    root.classList.add('moving'); name();
    const run = running = document.startViewTransition(() => { change(); name(); });
    run.ready.catch(() => {});
    run.finished.finally(() => { if (running !== run) return; running = null; root.classList.remove('moving'); all().forEach(x => x.style.viewTransitionName = ''); });
  }

  // Compare things side by side. Returns set([{ name, value, text }]), biggest first.
  function versus(ul) {
    ul.classList.add('versus');
    const paint = Kit.list(ul, x => { const li = document.createElement('li'); li.innerHTML = '<b></b><span></span><div class="meter"><i></i></div>'; li.querySelector('b').textContent = x.name; return li; },
      (li, x) => { li.querySelector('span').textContent = x.text; requestAnimationFrame(() => li.querySelector('i').style.setProperty('--v', x.share)); });
    return rows => { const most = Math.max(...rows.map(r => r.value), 1e-9); paint(rows.toSorted((a, b) => b.value - a.value).map(r => ({ id: r.name, ...r, share: r.value / most }))); };
  }
  // Comments on a picture. Tap a spot, write, send. Without a spot the comment is about the whole picture.
  // notes: [{ id, x, y, text }], x and y from 0 to 1. change(notes) runs after every edit, save them there. Returns set(notes).
  // Add class="side" to put the comments next to the picture on a wide screen.
  function notes(el, { img, alt = '', notes: all = [], ask = 'Add a comment', here = 'What should change here?', send = 'Send', change = () => {} }) {
    el.classList.add('notes');
    el.innerHTML = '<div class="pic"><img><div class="says"><span></span></div></div><form><input class="field" autocomplete="off" maxlength="500"><button class="btn" disabled></button></form><ul class="list"></ul>';
    const pic = el.querySelector('.pic'), says = el.querySelector('.says'), form = el.querySelector('form'), text = el.querySelector('input'), go = form.querySelector('button');
    const photo = pic.querySelector('img'), pins = new Map(); let open = null, spot = null;
    photo.src = img; photo.alt = alt; photo.draggable = false; go.textContent = send;
    const at = (n, p) => { n.style.setProperty('--x', p.x); n.style.setProperty('--y', p.y); };
    const pop = n => reduced.matches || n.animate({ scale: [.4, 1], opacity: [0, 1] }, { duration: 320, easing: 'cubic-bezier(.23,1,.32,1)' });
    const word = () => { text.placeholder = spot ? here : ask; text.setAttribute('aria-label', text.placeholder); };
    const pick = id => { open = open === id ? null : id; paint(); };
    function drop() { spot?.el.remove(); spot = null; word(); }
    const rows = Kit.list(el.querySelector('ul'), n => {
      const li = document.createElement('li'); li.className = 'row';
      li.innerHTML = `<button type="button"><b></b><span></span></button><button type="button" class="btn icon">${Kit.icon('x')}</button>`;
      const [a, x] = li.children; a.onclick = () => pick(n.id);
      x.onclick = () => { const i = all.findIndex(o => o.id === n.id); if (i < 0) return; const was = all[i]; if (open === n.id) open = null; edit(all.filter(o => o.id !== n.id)); Kit.toast('Comment deleted', 'Undo', () => edit(all.toSpliced(i, 0, was))); };
      return li;
    }, (li, n) => { const [a, x] = li.children, i = all.indexOf(n) + 1; a.firstChild.textContent = i; a.lastChild.textContent = n.text; a.setAttribute('aria-pressed', open === n.id); x.setAttribute('aria-label', `Delete comment ${i}`); });
    function paint() {
      const seen = new Set();
      all.forEach((n, i) => {
        if (n.x == null) return; seen.add(n.id);
        let p = pins.get(n.id);
        if (!p) { p = document.createElement('button'); p.type = 'button'; p.className = 'pin'; p.onclick = () => pick(n.id); pins.set(n.id, p); pic.append(p); pop(p); }
        at(p, n); p.textContent = i + 1; p.setAttribute('aria-label', `Comment ${i + 1}: ${n.text}`); p.setAttribute('aria-pressed', open === n.id);
      });
      for (const [id, p] of pins) if (!seen.has(id)) { pins.delete(id); p.remove(); }
      const n = all.find(o => o.id === open && o.x != null);
      if (n) { at(says, n); says.classList.toggle('up', n.y > .55); says.firstChild.textContent = n.text; }
      says.classList.toggle('on', !!n); rows(all);
    }
    function edit(next) { all = next; paint(); change(all); }
    pic.onclick = e => {
      if (e.target.closest('.pin')) return;
      const r = photo.getBoundingClientRect(), p = { x: Math.min(.97, Math.max(.03, (e.clientX - r.left) / r.width)), y: Math.min(.96, Math.max(.04, (e.clientY - r.top) / r.height)) };
      if (!spot) { const n = document.createElement('span'); n.className = 'pin new'; n.innerHTML = Kit.icon('plus'); pic.append(n); at(n, p); pop(n); spot = { el: n }; }
      Object.assign(spot, p); at(spot.el, p); if (open) { open = null; paint(); } word(); text.focus({ preventScroll: true });
    };
    text.oninput = () => go.disabled = !text.value.trim();
    text.onkeydown = e => { if (e.key === 'Escape' && spot) { e.stopPropagation(); drop(); } };
    form.onsubmit = e => {
      e.preventDefault(); const t = text.value.trim(); if (!t) return;
      const n = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ...(spot && { x: +spot.x.toFixed(4), y: +spot.y.toFixed(4) }), text: t };
      text.value = ''; go.disabled = true; drop(); open = n.x == null ? null : n.id; edit([...all, n]);
    };
    word(); paint();
    return next => { all = next; if (!all.some(n => n.id === open)) open = null; paint(); };
  }
  return { until, decide, notes, road, move, versus };
})());
