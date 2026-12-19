/* Footer play: the cursor pours warm sand.
   Move and grains trickle from the pointer, click for a handful, and it all
   tumbles down and piles into soft dunes along the bottom (angle of repose),
   which slowly settle flat again. */

const COLORS = ['#C9875F', '#E0B48A', '#B9603F', '#F1DDC2', '#D9A27C', '#E8C59E'];

export function createSandfall(canvas, host, { reduced = false } = {}) {
  const ctx = canvas.getContext('2d');
  const COL = 3;                          // column width (css px) of the pile
  let W = 0, H = 0, dpr = 1, pile = new Float32Array(1), grains = [];
  const ptr = { x: 0, y: 0, in: false, lastX: 0, lastY: 0, lastT: 0, still: 0 };
  let trickle = 0;

  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.5 : 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const n = Math.ceil(W / COL) + 1;
    if (pile.length !== n) pile = new Float32Array(n);
  }

  function spawn(x, y, n, vx = 0, spread = 1) {
    for (let i = 0; i < n && grains.length < 900; i++) {
      grains.push({
        x: x + (Math.random() - .5) * 8 * spread, y: y + (Math.random() - .5) * 6 * spread,
        vx: vx * .18 + (Math.random() - .5) * 70 * spread, vy: -20 - Math.random() * 60 * spread,
        s: 2 + Math.random() * 2, c: COLORS[(Math.random() * COLORS.length) | 0],
      });
    }
  }

  if (!reduced) {
    host.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top, now = performance.now();
      const dt = Math.max(8, now - ptr.lastT), dx = x - ptr.lastX, dy = y - ptr.lastY;
      const sp = Math.hypot(dx, dy) / dt;          // px per ms
      ptr.x = x; ptr.y = y; ptr.in = true; ptr.still = 0;
      if (now - ptr.lastT < 200) spawn(x, y, Math.min(9, 2 + Math.round(sp * 4)), dx / dt * 1000);
      ptr.lastX = x; ptr.lastY = y; ptr.lastT = now;
    }, { passive: true });
    host.addEventListener('pointerleave', () => { ptr.in = false; });
    host.addEventListener('pointerdown', e => {
      if (e.target.closest('a,button,input')) return;
      const r = canvas.getBoundingClientRect();
      spawn(e.clientX - r.left, e.clientY - r.top, 70, 0, 2.2);
    });
  }

  function settle() {
    // angle of repose: grains slide off steep spots
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 1; i < pile.length - 1; i++) {
        const d1 = pile[i] - pile[i - 1], d2 = pile[i] - pile[i + 1];
        if (d1 > 2.4) { const m = (d1 - 2.4) * .5; pile[i] -= m; pile[i - 1] += m; }
        if (d2 > 2.4) { const m = (d2 - 2.4) * .5; pile[i] -= m; pile[i + 1] += m; }
      }
    }
  }

  function step(dt) {
    // a thin hourglass stream while the cursor rests in the panel
    if (ptr.in && !reduced) {
      ptr.still += dt; trickle -= dt;
      if (ptr.still > .25 && trickle <= 0) { spawn(ptr.x, ptr.y + 4, 1, 0, .25); trickle = .035; }
    }
    const cap = H * .2;
    for (let i = grains.length - 1; i >= 0; i--) {
      const g = grains[i];
      g.vy += 1500 * dt; g.vx *= Math.exp(-dt * 1.6);
      g.x += g.vx * dt; g.y += g.vy * dt;
      if (g.x < 0 || g.x > W) { grains.splice(i, 1); continue; }
      const c = Math.min(pile.length - 1, Math.max(0, (g.x / COL) | 0));
      const ground = H - pile[c];
      if (g.y >= ground) {
        if (pile[c] < cap) pile[c] += g.s * g.s * .22;
        grains.splice(i, 1);
      }
    }
    settle();
    // the dunes slowly relax back to flat
    const k = Math.exp(-dt * .035);
    for (let i = 0; i < pile.length; i++) pile[i] *= k;
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // pile
    let any = false;
    for (let i = 0; i < pile.length; i++) if (pile[i] > .3) { any = true; break; }
    if (any) {
      ctx.beginPath(); ctx.moveTo(0, H);
      for (let i = 0; i < pile.length; i++) ctx.lineTo(i * COL, H - pile[i]);
      ctx.lineTo(W, H); ctx.closePath();
      const g = ctx.createLinearGradient(0, H - H * .2, 0, H);
      g.addColorStop(0, '#E2B58C'); g.addColorStop(1, '#C98D66');
      ctx.fillStyle = g; ctx.fill();
      // sunlit crest
      ctx.beginPath();
      for (let i = 0; i < pile.length; i++) { const y = H - pile[i]; i ? ctx.lineTo(i * COL, y) : ctx.moveTo(0, y); }
      ctx.strokeStyle = 'rgba(255,240,220,.65)'; ctx.lineWidth = 1.2; ctx.stroke();
    }
    for (const gr of grains) { ctx.fillStyle = gr.c; ctx.fillRect(gr.x, gr.y, gr.s, gr.s); }
  }

  let last = performance.now();
  function render() {
    const now = performance.now(), dt = Math.min(.033, (now - last) / 1000); last = now;
    step(dt); draw();
  }
  resize();
  return { render, resize };
}
