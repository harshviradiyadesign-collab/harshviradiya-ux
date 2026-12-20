/* Living sand background.
   A warm desert gradient that drifts on its own (slow domain warped noise)
   under fine animated film grain. With `glow: true` (the footer) a soft white
   light trails the cursor, lingers where it has been and settles in place
   when the cursor stops. */

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `
precision highp float;
uniform vec2 res;
uniform float t;
uniform float dpr;
uniform vec3 c0;
uniform vec3 c1;
uniform vec3 c2;
uniform vec4 glow[10];  // xy px (y up), z radius px, w strength

float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n2(p);p=p*2.02+vec2(1.7,9.2);a*=.5;}return v;}

void main(){
  vec2 frag=gl_FragCoord.xy;
  vec2 uv=frag/res;
  vec2 q=vec2(uv.x*res.x/res.y,uv.y);
  float T=t*.016;

  // two layers of domain warping give a slow, liquid drift
  vec2 w1=vec2(fbm(q*1.3+vec2(T,-T*.7)),fbm(q*1.3+vec2(-T*.8,T)+5.2));
  vec2 w2=vec2(fbm(q*1.1+w1*1.8+vec2(T*.6,1.7)),fbm(q*1.1+w1*1.8-vec2(8.3,T*.5)));
  float f=fbm(q*1.2+w2*1.6);

  // diagonal: dusty rose in the top left corner, warm cream toward the bottom right
  float gy=clamp((1.-uv.y)*.75+uv.x*.5-.02+(f-.5)*.36,0.,1.);
  vec3 col=mix(c0,c1,smoothstep(0.,.55,gy));
  col=mix(col,c2,smoothstep(.45,1.,gy));
  col+=(w2.x-.5)*.06;                       // soft light and shadow folds
  col*=1.+(f-.5)*.08;

  // cursor light: a white haze that lingers
  float g=0.;
  for(int i=0;i<10;i++){
    vec4 G=glow[i];
    if(G.w<=0.) continue;
    vec2 d=(frag/dpr-G.xy);
    g+=exp(-dot(d,d)/(G.z*G.z))*G.w;
  }
  g=1.-exp(-g*1.4);
  col=mix(col,vec3(1.,.99,.97),g*.72);
  col+=g*.03*(f-.5);

  // animated film grain
  vec2 gp=floor(frag/max(dpr*.8,1.))+fract(floor(t*12.)*vec2(.6180339,.4142135))*977.;
  float gr=fract(sin(dot(gp,vec2(12.9898,78.233)))*43758.5453)-.5;
  col+=gr*.064;
  gl_FragColor=vec4(col,1.);
}`;

function hex(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}

export function createSand(canvas, { colors = ['#D1AD97', '#E2D1C2', '#F5F0E9'], interactiveEl, glow = false, reduced = false } = {}) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return { render() {}, resize() {}, setVisible() {} };

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n);
  const uRes = U('res'), uT = U('t'), uDpr = U('dpr'), uGlow = U('glow');
  gl.uniform3fv(U('c0'), hex(colors[0]));
  gl.uniform3fv(U('c1'), hex(colors[1]));
  gl.uniform3fv(U('c2'), hex(colors[2]));

  let dpr = 1, w = 0, h = 0, ch = 0, visible = true, last = performance.now();
  const G = new Float32Array(40);
  // the main light springs after the cursor; past positions leave fading haze
  const lead = { x: 0, y: 0, vx: 0, vy: 0, s: 0, on: false };
  const target = { x: 0, y: 0, in: false };
  const haze = [];        // {x,y,a}
  let dropT = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1 : 1.5);
    const r = canvas.getBoundingClientRect();
    ch = r.height;
    w = Math.max(1, Math.round(r.width * dpr)); h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
  }

  if (glow && !reduced) {
    const el = interactiveEl || canvas;
    el.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect();
      target.x = e.clientX - r.left; target.y = r.height - (e.clientY - r.top); target.in = true;
      if (!lead.on) { lead.on = true; lead.x = target.x; lead.y = target.y; }
    }, { passive: true });
    el.addEventListener('pointerleave', () => { target.in = false; });
  }

  function step(dt) {
    if (!lead.on) return;
    // soft spring: glides after the cursor, then comes to rest where it stopped
    const k = 38, c = 10.5;
    lead.vx += ((target.x - lead.x) * k - lead.vx * c) * dt;
    lead.vy += ((target.y - lead.y) * k - lead.vy * c) * dt;
    lead.x += lead.vx * dt; lead.y += lead.vy * dt;
    lead.s += ((target.in ? 1 : 0) - lead.s) * Math.min(1, dt * (target.in ? 3 : .8));
    const sp = Math.hypot(lead.vx, lead.vy);
    dropT -= dt;
    if (sp > 40 && dropT <= 0) { haze.push({ x: lead.x, y: lead.y, a: Math.min(.55, sp / 1400) }); dropT = .06; if (haze.length > 9) haze.shift(); }
    for (const hz of haze) hz.a *= Math.exp(-dt * .9);
  }

  function render(time) {
    if (!visible) return;
    const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now;
    step(dt);
    G.fill(0);
    if (lead.on) {
      const sp = Math.hypot(lead.vx, lead.vy);
      G.set([lead.x, lead.y, 170 + Math.min(90, sp * .08), 1.1 * lead.s], 0);
      haze.forEach((hz, i) => G.set([hz.x, hz.y, 190, hz.a * lead.s], (i + 1) * 4));
    }
    gl.uniform2f(uRes, w, h);
    gl.uniform1f(uT, reduced ? 0 : time / 1000);
    gl.uniform1f(uDpr, dpr);
    gl.uniform4fv(uGlow, G);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  resize();
  return { render, resize, setVisible(v) { visible = v; } };
}
