/* Harsh Viradiya portfolio · orchestration
   One requestAnimationFrame loop drives smooth scroll (Lenis), the 3D dive,
   the pinned sections, the sand canvases and the cursor. */
import { CONFIG } from './config.js';
import { createSand } from './sand.js';
import { createSandfall } from './sandfall.js';
import { HeroScene, createTadaah, createZen } from './scene.js';
import { createGame } from './game.js';
import { createPinStore, createWorldMap } from './worldmap.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const smooth = t => t * t * (3 - 2 * t);
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
let reduced = mqReduce.matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const testMode = /[?&]test\b/.test(location.search);
history.scrollRestoration = 'manual';

/* ================================================================ CONTENT */
function renderContent() {
  // links
  const L = CONFIG.links;
  for (const a of $$('[data-resume]')) { a.href = L.resume; a.setAttribute('download', L.resumeFileName); }
  $('#cvBtn').href = L.resume; $('#cvBtn').setAttribute('download', L.resumeFileName);
  $('#liBtn').href = L.linkedin;
  $('#mLinkedin').href = L.linkedin; $('#mEmail').href = 'mailto:' + L.email;

  // bubble
  $('#bubbleText').textContent = CONFIG.hero.bubbleStart;

  // work stack
  const stack = $('#stack');
  stack.innerHTML = CONFIG.projects.map((p, i) => {
    const pill = `<div class="pillc"><span class="nm">${esc(p.title)}</span><span class="ds">${esc(p.tag)}</span><img src="${esc(p.thumb)}" alt="" decoding="async"></div>`;
    if (p.private) {
      return `<article class="item nda" role="listitem" data-i="${i}" data-nda="${i}">
        <div class="card"><img src="${esc(p.image)}" alt="" decoding="async">
          <div class="card-top"><h3>${esc(p.title)}</h3><p>${esc(p.subtitle)}</p></div>
          <div class="nda-mid"><div><span class="lock"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span>
          <button class="nda-btn" type="button" data-nda="${i}">${esc(p.cta)}</button></div></div>
        </div>${pill}</article>`;
    }
    const badges = p.metrics.map(m => {
      const mm = m.match(/^([\d.,]+[%x+]?)\s+(.*)$/);
      return mm ? `<span class="badge"><b>${esc(mm[1])}</b>${esc(mm[2])}</span>` : `<span class="badge">${esc(m)}</span>`;
    }).join('');
    return `<article class="item" role="listitem" data-i="${i}">
      <div class="card"><img src="${esc(p.image)}" alt="${esc(p.title)} interface preview" decoding="async">
        <div class="card-top"><h3>${esc(p.title)}</h3><p>${esc(p.subtitle)}</p></div>
        <a class="view-btn" href="${esc(p.figma)}" target="_blank" rel="noopener" aria-label="Open ${esc(p.title)} in Figma (opens in a new tab)"><span class="vb-t">Open in Figma</span><span class="vb-i" aria-hidden="true">↗</span></a>
        <div class="card-bot"><div class="badges">${badges}</div></div>
      </div>${pill}</article>`;
  }).join('');
  $('#stackDots').innerHTML = CONFIG.projects.map(() => '<i></i>').join('');

  // about
  const story = $('#story');
  story.innerHTML = CONFIG.about.story.map(s => {
    const [a, b] = splitBalanced(s);
    return `<div class="line"><span class="mask"><span class="ln">${esc(a)}</span></span><span class="mask"><span class="ln">${esc(b)}</span></span></div>`;
  }).join('');
  $('#portrait').src = CONFIG.about.portrait;
  $('#hello').textContent = CONFIG.about.hello;
  $('#aboutParas').innerHTML = CONFIG.about.paragraphs.map(p => `<p>${esc(p)}</p>`).join('');
  $('#journey').innerHTML = CONFIG.about.journey.map(j => `<li><span class="when">${esc(j.when)}</span><div><p class="role">${esc(j.role)}</p><p class="txt">${esc(j.text)}</p></div></li>`).join('');
  $('#footnote').textContent = CONFIG.about.footnote;

  // toolkit statement
  const T = [
    'I architect systems in ', ['Figma', 'figma'], ', untangle chaos in ', ['FigJam', 'figjam'], ', outthink dead ends with ', ['Claude', 'claude'], ' and ', ['ChatGPT', 'gpt'],
    ', ethically borrow inspiration from ', ['Awwwards', 'awwwards'], ', hoard ', ['Medium', 'medium'], ' articles I swear I’ll read tonight, and fuel every sprint with ', ['Pizza', 'pizza'], '.',
  ];
  $('#toolLine').innerHTML = T.map(t => typeof t === 'string' ? esc(t) : `<span class="tool"><span class="ico" style="background:${ICONS[t[1]].bg}">${ICONS[t[1]].svg}</span><span class="tool-word">${esc(t[0])}</span></span>`).join('');

  // bento
  const G = CONFIG.galleries;
  const more = '<span class="more" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M7 17L17 7M9 7h8v8"/></svg></span>';
  const gItems = g => g.chapters ? g.chapters.flatMap(c => c.items) : g.items;
  const tile = (cls, key) => { const g = G[key], n = gItems(g).length; return `<button type="button" class="tile ${cls}" data-gallery="${key}" aria-label="Open ${esc(g.title)} gallery"><img src="${esc(g.cover || gItems(g)[0].src)}" alt="" loading="lazy" decoding="async"><span class="lbl"><b>${esc(g.title)}</b></span>${more}</button>`; };
  $('#bento').innerHTML = [
    tile('t-mtn reveal', 'mountains'),
    `<button type="button" class="tile t-pizza reveal" id="pizzaTile" aria-label="Open Pizza Hall of Fame">
      <span class="pz-txt"><b>Pizza Hall<br>of Fame</b></span>
      <span class="pz-rec" aria-hidden="true"><span class="rings"></span><img class="pz-disc" src="${esc(CONFIG.pizzaTile)}" alt="" decoding="async"></span></button>`,
    tile('t-anime reveal', 'anime'),
    tile('t-friends reveal', 'friends'),
    tile('t-graphic reveal', 'graphic'),
    tile('t-grass reveal', 'grass'),
  ].join('');

  // testimonials
  $('#quotes').innerHTML = CONFIG.testimonials.map(q => `<figure class="q"><span class="mark" aria-hidden="true">“</span><p>${esc(q.quote)}</p><footer>${esc(q.by)}</footer></figure>`).join('');
}

function splitBalanced(s) {
  const w = s.split(' ');
  if (w.length < 2) return [s, ''];
  let best = 1, bd = 1e9;
  for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < bd) { bd = d; best = i; } }
  return [w.slice(0, best).join(' '), w.slice(best).join(' ')];
}

const ICONS = {
  figma: { bg: '#fff', svg: '<svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="5" height="6" rx="2.5" fill="#F24E1E"/><rect x="12" y="2.5" width="5" height="6" rx="2.5" fill="#FF7262"/><rect x="7" y="8.5" width="5" height="6" rx="2.5" fill="#A259FF"/><circle cx="14.5" cy="11.5" r="2.6" fill="#1ABCFE"/><path d="M9.5 14.5h2.5v3.5a2.5 2.5 0 1 1-2.5-3.5z" fill="#0ACF83"/><rect x="9" y="2.5" width="3" height="6" fill="#F24E1E"/><rect x="12" y="2.5" width="2.5" height="6" fill="#FF7262"/><rect x="9" y="8.5" width="3" height="6" fill="#A259FF"/></svg>' },
  figjam: { bg: '#9747FF', svg: '<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="11" height="11" rx="2" fill="#FFC943"/><path d="M8 18c3-1 5-4 8-8 1.5-2 3-2.5 4-1.5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><circle cx="19" cy="18" r="2.2" fill="#0ACF83"/></svg>' },
  claude: { bg: '#D97757', svg: '<svg viewBox="0 0 24 24" fill="#fff"><g transform="translate(12 12)">' + Array.from({ length: 10 }, (_, i) => `<rect x="-1" y="-9" width="2" height="8" rx="1" transform="rotate(${i * 36 + (i % 2) * 6})"/>`).join('') + '</g></svg>' },
  gpt: { bg: '#111', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7">' + Array.from({ length: 6 }, (_, i) => `<rect x="9" y="3.6" width="6" height="10" rx="3" transform="rotate(${i * 60} 12 12)"/>`).join('') + '</svg>' },
  figmaai: { bg: 'linear-gradient(135deg,#A259FF,#1ABCFE)', svg: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 3c.6 4 2 5.4 6 6-4 .6-5.4 2-6 6-.6-4-2-5.4-6-6 4-.6 5.4-2 6-6z"/><path d="M18.5 14.5c.3 1.8.9 2.4 2.5 2.7-1.6.3-2.2.9-2.5 2.6-.3-1.7-.9-2.3-2.5-2.6 1.6-.3 2.2-.9 2.5-2.7z"/></svg>' },
  galileo: { bg: '#141414', svg: '<svg viewBox="0 0 24 24" fill="none"><ellipse cx="12" cy="12" rx="9" ry="3.6" stroke="#fff" stroke-width="1.5" transform="rotate(-25 12 12)"/><circle cx="12" cy="12" r="4" fill="#fff"/><circle cx="19.2" cy="8.2" r="1.4" fill="#F2C46A"/></svg>' },
  lovable: { bg: 'linear-gradient(135deg,#FF8A3D,#FF3D7F 55%,#8B5CF6)', svg: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.2 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/></svg>' },
  chai: { bg: '#F3E7D6', svg: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round"><path d="M5 10h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z" fill="#B9603F"/><path d="M16 11.5h1.5a2 2 0 0 1 0 4H16" stroke="#B9603F" stroke-width="1.8"/><path d="M8 3.5c-1 1.2 1 2 0 3.4M11 3.5c-1 1.2 1 2 0 3.4M14 3.5c-1 1.2 1 2 0 3.4" stroke="#B9603F" stroke-width="1.4"/></svg>' },
  awwwards: { bg: '#141414', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8l2.6 8 2.6-6.5 2.6 6.5 2.6-8"/><circle cx="19" cy="15.6" r="1.5" fill="#fff" stroke="none"/></svg>' },
  medium: { bg: '#111', svg: '<svg viewBox="0 0 24 24" fill="#fff"><ellipse cx="7.6" cy="12" rx="4.6" ry="4.8"/><ellipse cx="15.4" cy="12" rx="2.3" ry="4.5"/><ellipse cx="20" cy="12" rx=".9" ry="4"/></svg>' },
  pizza: { bg: '#F6E3C4', svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M4 6.5c5-2.6 11-2.6 16 0L12 21z" fill="#F2B544"/><path d="M4 6.5c5-2.6 11-2.6 16 0" stroke="#C9772E" stroke-width="2.4" stroke-linecap="round"/><circle cx="10" cy="10" r="1.5" fill="#C8432B"/><circle cx="14.4" cy="11.4" r="1.4" fill="#C8432B"/><circle cx="12" cy="15.4" r="1.2" fill="#C8432B"/><circle cx="12.6" cy="8.4" r=".6" fill="#3F7D3A"/></svg>' },
};

/* ================================================================ LAYOUT */
const PH_UNITS = {   // hero choreography in viewport heights of scroll
  headOutA: 0, headOutB: .55,
  rolesIn: [[.18, .5], [.42, .74], [.66, .98]],
  rotA: 0, rotB: 1.25,
  rolesOutA: 1.35, rolesOutB: 1.7,
  orbitA: 1.2, orbitB: 3.6,
  lidA: 3.45, lidB: 4.35,
  diveA: 4.2, diveB: 6.2,
  expA: 6.2, expB: 6.25,
  workA: 6.5, workStep: .35,
};
const VH_HERO = PH_UNITS.workA + PH_UNITS.workStep * (CONFIG.projects.length - 1) + .3;

const L = { vh: innerHeight, vw: innerWidth };
function measure() {
  const w = innerWidth, h = innerHeight;
  // ignore mobile URL bar jitter
  if (Math.abs(w - L.vw) < 2 && Math.abs(h - L.vh) < 120 && L.ready) return false;
  L.vw = w; L.vh = h; L.ready = true;
  // the 3D canvas and the work page are sized to the hero stage itself (on phones that is the visible
  // screen height, so nothing is drawn under the browser bars and nothing gets stretched)
  const heroSt = $('#heroStage'); L.sw = heroSt?.clientWidth || w; L.sh = heroSt?.clientHeight || h;
  L.gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--frame-gap')) || 12;
  L.radius = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--radius')) || 28;
  H.open = undefined;   // re-apply the frame gap and radius for the new size
  const hero = $('#top');
  hero.style.height = (VH_HERO + 1) * h + 'px';
  L.heroTop = 0; L.heroD = VH_HERO * h;
  const ph = {};
  for (const [k, v] of Object.entries(PH_UNITS)) ph[k] = Array.isArray(v) ? v.map(([a, b]) => [a / VH_HERO, b / VH_HERO]) : v / VH_HERO;
  ph.workB = (PH_UNITS.workA + PH_UNITS.workStep * (CONFIG.projects.length - 1)) / VH_HERO;
  L.ph = ph;

  // about: pinned story then natural scroll
  const about = $('#about'), flow = $('#aboutFlow');
  L.mob = w <= 640;
  L.aboutPin = (L.mob ? 1.15 : 1.25) * h;
  flow.style.transform = 'none';
  L.flowH = flow.offsetHeight;
  about.style.height = (L.flowH + L.aboutPin) + 'px';
  const st = $('#story');
  L.storyCenter = st.offsetTop + st.offsetHeight / 2;
  L.shift0 = Math.max(0, h * (L.mob ? .38 : .5) - L.storyCenter);
  L.aboutTop = about.offsetTop;
  L.toolTop = $('#toolkit').offsetTop; L.toolH = $('#toolkit').offsetHeight;
  L.wordsTop = $('#words').offsetTop; L.wordsH = $('#words').offsetHeight;
  const c = $('#contact');
  L.contactTop = c.offsetTop; L.contactH = c.offsetHeight;
  L.cpW = $('#cpanel').offsetWidth; L.cpH = $('#cpanel').offsetHeight;
  L.cpTop = $('#cpanel').getBoundingClientRect().top + scrollY();
  L.docH = document.documentElement.scrollHeight;
  stackLayout();
  return true;
}

function stackLayout() {
  const W = L.vw, H = L.vh, mob = W < 640;
  const cardW = Math.min(600, W * .9);
  const cardH = mob ? clamp(cardW * 1.02, 300, H * .56) : Math.min(370, H * .45);
  const pillW = Math.min(330, W * .82), pillH = 58, gap = 16;
  const cy = mob ? H * .56 : H * .56;
  L.stack = { cardW, cardH, pillW, pillH, gap, cy };
}

/* ================================================================ SMOOTH SCROLL */
let lenis = null;
function initLenis() {
  if (reduced || !window.Lenis) return;
  lenis = new window.Lenis({ lerp: .085, wheelMultiplier: .9, smoothWheel: true, syncTouch: false });
}
const scrollY = () => window.scrollY || document.documentElement.scrollTop;
function scrollToY(y, opts = {}) {
  y = clamp(y, 0, document.documentElement.scrollHeight - innerHeight);
  // menu jumps: a gentle start and a soft landing with no long crawl at the end; long jumps stay under 1.4s
  const dist = Math.abs(y - scrollY()) / (L.vh || innerHeight);
  if (lenis) lenis.scrollTo(y, { duration: opts.duration ?? clamp(.5 + Math.sqrt(dist) * .28, .6, 1.4), easing: t => (1 - Math.cos(Math.PI * t)) / 2, force: true });
  else window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
}
function lock(on) {
  if (lenis) on ? lenis.stop() : lenis.start();
  document.documentElement.style.overflow = on ? 'hidden' : '';
}

/* ================================================================ HERO */
let hero = null, sandHero = null, sandContact = null, sandFall = null, tadaah = null, zen = null;
const D = {};
function cacheDom() {
  D.stage = $('#heroStage'); D.headLns = $$('#headline .ln'); D.roleLns = $$('#roles .ln'); D.bubble = $('#bubble'); D.cue = $('#scrollCue'); D.screen = $('#screen');
  D.items = $$('#stack .item'); D.dots = $$('#stackDots i'); D.storyLines = $$('#story .line').map(l => $$('.ln', l));
  D.flow = $('#aboutFlow'); D.blob = $('#blob'); D.aboutMascot = $('#aboutMascot');
  D.revealAbout = [$('#hello'), ...$$('#aboutParas p'), $('#journey'), $('#footnote')];
  D.revealAbout.forEach(el => el.classList.add('reveal-up'));
  D.quotes = $$('.q'); D.navLinks = $$('.pill [data-nav], .m-menu [data-nav]'); D.cpanel = $('#cpanel'); D.dropPath = $('#dropPath');
  D.zen = $('#zen'); D.rally = $('#rallyBtn'); D.copy = $('.copy'); D.cLns = $$('.c-quote .ln');
}
/* CSS matrix3d mapping a w×h box onto a quad (TL, TR, BR, BL) */
function homography(w, h, Q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = Q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1 || 1e-9;
  const g = (dx3 * dy2 - dx2 * dy3) / den, hh = (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, c = x0;
  const d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3, f = y0;
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, c, f, 0, 1];
  return `matrix3d(${m.map(v => +v.toFixed(9)).join(',')})`;
}
const H = { p: 0, ps: 0, headIn: 0, popped: false, introDone: false, bubbleScrolled: false, rect: null, lastE: -1 };

/* Paint the laptop screen as an exact copy of the real first work screen:
   every rect, font and colour is measured from the live page, so when the
   page itself fades in on top of it nothing appears to change. */
function drawScreen() {
  if (!hero) return;
  const t = hero.laptop.screenTex, cv = t.userData.canvas, x = cv.getContext('2d');
  const cw = cv.width, ch = cv.height, W = L.sw || L.vw, Hh = L.sh || L.vh;
  const k = Math.min(cw / W, ch / Hh), ox = (cw - W * k) / 2, oy = (ch - Hh * k) / 2;
  // lay the page out invisibly at full size and measure it
  const scr = D.screen, keep = [scr.style.display, scr.style.visibility, scr.style.transform, scr.style.opacity];
  scr.style.visibility = 'hidden'; scr.style.display = 'block'; scr.style.transform = 'none'; scr.style.opacity = 1;
  updateStack(L.ph.workA);
  const base = $('#screenIn').getBoundingClientRect();
  const rel = el => { const r = el.getBoundingClientRect(); return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height }; };
  const font = cs => `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const ops = [];
  const text = (el, str, align) => {
    const cs = getComputedStyle(el), r = rel(el), fs = parseFloat(cs.fontSize);
    const lh = parseFloat(cs.lineHeight) || fs * 1.2;
    const pl = parseFloat(cs.paddingLeft) || 0, pt = parseFloat(cs.paddingTop) || 0;
    const maxW = r.w - pl - (parseFloat(cs.paddingRight) || 0);
    ops.push(() => {
      x.font = font(cs); x.fillStyle = cs.color; x.textBaseline = 'middle'; x.textAlign = align || (cs.textAlign === 'center' ? 'center' : 'left');
      const words = str.split(' '); const lines = []; let line = '';
      for (const w of words) { const tt = line ? line + ' ' + w : w; if (x.measureText(tt).width > maxW + .5 && line) { lines.push(line); line = w; } else line = tt; }
      lines.push(line);
      if (cs.whiteSpace === 'nowrap' && lines.length > 1) {   // single line with ellipsis, like the page
        let one = str; while (one.length > 1 && x.measureText(one + '…').width > maxW) one = one.slice(0, -1);
        lines.length = 0; lines.push(one === str ? str : one.trimEnd() + '…');
      }
      const X = x.textAlign === 'center' ? r.x + r.w / 2 : r.x + pl;
      lines.forEach((ln, i) => x.fillText(ln, X, r.y + pt + lh * (i + .5)));
    });
  };
  const rrect = (r, rad, fill, stroke) => ops.push(() => { x.beginPath(); x.roundRect(r.x, r.y, r.w, r.h, rad); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = 1; x.stroke(); } });
  const image = (img, r, rad, circle) => ops.push(() => {
    if (!img.complete || !img.naturalWidth) return;
    x.save(); x.beginPath(); circle ? x.arc(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, 0, 7) : x.roundRect(r.x, r.y, r.w, r.h, rad); x.clip();
    const ar = img.naturalWidth / img.naturalHeight; let dw = r.w, dh = r.w / ar; if (dh < r.h) { dh = r.h; dw = r.h * ar; }
    x.drawImage(img, r.x + (r.w - dw) / 2, r.y + (r.h - dh) / 2, dw, dh); x.restore();
  });
  // title
  const title = $('#work');
  text(title, title.textContent, 'center');
  // stack items in paint order
  const items = D.items.map(el => ({ el, z: +el.style.zIndex || 0 })).sort((a, b) => a.z - b.z);
  for (const { el } of items) {
    const op = +el.style.opacity; if (!(op > .01)) continue;
    const r = rel(el), rad = parseFloat(el.style.borderRadius) || 22;
    const card = el.firstElementChild, pill = el.lastElementChild;
    const co = +card.style.opacity || 0, po = +pill.style.opacity || 0;
    ops.push(() => { x.save(); x.globalAlpha = op; x.shadowColor = 'rgba(70,40,20,.14)'; x.shadowBlur = 40; x.shadowOffsetY = 16; x.beginPath(); x.roundRect(r.x, r.y, r.w, r.h, rad); x.fillStyle = '#fff'; x.fill(); x.restore(); });
    if (co > .01) {
      ops.push(() => { x.save(); x.globalAlpha = op * co; });
      image(card.querySelector('img'), r, rad);
      ops.push(() => {
        x.save(); x.beginPath(); x.roundRect(r.x, r.y, r.w, r.h, rad); x.clip();
        const g = x.createLinearGradient(0, r.y, 0, r.y + r.h);
        [[0, .78], [.22, .38], [.38, 0], [.70, 0], [1, .62]].forEach(([o, a]) => g.addColorStop(o, `rgba(15,10,6,${a})`));
        x.fillStyle = g; x.fillRect(r.x, r.y, r.w, r.h); x.restore();
      });
      const h3 = card.querySelector('h3'), pp = card.querySelector('.card-top p');
      if (h3) text(h3, h3.textContent); if (pp) text(pp, pp.textContent);
      card.querySelectorAll('.badge').forEach(b => {
        const br = rel(b); rrect(br, 12, 'rgba(255,255,255,.16)', 'rgba(255,255,255,.28)');
        const bb = b.querySelector('b'), cs = getComputedStyle(b), bcs = bb && getComputedStyle(bb);
        ops.push(() => {
          x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = '#fff';
          let X = br.x + parseFloat(cs.paddingLeft);
          if (bb) { x.font = font(bcs); x.fillText(bb.textContent, X, br.y + br.h / 2); X += x.measureText(bb.textContent).width + parseFloat(bcs.marginRight || 0); }
          x.font = font(cs); x.fillText(b.textContent.slice(bb ? bb.textContent.length : 0), X, br.y + br.h / 2);
        });
      });
      const vb = card.querySelector('.view-btn');
      if (vb) { const vr = rel(vb); rrect(vr, vr.h / 2, '#B9603F'); text(vb, vb.textContent.trim(), 'center'); }
      ops.push(() => x.restore());
    }
    if (po > .01) {
      ops.push(() => { x.save(); x.globalAlpha = op * po; });
      const nm = pill.querySelector('.nm'), ds = pill.querySelector('.ds'), th = pill.querySelector('img');
      text(nm, nm.textContent); text(ds, ds.textContent);
      image(th, rel(th), 0, true);
      ops.push(() => x.restore());
    }
  }
  D.dots.forEach(d => { const r = rel(d), on = d.classList.contains('on'); ops.push(() => { x.beginPath(); x.arc(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, 0, 7); x.fillStyle = on ? '#B9603F' : 'rgba(34,28,23,.18)'; x.fill(); }); });
  [scr.style.display, scr.style.visibility, scr.style.transform, scr.style.opacity] = keep;
  // paint
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = '#EEE8DF'; x.fillRect(0, 0, cw, ch);
  x.setTransform(k, 0, 0, k, ox, oy);
  for (const op of ops) op();
  x.setTransform(1, 0, 0, 1, 0, 0);
  t.needsUpdate = true;
}

function updateHero(dt, y) {
  const ph = L.ph;
  H.p = clamp((y - L.heroTop) / L.heroD);
  H.ps = reduced || testMode ? H.p : damp(H.ps, H.p, 6.5, dt);
  if (Math.abs(H.ps - H.p) < .00005) H.ps = H.p;
  const p = H.ps;

  // headline: rises in after the intro, then ascends out on scroll
  const outT = easeOut(seg(p, ph.headOutA, ph.headOutB));
  D.headLns.forEach((el, i) => {
    const inT = clamp(H.headIn * 1.6 - i * .45);
    const o = clamp(outT * 1.25 - i * .18);
    el.style.transform = `translate3d(0,${(1 - easeOut(inT)) * 150 - easeOut(o) * 165}%,0)`;
  });
  // roles cycle in, then leave when the camera orbits
  const rOut = easeOut(seg(p, ph.rolesOutA, ph.rolesOutB));
  D.roleLns.forEach((el, i) => {
    const [a, b] = ph.rolesIn[i];
    const inT = easeOut(seg(p, a, b));
    el.style.transform = `translate3d(0,${(1 - inT) * 150 - clamp(rOut * 1.3 - i * .15) * 165}%,0)`;
  });

  // speech bubble follows the mascot's head without ever covering it
  const bub = D.bubble;
  if (hero && H.popped) {
    if (!H.bubbleScrolled && H.p > .002) { H.bubbleScrolled = true; swapBubble(CONFIG.hero.bubbleScroll); }
    if (H.bubbleScrolled && H.p < .0005) { H.bubbleScrolled = false; swapBubble(CONFIG.hero.bubbleStart); }
    const hs = hero.headScreen();
    const vis = clamp(1 - seg(p, ph.orbitA - .01, ph.orbitA + .025));
    const pop = H.bubblePop = (hero.state.pop < .75) ? 0 : damp(H.bubblePop || 0, 1, 7, dt);
    bub.style.opacity = vis * Math.min(1, pop * 1.4);

    const g = L.gap * (1 - (L.mob ? 0 : H.open || 0));
    const fw = (L.sw || L.vw) - 2 * g;
    const fh = (L.sh || L.vh) - 2 * g;
    const headLeft = (hs.leftX ?? hs.x - 48) - g;
    const headRight = (hs.rightX ?? hs.x) - g;
    const headCx = (hs.cx ?? hs.x - 24) - g;
    const headTop = (hs.topY ?? hs.y - 36) - g;
    const headY = hs.y - g;
    const pad = 12;
    const sideGap = 14;
    const rightSpace = fw - (headRight + sideGap) - pad;
    const neededRight = H.bubbleScrolled ? 235 : 115;
    const above = rightSpace < neededRight;

    bub.classList.toggle('above', above);
    bub.classList.remove('left');
    const maxW = above ? Math.min(300, fw - pad * 2) : Math.min(240, rightSpace);
    bub.style.maxWidth = Math.max(90, Math.floor(maxW)) + 'px';

    let bw = bub.offsetWidth;
    let bh = bub.offsetHeight;
    let bx, by;
    if (above) {
      const gapAbove = 14;
      bx = clamp(headCx - bw / 2, pad, Math.max(pad, fw - bw - pad));
      by = Math.max(pad, headTop - gapAbove - bh);
      // fallback on extraordinarily short screens so bubble never drops over the mascot's hair
      const leftSpace = headLeft - sideGap - pad;
      if (by + bh > headTop - 6 && leftSpace >= 120) {
        bub.classList.remove('above');
        bub.classList.add('left');
        bub.style.maxWidth = Math.floor(Math.min(240, leftSpace)) + 'px';
        bw = bub.offsetWidth;
        bh = bub.offsetHeight;
        bx = Math.max(pad, headLeft - sideGap - bw);
        by = clamp(headY - bh / 2, pad, Math.max(pad, fh - bh - pad));
        bub.style.removeProperty('--tail-x');
      } else {
        const tailX = clamp(headCx - bx, 20, Math.max(20, bw - 20));
        bub.style.setProperty('--tail-x', `${Math.round(tailX)}px`);
      }
    } else {
      bx = headRight + sideGap;
      by = clamp(headY - bh / 2, pad, Math.max(pad, fh - bh - pad));
      bub.style.removeProperty('--tail-x');
    }
    const sc = .6 + .4 * easeOut(Math.min(1, pop));
    bub.style.transform = `translate3d(${Math.round(bx)}px,${Math.round(by)}px,0) scale(${sc})`;
  }
  D.cue.classList.toggle('show', H.introDone && H.p < .01);

  // 3D: the real page sits on the laptop screen in perspective and the camera flies into it.
  // When the camera arrives, the page's quad is exactly the viewport: no swap, one surface.
  const q = seg(p, ph.diveA, ph.diveB);
  const e = q >= 1 ? 1 : 0;
  // the rounded frame opens out to the screen edges as we dive in
  const open = smooth(seg(q, .5, 1));
  if (open !== H.open) {
    H.open = open;
    const fo = L.mob ? 0 : open;   // phones keep the side margin and rounded corners all the way into the work section
    D.stage.style.setProperty('--fg', (L.gap * (1 - fo)) + 'px'); D.stage.style.setProperty('--fr', ((L.radius || 28) * (1 - fo)) + 'px');
  }
  if (hero && e < 1) { hero.update(dt, p, ph); hero.render(); }
  const scr = D.screen;
  if (hero && q > .5 && q < 1) {
    const Q = hero.regionQuad();
    if (Q.every(c => c[2] < 1)) {
      scr.style.display = 'block';
      scr.style.transform = homography(L.sw || L.vw, L.sh || L.vh, Q);
      scr.style.opacity = clamp((q - .5) / .15);
      scr.style.pointerEvents = 'none';
    } else scr.style.display = 'none';
  } else if (q >= 1 || !hero && p >= ph.diveB) {
    scr.style.display = 'block';
    scr.style.transform = 'none';
    scr.style.opacity = 1;
    scr.style.pointerEvents = 'auto';
  } else scr.style.display = 'none';
  // stack (laid out as soon as the page shows on the laptop screen)
  if (D.screen.style.display === 'block') updateStack(p);
  return { e };
}

let bubbleTimer = 0;
function swapBubble(text) {
  const t = $('#bubbleText');
  clearTimeout(bubbleTimer);
  t.style.opacity = 0;
  bubbleTimer = setTimeout(() => { t.textContent = text; t.style.opacity = 1; }, 220);
}

const stackState = { f: 0 };
function updateStack(p) {
  const ph = L.ph, n = CONFIG.projects.length;
  const u = seg(p, ph.workA, ph.workB) * (n - 1);
  const i0 = Math.floor(u), fr = u - i0;
  const f = Math.min(n - 1, i0 + smooth(seg(fr, .06, .94)));
  stackState.f = f;
  const s = L.stack;
  D.items.forEach((el, i) => {
    const d = i - f, ad = Math.abs(d);
    const ex = clamp(1 - ad);
    const w = lerp(s.pillW, s.cardW, ex), h = lerp(s.pillH, s.cardH, ex);
    const far = s.cardH / 2 + s.gap + s.pillH / 2;
    let y;
    if (ad <= 1) y = Math.sign(d) * far * ad;
    else y = Math.sign(d) * (far + (ad - 1) * (s.pillH + s.gap));
    const op = clamp(2.15 - ad);
    el.style.width = w + 'px'; el.style.height = h + 'px';
    el.style.transform = `translate3d(${-w / 2}px,${s.cy + y - h / 2}px,0)`;
    el.style.opacity = op;
    el.style.zIndex = 10 - Math.round(ad * 2);
    el.style.borderRadius = lerp(29, 22, ex) + 'px';
    const card = el.firstElementChild, pill = el.lastElementChild;
    card.style.opacity = smooth(clamp((ex - .35) / .5));
    pill.style.opacity = 1 - smooth(clamp((ex - .05) / .45));
    el.inert = ex < .6;
    pill.style.pointerEvents = 'none';
  });
  D.dots.forEach((d, i) => d.classList.toggle('on', Math.round(f) === i));
}

/* ================================================================ ABOUT */
const A = { played: false };
function updateAbout(dt, y) {
  const p = clamp((y - L.aboutTop) / L.aboutPin);
  const raw = (y - L.aboutTop) / L.aboutPin;
  // phones: the first line rises with the section instead of after it, so ABOUT ME never sits alone
  const win = L.mob ? [[-.42, -.16, .10, .19], [.20, .29, .41, .50], [.51, .60, 9, 9]] : [[-.20, -.02, .10, .19], [.20, .29, .41, .50], [.51, .60, 9, 9]];
  D.storyLines.forEach((lns, i) => {
    const [a, b, c, d] = win[i];
    const inT = easeOut(seg(raw, a, b)), outT = easeOut(seg(raw, c, d));
    lns.forEach((el, j) => {
      const iT = clamp(inT * 1.25 - j * .2), oT = clamp(outT * 1.25 - j * .2);
      el.style.transform = `translate3d(0,${(1 - iT) * 150 - oT * 165}%,0)`;
    });
  });
  const settle = ease(seg(p, .64, .92));
  D.flow.style.transform = `translate3d(0,${L.shift0 * (1 - settle)}px,0)`;
  const body = seg(p, .70, .96);
  const blob = D.blob;
  const bk = easeOut(body);
  blob.style.opacity = bk;
  blob.style.transform = `translate3d(${(1 - bk) * -30}px,${(1 - bk) * 90}px,0) scale(${.82 + .18 * bk})`;
  const wob = reduced ? 0 : Math.sin(performance.now() / 1400) * 3;
  blob.style.borderRadius = `${58 + wob}% ${42 - wob}% ${46 + wob}% ${54 - wob}% / ${48 - wob}% ${52 + wob}% ${48 + wob}% ${52 - wob}%`;
  D.revealAbout.forEach((el, i) => el.classList.toggle('in', body > .25 + Math.min(i, 6) * .06));
  const play = p > .78;
  if (tadaah) {
    if (play !== A.played) { A.played = play; tadaah.play(play); }
    const r = D.aboutMascot.getBoundingClientRect();
    if (r.bottom > 0 && r.top < L.vh) tadaah.tick(dt);
  }
}

/* ================================================================ TOOLKIT */
const tools = [];
function updateTools(dt, y) {
  if (!tools.length) $$('.tool').forEach(el => tools.push({ el, ico: el.firstElementChild, k: 0, v: 0, on: false }));
  if (L.mob) {          // phones: icons simply sit in the sentence, no pop in
    if (!tools.still) { tools.still = true; tools.forEach(t => { t.k = 1; t.v = 0; t.ico.style.width = '.92em'; t.ico.style.marginRight = '.2em'; t.ico.style.transform = 'none'; }); }
    return;
  }
  tools.still = false;
  const p = clamp((y + L.vh * .82 - L.toolTop) / (L.toolH * .62));
  const n = tools.length;
  tools.forEach((t, i) => {
    const on = p > (i + .5) / (n + .5);
    if (on !== t.on) { t.on = on; }
    const target = on ? 1 : 0;
    if (reduced) t.k = target;
    else { const a = -260 * (t.k - target) - 13 * t.v; t.v += a * Math.min(dt, .033); t.k += t.v * Math.min(dt, .033); }
    const kw = clamp(t.k, 0, 1);
    t.ico.style.width = (kw * .92) + 'em';
    t.ico.style.marginRight = (kw * .2) + 'em';
    t.ico.style.transform = `translateY(${(1 - kw) * .35}em) scale(${Math.max(0, t.k)}) rotate(${(1 - kw) * -14}deg)`;
  });
}

/* ================================================================ TESTIMONIALS */
function updateWords(y) {
  if (y + L.vh < L.wordsTop || y > L.wordsTop + L.wordsH) return;
  const c = (y + L.vh / 2 - (L.wordsTop + L.wordsH / 2)) / L.vh;
  D.quotes.forEach((q, i) => {
    const sp = [.9, -.6, .5, -.9][i % 4] * (L.vw < 640 ? .3 : 1);
    const r = [-3, 2, -1.5, 3][i % 4];
    q.style.transform = `translate3d(0,${c * sp * 60}px,0) rotate(${r + c * sp * 2.2}deg)`;
  });
}

/* ================================================================ CONTACT DROPLET */
function dropletPath(t, time) {
  const N = 110, pts = [];
  const a = clamp(t / .62), b = ease(clamp((t - .4) / .6));
  const hw = lerp(.02, .5, Math.pow(a, 1.7));              // starts as a narrow drip, then widens
  const reach = lerp(-.02, .98, easeOut(clamp(t / .48)));  // runs down faster than it spreads
  const rad = L.radius || 28, rx = rad / (L.cpW || L.vw), ry = rad / (L.cpH || L.vh);
  const Ls = 1 - ry, Lc = Math.PI / 2 * (rx + ry) / 2, Lt = .5 - rx, T = Ls + Lc + Lt;
  const wob = (1 - b) * (reduced ? 0 : 1);
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const u = s < .5 ? s * 2 : (1 - s) * 2;                // 0 at the top edge, 1 at the tip
    const side = s < .5 ? -1 : 1;
    // hanging water drop: wide neck at the top, round belly, soft point
    let wd = hw * Math.pow(1 - u, .55) * (1 + .9 * u * (1 - u));
    wd *= 1 + wob * (.07 * Math.sin(u * 9 - time * 3.2 + side * .8) + .04 * Math.sin(u * 17 + time * 4.6));
    const sway = wob * Math.sin(time * 1.7) * .012 * u;
    const dx = .5 + side * wd + sway;
    const dy = u * reach + wob * Math.sin(time * 2.4 + s * 6) * .006 * u;
    // rounded panel, same traversal by arc length (mirrored: starts at the top)
    const al = u * T;
    let px, py;
    if (al < Ls) { px = 0; py = al; }
    else if (al < Ls + Lc) { const ang = Math.PI - (al - Ls) / Lc * Math.PI / 2; px = rx + Math.cos(ang) * rx; py = 1 - ry + Math.sin(ang) * ry; }
    else { px = rx + (al - Ls - Lc); py = 1; }
    if (s >= .5) px = 1 - px;
    pts.push([lerp(dx, px, b), lerp(dy, py, b)]);
  }
  let d = `M${pts[0][0].toFixed(4)} 0 `;
  for (const [x, y] of pts) d += `L${x.toFixed(4)} ${y.toFixed(4)} `;
  return d + `L${pts[N][0].toFixed(4)} 0 Z`;
}

const Cst = { on: false, lastT: -1 };
function updateContact(dt, y, now) {
  const vis = y + L.vh > (L.mob ? L.cpTop : L.contactTop);
  // starts as soon as the panel's top edge peeks in under the testimonials
  // (phones: the panel is only as tall as its content, so progress follows how much of it is on screen)
  const enter = L.mob ? (y + L.vh - L.cpTop - 10) / (L.cpH * .85) : (y + L.vh - L.contactTop - 90) / (L.vh * 1.35);
  const t = reduced ? (enter > .1 ? 1 : 0) : clamp(enter);
  const panel = D.cpanel;
  if (t >= .999) { if (Cst.lastT < .999) { panel.style.clipPath = 'none'; panel.style.webkitClipPath = 'none'; } }
  else if (vis) { panel.style.clipPath = 'url(#dropClip)'; panel.style.webkitClipPath = 'url(#dropClip)'; D.dropPath.setAttribute('d', dropletPath(t, now / 1000)); }
  Cst.lastT = t;
  const on = t > .9;
  if (on !== Cst.on) {
    Cst.on = on;
    panel.classList.toggle('on', on);
    D.cLns.forEach((el, i) => {
      el.style.transition = 'transform 1.1s cubic-bezier(.22,1,.36,1)';
      el.style.transitionDelay = on ? i * .12 + 's' : '0s';
      el.style.transform = on ? 'translate3d(0,0,0)' : 'translate3d(0,150%,0)';
    });
  }
  D.zen.style.opacity = clamp((t - .75) * 4);
  D.rally.style.opacity = clamp((t - .8) * 4);
  D.copy.style.opacity = clamp((t - .8) * 4);
  if (vis && t > .02 && sandContact) sandContact.render(now);
  if (vis && t > .5 && sandFall) sandFall.render();
  if (zen && t > .7) zen.tick(dt);
}

/* ================================================================ NAV */
function updateNav(y) {
  document.body.classList.toggle('scrolled', y > 8);
  let active = null;
  const workStart = L.heroTop + L.ph.expB * L.heroD - L.vh * .2;
  if (y >= workStart && y < L.aboutTop - L.vh * .4) active = 'work';
  const cTop = L.contactTop - (L.mob ? L.vh * .5 : 0);
  if (y >= L.aboutTop - L.vh * .4 && y < cTop) active = 'about';
  else if (y >= cTop) active = 'contact';
  D.navLinks.forEach(a => a.classList.toggle('active', a.dataset.nav === active));
}
/* compact nav menu (tablet and phone) */
function initMenu() {
  const nav = $('.nav'), btn = $('#menuBtn'), menu = $('#mMenu'), lbl = $('#menuLbl');
  if (!btn || !menu) return;
  const set = open => { nav.classList.toggle('menu-open', open); btn.setAttribute('aria-expanded', String(open)); lbl.textContent = open ? 'Close' : 'Menu'; };
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    set(open);
    if (open && btn.matches(':focus-visible')) menu.querySelector('a')?.focus();
  });
  menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  $('#mScrim').addEventListener('click', () => set(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('menu-open')) { set(false); btn.focus(); }
  });
  matchMedia('(min-width: 641px)').addEventListener('change', e => { if (e.matches) set(false); });
}
function gotoSection(id) {
  if (id === 'top') return scrollToY(0);
  if (id === 'work') return scrollToY(L.heroTop + L.ph.workA * L.heroD + 2);
  if (id === 'about') return scrollToY(L.aboutTop + 1);
  if (id === 'contact') return scrollToY(L.mob ? document.documentElement.scrollHeight : L.contactTop + (L.contactH - L.vh) * .75);
}

/* ================================================================ SCROLLBAR */
const SB = { el: null, th: null, last: -1, hideT: 0, drag: null };
function initScrollbar() {
  SB.el = $('#scrollbar'); SB.th = $('#thumb');
  const geo = () => { const tr = SB.el.clientHeight, docH = document.documentElement.scrollHeight, vh = innerHeight; const th = Math.max(36, tr * vh / docH); return { tr, th, max: docH - vh }; };
  SB.th.addEventListener('pointerdown', e => {
    e.preventDefault(); SB.th.setPointerCapture(e.pointerId);
    SB.drag = { y: e.clientY, s: scrollY() }; SB.el.classList.add('drag');
  });
  SB.th.addEventListener('pointermove', e => {
    if (!SB.drag) return;
    const g = geo(), dy = e.clientY - SB.drag.y;
    const to = SB.drag.s + dy / (g.tr - g.th) * g.max;
    if (lenis) lenis.scrollTo(to, { immediate: true, force: true }); else window.scrollTo(0, to);
  });
  const end = () => { SB.drag = null; SB.el.classList.remove('drag'); };
  SB.th.addEventListener('pointerup', end); SB.th.addEventListener('pointercancel', end);
  SB.el.addEventListener('pointerdown', e => {   // click the track to jump there
    if (e.target === SB.th) return;
    const g = geo(), r = SB.el.getBoundingClientRect();
    scrollToY(((e.clientY - r.top - g.th / 2) / (g.tr - g.th)) * g.max);
  });
  SB.geo = geo;
}
function updateScrollbar(y) {
  if (!SB.el) return;
  if (Math.abs(y - SB.last) < .5 && SB.sized) return;
  SB.last = y; SB.sized = true;
  const g = SB.geo();
  SB.th.style.height = g.th + 'px';
  SB.th.style.transform = `translate3d(0,${(g.max ? y / g.max : 0) * (g.tr - g.th)}px,0)`;
  SB.el.classList.add('show');
  clearTimeout(SB.hideT); SB.hideT = setTimeout(() => SB.el.classList.remove('show'), 900);
}

/* ================================================================ CURSOR */
const cur = { x: -100, y: -100, tx: -100, ty: -100, el: null, on: false };
function initCursor() {
  if (!finePointer) return;
  cur.el = $('#cursor');
  document.body.classList.add('has-cursor');
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    cur.tx = e.clientX; cur.ty = e.clientY;
    if (!cur.on) { cur.on = true; cur.x = cur.tx; cur.y = cur.ty; cur.el.classList.add('on'); }
  }, { passive: true });
  document.addEventListener('pointerover', e => {
    const hit = e.target.closest('a,button,[data-hover],.tile,label,input,canvas#mapCanvas,canvas#court');
    cur.el.classList.toggle('glass', !!hit && !e.target.closest('input'));
  });
  document.addEventListener('pointerleave', () => { cur.on = false; cur.el.classList.remove('on'); });
  addEventListener('pointerdown', () => cur.el.classList.add('down'));
  addEventListener('pointerup', () => cur.el.classList.remove('down'));
}
function updateCursor(dt) {
  if (!cur.el || !cur.on) return;
  cur.x = reduced ? cur.tx : damp(cur.x, cur.tx, 26, dt);
  cur.y = reduced ? cur.ty : damp(cur.y, cur.ty, 26, dt);
  cur.el.style.transform = `translate3d(${cur.x}px,${cur.y}px,0)`;
}

/* magnetic buttons */
function initMagnetic() {
  if (!finePointer || reduced) return;
  document.addEventListener('pointermove', e => {
    const b = e.target.closest?.('.view-btn');
    $$('.view-btn').forEach(el => { if (el !== b) el.style.transform = ''; });
    if (!b) return;
    const r = b.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    b.style.transform = `translate3d(${dx * .28}px,${dy * .35}px,0)`;
  }, { passive: true });
}

/* ================================================================ MODALS */
let openModal = null, lastFocus = null;
function showModal(m) {
  if (openModal) hideModal(openModal, true);
  lastFocus = document.activeElement;
  m.hidden = false; openModal = m; lock(true);
  requestAnimationFrame(() => requestAnimationFrame(() => m.classList.add('open')));
  setTimeout(() => (m.querySelector('[data-autofocus]') || m.querySelector('button, [href], input'))?.focus({ preventScroll: true }), 60);
  m.dispatchEvent(new CustomEvent('modal:open'));
}
function hideModal(m, instant) {
  m.classList.remove('open'); openModal = null;
  m.dispatchEvent(new CustomEvent('modal:close'));
  const done = () => { m.hidden = true; };
  instant ? done() : setTimeout(done, 420);
  if (!instant) lock(false);
  lastFocus?.focus?.({ preventScroll: true });
}
function initModals() {
  $$('.modal').forEach(m => m.addEventListener('click', e => { if (e.target.closest('[data-close]')) hideModal(m); }));
  addEventListener('keydown', e => {
    if (!openModal) return;
    if (e.key === 'Escape') hideModal(openModal);
    if (e.key === 'Tab') {
      const f = $$('button:not([disabled]), [href], input', openModal).filter(el => el.offsetParent !== null);
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
}

/* lightbox gallery */
function initLightbox() {
  const lb = $('#lightbox'), track = $('#lbTrack');
  let items = [], idx = 0, raf = 0;
  const figs = () => [...track.children];
  const setIdx = i => {
    idx = (i + items.length) % items.length;
    $('#lbCap').textContent = items[idx].caption;
    $('#lbCount').textContent = `${idx + 1} / ${items.length}`;
    figs().forEach((f, j) => f.classList.toggle('on', j === idx));
  };
  // pad both ends so the first and last photo can sit in the centre
  const pad = () => {
    const f = figs(); if (!f.length) return;
    const W = track.clientWidth, H = track.clientHeight, maxW = Math.min(W, innerWidth - 48);
    // size every photo to fill the strip height (small files scale up too) without cropping
    $$('img', track).forEach(im => {
      if (!im.naturalWidth) return;
      const r = im.naturalWidth / im.naturalHeight, w = Math.min(maxW, H * r);
      im.style.width = w + 'px'; im.style.height = (w / r) + 'px';
    });
    track.style.paddingLeft = Math.max(0, (W - f[0].offsetWidth) / 2) + 'px';
    track.style.paddingRight = Math.max(0, (W - f[f.length - 1].offsetWidth) / 2) + 'px';
  };
  const centre = (i, smooth) => {
    const f = figs()[i]; if (!f) return;
    track.scrollTo({ left: f.offsetLeft + f.offsetWidth / 2 - track.clientWidth / 2, behavior: smooth && !reduced ? 'smooth' : 'auto' });
  };
  const go = i => { setIdx(i); centre(idx, true); };
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0, bd = Infinity;
      figs().forEach((f, j) => { const d = Math.abs(f.offsetLeft + f.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = j; } });
      if (best !== idx) setIdx(best);
    });
  }, { passive: true });
  track.addEventListener('click', e => { const f = e.target.closest('figure'); if (f) { const j = figs().indexOf(f); if (j !== idx) go(j); } });
  $('#lbPrev').addEventListener('click', () => go(idx - 1));
  $('#lbNext').addEventListener('click', () => go(idx + 1));
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(idx + 1); if (e.key === 'ArrowLeft') go(idx - 1); });
  addEventListener('resize', () => { if (!lb.hidden) { pad(); centre(idx); } });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-gallery]');
    if (!t) return;
    const g = CONFIG.galleries[t.dataset.gallery];
    items = g.chapters ? g.chapters.flatMap(c => c.items) : g.items;
    $('#lbTitle').textContent = g.title;
    lb.setAttribute('aria-label', g.title);
    track.innerHTML = items.map(it => `<figure><img src="${esc(it.src)}" alt="${esc(it.caption)}" decoding="async"></figure>`).join('');
    $$('img', track).forEach(im => im.addEventListener('load', () => { pad(); centre(idx); }, { once: true }));
    showModal(lb);
    requestAnimationFrame(() => { setIdx(0); pad(); centre(0); });
  });
}

/* pizza hall of fame */
function initPizza() {
  const m = $('#pizzaModal'), list = $('#pzList');
  const P = CONFIG.pizzas;
  let idx = 0;
  list.innerHTML = P.map((p, i) => `<li><button type="button" data-p="${i}"><span class="n">${String(i + 1).padStart(2, '0')}</span><span><span class="t">${esc(p.name)}</span><span class="s">${esc(p.style)}</span></span></button></li>`).join('');
  const img = $('#pzImg');
  const box = img.parentNode;
  let tok = 0;
  function showImg(p, instant) {
    img.alt = p.name;
    if (instant || reduced) { tok++; img.src = p.img; img.classList.remove('out'); $$('.pz-in', box).forEach(e => e.remove()); return; }
    if (img.getAttribute('src') === p.img && !box.querySelector('.pz-in')) return;
    const my = ++tok;
    const ov = new Image(); ov.className = 'pz-in'; ov.alt = ''; ov.src = p.img;
    ov.decode().catch(() => {}).then(() => {
      if (my !== tok) return;
      box.appendChild(ov); img.classList.add('out');
      requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add('go')));
      setTimeout(() => {
        if (my !== tok) return;
        img.src = p.img;
        img.decode().catch(() => {}).then(() => {
          if (my !== tok) return;
          img.style.transition = 'none'; img.classList.remove('out'); void img.offsetWidth; img.style.transition = '';
          $$('.pz-in', box).forEach(e => e.remove());
        });
      }, 1150);
    });
  }
  function select(i, scroll = true, instant = false) {
    idx = (i + P.length) % P.length;
    const p = P[idx];
    showImg(p, instant);
    $('#pzName').textContent = p.name;
    $('#pzNote').textContent = p.note;
    $('#pzEaten').textContent = `Eaten ${p.eaten} times`;
    $$('button', list).forEach((b, j) => { b.classList.toggle('on', j === idx); b.setAttribute('aria-current', j === idx ? 'true' : 'false'); });
    if (scroll) $$('button', list)[idx].scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
  }
  list.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) select(+b.dataset.p); });
  // scroll: wheel anywhere on the card moves the list, the page behind never moves
  const card = m.querySelector('.m-card');
  const fades = () => {
    const max = list.scrollHeight - list.clientHeight;
    list.classList.toggle('fit', max <= 1);
    list.classList.toggle('top', max > 1 && list.scrollTop <= 1);
    list.classList.toggle('end', max > 1 && list.scrollTop >= max - 1);
    list.classList.toggle('mid', max > 1 && list.scrollTop > 1 && list.scrollTop < max - 1);
  };
  list.addEventListener('scroll', fades, { passive: true });
  m.addEventListener('modal:open', () => requestAnimationFrame(fades));
  addEventListener('resize', fades);
  card.addEventListener('wheel', e => {
    e.stopPropagation();
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * list.clientHeight : e.deltaY;
    const max = list.scrollHeight - list.clientHeight;
    const canList = max > 1 && ((dy > 0 && list.scrollTop < max - 1) || (dy < 0 && list.scrollTop > 1));
    if (canList) { e.preventDefault(); list.style.scrollBehavior = 'auto'; list.scrollTop += dy; list.style.scrollBehavior = ''; return; }
    const cmax = card.scrollHeight - card.clientHeight;
    const canCard = cmax > 1 && ((dy > 0 && card.scrollTop < cmax - 1) || (dy < 0 && card.scrollTop > 1));
    if (!canCard) e.preventDefault();
  }, { passive: false });
  $('#pzPrev').addEventListener('click', () => select(idx - 1));
  $('#pzNext').addEventListener('click', () => select(idx + 1));
  m.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); select(idx + 1); } if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); select(idx - 1); } });
  img.src = P[0].img;
  select(0, false, true);
  document.addEventListener('click', e => { if (e.target.closest('#pizzaTile')) { select(0, false, true); showModal(m); } });
}

/* map */
async function initMap(dots) {
  const store = createPinStore(CONFIG.pins);
  const map = createWorldMap({
    view: $('#mapView'), canvas: $('#mapCanvas'), tip: $('#pinTip'), form: $('#pinForm'), input: $('#pinName'),
    cancel: $('#pinCancel'), countEl: $('#pinCount'), zoomIn: $('#zoomIn'), zoomOut: $('#zoomOut'), data: dots, store,
  });
  $('#mapModal').addEventListener('modal:open', () => { requestAnimationFrame(() => map.reset()); store.sync(); });
  $('#hitGlobe').addEventListener('click', () => showModal($('#mapModal')));
}

/* game */
function initGame() {
  const game = createGame({
    canvas: $('#court'), msgEl: $('#courtMsg'), endEl: $('#courtEnd'), endText: $('#endText'), againBtn: $('#playAgain'),
    helpEl: $('#courtHelp'), tHit: $('#tHit'), tSmash: $('#tSmash'), reduced,
  });
  const m = $('#gameModal');
  $('#rallyBtn').addEventListener('click', () => showModal(m));
  m.addEventListener('modal:open', () => game.open());
  m.addEventListener('modal:close', () => game.close());
  window.__game = game;
}

/* contact interactions */
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    try { const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok; } catch { return false; }
  }
}
let toastT = 0;
function showToast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600);
}
function initNda() {
  const m = $('#ndaModal'), btn = $('#ndaEmail'), lbl = $('#ndaEmailLabel');
  $('#ndaLinkedin').href = CONFIG.links.linkedin;
  let tmr = 0;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-nda]');
    if (!b) return;
    e.preventDefault();
    const pr = CONFIG.projects[+b.dataset.nda];
    $('#ndaTitle').textContent = `${pr.title} is private.`;
    showModal(m);
  });
  btn.addEventListener('click', async () => {
    const email = CONFIG.links.email, ok = await copyText(email);
    btn.classList.add('copied'); lbl.textContent = ok ? 'Email copied ✓' : email;
    showToast(ok ? 'Copied! Go write that offer letter.' : `Here it is: ${email}`);
    clearTimeout(tmr); tmr = setTimeout(() => { btn.classList.remove('copied'); lbl.textContent = 'Email me'; }, 2600);
  });
}

function initContact() {
  const btn = $('#emailBtn'), lbl = $('#emailLabel'), toast = $('#toast');
  let tmr = 0, ttmr = 0;
  btn.addEventListener('click', async () => {
    const email = CONFIG.links.email;
    const ok = await copyText(email);
    btn.classList.add('copied');
    lbl.textContent = ok ? `Copied! ${email} ✓` : email;
    toast.textContent = ok ? 'Copied! Go write that offer letter.' : `Here it is: ${email}`;
    toast.classList.add('on');
    clearTimeout(tmr); clearTimeout(ttmr);
    ttmr = setTimeout(() => toast.classList.remove('on'), 2600);
    tmr = setTimeout(() => { btn.classList.remove('copied'); lbl.textContent = 'Email me'; }, 3200);
  });
  const zenEl = $('#zen');
  let sleepT = 0;
  const wake = v => { clearTimeout(sleepT); if (v) { zenEl.classList.add('awake'); zen?.setAwake(true); } else sleepT = setTimeout(() => { zenEl.classList.remove('awake'); zen?.setAwake(false); }, 650); };
  const hm = $('#hitMascot'), bub = $('#zenBubble');
  hm.addEventListener('pointerenter', () => wake(true));
  hm.addEventListener('pointerleave', () => wake(false));
  hm.addEventListener('focus', () => wake(true));
  hm.addEventListener('blur', () => wake(false));
  hm.addEventListener('click', () => { const on = !zenEl.classList.contains('awake'); if (on) wake(true); else { zenEl.classList.remove('awake'); zen?.setAwake(false); } });
  bub.addEventListener('pointerenter', () => wake(true));
  bub.addEventListener('pointerleave', () => wake(false));
  $('#storyAgain').addEventListener('click', e => { e.preventDefault(); gotoSection('about'); });
  const hg = $('#hitGlobe');
  hg.addEventListener('pointerenter', () => { zenEl.classList.add('globe-hover'); zen?.setGlobeHover(true); });
  hg.addEventListener('pointerleave', () => { zenEl.classList.remove('globe-hover'); zen?.setGlobeHover(false); });
  hg.addEventListener('focus', () => zenEl.classList.add('globe-hover'));
  hg.addEventListener('blur', () => zenEl.classList.remove('globe-hover'));
}

/* ================================================================ INTRO */
async function intro() {
  const greet = $('#greet');
  const list = CONFIG.hero.greetings;
  let fast = reduced || testMode;
  const speed = () => fast ? .22 : 1;
  const skip = () => { fast = true; };
  addEventListener('wheel', skip, { passive: true, once: true });
  addEventListener('touchstart', skip, { passive: true, once: true });
  addEventListener('keydown', skip, { once: true });
  addEventListener('pointerdown', skip, { once: true });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const anim = (el, from, to, dur) => el.animate([{ transform: `translate3d(0,${from}%,0)` }, { transform: `translate3d(0,${to}%,0)` }], { duration: dur, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }).finished;
  await wait(80);
  // one smooth roll through all greetings in about a second
  const box = greet.parentElement;
  greet.innerHTML = list.map(g => `<span class="gw" dir="${/[\u0600-\u06FF]/.test(g) ? 'rtl' : 'ltr'}">${esc(g)}</span>`).join('');
  const n = list.length, step = 100 / n;
  const E = 'cubic-bezier(.65,0,.35,1)';
  const MOVE = fast ? 160 : 240, HOLD = fast ? 120 : 400, TOTAL = n * (MOVE + HOLD) + MOVE;   // each greeting rests ~0.40s
  const frames = [{ transform: 'translate3d(0,100%,0)', offset: 0, easing: E }];
  for (let i = 0; i < n; i++) {
    frames.push({ transform: `translate3d(0,${-step * i}%,0)`, offset: (i * (MOVE + HOLD) + MOVE) / TOTAL, easing: 'linear' });
    frames.push({ transform: `translate3d(0,${-step * i}%,0)`, offset: ((i + 1) * (MOVE + HOLD)) / TOTAL, easing: E });
  }
  frames.push({ transform: `translate3d(0,${-step * n}%,0)`, offset: 1 });
  box.style.height = (greet.firstElementChild.offsetHeight || 80) + 'px';
  await greet.animate(frames, { duration: TOTAL, easing: 'linear', fill: 'forwards' }).finished;
  $('#intro').remove();
  // workspace pops out
  H.popped = true; hero?.popIn();
  document.body.classList.remove('is-intro');
  const t0 = performance.now();
  await new Promise(res => {
    const step = () => { H.headIn = clamp((performance.now() - t0 - 160) / 900); if (H.headIn < 1) requestAnimationFrame(step); else res(); };
    requestAnimationFrame(step);
  });
  H.introDone = true;
  document.body.classList.add('ready');
  lock(false);
}

/* ================================================================ BOOT */
async function boot() {
  renderContent();
  cacheDom();
  initLenis();
  lock(true);
  window.scrollTo(0, 0);
  measure();

  // sand
  sandHero = createSand($('#sandHero'), { reduced });
  sandContact = createSand($('#sandContact'), { reduced });
  sandFall = createSandfall($('#sandFall'), $('#cpanel'), { reduced });

  // 3D
  try {
    hero = new HeroScene($('#three'), { reduced });
    if (testMode) window.__hero = hero;
    hero.resize(L.sw, L.sh, devicePixelRatio || 1);
  } catch (err) { console.warn('3D unavailable', err); }
  try { tadaah = createTadaah($('#aboutMascot'), { reduced }); } catch (err) { console.warn(err); }
  { const am = $('#aboutMascot'); am.dataset.hover = '';
    am.addEventListener('pointerenter', () => tadaah?.wave(true));
    am.addEventListener('pointerleave', () => tadaah?.wave(false));
    am.addEventListener('pointerdown', () => { tadaah?.wave(true); setTimeout(() => tadaah?.wave(false), 1800); }); }

  let dots = null;
  try { dots = await (await fetch('assets/data/world-dots.json')).json(); } catch { /* globe stays plain */ }
  try { zen = createZen($('#zenCanvas'), { reduced, dotsData: dots }); } catch (err) { console.warn(err); }
  if (dots) initMap(dots);

  initMenu(); initScrollbar(); initCursor(); initMagnetic(); initModals(); initLightbox(); initPizza(); initGame(); initContact(); initNda();

  // resume: plain download on the real site; inside the Claude viewer use its downloads capability
  let dl = null;
  window.claude?.use?.('downloads').then(n => { dl = n; }).catch(() => {});
  document.addEventListener('click', async e => {
    const a = e.target.closest('[data-resume],#cvBtn');
    if (!a || !dl) return;
    e.preventDefault();
    try {
      const blob = await (await fetch(CONFIG.links.resume)).blob();
      await dl.save({ filename: CONFIG.links.resumeFileName, data: blob });
    } catch (err) {
      if (err?.code && err.code !== 'declined') window.open(CONFIG.links.resume, '_blank', 'noopener');
    }
  });

  // nav
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-nav],[data-goto]');
    if (!a) return;
    e.preventDefault();
    gotoSection(a.dataset.nav || a.dataset.goto);
  });

  // reveal on view
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .15 });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 5) * .08 + 's'; io.observe(el); });

  // hero pointer for mascot eye tracking
  $('#heroFrame').addEventListener('pointermove', e => {
    if (!hero) return;
    const r = $('#three').getBoundingClientRect();
    hero.setPointer((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1), true);
  }, { passive: true });
  $('#heroFrame').addEventListener('pointerleave', () => hero?.setPointer(0, 0, false));

  const onResize = () => {
    if (!measure()) return;
    hero?.resize(L.sw, L.sh, devicePixelRatio || 1);
    sandHero.resize(); sandContact.resize(); sandFall.resize(); tadaah?.resize(); zen?.resize();
    drawScreen(); SB.sized = false;
  };
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(onResize, 120); });
  mqReduce.addEventListener?.('change', e => { reduced = e.matches; });

  // screen texture once fonts + first project image are ready
  const firstImg = $('.item[data-i="0"] .card img');
  Promise.all([document.fonts.ready, ...$$('#stack img').map(i => i.decode?.().catch(() => {}))]).then(() => { measure(); hero?.resize(L.sw, L.sh, devicePixelRatio || 1); drawScreen(); });
  setTimeout(() => { L.ready = false; onResize(); }, 1200);

  // main loop
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    lenis?.raf(now);
    const y = scrollY();
    const heroVis = y < L.heroTop + L.heroD + L.vh;
    if (heroVis) {
      const { e } = updateHero(dt, y);
      if (e < 1) sandHero.render(now);
    }
    if (y + L.vh > L.aboutTop && y < L.aboutTop + L.flowH + L.aboutPin) updateAbout(dt, y);
    if (y + L.vh > L.toolTop - L.vh && y < L.toolTop + L.toolH + L.vh) updateTools(dt, y);
    updateWords(y);
    updateContact(dt, y, now);
    updateNav(y);
    updateCursor(dt);
    updateScrollbar(y);
  }
  requestAnimationFrame(frame);

  // render one frame for the intro background then run it
  if (hero) { hero.update(0, 0, L.ph); hero.render(); }
  await intro();
  if (location.hash && location.hash.length > 1) gotoSection(location.hash.slice(1));
}

boot();
