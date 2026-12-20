/* Dotted world map guestbook: drop a pin, add your name, see who visited.
   Pins persist in localStorage. PinStore is the one place to plug a live
   database (see CONFIG.pins.syncEndpoint). */

export function createPinStore({ storageKey, seed, syncEndpoint }) {
  const subs = new Set();
  let pins = [];
  const read = () => { try { return JSON.parse(localStorage.getItem(storageKey) || '[]'); } catch { return []; } };
  const write = list => { try { localStorage.setItem(storageKey, JSON.stringify(list)); } catch { /* storage blocked: keep in memory */ } };
  const visitor = read().filter(p => p && typeof p.lat === 'number' && typeof p.lon === 'number' && typeof p.name === 'string');
  pins = [...seed, ...visitor];
  const emit = () => subs.forEach(fn => fn(pins));

  async function sync() {
    if (!syncEndpoint) return;
    try {
      const res = await fetch(syncEndpoint);
      const remote = await res.json();
      if (Array.isArray(remote)) { pins = [...seed, ...remote.filter(p => p && p.name), ...visitor.filter(v => !remote.some(r => r.at === v.at))]; emit(); }
    } catch { /* offline or blocked: local pins still work */ }
  }
  return {
    all: () => pins,
    add(pin) {
      visitor.push(pin); pins = [...seed, ...visitor]; write(visitor); emit();
      if (syncEndpoint) fetch(syncEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(pin) }).catch(() => {});
    },
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    sync,
  };
}

export function createWorldMap({ view, canvas, tip, form, input, cancel, countEl, zoomIn, zoomOut, data, store }) {
  const ctx = canvas.getContext('2d');
  const bytes = Uint8Array.from(atob(data.bits), c => c.charCodeAt(0));
  const land = [];
  for (let r = 0; r < data.rows; r++) for (let c = 0; c < data.cols; c++) {
    const i = r * data.cols + c;
    if (bytes[i >> 3] & (1 << (7 - (i & 7)))) land.push(c, r);
  }
  const LAT0 = data.lat0, LAT1 = data.lat1;
  let W = 0, H = 0, dpr = 1;
  const v = { z: 1, cx: 0, cy: (LAT0 + LAT1) / 2 };   // center lon/lat
  let pending = null, hover = null, drag = null, raf = 0;

  const base = () => Math.min(W / 360, H / (LAT0 - LAT1) * 1.0);   // px per degree at z=1
  const toXY = (lon, lat) => { const k = base() * v.z; return [W / 2 + (lon - v.cx) * k, H / 2 - (lat - v.cy) * k]; };
  const toLL = (x, y) => { const k = base() * v.z; return [v.cx + (x - W / 2) / k, v.cy - (y - H / 2) / k]; };
  function clampView() {
    const k = base() * v.z;
    const halfW = W / 2 / k, halfH = H / 2 / k;
    v.cx = Math.max(-180 + Math.min(halfW, 180), Math.min(180 - Math.min(halfW, 180), v.cx));
    const midLat = (LAT0 + LAT1) / 2, span = (LAT0 - LAT1) / 2;
    v.cy = Math.max(midLat - Math.max(0, span - halfH), Math.min(midLat + Math.max(0, span - halfH), v.cy));
  }

  function resize() {
    const r = view.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    clampView(); draw();
  }

  function draw() {
    raf = 0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#F4EEE6'; ctx.fillRect(0, 0, W, H);
    const k = base() * v.z, step = data.step;
    const s = Math.max(1, k * step * .42);
    ctx.fillStyle = '#B4A797';
    const [x0] = toXY(-180, 0);
    const [, y0] = toXY(0, LAT0);
    for (let i = 0; i < land.length; i += 2) {
      const x = x0 + (land[i] + .5) * step * k, y = y0 + (land[i + 1] + .5) * step * k;
      if (x < -4 || y < -4 || x > W + 4 || y > H + 4) continue;
      if (v.z > 2.2) { ctx.beginPath(); ctx.arc(x, y, s / 2, 0, 6.283); ctx.fill(); }
      else ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
    const all = store.all();
    for (const p of all) drawPin(p, p.owner ? '#221C17' : '#B9603F', p === hover);
    if (pending) drawPin(pending, '#B9603F', true, true);
    countEl.textContent = `${all.length} ${all.length === 1 ? 'pin' : 'pins'}`;
  }
  function drawPin(p, col, big, ghost) {
    const [x, y] = toXY(p.lon, p.lat);
    const r = big ? 7 : 5;
    ctx.beginPath(); ctx.arc(x, y, r + 5, 0, 6.283); ctx.fillStyle = ghost ? 'rgba(185,96,63,.18)' : 'rgba(185,96,63,.12)'; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fillStyle = col; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#FFF8F0'; ctx.stroke();
  }
  const req = () => { if (!raf) raf = requestAnimationFrame(draw); };

  function zoomAt(f, x = W / 2, y = H / 2) {
    const [lon, lat] = toLL(x, y);
    v.z = Math.max(1, Math.min(7, v.z * f));
    const k = base() * v.z;
    v.cx = lon - (x - W / 2) / k; v.cy = lat + (y - H / 2) / k;
    clampView(); hideForm(); req();
  }

  function local(e) { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function pinAt(x, y) {
    let best = null, bd = 12;
    for (const p of store.all()) { const [px, py] = toXY(p.lon, p.lat); const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = p; } }
    return best;
  }
  function showTip(p) {
    if (!p) { tip.hidden = true; return; }
    const [x, y] = toXY(p.lon, p.lat);
    tip.textContent = p.city ? `${p.name} · ${p.city}` : p.name;
    tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.hidden = false;
  }
  function hideForm() { form.hidden = true; pending = null; }

  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, cx: v.cx, cy: v.cy, moved: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    const [x, y] = local(e);
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 4) drag.moved = true;
      if (drag.moved && v.z > 1) { const k = base() * v.z; v.cx = drag.cx - dx / k; v.cy = drag.cy + dy / k; clampView(); form.hidden = true; req(); }
      return;
    }
    const p = pinAt(x, y);
    if (p !== hover) { hover = p; showTip(p); req(); }
  });
  canvas.addEventListener('pointerup', e => {
    const d = drag; drag = null;
    if (!d || d.moved) return;
    const [x, y] = local(e);
    const hit = pinAt(x, y);
    if (hit) { hover = hit; showTip(hit); req(); return; }
    const [lon, lat] = toLL(x, y);
    if (lat > 85 || lat < -85 || lon < -180 || lon > 180) return;
    pending = { lon, lat, name: '' };
    tip.hidden = true;
    form.hidden = false;
    const fx = Math.max(125, Math.min(W - 125, x)), fy = Math.min(y, H - 150);
    form.style.left = fx + 'px'; form.style.top = fy + 'px';
    input.value = ''; input.focus({ preventScroll: true });
    req();
  });
  canvas.addEventListener('pointerleave', () => { if (!drag) { hover = null; showTip(null); req(); } });
  canvas.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = local(e); zoomAt(e.deltaY < 0 ? 1.18 : 1 / 1.18, x, y); }, { passive: false });
  zoomIn.addEventListener('click', () => zoomAt(1.4));
  zoomOut.addEventListener('click', () => zoomAt(1 / 1.4));
  cancel.addEventListener('click', () => { hideForm(); req(); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = input.value.trim().replace(/\s+/g, ' ').slice(0, 28);
    if (!name) { input.reportValidity(); return; }
    store.add({ name, lat: +pending.lat.toFixed(2), lon: +pending.lon.toFixed(2), at: Date.now() });
    hideForm(); req();
  });
  store.subscribe(req);
  const ro = new ResizeObserver(resize); ro.observe(view);
  return { resize, draw: req, reset() { v.z = 1; v.cx = 0; v.cy = (LAT0 + LAT1) / 2; hideForm(); resize(); } };
}
