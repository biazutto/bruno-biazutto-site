/*
 * Closing scene, ported from floo.design: a field of work tiles on the inside of a slowly
 * turning sphere. Based on the Marquee portfolio by Andrii Boichuk.
 * © 2026 Andrii Boichuk · https://aboichuk.com · Code: MIT License, keep this notice
 * (https://aboichuk.com/privacy/#license) · ref ab-fbf82ebd
 *
 * Versão em JavaScript puro do componente React.
 */
(() => {
  const raiz = document.querySelector('.esfera');
  if (!raiz) return;
  const campo = raiz.querySelector('.esfera__campo');
  const centro = raiz.querySelector('.esfera__centro');
  const texto = raiz.querySelector('.esfera__texto');
  const botao = raiz.querySelector('.esfera__botao');
  const imagens = raiz.dataset.telas.split(' ');

  const VELOCIDADE = 1.3, IMPULSO = 2.5, LINHAS = 10, FOV = 47, CHEIO = 0.9, PROPORCAO = 1.6;
  const RAD = Math.PI / 180, TAU = Math.PI * 2;
  const clamp = (a, v, b) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp(0, (v - a) / (b - a), 1); return t * t * (3 - 2 * t); };
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let grade = null, telas = [], aberta = null, quente = false;

  // grade em tabuleiro sobre uma esfera em volta da câmera
  function montaGrade(W, H, safe) {
    const F = Math.max(W, H * 1.2, 560) / 2 / Math.tan(FOV * RAD);
    const span = 2 * Math.atan(Math.sqrt(W * H) / 2 / F);
    const l = clamp(0.7, Math.sqrt(W * H) / 1138, 1);
    const d = (span / clamp(2, LINHAS * l, 16)) * 1.06;
    const u = (safe.y1 - safe.y0) / 2;
    const p = Math.max(8, H / 2 - u);
    const grande = F * d * CHEIO > 0.75 * p;
    const m = grande ? Math.max(d, Math.atan((u + p / 2) / F)) : d;
    const h = grande ? Math.min(0.6 * p, F * m * CHEIO) : F * m * CHEIO;
    const w = h * PROPORCAO;
    const I = Math.min(Math.floor((72 * RAD) / m),
      Math.max(1, Math.ceil((Math.atan((H / 2 + Math.abs(safe.y0 + safe.y1) / 2) / F) + h / F / 2) / m - 1e-9) - 1));
    const B = Math.cos(Math.min(I * m + h / F / 2, Math.PI / 2 - 0.01));
    const D = 2 * Math.max(1, Math.floor((Math.PI * B) / (m * PROPORCAO)));
    const j = TAU / D;
    const lat = [], lon = [], img = [], n = imagens.length;
    for (let V = -I; V <= I; V++)
      for (let L = V & 1; L < D; L += 2) {
        lat.push(V * m); lon.push(L * j);
        img.push((((L >> 1) + (V + I) * 5) % n + n) % n);
      }
    return { F, w, h, W, H, safe, lat, lon, img };
  }

  // quanto uma tela some: perto do texto e nas bordas
  function apaga(o, lat, lon) {
    const { F, w, h, W, H, safe } = o;
    const cl = Math.cos(lat), sl = Math.sin(lat), co = Math.cos(lon), so = Math.sin(lon);
    const ctr = [F * cl * so, F * sl, F * cl * co];
    const ex = [co, 0, -so], ey = [-sl * so, cl, -sl * co];
    const xs = [], ys = [];
    for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) {
      const z = ctr[2] + (a * w * ex[2] + b * h * ey[2]) / 2;
      if (z < 0.15 * F) return 1;
      xs.push((F * (ctr[0] + (a * w * ex[0] + b * h * ey[0]) / 2)) / z);
      ys.push((-F * (ctr[1] + (a * w * ex[1] + b * h * ey[1]) / 2)) / z);
    }
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    if (x0 > W / 2 || x1 < -W / 2 || y0 > H / 2 || y1 < -H / 2) return 1;
    const A = cl * co, mx = (F * cl * so) / A, my = (-F * sl) / A, k = 1.08;
    const bx0 = mx + (x0 - mx) * k, bx1 = mx + (x1 - mx) * k, by0 = my + (y0 - my) * k, by1 = my + (y1 - my) * k;
    const ft = Math.max(
      smooth(0, 1.5 * w, Math.max(safe.x0 - 2 - bx1, bx0 - safe.x1 - 2)),
      smooth(0, 0.15 * h, Math.max(safe.y0 - 2 - by1, by0 - safe.y1 - 2)));
    const X = 0.34 * smooth(0.7, 1.3, Math.hypot(mx / (W / 2), my / (H / 2)));
    const frente = cl * co - (w * Math.abs(so) + h * Math.abs(sl * co)) / 2 / F;
    return 1 - (1 - X) * ft * smooth(0.15, 0.32, frente);
  }

  let assinatura = '';
  function monta() {
    const r = raiz.getBoundingClientRect(), c = texto.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, mg = r.width < 768 ? 32 / 3 : 16;
    const nova = [r.width, r.height, c.width, c.height].map(Math.round).join();
    if (nova === assinatura) return;
    assinatura = nova;
    grade = montaGrade(r.width, r.height, { x0: c.left - cx - mg, y0: c.top - cy - mg, x1: c.right - cx + mg, y1: c.bottom - cy + mg });
    campo.style.perspective = grade.F + 'px';
    centro.textContent = '';
    telas = grade.lat.map((_, i) => {
      const d = document.createElement('div');
      d.className = 'esfera__tela';
      d.dataset.tela = i;
      Object.assign(d.style, { width: grade.w + 'px', height: grade.h + 'px', left: -grade.w / 2 + 'px', top: -grade.h / 2 + 'px' });
      const img = new Image();
      img.src = imagens[grade.img[i]]; img.alt = ''; img.draggable = false; img.decoding = 'async';
      d.append(img);
      centro.append(d);
      return d;
    });
    raiz.classList.add('pronta');
  }

  // giro, arrasto com inércia e aceleração quando o mouse está no botão
  let t = 0, arrasto = 0, vel = 0, empurra = 0, ritmo = IMPULSO, antes = 0, quadroId = 0, toque = null;

  function quadro(agora) {
    const dt = antes ? Math.min(0.034, (agora - antes) / 1000) : 0;
    antes = agora;
    const alvo = quente ? IMPULSO : 1;
    ritmo += (alvo - ritmo) * (1 - Math.exp(-dt / (alvo > ritmo ? 0.23 : 1.17)));
    // "Reduzir movimento" (ligado no iPhone do Bruno) não trava a esfera: ela só gira mais devagar
    if (!aberta) t += dt * VELOCIDADE * ritmo * (calmo ? 0.6 : 1);
    if (!toque) {
      vel = (vel + empurra) * 0.972;
      empurra *= 0.965;
      arrasto += vel * dt * 60;
    }
    if (grade) for (let i = 0; i < telas.length; i++) {
      const el = telas[i];
      let lon = (grade.lon[i] + 4 * RAD * t + arrasto) % TAU;
      if (lon < 0) lon += TAU;
      if (lon > Math.PI) lon -= TAU;
      const lat = grade.lat[i];
      const some = Math.abs(lon) > 1.45 ? 1 : apaga(grade, lat, lon);
      if (some >= 0.995) { if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden'; continue; }
      el.style.visibility = 'visible';
      el.style.opacity = (1 - some).toFixed(3);
      el.style.pointerEvents = some > 0.6 ? 'none' : 'auto';
      el.style.transform = `translateZ(${grade.F}px) rotateY(${-lon}rad) rotateX(${-lat}rad) translateZ(${-grade.F}px)`;
    }
    quadroId = requestAnimationFrame(quadro);
  }

  campo.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    toque = { x: e.clientX, id: e.pointerId, moveu: false };
    vel = empurra = 0;
  });
  addEventListener('pointermove', (e) => {
    if (!toque || e.pointerId !== toque.id) return;
    const dx = e.clientX - toque.x;
    if (!toque.moveu && Math.abs(dx) < 4) return;
    if (!toque.moveu) { toque.moveu = true; campo.setPointerCapture(e.pointerId); campo.style.cursor = 'grabbing'; }
    toque.x = e.clientX;
    arrasto += dx / grade.F;
    empurra += ((dx / grade.F) * 0.24 - empurra) * 0.36;
  });
  function solta(e) {
    if (!toque || e.pointerId !== toque.id) return;
    const moveu = toque.moveu;
    toque = null;
    campo.style.cursor = '';
    if (campo.hasPointerCapture(e.pointerId)) campo.releasePointerCapture(e.pointerId);
    if (!moveu && e.type === 'pointerup') {
      const alvo = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-tela]');
      if (alvo && campo.contains(alvo)) abre(imagens[grade.img[+alvo.dataset.tela]]);
    }
  }
  addEventListener('pointerup', solta);
  addEventListener('pointercancel', solta);

  function fecha() { aberta?.remove(); aberta = null; raiz.classList.remove('aberta'); }
  function abre(src) {
    fecha();
    aberta = document.createElement('div');
    aberta.className = 'esfera__aberta';
    aberta.setAttribute('role', 'dialog');
    aberta.setAttribute('aria-label', 'Tela do projeto');
    const img = new Image();
    img.src = src; img.alt = '';
    aberta.append(img);
    aberta.addEventListener('click', fecha);
    raiz.append(aberta);
    raiz.classList.add('aberta');
  }
  addEventListener('keydown', (e) => e.key === 'Escape' && fecha());

  const ro = new ResizeObserver(monta);
  ro.observe(raiz);
  ro.observe(texto);
  monta();

  // só anima enquanto a hero está na tela
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !quadroId) { antes = 0; quadroId = requestAnimationFrame(quadro); }
    else if (!e.isIntersecting && quadroId) { cancelAnimationFrame(quadroId); quadroId = 0; }
  }).observe(raiz);

  ['pointerenter', 'focus'].forEach((n) => botao.addEventListener(n, () => (quente = true)));
  ['pointerleave', 'blur'].forEach((n) => botao.addEventListener(n, () => (quente = false)));

  // luz WebGL do botão (modo claro), nos tons do site
  if (calmo || matchMedia('(hover: none)').matches) return;
  const cv = botao.querySelector('.esfera__luz');
  const gl = cv.getContext('webgl', { antialias: false, depth: false, alpha: false });
  if (!gl) return;
  const FX = { cores: ['#ffffff', '#eceefc', '#aab2f8', '#ffffff'], speed: 1, boost: 4, scale: 0.4, intensity: 1, rim: 1, lens: 1.4, follow: 8, fill: 0.6 };
  const FRAG = `precision mediump float;
uniform vec2 R,Q,E;uniform vec3 A,B,C,D;uniform float T,H,K,M,P,S,I,Z,W,L,O,X;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return .5*n(p)+.25*n(p*2.)+.125*n(p*4.)+.0625*n(p*8.);}
void main(){
float a=R.x/R.y,t=T,r=O;
vec2 u=gl_FragCoord.xy/R,p=(2.*gl_FragCoord.xy-R)/R.y,d=abs(p)-vec2(a-r,1.-r);
float e=clamp(r-length(max(d,0.))-min(max(d.x,d.y),0.),0.,1.);
vec2 q=p*S;
for(float j=2.;j<5.;j++)q+=.6*sin(q.yx*j*2.5+t*vec2(1.,-.7)+j*vec2(1.7,2.9))/j;
float v0=.5+.5*sin(length(q)*2.4-t*.4);
vec2 w=u*vec2(2.,1.)*2.;
float n1=fb(w+t*.5),n2=fb(w+n1+vec2(t,t*1.2)*.5),b=smoothstep(.2,1.,u.x);
float e2=abs(e-X),fo=X>0.?smoothstep(0.,X,e):1.;
float rim=smoothstep((mix(.15,.35,n2)*mix(1.,1.4,H)+K*.15)*W,0.,e2)*mix(.6,1.5,b)*fo;
float sp=smoothstep(.03,0.,abs(e-X-.12+n1*.08))*mix(.5,2.,b)*W;
float l=smoothstep(L,0.,length(p-Q)),k=smoothstep(L*2.5,0.,length(p-Q));
vec3 c=mix(mix(A,B,smoothstep(.65,0.,u.y)),C,smoothstep(.15,.95,v0)*l*I*mix(.6,1.,H))-(A-C)*rim*(.15+.6*k)+D*sp*.2*k;
c+=C*K*exp(-length(u-.5)*6.)*.6;
gl_FragColor=vec4(c,1.);}`;
  const sh = (tipo, src) => { const x = gl.createShader(tipo); gl.shaderSource(x, src); gl.compileShader(x); return x; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = {};
  for (const c of 'RQEABCDTHKMPSIZWLOX') U[c] = gl.getUniformLocation(prog, c);
  const cores = FX.cores.map((h) => [0, 2, 4].map((i) => parseInt(h.slice(1 + i, 3 + i), 16) / 255));
  const s = { t: Math.random() * 20, h: 0, k: 0, p: 0, x: 0, y: 0, tx: 0, ty: 0, ex: 0, ey: 0 };
  const onde = (e) => { const r = botao.getBoundingClientRect(); return [((e.clientX - r.left) / r.height) * 2 - r.width / r.height, 1 - ((e.clientY - r.top) / r.height) * 2]; };
  botao.addEventListener('pointerenter', (e) => { [s.tx, s.ty] = onde(e); if (s.p < 0.01) [s.ex, s.ey] = onde(e); });
  botao.addEventListener('pointermove', (e) => ([s.tx, s.ty] = onde(e)));
  botao.addEventListener('pointerdown', () => (s.k = 1));

  let luzId = 0, ultimo = 0, visivel = false;
  function luz(agora) {
    const o = ultimo ? Math.min((agora - ultimo) / 1000, 0.05) : 0;
    ultimo = agora;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(botao.clientWidth * dpr), h = Math.round(botao.clientHeight * dpr);
    if (w && h) {
      const hot = botao.matches(':hover, :focus-visible') ? 1 : 0;
      s.h += (hot - s.h) * (1 - Math.exp(-o * 8));
      s.k *= Math.exp(-o * 4);
      s.t += o * FX.speed * (1 + (FX.boost - 1) * s.h);
      if (!botao.matches(':hover')) {
        s.tx = hot ? 0 : Math.sin(s.t * 0.6) * (w / h - 1) * 0.8;
        s.ty = hot ? 0 : Math.cos(s.t * 0.45) * 0.35;
        if (hot && s.p < 0.01) s.ex = s.ey = 0;
      }
      const f = 1 - Math.exp(-o * FX.follow);
      s.x += (s.tx - s.x) * f;
      s.y += (s.ty - s.y) * f;
      s.p = Math.min(1, Math.max(0, s.p + (hot ? o : -o * 1.6) / FX.fill));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(U.R, w, h); gl.uniform2f(U.Q, s.x, s.y); gl.uniform2f(U.E, s.ex, s.ey);
      [...'ABCD'].forEach((c, m) => gl.uniform3f(U[c], cores[m][0], cores[m][1], cores[m][2]));
      const v = [s.t, s.h, s.k, 3, s.p * s.p * (3 - 2 * s.p), FX.scale, FX.intensity, 0, FX.rim, FX.lens, 1, 0];
      [...'THKMPSIZWLOX'].forEach((c, m) => gl.uniform1f(U[c], v[m]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      botao.classList.add('com-luz');
    }
    luzId = visivel ? requestAnimationFrame(luz) : 0;
  }
  new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting;
    if (visivel && !luzId) { ultimo = 0; luzId = requestAnimationFrame(luz); }
  }).observe(botao);
})();
