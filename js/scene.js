/* 3D clay world: desk workstation, Harsh mascot, scroll camera, mini stages. */
import * as THREE from '../vendor/three.module.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

const C = {
  skin: '#B67653', skinShade: '#A2674A', hair: '#3A281F', shirt: '#C25E3D', shirt2: '#A94F33',
  pants: '#3B3E47', shoe: '#F2ECE3', eye: '#1A1310', mouth: '#5E2C1E',
  wood: '#E6B886', woodLeg: '#C9955F', chair: '#2C221D', silver: '#CFCDCA', silverDark: '#A9A6A2',
  sand: '#E6C194', cream: '#F4EDE2', chai: '#B07444', ink: '#1C1A19', terra: '#E0825C', yellow: '#F2C46A',
};

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

const matCache = new Map();
function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: .78, metalness: 0, envMapIntensity: .55, ...opts }));
  }
  return matCache.get(key);
}
function rbox(w, h, d, r, color, opts) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2, h / 2, d / 2) * .999), mat(color, opts));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function mesh(geo, color, opts) {
  const m = new THREE.Mesh(geo, mat(color, opts));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.userData.canvas = c; t.userData.draw = draw;
  return t;
}

/* ------------------------------------------------------------------ MASCOT */
export function makeMascot() {
  const root = new THREE.Group();
  const hips = new THREE.Group(); root.add(hips);

  const torso = rbox(.62, .6, .36, .1, C.shirt); torso.position.y = .32; hips.add(torso);
  const collar = rbox(.26, .05, .1, .02, C.shirt2); collar.position.set(0, .61, .15); hips.add(collar);

  // head
  const headPivot = new THREE.Group(); headPivot.position.y = .64; hips.add(headPivot);
  const head = rbox(.58, .54, .52, .12, C.skin); head.position.y = .28; headPivot.add(head);
  const hairCap = rbox(.62, .19, .56, .08, C.hair); hairCap.position.y = .5; headPivot.add(hairCap);
  const hairBack = rbox(.62, .34, .14, .06, C.hair); hairBack.position.set(0, .38, -.22); headPivot.add(hairBack);
  const quiff = rbox(.36, .12, .18, .05, C.hair); quiff.position.set(.08, .6, .14); quiff.rotation.z = -.12; headPivot.add(quiff);
  for (const s of [-1, 1]) {
    const side = rbox(.06, .16, .2, .03, C.hair); side.position.set(s * .29, .42, -.04); headPivot.add(side);
    const ear = rbox(.06, .12, .1, .03, C.skinShade); ear.position.set(s * .305, .27, 0); headPivot.add(ear);
  }
  const face = new THREE.Group(); face.position.z = .262; headPivot.add(face);
  const eyes = [];
  for (const s of [-1, 1]) {
    const eye = new THREE.Group(); eye.position.set(s * .12, .3, 0); face.add(eye);
    const ball = mesh(new THREE.SphereGeometry(.042, 20, 14), C.eye, { roughness: .35 }); ball.scale.z = .45; eye.add(ball);
    const hl = mesh(new THREE.SphereGeometry(.012, 10, 8), '#FFFFFF', { roughness: .2, emissive: '#ffffff', emissiveIntensity: .4 }); hl.position.set(.014, .016, .02); eye.add(hl);
    eyes.push(eye);
    const brow = rbox(.11, .024, .02, .01, C.hair); brow.position.set(s * .12, .385, .004); brow.rotation.z = -s * .06; face.add(brow);
    const lens = mesh(new THREE.TorusGeometry(.078, .011, 10, 36), '#2A1D17', { roughness: .4 }); lens.position.set(s * .12, .3, .02); face.add(lens);
  }
  const bridge = rbox(.07, .014, .014, .006, '#2A1D17'); bridge.position.set(0, .31, .022); face.add(bridge);
  const mouth = mesh(new THREE.TorusGeometry(.058, .013, 8, 24, Math.PI), C.mouth, { roughness: .5 });
  mouth.rotation.z = Math.PI; mouth.position.set(0, .175, .004); face.add(mouth);
  for (const s of [-1, 1]) {
    const blush = mesh(new THREE.CircleGeometry(.04, 20), '#D98B73', { transparent: true, opacity: .45 }); blush.position.set(s * .2, .2, .003); face.add(blush);
  }

  // arms
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * .39, .55, 0); hips.add(sh);
    const upper = rbox(.2, .26, .22, .07, C.shirt); upper.position.y = -.1; sh.add(upper);
    const elbow = new THREE.Group(); elbow.position.y = -.23; sh.add(elbow);
    const fore = rbox(.16, .27, .16, .06, C.skin); fore.position.y = -.12; elbow.add(fore);
    const hand = mesh(new THREE.SphereGeometry(.085, 18, 14), C.skin); hand.position.y = -.28; elbow.add(hand);
    arms.push({ sh, elbow, side: s });
  }
  // legs
  const legs = [];
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * .15, .02, 0); hips.add(hip);
    const thigh = rbox(.25, .38, .28, .08, C.pants); thigh.position.y = -.17; hip.add(thigh);
    const knee = new THREE.Group(); knee.position.y = -.36; hip.add(knee);
    const shin = rbox(.23, .36, .25, .07, C.pants); shin.position.y = -.17; knee.add(shin);
    const shoe = rbox(.25, .1, .36, .05, C.shoe); shoe.position.set(0, -.37, .06); knee.add(shoe);
    legs.push({ hip, knee, side: s });
  }
  // crossed legs for meditation (hidden by default)
  const lap = new THREE.Group(); lap.visible = false; hips.add(lap);
  for (const s of [-1, 1]) {
    const l = rbox(.72, .22, .27, .09, C.pants); l.position.set(0, -.02, .18 + (s > 0 ? .02 : .1)); l.rotation.y = s * .32; lap.add(l);
    const f = rbox(.14, .12, .24, .05, C.shoe); f.position.set(s * .38, -.02, .3); f.rotation.y = s * .4; lap.add(f);
  }

  const api = {
    root, hips, torso, headPivot, eyes, mouth, arms, legs, lap,
    look: { yaw: 0, pitch: 0, tyaw: 0, tpitch: 0 }, blinkT: 2, blinkPhase: 0, eyeOpen: 1, idleT: 0,
    setPose(name) {
      lap.visible = name === 'meditate';
      for (const L of legs) L.hip.visible = name !== 'meditate';
      if (name === 'sit') {
        for (const L of legs) { L.hip.rotation.set(-Math.PI / 2, 0, 0); L.knee.rotation.set(Math.PI / 2, 0, 0); }
      } else if (name === 'stand') {
        for (const L of legs) { L.hip.rotation.set(0, 0, 0); L.knee.rotation.set(0, 0, 0); }
      }
    },
    setArms(sx, ex, sz = 0) {
      for (const A of arms) { A.sh.rotation.set(sx, 0, A.side * sz); A.elbow.rotation.set(ex, 0, 0); }
    },
    tick(dt, { closed = false } = {}) {
      api.idleT += dt;
      // blink
      api.blinkT -= dt;
      if (api.blinkT <= 0) { api.blinkPhase = .16; api.blinkT = 2.2 + Math.random() * 3.4; }
      let open = 1;
      if (api.blinkPhase > 0) { api.blinkPhase -= dt; open = Math.abs(api.blinkPhase / .08 - 1); }
      if (closed) open = 0;
      api.eyeOpen = damp(api.eyeOpen, open, closed ? 10 : 40, dt);
      for (const e of eyes) { e.scale.y = Math.max(.08, api.eyeOpen); e.scale.x = 1 + (1 - api.eyeOpen) * .5; }
      // head look
      const L = api.look;
      L.yaw = damp(L.yaw, L.tyaw, 5, dt); L.pitch = damp(L.pitch, L.tpitch, 5, dt);
      headPivot.rotation.set(L.pitch, L.yaw, L.yaw * -.12);
      for (const e of eyes) { e.position.x = Math.sign(e.position.x) * .12 + L.yaw * .025; e.position.y = .3 - L.pitch * .03; }
    },
  };
  api.setPose('sit');
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  return api;
}

/* ------------------------------------------------------------------ DESK PROPS */
function makeChair() {
  const g = new THREE.Group();
  const seat = rbox(.8, .12, .74, .05, C.chair); seat.position.y = .7; g.add(seat);
  const back = rbox(.8, .92, .14, .06, C.chair); back.position.set(0, 1.24, -.38); back.rotation.x = -.08; g.add(back);
  const pole = mesh(new THREE.CylinderGeometry(.05, .05, .5, 16), '#1A1513'); pole.position.y = .4; g.add(pole);
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2;
    const leg = rbox(.42, .06, .08, .03, '#1A1513'); leg.position.set(Math.cos(a) * .2, .14, Math.sin(a) * .2); leg.rotation.y = -a; g.add(leg);
    const w = mesh(new THREE.SphereGeometry(.055, 14, 10), '#1A1513'); w.position.set(Math.cos(a) * .4, .055, Math.sin(a) * .4); g.add(w);
  }
  return g;
}

function screenDraw(ctx, w, h, img, fontReady) {
  ctx.fillStyle = '#EEE8DF'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#221C17';
  ctx.textAlign = 'center';
  ctx.font = `500 ${Math.round(h * .12)}px "PP Fragment Glare",Georgia,serif`;
  ctx.fillText('Selected work', w / 2, h * .25);
  const cw = w * .42, ch = cw * .6, cx = (w - cw) / 2, cy = h * .34;
  ctx.save();
  ctx.shadowColor = 'rgba(70,40,20,.25)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 18); ctx.fillStyle = '#2A221D'; ctx.fill();
  ctx.restore();
  if (img && img.complete && img.naturalWidth) {
    ctx.save(); ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 18); ctx.clip();
    ctx.drawImage(img, cx, cy, cw, ch);
    const g = ctx.createLinearGradient(0, cy, 0, cy + ch); g.addColorStop(0, 'rgba(15,10,6,.6)'); g.addColorStop(.45, 'rgba(15,10,6,0)'); g.addColorStop(1, 'rgba(15,10,6,.55)');
    ctx.fillStyle = g; ctx.fillRect(cx, cy, cw, ch);
    ctx.restore();
  }
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = `600 ${Math.round(h * .032)}px Manrope, sans-serif`;
  ctx.fillText('FinTech Clarity Engine', cx + w * .02, cy + h * .06);
  ctx.beginPath(); ctx.roundRect(w / 2 - w * .14, cy + ch + h * .045, w * .28, h * .075, 99); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.fillStyle = '#221C17'; ctx.font = `600 ${Math.round(h * .026)}px Manrope, sans-serif`; ctx.textAlign = 'left';
  ctx.fillText('Multi Role AgriTech OS', w / 2 - w * .12, cy + ch + h * .093);
}

/* MacBook style laptop: aluminium unibody, black keys in a recessed well,
   big trackpad, speaker grilles, thin bezel with a notch (no logo). */
function makeLaptop(screenImg) {
  const g = new THREE.Group();
  const alu = { metalness: .55, roughness: .32, envMapIntensity: .9 };
  const base = rbox(.8, .026, .55, .018, '#C9C8C5', alu); base.position.y = .013; g.add(base);
  const lip = rbox(.12, .006, .02, .003, '#A9A8A4', alu); lip.position.set(0, .0245, -.27); g.add(lip);
  const kb = canvasTex(1024, 704, (x, w, h) => {
    x.fillStyle = '#C6C5C2'; x.fillRect(0, 0, w, h);
    // keyboard well, nearer the hinge
    x.fillStyle = '#B3B2AE'; x.beginPath(); x.roundRect(70, 26, w - 140, 330, 16); x.fill();
    const rows = [[14, 30], [14, 42], [14, 42], [13, 42], [12, 42], [10, 42]];
    let y = 36;
    for (let r = 0; r < rows.length; r++) {
      const [n, kh] = rows[r]; const total = w - 160, gap = 7;
      const kw = (total - gap * (n - 1)) / n;
      for (let c = 0; c < n; c++) {
        let ww = kw, xx = 80 + c * (kw + gap);
        if (r === 5) { if (c === 4) { ww = kw * 4 + gap * 3; } else if (c > 4 && c < 8) continue; else if (c >= 8) xx = 80 + (c - 3) * (kw + gap) - 0; }
        x.fillStyle = '#1D1C1B'; x.beginPath(); x.roundRect(xx, y, ww, kh, 6); x.fill();
        x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(xx + 3, y + 2, ww - 6, 2);
      }
      y += kh + 8;
    }
    // speaker grilles
    x.fillStyle = '#9F9E9A';
    for (const sx of [24, w - 48]) for (let i = 0; i < 26; i++) for (let j = 0; j < 3; j++) { x.beginPath(); x.arc(sx + j * 9, 40 + i * 11, 2, 0, 7); x.fill(); }
    // trackpad
    x.fillStyle = '#BEBDBA'; x.beginPath(); x.roundRect(w / 2 - 230, 382, 460, 290, 22); x.fill();
    x.strokeStyle = '#ADACA8'; x.lineWidth = 3; x.stroke();
  });
  const kbm = new THREE.Mesh(new THREE.PlaneGeometry(.77, .53), new THREE.MeshStandardMaterial({ map: kb, roughness: .45, metalness: .35 }));
  kbm.rotation.set(-Math.PI / 2, 0, Math.PI); kbm.position.y = .0264; kbm.receiveShadow = true; g.add(kbm);

  const hinge = new THREE.Group(); hinge.position.set(0, .028, .27); g.add(hinge);
  const barrel = mesh(new THREE.CylinderGeometry(.008, .008, .62, 16), '#3A3936', { metalness: .5, roughness: .4 });
  barrel.rotation.z = Math.PI / 2; barrel.position.set(0, .004, .004); hinge.add(barrel);
  const lid = rbox(.8, .014, .55, .018, '#C9C8C5', alu); lid.position.set(0, .007, -.272); hinge.add(lid);
  // sticker on lid
  const stk = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#E0825C'; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 4, 0, 7); x.fill();
    x.fillStyle = '#FFF6EA'; x.beginPath(); x.roundRect(78, 104, 84, 74, 14); x.fill();
    x.strokeStyle = '#FFF6EA'; x.lineWidth = 12; x.beginPath(); x.arc(166, 136, 20, -1.3, 1.3); x.stroke();
    x.lineWidth = 7; x.lineCap = 'round';
    for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(98 + i * 22, 92); x.bezierCurveTo(88 + i * 22, 74, 110 + i * 22, 66, 100 + i * 22, 48); x.stroke(); }
  });
  const sticker = new THREE.Mesh(new THREE.CircleGeometry(.05, 32), new THREE.MeshStandardMaterial({ map: stk, roughness: .5, transparent: true }));
  sticker.rotation.x = -Math.PI / 2; sticker.position.set(.22, .0145, -.14); hinge.add(sticker);
  // screen: thin black bezel + notch
  const scr = canvasTex(2048, 1280, (x, w, h) => screenDraw(x, w, h, screenImg));
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(.74, .46), new THREE.MeshBasicMaterial({ map: scr, toneMapped: false }));
  screen.rotation.set(Math.PI / 2, 0, Math.PI); screen.position.set(0, -.0012, -.27); hinge.add(screen);
  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(.775, .5), new THREE.MeshStandardMaterial({ color: '#0E0E0E', roughness: .25, metalness: .2 }));
  bezel.rotation.set(Math.PI / 2, 0, Math.PI); bezel.position.set(0, -.0006, -.27); hinge.add(bezel);
  const notch = new THREE.Mesh(new THREE.PlaneGeometry(.07, .016), new THREE.MeshBasicMaterial({ color: '#0E0E0E' }));
  notch.rotation.set(Math.PI / 2, 0, Math.PI); notch.position.set(0, -.0016, -.27 - .222); hinge.add(notch);
  return { group: g, hinge, screen, screenTex: scr };
}

/* Open pizza box with a real pizza photo inside (one slice already gone). */
function makePizzaBox(img) {
  const g = new THREE.Group();
  const S = .46, Hb = .045;
  const card = { roughness: .92 };
  const floor = rbox(S, .008, S, .004, '#E9DCC7', card); floor.position.y = .004; g.add(floor);
  for (const [w, d, x, z] of [[S, .012, 0, S / 2], [S, .012, 0, -S / 2], [.012, S, S / 2, 0], [.012, S, -S / 2, 0]]) {
    const wall = rbox(w, Hb, d, .004, '#D2AE7C', card); wall.position.set(x, Hb / 2, z); g.add(wall);
  }
  const tex = new THREE.TextureLoader().load(img);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  tex.repeat.set(.74, .74); tex.offset.set(.13, .13);
  // the last slice, a solid wedge with a crust rim
  const R = .205, a0 = -Math.PI / 8 + Math.PI / 2, a1 = a0 + Math.PI / 4;
  const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.absarc(0, 0, R, a0, a1, false); shape.lineTo(0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: .016, bevelEnabled: false, curveSegments: 16 });
  geo.rotateX(-Math.PI / 2);
  const uv = geo.attributes.uv, pos = geo.attributes.position; geo.computeVertexNormals();
  const nrm = geo.attributes.normal;
  for (let i = 0; i < uv.count; i++) if (Math.abs(nrm.getY(i)) > .9) uv.setXY(i, pos.getX(i) / .41 + .5, -pos.getZ(i) / .41 + .5);
  uv.needsUpdate = true;
  const slice = new THREE.Mesh(geo, [new THREE.MeshStandardMaterial({ map: tex, roughness: .7 }), new THREE.MeshStandardMaterial({ color: '#C98B4A', roughness: .8 })]);
  const crust = mesh(new THREE.TorusGeometry(R - .01, .013, 8, 16, Math.PI / 4), '#C98B4A', { roughness: .85 });
  crust.rotation.set(-Math.PI / 2, 0, a0); crust.position.y = .017;
  const sl = new THREE.Group(); sl.add(slice, crust); sl.position.set(.02, .008, .1); sl.rotation.y = .25; g.add(sl);
  // lid, hinged at the back edge and open
  const hinge = new THREE.Group(); hinge.position.set(0, Hb, -S / 2); g.add(hinge);
  const lid = new THREE.Group(); lid.rotation.x = -1.95; hinge.add(lid);
  const top = rbox(S, .008, S, .004, '#D8B585', card); top.position.set(0, 0, S / 2); lid.add(top);
  const print = new THREE.Mesh(new THREE.PlaneGeometry(S * .8, S * .8), new THREE.MeshStandardMaterial({ transparent: true, roughness: .9, map: canvasTex(256, 256, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.strokeStyle = '#B9483A'; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, h / 2 - 18, 58, 0, 7); x.stroke();
    x.fillStyle = '#B9483A'; x.beginPath(); x.moveTo(w / 2, h / 2 - 66); x.lineTo(w / 2 - 34, h / 2 + 8); x.lineTo(w / 2 + 34, h / 2 + 8); x.closePath(); x.fill();
    x.fillStyle = '#F2C46A'; for (const [a, b] of [[-8, -30], [10, -12], [-6, -6]]) { x.beginPath(); x.arc(w / 2 + a, h / 2 + b, 6, 0, 7); x.fill(); }
    x.font = '800 38px Manrope, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#B9483A'; x.fillText('PIZZA', w / 2, h / 2 + 80);
  }) }));
  print.rotation.x = -Math.PI / 2; print.position.set(0, .0045, S / 2); lid.add(print);
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(S * .96, S * .96), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#EFE4D2'; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(170,110,50,.16)';
    for (const [a, b, r] of [[70, 90, 26], [170, 150, 18], [120, 200, 14]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
  }), roughness: .9 }));
  inner.rotation.x = Math.PI / 2; inner.position.set(0, -.0045, S / 2); lid.add(inner);
  const flap = rbox(S, Hb * .8, .008, .003, '#D2AE7C', card); flap.position.set(0, -Hb * .4, S); lid.add(flap);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

function steamTex() {
  return canvasTex(128, 128, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
}

function makeChai() {
  const g = new THREE.Group();
  const saucer = mesh(new THREE.CylinderGeometry(.16, .13, .02, 40), C.cream, { roughness: .4 }); saucer.position.y = .01; g.add(saucer);
  const cup = mesh(new THREE.CylinderGeometry(.095, .075, .15, 40, 1, true), C.cream, { roughness: .35, side: THREE.DoubleSide }); cup.position.y = .095; g.add(cup);
  const bottom = mesh(new THREE.CircleGeometry(.075, 32), C.cream); bottom.rotation.x = -Math.PI / 2; bottom.position.y = .021; g.add(bottom);
  const rim = mesh(new THREE.TorusGeometry(.095, .007, 8, 40), C.cream, { roughness: .35 }); rim.rotation.x = Math.PI / 2; rim.position.y = .17; g.add(rim);
  const tea = mesh(new THREE.CircleGeometry(.091, 40), C.chai, { roughness: .2 }); tea.rotation.x = -Math.PI / 2; tea.position.y = .15; g.add(tea);
  const band = mesh(new THREE.CylinderGeometry(.0905, .087, .03, 40, 1, true), '#C9704C', { roughness: .45 }); band.position.y = .12; g.add(band);
  const handle = mesh(new THREE.TorusGeometry(.045, .014, 10, 24, Math.PI * 1.3), C.cream, { roughness: .35 }); handle.position.set(.1, .1, 0); handle.rotation.z = -Math.PI * .65; g.add(handle);
  const steam = [];
  const st = steamTex();
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.12, .12), new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, opacity: 0 }));
    m.userData.off = i / 4; g.add(m); steam.push(m);
  }
  return { group: g, steam };
}

function makeFigurine() {
  const g = new THREE.Group();
  const base = mesh(new THREE.CylinderGeometry(.09, .1, .025, 32), '#2C221D'); base.position.y = .0125; g.add(base);
  for (const s of [-1, 1]) { const l = rbox(.04, .08, .045, .015, '#4B4F5A'); l.position.set(s * .025, .065, 0); g.add(l); }
  const body = rbox(.12, .1, .075, .03, '#F1EBE1'); body.position.y = .15; g.add(body);
  const scarf = rbox(.13, .03, .085, .012, '#C25E3D'); scarf.position.set(0, .205, 0); g.add(scarf);
  const tail = rbox(.03, .07, .02, .008, '#C25E3D'); tail.position.set(.04, .17, -.045); tail.rotation.z = .5; g.add(tail);
  for (const s of [-1, 1]) { const a = rbox(.035, .085, .04, .015, '#F1EBE1'); a.position.set(s * .078, .145, 0); a.rotation.z = s * .25; g.add(a); }
  const headM = mesh(new THREE.SphereGeometry(.072, 24, 18), '#F0C9A6'); headM.position.y = .265; g.add(headM);
    const spikes = [[0, .36, 0, 0, 0], [.05, .34, .02, -.5, .2], [-.05, .34, .02, .5, .2], [.07, .31, -.03, -.9, -.2], [-.07, .31, -.03, .9, -.2], [0, .33, -.06, 0, -.7], [.04, .35, -.04, -.4, -.4], [-.04, .35, -.04, .4, -.4]];
  for (const [x, y, z, rz, rx] of spikes) { const c = mesh(new THREE.ConeGeometry(.035, .1, 10), '#33405E'); c.position.set(x, y, z); c.rotation.set(rx, 0, rz); g.add(c); }
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(.012, 10, 8), '#1A1310'); e.position.set(s * .028, .27, .066); e.scale.z = .5; g.add(e); }
  return g;
}

function makeHeadphones() {
  const g = new THREE.Group();
  const alu = { metalness: .6, roughness: .3, envMapIntensity: 1 };
  const mesh_ = canvasTex(128, 64, (x, w, h) => {
    x.fillStyle = '#E9E6E1'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(120,115,108,.35)'; x.lineWidth = 1;
    for (let i = -h; i < w; i += 4) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.stroke(); x.beginPath(); x.moveTo(i + h, 0); x.lineTo(i, h); x.stroke(); }
  });
  for (const s of [-1, 1]) {
    // cups lying on their side, cushion facing inward
    const cup = rbox(.12, .085, .15, .04, '#D9D7D3', alu); cup.position.set(s * .16, .043, 0); g.add(cup);
    const cush = rbox(.03, .075, .13, .028, '#C9C5BF', { roughness: .95 }); cush.position.set(s * .087, .043, 0); g.add(cush);
    const crown = mesh(new THREE.CylinderGeometry(.012, .012, .02, 16), '#BDBAB5', alu); crown.rotation.z = Math.PI / 2; crown.position.set(s * .225, .06, .03); g.add(crown);
    // stainless arms rising to the band
    const arm = mesh(new THREE.CylinderGeometry(.007, .007, .14, 10), '#B8B6B2', { metalness: .8, roughness: .2 });
    arm.position.set(s * .16, .043, -.1); arm.rotation.x = Math.PI / 2; g.add(arm);
  }
  const frame = mesh(new THREE.TorusGeometry(.16, .007, 8, 40, Math.PI), '#B8B6B2', { metalness: .8, roughness: .2 });
  frame.rotation.x = -Math.PI / 2; frame.position.set(0, .043, -.17); g.add(frame);
  const canopy = new THREE.Mesh(new THREE.TorusGeometry(.15, .022, 10, 40, Math.PI), new THREE.MeshStandardMaterial({ map: mesh_, roughness: .9 }));
  canopy.scale.set(1, 1, .45); canopy.rotation.x = -Math.PI / 2; canopy.position.set(0, .03, -.165); canopy.castShadow = true; g.add(canopy);
  return g;
}

/* ---------- warm realistic props (style pass) ---------- */
function woodTex(base, dark, w = 1024, h = 512, seed = 1) {
  return canvasTex(w, h, (x, W, H) => {
    x.fillStyle = base; x.fillRect(0, 0, W, H);
    let r = seed * 9301;
    const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 140; i++) {
      const y0 = rnd() * H, amp = 2 + rnd() * 6, f = .004 + rnd() * .006, ph = rnd() * 6;
      x.strokeStyle = dark; x.globalAlpha = .04 + rnd() * .08; x.lineWidth = .6 + rnd() * 1.8;
      x.beginPath();
      for (let X = 0; X <= W; X += 8) { const Y = y0 + Math.sin(X * f + ph) * amp + Math.sin(X * f * 3.1 + ph) * amp * .3; X ? x.lineTo(X, Y) : x.moveTo(X, Y); }
      x.stroke();
    }
    x.globalAlpha = 1;
  });
}
function woodMat(base, dark, seed, rough = .62) {
  return new THREE.MeshStandardMaterial({ map: woodTex(base, dark, 1024, 512, seed), roughness: rough, metalness: 0, envMapIntensity: .55 });
}

/* phone in the premium silver style: square camera bump, three lenses, flash (no logo) */
function makePhone() {
  const g = new THREE.Group();
  const alu = { metalness: .45, roughness: .28, envMapIntensity: 1 };
  const body = rbox(.165, .017, .33, .028, '#E6E1DA', alu); body.position.y = .0085; g.add(body);
  const bump = rbox(.075, .007, .075, .016, '#DAD5CE', { metalness: .3, roughness: .25 }); bump.position.set(-.035, .019, -.11); g.add(bump);
  for (const [dx, dz] of [[-.016, -.016], [-.016, .016], [.016, 0]]) {
    const ring = mesh(new THREE.CylinderGeometry(.014, .014, .006, 24), '#2B2B2D', { metalness: .6, roughness: .2 }); ring.position.set(-.035 + dx, .024, -.11 + dz); g.add(ring);
    const lens = mesh(new THREE.CylinderGeometry(.009, .009, .007, 20), '#0B0C10', { roughness: .05, metalness: .2 }); lens.position.set(-.035 + dx, .025, -.11 + dz); g.add(lens);
  }
  const flash = mesh(new THREE.CylinderGeometry(.005, .005, .005, 12), '#F4EFE4', { roughness: .3 }); flash.position.set(-.006, .023, -.13); g.add(flash);
  return g;
}

/* white earbuds charging case with a cable trailing off */
function makeEarbuds() {
  const g = new THREE.Group();
  const gloss = { roughness: .18, metalness: 0, envMapIntensity: 1.1 };
  const base = rbox(.115, .035, .085, .03, '#F7F6F3', gloss); base.position.y = .0175; g.add(base);
  const lid = rbox(.115, .02, .085, .03, '#FBFAF8', gloss); lid.position.y = .045; g.add(lid);
  const seam = rbox(.116, .002, .086, .02, '#D9D6D0'); seam.position.y = .0355; g.add(seam);
  const led = mesh(new THREE.SphereGeometry(.003, 8, 6), '#7FD88F', { emissive: '#7FD88F', emissiveIntensity: .8 }); led.position.set(0, .03, .043); g.add(led);
  const pts = [[-.058, .015, 0], [-.12, .012, .02], [-.2, .01, -.04], [-.26, .01, .05], [-.34, .01, .02]].map(p => new THREE.Vector3(...p));
  const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .006, 8), mat('#F2F1EE', { roughness: .4 }));
  cable.castShadow = true; g.add(cable);
  const plug = rbox(.03, .012, .018, .005, '#E9E8E4'); plug.position.set(-.36, .01, .02); g.add(plug);
  return g;
}

/* a small trailing pothos in a clay pot */
function makePlant() {
  const g = new THREE.Group();
  const pot = mesh(new THREE.CylinderGeometry(.11, .085, .16, 32), '#D98B6B', { roughness: .85 }); pot.position.y = .08; g.add(pot);
  const rim = mesh(new THREE.TorusGeometry(.108, .012, 8, 32), '#CC7C5C', { roughness: .85 }); rim.rotation.x = Math.PI / 2; rim.position.y = .16; g.add(rim);
  const soil = mesh(new THREE.CircleGeometry(.1, 24), '#4A3426', { roughness: 1 }); soil.rotation.x = -Math.PI / 2; soil.position.y = .155; g.add(soil);
  const leafGeo = new THREE.SphereGeometry(.045, 12, 8); leafGeo.scale(1, .22, .62);
  const greens = ['#5E8A4A', '#6F9A55', '#4F7A3E', '#7FA862'];
  let r = 7; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  // upright cluster
  for (let i = 0; i < 16; i++) {
    const a = rnd() * Math.PI * 2, d = rnd() * .07, y = .19 + rnd() * .16;
    const l = mesh(leafGeo, greens[i % 4], { roughness: .6 });
    l.position.set(Math.cos(a) * d, y, Math.sin(a) * d); l.rotation.set(rnd() - .5, a, .5 + rnd() * .6); g.add(l);
  }
  // trailing vines spilling over the rim
  for (let v = 0; v < 3; v++) {
    const a0 = -.6 + v * .7;
    for (let k = 0; k < 6; k++) {
      const t = k / 5, a = a0 + t * .3;
      const l = mesh(leafGeo, greens[(k + v) % 4], { roughness: .6 });
      l.scale.setScalar(.85 - t * .3);
      l.position.set(Math.cos(a) * (.12 + t * .05), .15 - t * .17, Math.sin(a) * (.12 + t * .05));
      l.rotation.set(.9, -a, .3); g.add(l);
    }
  }
  return g;
}

/* ------------------------------------------------------------------ HERO SCENE */
export class HeroScene {
  constructor(canvas, { reduced = false, screenImg } = {}) {
    this.canvas = canvas;
    this.reduced = reduced;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.setClearColor(0x000000, 0);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r);
    scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;

    scene.add(new THREE.HemisphereLight(0xfff2e4, 0xcfa98a, .85));
    const sun = this.sun = new THREE.DirectionalLight(0xfff0de, 2.4);
    sun.position.set(-3.6, 7.5, 5.2);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(matchMedia('(pointer: coarse)').matches ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });
    sun.shadow.bias = -.0004; sun.shadow.normalBias = .025; sun.shadow.radius = 6;
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0xffe6d0, .5); fill.position.set(4, 3, -3); scene.add(fill);

    this.camera = new THREE.PerspectiveCamera(30, 1, .04, 60);
    this.world = new THREE.Group(); scene.add(this.world);
    this.pop = new THREE.Group(); this.world.add(this.pop);

    // platform
    const plat = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.45, .1, 120), [woodMat('#E9CFA8', '#B98B5A', 3, .55), woodMat('#E9CFA8', '#B98B5A', 3, .55), woodMat('#E9CFA8', '#B98B5A', 3, .55)]);
    plat.position.y = -.05; plat.receiveShadow = true; this.pop.add(plat);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(2.45, .06, 14, 160), mat('#DDB88A', { roughness: .5 }));
    lip.rotation.x = Math.PI / 2; lip.receiveShadow = true; this.pop.add(lip);

    // desk
    const desk = new THREE.Group(); this.pop.add(desk);
    const top = new THREE.Mesh(new RoundedBoxGeometry(2.7, .1, 1.32, 4, .035), woodMat('#EBCB9E', '#B4834F', 5, .5)); top.castShadow = top.receiveShadow = true; top.position.y = 1.15; desk.add(top);
    for (const x of [-1.22, 1.22]) for (const z of [-.54, .54]) { const l = rbox(.1, 1.12, .1, .03, C.woodLeg); l.position.set(x, .56, z); desk.add(l); }
    const apron = rbox(2.5, .12, .05, .02, C.woodLeg); apron.position.set(0, 1.04, .56); desk.add(apron);
    const T = 1.2; // desk top surface

    const chair = makeChair(); chair.position.set(0, 0, -1.2); this.pop.add(chair);
    const m = this.mascot = makeMascot(); m.root.position.set(0, .8, -1.16); this.pop.add(m.root);
    m.setArms(-1.15, -.55, .08);

    const lap = this.laptop = makeLaptop(screenImg); lap.group.position.set(0, T, .02); desk.add(lap.group);
    const chai = this.chai = makeChai(); chai.group.position.set(.78, T, .26); desk.add(chai.group);
    const plant = makePlant(); plant.position.set(1.06, T, -.38); plant.rotation.y = 2.2; desk.add(plant);
    const fig = makeFigurine(); fig.position.set(-1.0, T, .32); fig.rotation.y = .35; desk.add(fig);
    const book = rbox(.46, .05, .32, .015, C.ink, { roughness: .6 }); book.position.set(-.66, T + .025, -.28); book.rotation.y = .22; desk.add(book);
    const bandB = rbox(.025, .054, .325, .008, C.terra); bandB.position.set(-.48, T + .026, -.24); bandB.rotation.y = .22; desk.add(bandB);
    const bnote = rbox(.11, .006, .11, .003, C.yellow); bnote.position.set(-.74, T + .053, -.3); bnote.rotation.y = .1; desk.add(bnote);
    const n1 = rbox(.13, .006, .13, .003, C.terra); n1.position.set(-.58, T + .003, .4); n1.rotation.y = .3; desk.add(n1);
    const n2 = rbox(.13, .006, .13, .003, C.yellow); n2.position.set(-.46, T + .006, .44); n2.rotation.y = -.25; desk.add(n2);
    const phone = makePhone(); phone.position.set(.58, T, -.34); phone.rotation.y = -.35; desk.add(phone);
    const buds = makeEarbuds(); buds.position.set(-1.0, T, -.34); buds.rotation.y = 2.8; desk.add(buds);
    const pen = mesh(new THREE.CylinderGeometry(.009, .009, .26, 12), '#C25E3D', { roughness: .4 }); pen.rotation.set(0, .6, Math.PI / 2); pen.position.set(-.56, T + .009, .14); desk.add(pen);

    // staged build: platform grows, desk and chair drop in, Harsh pops up, props rain down
    this.pieces = [];
    const P = (obj, type, delay, dur, h = 0) => this.pieces.push({ obj, type, delay, dur, h, base: obj.position.clone(), bs: obj.scale.clone() });
    P(plat, 'grow', 0, .75); P(lip, 'grow', .04, .75);
    P(desk, 'drop', .28, .8, 2.4); P(chair, 'drop', .46, .7, 1.6); P(m.root, 'pop', .74, .8);
    [lap.group, book, bandB, bnote, chai.group, fig, plant, phone, buds, n1, n2, pen].forEach((o, i) => P(o, 'drop', 1.0 + i * .05, .55, .7 + (i % 3) * .15));
    // each piece pops in on its own: platform, desk, chair, Harsh, then the things on the desk
    this.pieces = [];
    P(plat, 'pop', 0, .6); P(lip, 'pop', .02, .6);
    P(desk, 'pop', .28, .6); P(chair, 'pop', .48, .55); P(m.root, 'pop', .66, .7);
    [[lap.group, .9], [chai.group, 1.02], [plant, 1.12], [fig, 1.2], [book, 1.28], [bandB, 1.28], [bnote, 1.3], [phone, 1.36], [buds, 1.42], [n1, 1.48], [n2, 1.52], [pen, 1.56]]
      .forEach(([o, d]) => P(o, 'pop', d, .5));
    this.buildEnd = Math.max(...this.pieces.map(p => p.delay + p.dur));

    // layout constants (desk local)
    this.T = T;
    this.state = { pop: 0, popV: 0, popped: false, lid: 0, p: 0, t: 0 };
    this.tmp = new THREE.Vector3();
    this.pointer = { x: 0, y: 0, active: false };
    this.screenCorners = [[-.37, -.23], [.37, -.23], [.37, .23], [-.37, .23]].map(([x, y]) => new THREE.Vector3(x, y, 0));
    this.buildPath();
  }

  buildPath() {
    // keyframes in desk local space (world group rotates during beat 1)
    // the desk starts turned a little (its right end nearer, Harsh sitting right of centre) and every
    // scroll turns it the same way: beat 1 carries on into the camera orbit with no change of direction
    this.R0 = -.55; // start
    this.R = -.7;   // after beat 1 (the orbit starts from here)
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const sph = (az, el, r, t) => V(t.x + r * Math.sin(az) * Math.cos(el), t.y + r * Math.sin(el), t.z + r * Math.cos(az) * Math.cos(el));
    const t0 = V(0, 1.78, 0);
    this.frontBase = { pos: sph(0, .3, 8.4, t0), tgt: t0.clone() };
    this.front = { pos: this.frontBase.pos.clone(), tgt: this.frontBase.tgt.clone() };
  }

  setPointer(x, y, active) { this.pointer.x = x; this.pointer.y = y; this.pointer.active = active; }

  resize(w, h, dpr) {
    this.w = w; this.h = h;
    this.renderer.setPixelRatio(Math.min(dpr, matchMedia('(pointer: coarse)').matches || innerWidth < 900 ? 1.5 : 1.75));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // portrait screens need to back up so the desk fits
    this.fit = w / h < 1 ? clamp(1.15 / (w / h) * .62, 1, 2.1) : 1;
    // phones: same view as desktop, just fitted to the width, sitting a little lower under the big name
    const ph = clamp((.75 - w / h) / .2);
    const lift = .22 * ph;
    this.front.pos.copy(this.frontBase.pos); this.front.tgt.copy(this.frontBase.tgt);
    this.front.pos.y += lift; this.front.tgt.y += lift;
    this.camera.fov = w / h < 1 ? 34 : 30;
    this.camera.updateProjectionMatrix();
    this.computeFinal();
  }

  computeFinal() {
    // final camera: straight out of the open screen
    const h = this.laptop.hinge;
    const keep = h.rotation.x, ks = this.pop.scale.x, ky = this.pop.position.y;
    h.rotation.x = 1.85;
    this.pop.scale.setScalar(1); this.pop.position.y = 0;
    const saved = (this.pieces || []).map(p => [p.obj.position.y, p.obj.scale.clone()]);
    (this.pieces || []).forEach(p => { p.obj.position.y = p.base.y; p.obj.scale.copy(p.bs); });
    this.world.rotation.y = 0;
    this.world.updateMatrixWorld(true);
    const s = this.laptop.screen;
    const c = new THREE.Vector3(); s.getWorldPosition(c);
    const n = new THREE.Vector3(0, 0, 1).applyQuaternion(s.getWorldQuaternion(new THREE.Quaternion()));
    h.rotation.x = keep; this.pop.scale.setScalar(ks); this.pop.position.y = ky;
    (this.pieces || []).forEach((p, i) => { p.obj.position.y = saved[i][0]; p.obj.scale.copy(saved[i][1]); });
    // The page lives on a viewport shaped region of the screen. The camera ends exactly
    // where that region fills the view, so the 3D screen and the real page are one surface.
    const vfov = this.camera.fov * Math.PI / 180;
    const sh = .46, sw = .74, A = this.camera.aspect;
    const rw = A >= sw / sh ? sw : sh * A, rh = A >= sw / sh ? sw / A : sh;
    this.region = { rw, rh };
    this.regionCorners = [[-rw / 2, rh / 2], [rw / 2, rh / 2], [rw / 2, -rh / 2], [-rw / 2, -rh / 2]].map(([x, y]) => new THREE.Vector3(x, y, 0));
    this.holdInScreen = true;
    const d = rh / (2 * Math.tan(vfov / 2));
    this.screenC = c.clone(); this.screenN = n.clone();
    this.final = { pos: c.clone().addScaledVector(n, d), tgt: c.clone() };
    const t1 = new THREE.Vector3(0, 1.32, -.1);
    const sph = (az, el, r, t) => new THREE.Vector3(t.x + r * Math.sin(az) * Math.cos(el), t.y + r * Math.sin(el), t.z + r * Math.cos(az) * Math.cos(el));
    const f = this.fit;
    // front key expressed in desk local space (undo the beat 1 rotation)
    const frontLocal = this.front.pos.clone().multiplyScalar(1).sub(this.front.tgt).multiplyScalar(f).add(this.front.tgt).applyAxisAngle(new THREE.Vector3(0, 1, 0), -this.R);
    const P = [
      frontLocal,
      sph(Math.max(.55, -this.R + .3), .34, 9.4 * f, t1),
      sph(1.35, .4, 6.8 * Math.min(f, 1.5), t1),
      sph(2.15, .52, 5.4 * Math.min(f, 1.3), t1),
      sph(2.3, .86, 4.7, new THREE.Vector3(-.1, 1.28, .1)),
      this.final.pos.clone().add(new THREE.Vector3(.55, .75, -.45)),
      this.final.pos.clone(),
    ];
    const Tg = [this.front.tgt.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), -this.R), t1.clone(), t1.clone(), new THREE.Vector3(0, 1.3, .05), c.clone().add(new THREE.Vector3(0, -.08, 0)), c.clone(), c.clone()];
    this.orbit = new THREE.CatmullRomCurve3(P.slice(0, 5), false, 'centripetal');
    this.orbitT = new THREE.CatmullRomCurve3(Tg.slice(0, 5), false, 'centripetal');
    this.dive = new THREE.CatmullRomCurve3(P.slice(4), false, 'centripetal');
    this.diveT = new THREE.CatmullRomCurve3(Tg.slice(4), false, 'centripetal');
  }

  popIn() { this.state.popped = true; this.state.popAt = this.state.t; }

  build(t) {
    if (this.builtDone && t > this.buildEnd) return;
    this.pop.visible = true; this.pop.scale.setScalar(1); this.pop.position.y = 0;
    for (const p of this.pieces) {
      const k = t < 0 ? 0 : clamp((t - p.delay) / p.dur);
      p.obj.visible = k > 0;
      if (k <= 0) continue;
      // smooth pop with a soft overshoot, growing up from where it stands
      const c1 = 1.15, c3 = c1 + 1, e = 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
      p.obj.scale.set(p.bs.x * e, p.bs.y * e, p.bs.z * e);
    }
    if (t > this.buildEnd) this.builtDone = true;
  }

  /* p: hero progress 0..1 (already damped). Phases are given by main.js */
  update(dt, p, ph) {
    const S = this.state; S.t += dt; S.p = p;
    // staged build in
    this.build(S.popped ? (this.reduced ? 99 : S.t - (S.popAt ?? S.t)) : -1);
    S.pop = S.popped ? clamp((S.t - (S.popAt ?? S.t)) / this.buildEnd) : 0;

    // beat 1: desk turns gently, in the same direction the orbit then carries on
    const b1 = ease(seg(p, ph.rotA, ph.rotB));
    this.world.rotation.y = this.R0 + (this.R - this.R0) * b1;
    const axis = new THREE.Vector3(0, 1, 0);
    const cam = this.camera;
    const tgt = this.tmp;
    const o = ease(seg(p, ph.orbitA, ph.orbitB));
    const dv = seg(p, ph.diveA, ph.diveB);
    if (p < ph.orbitA) {
      const f = this.fit;
      cam.position.copy(this.front.pos).sub(this.front.tgt).multiplyScalar(f).add(this.front.tgt);
      tgt.copy(this.front.tgt);
      // subtle idle sway for life
      if (!this.reduced) { cam.position.x += Math.sin(S.t * .35) * .06; cam.position.y += Math.sin(S.t * .5) * .03; }
    } else if (dv <= 0) {
      cam.position.copy(this.orbit.getPoint(o)).applyAxisAngle(axis, this.R);
      tgt.copy(this.orbitT.getPoint(o)).applyAxisAngle(axis, this.R);
    } else {
      const e = dv * dv * dv * (dv * (dv * 6 - 15) + 10);   // smootherstep: no jolt at either end
      cam.position.copy(this.dive.getPoint(e)).applyAxisAngle(axis, this.R);
      tgt.copy(this.diveT.getPoint(e)).applyAxisAngle(axis, this.R);
    }
    cam.lookAt(tgt);

    // laptop lid + mascot arms
    const lidT = ease(seg(p, ph.lidA, ph.lidB));
    this.laptop.hinge.rotation.x = lidT * 1.85;
    this.laptop.screen.visible = lidT > .05;
    const m = this.mascot;
    const reach = Math.sin(Math.min(1, lidT * 1.05) * Math.PI);
    const typing = lidT > .98 ? 1 : 0;
    const tap = typing && !this.reduced ? Math.sin(S.t * 14) * .04 : 0;
    m.setArms(-1.15 - reach * .5 - lidT * .2 + tap, -.55 + reach * .4 - lidT * .1, .08);
    m.hips.rotation.x = reach * .12;

    // head: follow cursor when near, else idle look around
    const L = m.look;
    if (this.pointer.active && p < ph.orbitA && S.pop > .9) {
      m.headPivot.getWorldPosition(this.tmp2 || (this.tmp2 = new THREE.Vector3()));
      const hp = this.tmp2.clone().add(new THREE.Vector3(0, .3, 0)).project(cam);
      const dx = this.pointer.x - hp.x, dy = this.pointer.y - hp.y;
      const near = Math.hypot(dx * cam.aspect, dy) < 1.1;
      if (near) { L.tyaw = clamp(dx * 1.1, -.6, .6) - this.world.rotation.y * .4; L.tpitch = clamp(-dy * .7, -.35, .3); }
      else this.idleLook(dt);
    } else if (p >= ph.lidA - .02) {
      L.tyaw = 0; L.tpitch = .32; // looking at the laptop
    } else this.idleLook(dt);
    m.tick(dt);

    // chai steam
    for (const s of this.chai.steam) {
      const k = ((S.t * .32 + s.userData.off) % 1);
      s.position.set(Math.sin(k * 6 + s.userData.off * 9) * .03, .2 + k * .42, Math.cos(k * 5) * .015);
      s.scale.setScalar(.6 + k * 1.6);
      s.material.opacity = this.reduced ? .25 : Math.sin(k * Math.PI) * .55;
      s.quaternion.copy(cam.quaternion);
    }
  }

  idleLook(dt) {
    const L = this.mascot.look;
    this.lookT = (this.lookT ?? 0) - dt;
    if (this.lookT <= 0) {
      this.lookT = 1.6 + Math.random() * 2.6;
      const r = Math.random();
      if (r < .4) { L.tyaw = 0; L.tpitch = 0; } else { L.tyaw = (Math.random() - .5) * .9; L.tpitch = (Math.random() - .5) * .3; }
    }
  }

  /* projected screen rect in CSS px (for the DOM hand off) */
  screenRect() {
    const s = this.laptop.screen; s.updateMatrixWorld(true);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const v of this.screenCorners) {
      const p = v.clone().applyMatrix4(s.matrixWorld).project(this.camera);
      const X = (p.x + 1) / 2 * this.w, Y = (1 - p.y) / 2 * this.h;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }

  /* the page region's corners on screen (TL, TR, BR, BL) in CSS px */
  regionQuad() {
    const s = this.laptop.screen; s.updateMatrixWorld(true);
    return this.regionCorners.map(v => {
      const p = v.clone().applyMatrix4(s.matrixWorld).project(this.camera);
      return [(p.x + 1) / 2 * this.w, (1 - p.y) / 2 * this.h, p.z];
    });
  }

  /* mascot head anchor points on screen, so the speech bubble never covers the head */
  headScreen() {
    const project = (lx, ly, lz) => {
      const v = new THREE.Vector3(lx, ly, lz);
      this.mascot.headPivot.localToWorld(v);
      v.project(this.camera);
      return { x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h, vis: v.z < 1 };
    };
    const r = project(.36, .3, 0);
    const l = project(-.36, .3, 0);
    const c = project(0, .3, 0);
    const t1 = project(0, .7, 0);
    const t2 = project(.12, .68, .14);
    return {
      x: r.x,
      y: r.y,
      vis: r.vis,
      leftX: Math.min(l.x, r.x),
      rightX: Math.max(l.x, r.x),
      cx: c.x,
      topY: Math.min(t1.y, t2.y),
    };
  }

  refreshScreen(img) {
    const t = this.laptop.screenTex;
    screenDraw(t.userData.canvas.getContext('2d'), 1024, 640, img);
    t.needsUpdate = true;
  }

  render() { this.renderer.render(this.scene, this.camera); }
}

/* ------------------------------------------------------------------ MINI STAGES */
function miniRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setClearColor(0, 0);
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  scene.add(new THREE.HemisphereLight(0xfff2e4, 0xcfa98a, .9));
  const sun = new THREE.DirectionalLight(0xfff0de, 2.2); sun.position.set(-2, 5, 4); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .5, far: 20 });
  sun.shadow.bias = -.0005; sun.shadow.normalBias = .02;
  scene.add(sun);
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: .18 }));
  shadowPlane.rotation.x = -Math.PI / 2; shadowPlane.receiveShadow = true; scene.add(shadowPlane);
  return { r, scene };
}

function sizeTo(r, cam, canvas) {
  const b = canvas.getBoundingClientRect();
  const w = Math.max(1, b.width), h = Math.max(1, b.height);
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  r.setSize(w, h, false);
  cam.aspect = w / h; cam.updateProjectionMatrix();
}

/* About: the mascot stands beside the portrait, pops in, blinks and glances at it */
export function createTadaah(canvas, { reduced = false } = {}) {
  const { r, scene } = miniRenderer(canvas);
  const cam = new THREE.PerspectiveCamera(26, 1, .1, 50);
  cam.position.set(0, 1.15, 5.6); cam.lookAt(0, 1.02, 0);
  const m = makeMascot(); m.setPose('stand');
  m.root.position.set(0, .78, 0); m.root.rotation.y = .32;
  scene.add(m.root);
  m.setArms(.04, -.1, .1);
  const st = { t: 0, play: false, k: 0, v: 0, glance: 2, wave: false, w: 0 };
  function resize() { sizeTo(r, cam, canvas); }
  function play(on) { st.play = on; }
  function tick(dt) {
    st.t += dt;
    const target = st.play ? 1 : 0;
    if (reduced) st.k = target; else { const a = -160 * (st.k - target) - 14 * st.v; st.v += a * Math.min(dt, .033); st.k += st.v * Math.min(dt, .033); }
    m.root.scale.setScalar(Math.max(.0001, st.k));
    m.root.position.y = .78 + (1 - Math.min(1, st.k)) * -.4;
    // idle: tiny breathing sway, arms relaxed, glances toward the portrait now and then
    const sw = reduced ? 0 : Math.sin(st.t * 1.6) * .02;
    m.root.rotation.z = sw * .5;
    st.w += ((st.wave ? 1 : 0) - st.w) * Math.min(1, dt * 9);
    for (const A of m.arms) {
      if (A.side > 0 && st.w > .01) {
        // hello: arm up beside the head, forearm swinging side to side
        const k = st.w, sway = reduced ? 0 : Math.sin(st.t * 11) * .55;
        A.sh.rotation.set(.04 - .25 * k, 0, A.side * (.1 + 2.55 * k));
        A.elbow.rotation.set(0, 0, k * (.35 + sway));
      } else { A.sh.rotation.set(.04 + sw, 0, A.side * (.1 + Math.abs(sw))); A.elbow.rotation.set(-.1, 0, 0); }
    }
    if (st.wave) { m.look.tyaw = -.15; m.look.tpitch = -.06; }
    st.glance -= dt;
    if (st.glance <= 0) { st.glance = 2.2 + Math.random() * 2.5; m.look.tyaw = Math.random() < .55 ? .45 : (Math.random() - .5) * .4; m.look.tpitch = (Math.random() - .5) * .12; }
    m.tick(dt);
    r.render(scene, cam);
  }
  resize();
  return { tick, resize, play, wave(on) { st.wave = on; } };
}

/* Contact: meditating mascot on a mat + a dotted globe on a stand */
export function createZen(canvas, { reduced = false, dotsData } = {}) {
  const { r, scene } = miniRenderer(canvas);
  const cam = new THREE.PerspectiveCamera(26, 1, .1, 50);
  cam.position.set(.62, 1.75, 5.9); cam.lookAt(.62, .7, 0);
  const g = new THREE.Group(); scene.add(g);
  // mascot and mat are scaled up together from the floor; the globe keeps its own size
  const seat = new THREE.Group(); seat.position.x = -.06; seat.scale.setScalar(1.18); g.add(seat);
  const matBase = rbox(1.5, .09, 1.05, .04, '#F1E2C8'); matBase.position.y = .045; seat.add(matBase);
  const stripe = rbox(1.52, .092, .1, .02, '#D9A77F'); stripe.position.set(0, .046, .34); seat.add(stripe);
  const m = makeMascot(); m.setPose('meditate'); m.root.position.set(0, .4, 0); seat.add(m.root);
  m.setArms(-.35, -.75, .32);
  // globe
  const globe = new THREE.Group(); globe.position.set(1.4, 0, .35); globe.scale.setScalar(.78); g.add(globe);   // a touch smaller than the mascot
  const base = mesh(new THREE.CylinderGeometry(.2, .24, .07, 32), '#C9955F'); base.position.y = .035; globe.add(base);
  const stem = mesh(new THREE.CylinderGeometry(.03, .03, .22, 12), '#C9955F'); stem.position.y = .17; globe.add(stem);
  const tex = canvasTex(1024, 512, (x, w, h) => {
    x.fillStyle = '#EFE4D4'; x.fillRect(0, 0, w, h);
    if (!dotsData) return;
    const { cols, rows, bits, lat0, step } = dotsData;
    const bytes = Uint8Array.from(atob(bits), c => c.charCodeAt(0));
    x.fillStyle = '#B9603F';
    for (let rr = 0; rr < rows; rr++) for (let cc = 0; cc < cols; cc++) {
      const i = rr * cols + cc;
      if (bytes[i >> 3] & (1 << (7 - (i & 7)))) {
        const lat = lat0 - (rr + .5) * step;
        const y = (90 - lat) / 180 * h, X = (cc + .5) / cols * w;
        x.beginPath(); x.arc(X, y, 1.6, 0, 7); x.fill();
      }
    }
  });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(.3, 48, 32), new THREE.MeshStandardMaterial({ map: tex, roughness: .55, envMapIntensity: .6 }));
  sphere.castShadow = true;
  const tilt = new THREE.Group(); tilt.position.y = .56; tilt.rotation.z = .4; globe.add(tilt); tilt.add(sphere);
  const ring = mesh(new THREE.TorusGeometry(.34, .014, 8, 48, Math.PI * 1.2), '#B98A56', { metalness: .3, roughness: .4 }); ring.rotation.z = Math.PI * .4; tilt.add(ring);

  const st = { awake: false, globeHover: false, t: 0, spin: 0, spinV: .25 };
  function resize() { sizeTo(r, cam, canvas); }
  function tick(dt) {
    st.t += dt;
    const breathe = reduced ? 0 : Math.sin(st.t * 1.6) * .012;
    m.torso.scale.y = 1 + breathe; m.hips.position.y = breathe * .5;
    m.look.tyaw = st.awake ? .25 : 0; m.look.tpitch = st.awake ? -.08 : .18;
    m.mouth.scale.set(st.awake ? 1.25 : .8, st.awake ? 1.25 : .7, 1);
    m.tick(dt, { closed: !st.awake });
    st.spinV = damp(st.spinV, st.globeHover ? 1.6 : .25, 3, dt);
    if (!reduced) st.spin += st.spinV * dt;
    sphere.rotation.y = st.spin;
    r.render(scene, cam);
  }
  resize();
  return {
    tick, resize,
    setAwake(v) { st.awake = v; },
    setGlobeHover(v) { st.globeHover = v; },
    updateDots(d) { dotsData = d; const ctx = tex.userData.canvas.getContext('2d'); tex.userData.draw(ctx, 1024, 512); tex.needsUpdate = true; },
  };
}
