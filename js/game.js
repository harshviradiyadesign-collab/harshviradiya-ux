/* "One quick rally?" retro pixel badminton.
   You move on your own. Space hits and serves, Up arrow jump smashes.
   Shuttle out of the court or into the net: the hitter loses the point.
   First to 5 with a 2 point lead wins. */

const W = 320, H = 168;
const FLOOR = 131, NET_X = 160, NET_TOP = 102;
const COURT = { l: 24, r: 296 };
const PAL = {
  wall: '#EFE7DC', wallLine: '#E6DACB', trim: '#DDB9A1', panel: '#E3C8A4', panelLine: '#D4B48C',
  floorA: '#E0BC8C', floorB: '#D6AF7B', court: '#93B59D', courtDark: '#7FA28A', line: '#FBF7F0',
  ink: '#2A211B', skin: '#B67653', hair: '#2A1C16', you: '#2F2B29', harsh: '#C25E3D', shorts: '#3A3E48', shoe: '#F4EDE2',
  racket: '#2A211B', strings: '#B9AE9F', grip: '#C0674A', cork: '#C0674A', feather: '#FFFDF8', board: '#2B2420',
};

/* tiny 3x5 pixel font */
const FONT = {
  '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001',
  '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111',
  Y: '101101010010010', O: '111101101101111', U: '101101101101111', H: '101101111101101', A: '010101111101101',
  R: '110101110101101', S: '111100111001111', '+': '000010111010000', '!': '010010010000010',
};
function ptext(ctx, str, x, y, col, s = 1) {
  ctx.fillStyle = col;
  let cx = x;
  for (const ch of str) {
    const g = FONT[ch];
    if (g) for (let i = 0; i < 15; i++) if (g[i] === '1') ctx.fillRect(cx + (i % 3) * s, y + Math.floor(i / 3) * s, s, s);
    cx += 4 * s;
  }
}
const textW = (str, s = 1) => str.length * 4 * s - s;

/* racket pixels, pointing up from the hand at angle 0 */
const RACKET = (() => {
  const pts = [];
  for (let i = 0; i <= 12; i++) pts.push([0, -i / 2, i < 6 ? 'grip' : 'racket'], [.5, -i / 2, i < 6 ? 'grip' : 'racket']);
  const cy = -10.5;
  for (let a = 0; a < 360; a += 6) {
    const r = a * Math.PI / 180;
    pts.push([Math.cos(r) * 3.6, cy + Math.sin(r) * 4.6, 'racket'], [Math.cos(r) * 3.2, cy + Math.sin(r) * 4.2, 'racket']);
  }
  for (let yy = -14.5; yy <= -6.5; yy += 1) for (let xx = -3; xx <= 3; xx += .5) if ((xx * xx) / 9 + ((yy - cy) ** 2) / 16 < .9) pts.push([xx, yy, 'strings']);
  for (let xx = -2.5; xx <= 2.5; xx += 1) for (let yy = -14.5; yy <= -6.5; yy += .5) if ((xx * xx) / 9 + ((yy - cy) ** 2) / 16 < .9) pts.push([xx, yy, 'strings']);
  return pts;
})();
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const touchOnly = typeof matchMedia === 'function' && matchMedia('(hover: none)').matches;
const HELP_START = touchOnly ? 'Tap the court or press Hit to play.' : 'Press Space or click the court to play.';
const HELP_PLAY = touchOnly ? 'Hit to return and serve. Jump smash to attack. You move automatically, just time it.' : 'Space to hit and serve. Up arrow to jump smash. You move automatically, just time it.';

export function createGame({ canvas, msgEl, endEl, endText, againBtn, helpEl, tHit, tSmash, reduced = false, onScore }) {
  const ctx = canvas.getContext('2d');
  const SC = canvas.width / W;
  const S = {
    active: false, phase: 'ready', server: 'you', score: { you: 0, harsh: 0 }, t: 0,
    shot: null, held: true, point: 0, msgT: 0, hoverYou: false, confetti: [], winner: null,
  };
  const mk = (side) => ({ side, x: side === 'you' ? 78 : 242, base: side === 'you' ? 78 : 242, y: FLOOR, vy: 0, air: false, face: side === 'you' ? 1 : -1, swing: 0, swingType: 'hit', hitDone: false, run: 0, targetX: null, smashQueued: 0 });
  const P = { you: mk('you'), harsh: mk('harsh') };
  let raf = 0, last = 0, acc = 0;

  /* ---------- helpers ---------- */
  function shuttlePos(sh, t = sh.t) {
    const s = clamp(t / sh.T, 0, 1.2);
    const x = sh.x0 + (sh.x1 - sh.x0) * s;
    const y = sh.y0 + (FLOOR - sh.y0) * s - 4 * sh.H * s * (1 - s);
    return [x, y];
  }
  function strikePoint(p) { return [p.x + p.face * 12, p.y - 25]; }
  function intercept(sh, p) {
    // where along the flight does the shuttle pass the player's strike height?
    const sy = p.y - 25;
    for (let s = 1; s > .25; s -= .01) {
      const [, y] = shuttlePos(sh, s * sh.T);
      if (y <= sy) { const [x] = shuttlePos(sh, s * sh.T); return x; }
    }
    return sh.x1;
  }
  function clearsNet(sh) {
    const s = (NET_X - sh.x0) / (sh.x1 - sh.x0);
    if (s <= 0 || s >= 1) return true;
    const [, y] = shuttlePos(sh, s * sh.T);
    return y < NET_TOP - 4;
  }
  function makeShot(by, x0, y0, kind, q = 1) {
    const toRight = by === 'you';
    const near = toRight ? [178, 212] : [108, 142];
    const deep = toRight ? [214, 290] : [30, 106];
    let sh = { by, x0, y0, t: 0, kind };
    const err = Math.random();
    let errRate = by === 'you' ? (q < .3 ? .38 : q < .6 ? .12 : .04) : .12;
    if (kind === 'smash') errRate = by === 'you' ? (q < .4 ? .3 : .08) : .1;
    if (kind === 'serve') errRate = by === 'you' ? .03 : .06;
    const isErr = err < errRate;
    if (kind === 'smash') {
      sh.x1 = toRight ? rand(184, 250) : rand(70, 136); sh.H = rand(-3, 2); sh.T = rand(.38, .46);
    } else if (kind === 'drop') {
      sh.x1 = rand(...near); sh.H = rand(16, 22); sh.T = rand(.85, 1);
    } else if (kind === 'serve') {
      sh.x1 = rand(...(toRight ? [216, 282] : [38, 104])); sh.H = rand(40, 50); sh.T = rand(1.2, 1.4);
    } else {
      sh.x1 = rand(...deep); sh.H = rand(30, 52); sh.T = rand(1.0, 1.35);
    }
    if (isErr) {
      if (Math.random() < .5 || kind === 'smash') { // into the net
        sh.x1 = toRight ? rand(170, 200) : rand(120, 150); sh.H = kind === 'smash' ? -8 : rand(0, 6);
        if (kind === 'smash') sh.T = .42;
      } else { // long and out
        sh.x1 = toRight ? rand(301, 316) : rand(4, 19); sh.H = rand(42, 56); sh.T = rand(1.3, 1.5);
      }
    } else {
      let guard = 0;
      while (!clearsNet(sh) && guard++ < 30) { if (kind === 'smash') { sh.x1 += toRight ? 6 : -6; } else sh.H += 4; }
    }
    sh.err = isErr;
    return sh;
  }

  /* ---------- flow ---------- */
  function say(text, ms = 1600) { msgEl.textContent = text; msgEl.classList.add('on'); S.msgT = ms / 1000; }
  function newServe() {
    S.phase = 'serve'; S.shot = null; S.held = true;
    for (const p of Object.values(P)) { p.x = p.base; p.targetX = null; p.y = FLOOR; p.air = false; p.vy = 0; p.swing = 0; }
    if (S.server === 'you') { say(touchOnly ? 'Your serve · tap Hit' : 'Your serve · press Space', 2400); helpEl.textContent = HELP_PLAY; }
    else { say('Harsh serves', 1000); S.aiServeAt = S.t + 1.0; }
  }
  function start() {
    S.score = { you: 0, harsh: 0 }; S.server = 'you'; S.winner = null; S.confetti = []; endEl.hidden = true;
    onScore?.(S.score); newServe();
  }
  function award(side, why) {
    S.score[side]++; S.server = side; onScore?.(S.score);
    S.phase = 'point'; S.point = .95;
    const lines = {
      net: side === 'you' ? 'Into the net. Your point!' : 'Net! Point to Harsh',
      out: side === 'you' ? 'Out! Your point' : 'Out of the court. Point to Harsh',
      in: side === 'you' ? 'Clean winner. Your point!' : 'Point to Harsh',
    };
    say(lines[why] || 'Point', 1100);
    const a = S.score.you, b = S.score.harsh;
    if ((a >= 5 || b >= 5) && Math.abs(a - b) >= 2) {
      S.winner = a > b ? 'you' : 'harsh';
      setTimeout(() => {
        S.phase = 'over';
        endText.textContent = S.winner === 'you' ? `You win ${a} to ${b}. Harsh owes you a chai.` : `Harsh wins ${b} to ${a}. Rematch?`;
        endEl.hidden = false; msgEl.classList.remove('on');
        for (let i = 0; i < 90; i++) S.confetti.push({ x: P[S.winner].x + rand(-10, 10), y: FLOOR - 30, vx: rand(-60, 60), vy: rand(-120, -40), c: ['#C0674A', '#F2C46A', '#93B59D', '#FBF7F0', '#2A211B'][i % 5], life: rand(1.4, 2.6) });
        againBtn.focus({ preventScroll: true });
      }, 700);
    }
  }

  function swing(p, type = 'hit') {
    if (p.swing > 0) return;
    p.swing = type === 'smash' ? .3 : .24; p.swingType = type; p.hitDone = false;
  }
  function tryHit(p) {
    const sh = S.shot;
    if (!sh || p.hitDone || sh.by === p.side || sh.dead) return;
    const [sx, sy] = shuttlePos(sh);
    const onMySide = p.side === 'you' ? sx < NET_X : sx > NET_X;
    if (!onMySide) return;
    const [kx, ky] = strikePoint(p);
    const reach = p.swingType === 'smash' ? 16 : 14;
    const d = Math.hypot(sx - kx, (sy - ky) * .8);
    if (d > reach) return;
    p.hitDone = true;
    const q = 1 - d / reach;
    let kind = p.swingType === 'smash' && p.air ? 'smash' : 'clear';
    if (kind === 'clear' && p.side === 'harsh' && Math.random() < .18) kind = 'drop';
    S.shot = makeShot(p.side, sx, sy, kind, q);
  }

  function input(kind) {
    if (!S.active) return;
    if (S.phase === 'ready' || S.phase === 'over') { if (kind !== 'hover') start(); return; }
    const me = P.you;
    if (S.phase === 'serve' && S.server === 'you' && S.held) {
      S.held = false; S.phase = 'rally'; swing(me);
      S.shot = makeShot('you', me.x + 9, me.y - 13, 'serve', 1);
      msgEl.classList.remove('on');
      return;
    }
    if (S.phase !== 'rally') return;
    if (kind === 'smash') {
      if (!me.air) { me.air = true; me.vy = -150; me.smashQueued = .09; }
    } else swing(me, 'hit');
  }

  /* ---------- AI ---------- */
  function ai(dt) {
    const h = P.harsh, sh = S.shot;
    if (S.phase === 'serve' && S.server === 'harsh' && S.held && S.t >= S.aiServeAt) {
      S.held = false; S.phase = 'rally'; swing(h);
      S.shot = makeShot('harsh', h.x - 9, h.y - 13, 'serve');
      return;
    }
    if (S.phase !== 'rally' || !sh || sh.dead) return;
    if (sh.by === 'you') {
      const [sx, sy] = shuttlePos(sh);
      const goingOut = sh.x1 > COURT.r + 2;
      if (sx > NET_X - 6) {
        const [kx, ky] = strikePoint(h);
        const d = Math.hypot(sx - kx, (sy - ky) * .8);
        if (d < 10 && h.swing <= 0 && !sh.aiDecided) {
          sh.aiDecided = true;
          let miss = sh.kind === 'smash' ? .42 : .06;
          if (goingOut && Math.random() < .85) miss = 1; // smart leave
          if (Math.random() >= miss) {
            const smash = sy < 96 && Math.random() < .22;
            if (smash) { h.air = true; h.vy = -140; }
            h.swingType = smash ? 'smash' : 'hit';
            h.swing = .24; h.hitDone = false;
          } else h.swing = .24, h.swingType = 'hit', h.hitDone = true; // whiff or leave
        }
      }
    }
  }

  /* ---------- simulation ---------- */
  function step(dt) {
    S.t += dt;
    if (S.msgT > 0) { S.msgT -= dt; if (S.msgT <= 0) msgEl.classList.remove('on'); }
    ai(dt);
    const sh = S.shot;
    // movement
    for (const p of Object.values(P)) {
      let tx = p.base;
      if (sh && !sh.dead && sh.by !== p.side && (S.phase === 'rally')) tx = intercept(sh, p) - p.face * 12;
      tx = p.side === 'you' ? clamp(tx, 28, 146) : clamp(tx, 174, 292);
      const dx = tx - p.x;
      const sp = 118;
      if (Math.abs(dx) > 1) { p.x += Math.sign(dx) * Math.min(Math.abs(dx), sp * dt); p.run += dt * 12; } else p.run = 0;
      if (p.air) { p.vy += 520 * dt; p.y += p.vy * dt; if (p.y >= FLOOR) { p.y = FLOOR; p.air = false; p.vy = 0; } }
      if (p.smashQueued > 0) { p.smashQueued -= dt; if (p.smashQueued <= 0) swing(p, 'smash'); }
      if (p.swing > 0) { p.swing -= dt; const dur = p.swingType === 'smash' ? .3 : .24; if (p.swing > dur * .25) tryHit(p); }
    }
    // shuttle
    if (sh && !sh.dead) {
      const [px] = shuttlePos(sh);
      sh.t += dt;
      const [nx, ny] = shuttlePos(sh);
      if ((px - NET_X) * (nx - NET_X) <= 0 && !sh.netChecked) {
        sh.netChecked = true;
        if (ny > NET_TOP - 1) { sh.dead = 'net'; sh.fx = NET_X + (sh.by === 'you' ? -3 : 3); sh.fy = ny; sh.fall = 0; }
      }
      if (!sh.dead && sh.t >= sh.T) {
        sh.dead = 'land'; sh.fx = sh.x1; sh.fy = FLOOR;
        const inRight = sh.x1 > NET_X && sh.x1 <= COURT.r, inLeft = sh.x1 < NET_X && sh.x1 >= COURT.l;
        const other = sh.by === 'you' ? 'harsh' : 'you';
        const inside = sh.by === 'you' ? inRight : inLeft;
        award(inside ? sh.by : other, inside ? 'in' : 'out');
      }
    } else if (sh && sh.dead === 'net') {
      sh.fall += dt; sh.fy = Math.min(FLOOR, sh.fy + 80 * dt);
      if (sh.fy >= FLOOR && !sh.awarded) { sh.awarded = true; award(sh.by === 'you' ? 'harsh' : 'you', 'net'); }
    }
    if (S.phase === 'point') { S.point -= dt; if (S.point <= 0 && !S.winner) newServe(); }
    // celebration
    if (S.phase === 'over') {
      const w = P[S.winner];
      if (!w.air && !reduced) { w.air = true; w.vy = -130; }
      if (Math.random() < .25 && !reduced) S.confetti.push({ x: w.x + rand(-6, 6), y: w.y - 22, vx: rand(-50, 50), vy: rand(-100, -40), c: ['#C0674A', '#F2C46A', '#93B59D', '#FBF7F0'][Math.floor(rand(0, 4))], life: rand(1, 2) });
    }
    for (const c of S.confetti) { c.vy += 160 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.life -= dt; if (c.y > FLOOR + 6) { c.y = FLOOR + 6; c.vx *= .8; c.vy = 0; } }
    S.confetti = S.confetti.filter(c => c.life > 0);
  }

  /* ---------- drawing ---------- */
  function drawBg() {
    ctx.fillStyle = PAL.wall; ctx.fillRect(0, 0, W, 64);
    for (let x = 0; x < W; x += 16) { ctx.fillStyle = PAL.wallLine; ctx.fillRect(x, 0, 1, 64); }
    ctx.fillStyle = PAL.trim; ctx.fillRect(0, 62, W, 3);
    ctx.fillStyle = PAL.panel; ctx.fillRect(0, 65, W, 55);
    ctx.fillStyle = PAL.panelLine; for (let x = 8; x < W; x += 24) ctx.fillRect(x, 65, 1, 55);
    ctx.fillStyle = '#C9A57E'; ctx.fillRect(0, 118, W, 2);
    for (let y = 120; y < H; y += 4) { ctx.fillStyle = (y / 4) % 2 ? PAL.floorA : PAL.floorB; ctx.fillRect(0, y, W, 4); }
    ctx.fillStyle = 'rgba(80,50,20,.12)'; for (let x = 0; x < W; x += 37) ctx.fillRect(x, 120, 1, 48);
    // court strip in light perspective
    ctx.fillStyle = PAL.court;
    for (let y = 125; y <= 137; y++) { const k = (y - 125) / 12; const l = Math.round(30 - k * 10), r = Math.round(290 + k * 10); ctx.fillRect(l, y, r - l, 1); }
    ctx.fillStyle = PAL.line;
    ctx.fillRect(30, 125, 260, 1); ctx.fillRect(20, 137, 280, 1);
    for (let y = 125; y <= 137; y++) { const k = (y - 125) / 12; ctx.fillRect(Math.round(30 - k * 10), y, 1, 1); ctx.fillRect(Math.round(290 + k * 10) - 1, y, 1, 1); ctx.fillRect(Math.round(106 - k * 3), y, 1, 1); ctx.fillRect(Math.round(214 + k * 3), y, 1, 1); }
    ctx.fillRect(30, 131, 260, 1);
  }
  function drawNet() {
    ctx.fillStyle = PAL.ink; ctx.fillRect(NET_X - 1, NET_TOP - 2, 2, FLOOR - NET_TOP + 6);
    ctx.fillStyle = 'rgba(42,33,27,.55)';
    for (let y = NET_TOP; y < NET_TOP + 16; y += 2) for (let x = NET_X - 2; x <= NET_X + 2; x += 2) ctx.fillRect(x + ((y / 2) % 2), y, 1, 1);
    ctx.fillStyle = PAL.line; ctx.fillRect(NET_X - 3, NET_TOP - 1, 7, 2);
  }
  function drawScore() {
    ctx.fillStyle = PAL.ink; ctx.fillRect(146, 0, 1, 7); ctx.fillRect(173, 0, 1, 7);
    ctx.fillStyle = PAL.board; ctx.fillRect(132, 6, 56, 26);
    ctx.fillStyle = '#4A3F37'; ctx.fillRect(159, 9, 1, 20);
    ptext(ctx, 'YOU', 146 - textW('YOU') / 2, 9, '#EFE7DC');
    ptext(ctx, 'HARSH', 174 - textW('HARSH') / 2, 9, '#E0825C');
    const a = String(S.score.you), b = String(S.score.harsh);
    ptext(ctx, a, 146 - textW(a, 2) / 2, 18, '#FFFDF8', 2);
    ptext(ctx, b, 174 - textW(b, 2) / 2, 18, '#F2A27F', 2);
  }
  /* chunky pixel racket, rasterised in the rotated frame so it stays solid */
  function drawRacket(hx, hy, ang, face) {
    const c = Math.cos(ang), sn = Math.sin(ang);
    for (let py = -14; py <= 14; py++) for (let px = -14; px <= 14; px++) {
      // pixel centre into racket space (up = -y)
      const X = (px + .5) * face, Y = py + .5;
      const lx = X * c + Y * sn, ly = -X * sn + Y * c;
      let col = null;
      const e = (lx * lx) / (2.9 * 2.9) + ((ly + 9.5) ** 2) / (3.9 * 3.9);
      if (e < 1.18 && e >= .6) col = PAL.racket;
      else if (e < .6) col = PAL.strings;
      else if (Math.abs(lx) < .7 && ly <= 0 && ly > -5.6) col = ly > -2.6 ? PAL.grip : PAL.racket;
      if (col) { ctx.fillStyle = col; ctx.fillRect(Math.round(hx) + px, Math.round(hy) + py, 1, 1); }
    }
  }
  /* detailed sprite: 2 tone shading, socks, collar, glasses for Harsh */
  function drawChar(p, look) {
    const x = Math.round(p.x), y = Math.round(p.y), f = p.face, t = S.t;
    const sad = S.phase === 'over' && S.winner && S.winner !== p.side;
    const happy = S.phase === 'over' && S.winner === p.side;
    const R = (dx, dy, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(f > 0 ? x + dx : x - dx - w, y + dy, w, h); };
    ctx.fillStyle = 'rgba(40,25,10,.2)'; ctx.beginPath(); ctx.ellipse(x, FLOOR + 1.5, 7, 1.4, 0, 0, 7); ctx.fill();
    const st = p.run ? (Math.sin(p.run) > 0 ? 1 : -1) : 0;
    // legs, socks, shoes
    R(-3, -9 + (st > 0 ? 1 : 0), 2, 5, look.skin); R(1, -9 + (st < 0 ? 1 : 0), 2, 5, look.skinD);
    R(-3, -4, 2, 2, '#FFFFFF'); R(1, -4, 2, 2, '#ECE6DC');
    R(-4 + (st > 0 ? -1 : 0), -2, 4, 2, look.shoe); R(1 + (st < 0 ? 1 : 0), -2, 4, 2, look.shoe);
    R(-4 + (st > 0 ? -1 : 0), -1, 4, 1, '#9C9389'); R(1 + (st < 0 ? 1 : 0), -1, 4, 1, '#9C9389');
    // shorts
    R(-4, -12, 8, 4, look.shorts); R(-4, -12, 2, 4, look.shortsD); R(-1, -9, 1, 1, look.shortsD);
    // shirt with shading, stripe and collar
    R(-4, -20, 8, 8, look.shirt); R(-4, -20, 2, 8, look.shirtD); R(-4, -15, 8, 1, look.stripe); R(-1, -20, 3, 1, look.collar);
    // back arm
    const bob = happy ? -3 : 0;
    R(-6, -19 + bob, 2, 3, look.shirtD); R(-6, -16 + bob, 2, 3, look.skinD);
    // neck + head
    const hy = sad ? 1 : 0, hx = sad ? 1 : 0;
    R(-1, -21, 3, 1, look.skinD);
    R(-4 + hx, -29 + hy, 8, 8, look.skin); R(-4 + hx, -29 + hy, 2, 8, look.skinD);
    // hair
    R(-5 + hx, -31 + hy, 9, 3, look.hair); R(-5 + hx, -29 + hy, 2, 5, look.hair); R(2 + hx, -30 + hy, 3, 1, look.hair);
    if (look.quiff) R(0 + hx, -32 + hy, 4, 1, look.hair);
    // ear
    R(-2 + hx, -26 + hy, 1, 2, look.skinD);
    // face
    if (sad) { R(2 + hx, -25 + hy, 1, 1, PAL.ink); R(0 + hx, -22 + hy, 3, 1, '#7A3A26'); }
    else if (happy) { R(1 + hx, -26 + hy, 2, 1, PAL.ink); R(0 + hx, -23 + hy, 3, 1, '#7A3A26'); R(1 + hx, -22 + hy, 1, 1, '#7A3A26'); }
    else { R(2 + hx, -26 + hy, 1, 2, PAL.ink); R(1 + hx, -23 + hy, 2, 1, '#8A4A32'); }
    if (look.glasses) { ctx.globalAlpha = .9; R(1 + hx, -27 + hy, 3, 1, '#1B1411'); R(1 + hx, -25 + hy, 3, 1, '#1B1411'); R(4 + hx, -27 + hy, 1, 3, '#1B1411'); R(0 + hx, -26 + hy, 1, 1, '#1B1411'); ctx.globalAlpha = 1; }
    if (sad && !reduced) {
      ctx.fillStyle = '#7FB6D9';
      for (let i = 0; i < 3; i++) { const k = ((t * 1.6 + i / 3) % 1); ctx.fillRect(f > 0 ? x + 2 + hx : x - 3 - hx, y - 24 + hy + k * 14, 1, k > .5 ? 2 : 1); }
    }
    // racket arm held out in front, racket up and forward (never over the face)
    let ang;
    const dur = p.swingType === 'smash' ? .3 : .24;
    if (p.swing > 0) { const k = 1 - p.swing / dur; ang = p.swingType === 'smash' ? (-1.2 + k * 2.9) : (-.5 + k * 2.4); }
    else if (happy) ang = .2 + Math.sin(t * 10) * .5;
    else if (sad) ang = 2.6;
    else if (S.phase === 'ready' && p.side === 'you' && S.hoverYou) ang = .6 + Math.sin(t * 9) * 1.1;
    else ang = .6 + Math.sin(t * 2.4 + (p.side === 'you' ? 0 : 1)) * .05;
    R(4, -19, 2, 2, look.shirt); R(6, -18, 2, 2, look.skin);
    drawRacket(x + f * 7, y - 17, ang, f);
    ptext(ctx, look.name, x - textW(look.name) / 2, y - 41 + hy, look.tag);
  }
  const LOOK = {
    you: { name: 'YOU', tag: '#2A211B', skin: '#C98A63', skinD: '#A96E4C', hair: '#3A2A22', shirt: '#3E4A5C', shirtD: '#2E3746', stripe: '#F2C46A', collar: '#F4EDE2', shorts: '#2A211B', shortsD: '#1A1411', shoe: '#F7F2EA' },
    harsh: { name: 'HARSH', tag: '#B9603F', skin: '#B67653', skinD: '#9A5F42', hair: '#2A1C16', shirt: '#C25E3D', shirtD: '#A24A2F', stripe: '#F4EDE2', collar: '#F4EDE2', shorts: '#3A3E48', shortsD: '#2A2D35', shoe: '#F7F2EA', quiff: true },
  };
  function drawShuttle() {
    const sh = S.shot;
    let x, y, ang = 0;
    if (!sh && S.phase === 'serve' && S.held) {
      const p = P[S.server]; x = p.x + p.face * 9; y = p.y - 13; ang = Math.PI / 2;
    } else if (sh) {
      if (sh.dead) { x = sh.fx; y = sh.fy; ang = Math.PI / 2; }
      else {
        [x, y] = shuttlePos(sh);
        const [x2, y2] = shuttlePos(sh, sh.t + .02);
        ang = Math.atan2(y2 - y, x2 - x);
      }
    } else return;
    // floor shadow
    ctx.fillStyle = 'rgba(40,25,10,.16)'; ctx.fillRect(Math.round(x) - 1, FLOOR + 1, 3, 1);
    const dx = -Math.cos(ang), dy = -Math.sin(ang);
    ctx.fillStyle = PAL.feather;
    for (let i = 1; i <= 3; i++) {
      ctx.fillRect(Math.round(x + dx * i - dy * (i > 1 ? 1 : 0)), Math.round(y + dy * i + dx * (i > 1 ? 1 : 0)), 1, 1);
      ctx.fillRect(Math.round(x + dx * i + dy * (i > 1 ? 1 : 0)), Math.round(y + dy * i - dx * (i > 1 ? 1 : 0)), 1, 1);
    }
    ctx.fillStyle = PAL.cork; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
  }
  function draw() {
    ctx.setTransform(SC, 0, 0, SC, 0, 0); ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);
    drawBg(); drawScore();
    drawChar(P.you, LOOK.you);
    drawChar(P.harsh, LOOK.harsh);
    drawNet();
    drawShuttle();
    for (const c of S.confetti) { ctx.fillStyle = c.c; ctx.fillRect(Math.round(c.x), Math.round(c.y), 2, 2); }
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    acc += dt;
    while (acc >= 1 / 120) { step(1 / 120); acc -= 1 / 120; }
    draw();
  }

  /* ---------- input wiring ---------- */
  function onKey(e) {
    if (!S.active) return;
    if (e.code === 'Space' || e.key === ' ') { e.preventDefault(); if (!e.repeat) input('hit'); }
    else if (e.code === 'ArrowUp') { e.preventDefault(); if (!e.repeat) input('smash'); }
  }
  canvas.addEventListener('pointerdown', e => { e.preventDefault(); input('hit'); });
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    S.hoverYou = Math.abs(x - P.you.x) < 10 && y > P.you.y - 34 && y < P.you.y + 2;
  });
  canvas.addEventListener('pointerleave', () => { S.hoverYou = false; });
  tHit.addEventListener('pointerdown', e => { e.preventDefault(); input('hit'); });
  tSmash.addEventListener('pointerdown', e => { e.preventDefault(); input('smash'); });
  againBtn.addEventListener('click', () => start());

  return {
    open() {
      S.active = true; S.phase = 'ready'; S.score = { you: 0, harsh: 0 }; S.confetti = []; S.winner = null; S.shot = null; S.held = true; endEl.hidden = true;
      for (const p of Object.values(P)) { p.x = p.base; p.y = FLOOR; p.air = false; }
      helpEl.textContent = HELP_START;
      msgEl.classList.remove('on');
      window.addEventListener('keydown', onKey);
      last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    },
    close() { S.active = false; window.removeEventListener('keydown', onKey); cancelAnimationFrame(raf); },
    /* test hooks */
    _state: S, _players: P, _input: input, _step: step, _draw: draw,
  };
}
