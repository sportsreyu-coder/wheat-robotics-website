// Interaction recipes in plain JavaScript. Each function stands alone apart from the spring helper.
// Values and principles come from Emil Kowalski's skills (MIT); see interactions.md for the source of each.

const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => reducedQuery.matches;
const finePointer = e => e.pointerType !== 'touch';
const clamp = (n, lo, hi) => Math.min(Math.max(n, lo), hi);

/* ---------- Springs ----------
   Keeps position and velocity, so a new target is picked up from wherever the object is now.
   response: seconds to get there. damping: 1 = no overshoot, 0.8 = slight bounce. */
let speed = 1, last = 0;
const live = new Set();
const setSpeed = n => { speed = n; };
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05) * speed;
  last = now;
  for (const s of live) s.step(dt);
  if (live.size) requestAnimationFrame(frame);
}
function spring(start, render, { response = 0.4, damping = 1, rest = 0.01 } = {}) {
  const now = { ...start }, target = { ...start }, velocity = {};
  for (const k in start) velocity[k] = 0;
  const w = 2 * Math.PI / response;
  const s = {
    now, velocity,
    step(dt) {
      const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
      let moving = false;
      for (const k in now) {
        for (let i = 0; i < n; i++) {
          velocity[k] += (-w * w * (now[k] - target[k]) - 2 * damping * w * velocity[k]) * h;
          now[k] += velocity[k] * h;
        }
        if (Math.abs(now[k] - target[k]) > rest || Math.abs(velocity[k]) > rest * 10) moving = true;
      }
      if (!moving) { Object.assign(now, target); for (const k in velocity) velocity[k] = 0; live.delete(s); }
      render(now);
      if (!moving) s.onrest?.();
    },
    to(next, v) {
      Object.assign(target, next);
      if (v) Object.assign(velocity, v);
      if (!live.size) { last = performance.now(); requestAnimationFrame(frame); }
      live.add(s);
    },
    set(next) {
      Object.assign(now, next); Object.assign(target, next);
      for (const k in next) velocity[k] = 0;
      live.delete(s); render(now);
    },
  };
  return s;
}

/* ---------- Scene with depth ----------
   Near layers move more than far ones. The words stay still. */
function sceneDepth(scene) {
  const layers = [...scene.querySelectorAll('[data-depth]')].map(el => [el, Number(el.dataset.depth)]);
  const s = spring({ x: 0, y: 0 }, ({ x, y }) => {
    for (const [el, d] of layers) el.style.transform = `translate(${-x * d}px, ${-y * d * 0.35}px)`;
  }, { response: 0.9, rest: 0.001 });
  scene.addEventListener('pointermove', e => {
    if (!finePointer(e) || reduced()) return;
    const r = scene.getBoundingClientRect();
    s.to({ x: (e.clientX - r.left) / r.width * 2 - 1, y: (e.clientY - r.top) / r.height * 2 - 1 });
  });
  scene.addEventListener('pointerleave', () => s.to({ x: 0, y: 0 }));
}

/* ---------- Highlight that glides between items ----------
   One highlight travels, so the row reads as a single object. It never travels in from nowhere. */
function glide(list) {
  const layer = list.querySelector('.glide-layer'), items = [...list.querySelectorAll('[data-glide]')];
  const show = (item, instant) => {
    const l = list.getBoundingClientRect(), r = item.getBoundingClientRect();
    if (instant || !list.hasAttribute('data-on')) layer.style.transition = 'none';
    layer.style.clipPath = `inset(${r.top - l.top}px ${l.right - r.right}px ${l.bottom - r.bottom}px ${r.left - l.left}px round 9px)`;
    layer.offsetWidth; layer.style.transition = '';
    list.setAttribute('data-on', '');
  };
  for (const item of items) {
    item.addEventListener('pointerenter', e => finePointer(e) && show(item));
    item.addEventListener('focus', () => item.matches(':focus-visible') && show(item, true));
    item.addEventListener('blur', () => list.removeAttribute('data-on'));
  }
  list.addEventListener('pointerleave', () => list.removeAttribute('data-on'));
}

/* ---------- Button that reports back ---------- */
function copyButton(button, getText) {
  let timer;
  button.addEventListener('click', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(getText()); } catch { ok = false; }
    button.dataset.state = ok ? 'done' : 'failed';
    button.querySelector('[role=status]').textContent = ok ? 'Copied' : 'Copy failed';
    clearTimeout(timer); timer = setTimeout(() => { button.dataset.state = ''; button.querySelector('[role=status]').textContent = ''; }, 1600);
  });
}

/* ---------- Liquid glass ----------
   Bends what is behind the element at its rounded rim, the way thick glass does; the middle stays clear to read through.
   Only Chromium can bend a backdrop. Safari and Firefox accept the CSS but ignore it, so this checks the browser itself,
   and .glass in interactions.css already looks finished without it. */
const bends = !!navigator.userAgentData?.brands.some(b => b.brand === 'Chromium');
const SVG = 'http://www.w3.org/2000/svg';
let glassCount = 0, glassDefs;
// How far a ray is pushed sideways at t (0 = edge, 1 = where the flat middle starts), for a rounded rim. Snell's law, glass = 1.5
function bend(t) {
  const height = x => (1 - (1 - x) ** 4) ** 0.25, slope = (height(Math.min(t + 0.01, 1)) - height(Math.max(t - 0.01, 0))) / 0.02;
  const into = Math.atan(slope), out = Math.asin(Math.sin(into) / 1.5);
  return Math.tan(into - out) * (height(t) + 0.35);
}
// Red and green say how far to look sideways and up or down; the middle grey means "straight through"
function glassMap(w, h, radius, rim) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), img = g.createImageData(w, h), max = bend(0.02);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const px = x + 0.5 - w / 2, py = y + 0.5 - h / 2, qx = Math.abs(px) - w / 2 + radius, qy = Math.abs(py) - h / 2 + radius;
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy);
    const inside = radius - len - Math.min(Math.max(qx, qy), 0); // distance in from the edge
    let nx = 0, ny = 0;
    if (len) { nx = ox / len; ny = oy / len; } else if (qx > qy) nx = 1; else ny = 1;
    const push = inside < rim ? Math.min(bend(Math.max(inside / rim, 0.02)) / max, 1) : 0;
    img.data[i] = 128 - Math.sign(px) * nx * push * 127; img.data[i + 1] = 128 - Math.sign(py) * ny * push * 127;
    img.data[i + 2] = 128; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL();
}
function glass(el, { rim = 26, strength = 80 } = {}) {
  if (!bends) return;
  if (!glassDefs) {
    glassDefs = document.createElementNS(SVG, 'svg');
    glassDefs.setAttribute('aria-hidden', 'true'); glassDefs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    document.body.append(glassDefs);
  }
  const id = `glass-${++glassCount}`, filter = document.createElementNS(SVG, 'filter');
  for (const [k, v] of Object.entries({ id, x: 0, y: 0, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' })) filter.setAttribute(k, v);
  glassDefs.append(filter);
  let size = '', timer;
  const draw = () => {
    const w = el.offsetWidth, h = el.offsetHeight; // the laid-out size, so scaling the element does not redraw it
    if (!w || !h || size === `${w}x${h}`) return;
    size = `${w}x${h}`;
    const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2), edge = Math.min(rim, w / 2, h / 2);
    filter.setAttribute('width', w); filter.setAttribute('height', h);
    filter.innerHTML = `<feImage href="${glassMap(w, h, radius, edge)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/><feDisplacementMap in="SourceGraphic" in2="map" scale="${strength}" xChannelSelector="R" yChannelSelector="G"/>`;
    el.style.setProperty('--bend', `url(#${id})`); el.dataset.bends = '';
  };
  new ResizeObserver(() => { clearTimeout(timer); size ? timer = setTimeout(draw, 120) : draw(); }).observe(el);
}

/* ---------- Glass that changes ink ----------
   A floating bar turns light or dark to suit the section passing under it. Mark dark sections with data-tone="dark". */
function glassTone(bar, sections, root = null) {
  let seen;
  const watch = () => {
    seen?.disconnect();
    const b = bar.getBoundingClientRect(), top = root ? root.getBoundingClientRect().top : 0, height = root ? root.clientHeight : innerHeight;
    const line = Math.round(b.top - top + b.height / 2);
    seen = new IntersectionObserver(list => { for (const e of list) if (e.isIntersecting) bar.dataset.over = e.target.dataset.tone || 'light'; }, { root, rootMargin: `${-line}px 0px ${line + 1 - height}px 0px` });
    sections.forEach(s => seen.observe(s));
  };
  new ResizeObserver(watch).observe(root || document.documentElement);
}

/* ---------- Liquid tabs ----------
   One drop of glass slides over the labels and bends them as it passes. It can be dragged, stretches with speed,
   and swells a little while held. The drop is a sibling of the bar: glass inside glass cannot see through both. */
function liquidTabs(root, onpick) {
  const tabs = [...root.querySelectorAll('[role=tab]')], drop = root.querySelector('.liquid-drop');
  let picked = Math.max(tabs.findIndex(t => t.getAttribute('aria-selected') === 'true'), 0), drag = null, dragged = false;
  const at = i => tabs[i].offsetLeft;
  const render = () => {
    const fast = reduced() ? 0 : Math.min(Math.abs(s.velocity.x) / 5000, 0.2), swell = 1 + lift.now.k * 0.1;
    drop.style.transform = `translateX(${s.now.x}px) scale(${swell * (1 + fast)}, ${swell * (1 - fast * 0.6)})`;
  };
  const s = spring({ x: at(picked) }, () => render(), { response: 0.36, damping: 0.82, rest: 0.05 });
  const lift = spring({ k: 0 }, () => render(), { response: 0.28, damping: 0.8, rest: 0.002 });
  const pick = (i, { animate = true, v = 0 } = {}) => {
    const changed = i !== picked; picked = i;
    tabs.forEach((t, k) => {
      t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls')); if (panel) panel.hidden = k !== i;
    });
    animate && !reduced() ? s.to({ x: at(i) }, v ? { x: v } : undefined) : s.set({ x: at(i) });
    if (changed) onpick?.(i);
  };
  root.addEventListener('pointerdown', e => {
    if (e.button || drag) return;
    const inside = e.clientX - root.getBoundingClientRect().left - s.now.x;
    dragged = false; drag = { id: e.pointerId, x0: e.clientX, held: inside > 0 && inside < drop.offsetWidth, points: [] };
  });
  root.addEventListener('pointermove', e => {
    if (e.pointerId !== drag?.id) return;
    if (!dragged) {
      if (Math.abs(e.clientX - drag.x0) < 6) return;
      dragged = true; root.setPointerCapture(e.pointerId);
      // Catch the drop where it is, or bring it under the finger if the drag began on another tab
      drag.from = drag.held ? drag.x0 - s.now.x : root.getBoundingClientRect().left + drop.offsetWidth / 2;
      if (!reduced()) lift.to({ k: 1 });
    }
    drag.points.push([e.timeStamp, e.clientX]); if (drag.points.length > 5) drag.points.shift();
    s.set({ x: clamp(e.clientX - drag.from, at(0), at(tabs.length - 1)) });
  });
  const end = e => {
    if (e.pointerId !== drag?.id) return;
    const p = drag.points, first = p[0], final = p.at(-1); drag = null;
    if (!dragged) return;
    lift.to({ k: 0 });
    const v = first && final[0] > first[0] && e.timeStamp - final[0] < 80 ? (final[1] - first[1]) / (final[0] - first[0]) * 1000 : 0;
    const land = s.now.x + v * 0.099;
    pick(tabs.reduce((best, t, i) => Math.abs(at(i) - land) < Math.abs(at(best) - land) ? i : best, 0), { v });
  };
  root.addEventListener('pointerup', end); root.addEventListener('pointercancel', end);
  root.addEventListener('click', e => {
    if (dragged) { dragged = false; return; } // the click that ends a drag
    const i = tabs.indexOf(e.target.closest('[role=tab]')); if (i >= 0) pick(i, { animate: e.detail > 0 });
  });
  root.addEventListener('keydown', e => {
    const i = { ArrowRight: picked + 1, ArrowLeft: picked - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (i === undefined) return;
    e.preventDefault(); pick((i + tabs.length) % tabs.length, { animate: false }); tabs[picked].focus();
  });
  new ResizeObserver(() => { if (!drag) s.set({ x: at(picked) }); }).observe(root);
  pick(picked, { animate: false });
}

/* ---------- Phone menu ---------- */
function closeMenuOnLeave() {
  const button = document.querySelector('.nav-toggle'), nav = document.getElementById('main-nav');
  const shut = () => { nav.classList.remove('is-open'); button.setAttribute('aria-expanded', 'false'); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { shut(); button.focus(); } });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.nav')) shut(); });
}

/* ---------- This page ---------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const bar = $('.nav');
glass(bar, { rim: 14, strength: 36 });
glide($('#main-nav'));
glassTone(bar, $$('main > *, .close'));
for (const b of $$('.copy')) copyButton(b, () => b.dataset.copy);
for (const b of $$('.see')) glass(b, { rim: 14, strength: 34 });
closeMenuOnLeave();
const head = $('.page-head .words'); if (head) glass(head, { rim: 22, strength: 60 });
const hero = $('.hero'); if (hero) sceneDepth(hero);

/* The season. Each month is one picture of the field, the robot as it stood the month before, and the parts that arrive now.
   All of them share one camera, so the field can change around the robot while the new parts come down onto it. */
const year = $('.year');
if (year) {
  const months = $$('.month', year), fresh = months.map(m => $('.fresh', m));
  const each = f => Object.fromEntries(months.map((_, i) => [i, f(i)]));
  let seen = false;
  // How much of each month shows. The shares always add up to one, so a change of mind halfway never leaves a dark gap.
  const share = spring(each(i => i ? 0 : 1), now => months.forEach((m, i) => { const v = clamp(now[i], 0, 1); m.style.opacity = v; m.style.visibility = v < .002 ? 'hidden' : 'visible'; }), { response: .75, rest: .001 });
  // How far each month's new parts are above their place: 0 is fitted, 1 is still overhead
  const lift = spring(each(i => i ? 1 : 0), now => fresh.forEach((f, i) => { f.style.transform = `translateY(${-now[i] * 34}%)`; f.style.opacity = clamp(1.15 - now[i] * 1.3, 0, 1); }), { response: .8, damping: .86, rest: .001 });
  const go = (s, to) => reduced() ? s.set(to) : s.to(to);
  const pick = i => {
    seen = true;
    go(share, each(k => +(k === i)));
    go(lift, each(k => +(k > i))); // later months' parts lift off again when you go back
  };
  share.set(each(i => +!i)); lift.set(each(i => +(i > 0)));
  liquidTabs($('.liquid-tabs', year), pick);
  glass($('.liquid-bar', year), { rim: 14, strength: 34 }); glass($('.liquid-drop', year), { rim: 9, strength: 18 }); glass($('.stage', year), { rim: 22, strength: 60 });
  // the pictures for every month load just before the section is reached
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { $$('.views img', year).forEach(v => { v.loading = 'eager'; }); o.disconnect(); } }, { rootMargin: '900px' }).observe(year);
  // the first part arrives as the section does
  if (!reduced()) { lift.set({ 0: 1 }); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); if (!seen) lift.to({ 0: 0 }); } }, { threshold: .35 }).observe(year); }
}
