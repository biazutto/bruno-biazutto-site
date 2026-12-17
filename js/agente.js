/* "Vamos tirar sua ideia do papel?": figura sem rosto feita de partículas (WebGL puro).
   Porte para JS puro do componente Particle Agent (React) que o Bruno mandou.
   Só o estado "idle" é usado: o busto montado de ~70 mil grãos, que olha para o cursor
   e se abre em volta dele. Sem WebGL, a seção fica só com o texto. */
(() => {
  const secao = document.querySelector('.agente');
  if (!secao) return;
  const canvas = secao.querySelector('.agente__canvas');
  const slot = secao.querySelector('.agente__figura');
  if (!canvas || !slot) return;

  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ───────── Forma: o busto como nuvem de pontos ───────── */
  function mulberry(seed) {
    let a = seed;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  function smooth(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
  function smoothMax(a, b, k) { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; }
  function normalize(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }

  // Unidade = a altura da cabeça. +y para cima, +z para o espectador.
  const BUST_TOP = 1, BUST_BOTTOM = -1.1, BUST_LIFT = 0.05;
  const NECK = 0.16, SHOULDER = 1.0, COLLAR = -0.1;

  function section(y) {
    const t = (y - 0.5) / 0.5;
    let hx = 0, hz = 0;
    if (Math.abs(t) < 1) {
      const c = Math.sqrt(1 - t * t);
      hx = 0.37 * c * (1 + 0.3 * t);
      hz = 0.42 * c * (1 + 0.2 * t);
    }
    let bx = 0, bz = 0;
    if (y < 0.3) {
      const slope = NECK + (COLLAR - y) * 1.9;
      bx = -smoothMax(-smoothMax(NECK, slope, 0.16), -SHOULDER, 0.3);
      bz = NECK + 0.14 * smooth(COLLAR, COLLAR - 0.5, y);
    }
    return {
      rx: smoothMax(hx, bx, 0.03),
      rz: smoothMax(hz, bz, 0.03),
      cz: -0.03 + 0.07 * smooth(-0.1, 0.25, y),
      n: 2 + 0.6 * smooth(COLLAR - 0.05, COLLAR - 0.55, y),
    };
  }

  function bustPoint(y, theta) {
    const { rx, rz, cz, n } = section(y);
    const c = Math.cos(theta), s = Math.sin(theta), e = 2 / n;
    return [rx * Math.sign(c) * Math.abs(c) ** e, y, cz + rz * Math.sign(s) * Math.abs(s) ** e];
  }

  function buildBust(count) {
    const rand = mulberry(7);
    const STEPS = 600;
    const dy = (BUST_TOP - BUST_BOTTOM) / STEPS;
    const cdf = new Float32Array(STEPS);
    let total = 0;
    for (let i = 0; i < STEPS; i++) {
      const a = section(BUST_TOP - i * dy);
      const b = section(BUST_TOP - (i + 1) * dy);
      const girth = a.rx + a.rz + b.rx + b.rz;
      const slope = Math.hypot(dy, (b.rx + b.rz - a.rx - a.rz) / 2);
      total += girth * slope;
      cdf[i] = total;
    }
    const EPS = 0.004;
    const pos = new Float32Array(count * 3);
    const nor = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const pick = rand() * total;
      let lo = 0, hi = STEPS - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (cdf[mid] < pick) lo = mid + 1; else hi = mid; }
      const y = BUST_TOP - (lo + rand()) * dy;
      const { rx, rz } = section(y);
      const big = Math.max(rx, rz) || 1;
      let theta = 0;
      for (let tries = 0; tries < 12; tries++) {
        theta = rand() * Math.PI * 2;
        const speed = Math.hypot(rx * Math.sin(theta), rz * Math.cos(theta));
        if (rand() * big <= speed) break;
      }
      const p = bustPoint(y, theta);
      const a = bustPoint(y, theta + EPS), b = bustPoint(y, theta - EPS);
      const c = bustPoint(y + EPS, theta), d = bustPoint(y - EPS, theta);
      const tu = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
      const tv = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
      let n = normalize([
        tu[1] * tv[2] - tu[2] * tv[1],
        tu[2] * tv[0] - tu[0] * tv[2],
        tu[0] * tv[1] - tu[1] * tv[0],
      ]);
      const out = p[0] * n[0] + (Math.max(0, y - 0.5) + 0.05) * n[1] + (p[2] - section(y).cz) * n[2];
      if (out < 0) n = [-n[0], -n[1], -n[2]];
      p[1] += BUST_LIFT;
      pos.set(p, i * 3);
      nor.set(n, i * 3);
    }
    return { pos, nor };
  }

  /* ───────── Shader ───────── */
  const VERT = `
attribute vec3 aPos;
attribute vec3 aNor;
attribute vec3 aSeed;
uniform vec2 uCenter;
uniform vec2 uScale;
uniform float uSize;
uniform float uTime;
uniform vec2 uBody;
uniform vec2 uHead;
uniform vec3 uPointer;
uniform float uDensity;
varying float vAlpha;
const float CAMERA = 5.0;
const float CHIN = ${BUST_LIFT.toFixed(3)};

vec3 turn(vec3 v, vec2 by) {
  float cy = cos(by.x); float sy = sin(by.x);
  float cp = cos(by.y); float sp = sin(by.y);
  vec3 a = vec3(cy * v.x + sy * v.z, v.y, -sy * v.x + cy * v.z);
  return vec3(a.x, cp * a.y - sp * a.z, sp * a.y + cp * a.z);
}

void main() {
  vec3 n0 = normalize(aNor + 0.0001);
  float hy = aPos.y - CHIN;

  vec3 drift = vec3(
    sin(uTime * (0.5 + aSeed.x) + aSeed.y * 6.283),
    cos(uTime * (0.4 + aSeed.y) + aSeed.z * 6.283),
    sin(uTime * (0.45 + aSeed.z) + aSeed.x * 6.283)
  );
  vec3 p = aPos + drift * 0.007;

  // A cabeça gira na base do pescoço; o giro some pescoço abaixo.
  float bend = smoothstep(-0.05, 0.3, hy);
  vec3 pivot = vec3(0.0, CHIN + 0.02, 0.0);
  p = turn(p - pivot, uHead * bend) + pivot;
  vec3 n = turn(n0, uHead * bend);
  p = turn(p, uBody);
  n = turn(n, uBody);

  float persp = CAMERA / (CAMERA - p.z);
  vec2 screen = p.xy * persp;

  // Ponteiro: os grãos se abrem em volta do cursor e acendem perto dele.
  vec2 away = screen - uPointer.xy;
  float near = exp(-dot(away, away) * 14.0) * uPointer.z;
  screen += normalize(away + 0.0001) * near * 0.09;

  gl_Position = vec4(uCenter + screen * uScale, 0.0, 1.0);

  // Sólido preto e brilhante: escuro de frente, claro na borda.
  vec3 toCamera = normalize(vec3(-p.xy, CAMERA - p.z));
  float facing = dot(n, toCamera);
  float rim = pow(1.0 - clamp(abs(facing), 0.0, 1.0), 2.4);
  float key = max(dot(n, normalize(vec3(-0.5, 0.8, 0.55))), 0.0);
  float bounce = max(dot(n, normalize(vec3(0.0, -0.85, 0.5))), 0.0);
  float light = 0.07 + 0.45 * key * key + 1.1 * rim + 0.7 * pow(bounce, 3.0);
  light += near * 0.45;
  light *= mix(0.1, 1.0, smoothstep(-0.2, 0.15, facing));
  // O corpo some no escuro do peito para baixo.
  light *= smoothstep(-1.0, -0.3, aPos.y);
  light *= 0.85 + 0.15 * sin(uTime * 1.3 + aSeed.x * 40.0);
  light *= uDensity;

  gl_PointSize = max(1.0, uSize * (0.8 + 0.7 * light) * persp * (0.75 + 0.5 * aSeed.y));
  vAlpha = clamp(light, 0.0, 1.0);
}`;

  const FRAG = `
precision mediump float;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.25, d) * vAlpha;
  gl_FragColor = vec4(vec3(a), a);
}`;

  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return;
  const compilar = (tipo, fonte) => {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, fonte);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vert = compilar(gl.VERTEX_SHADER, VERT);
  const frag = compilar(gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram();
  if (!vert || !frag) return;
  gl.attachShader(prog, vert);
  gl.attachShader(prog, frag);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  /* ───────── Partículas ───────── */
  const count = window.innerWidth < 640 ? 30000 : 70000;
  const alvo = buildBust(count);
  const pos = new Float32Array(count * 3);
  const vel = new Float32Array(count * 3);
  const rigidez = new Float32Array(count);
  const seed = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    rigidez[i] = 14 + Math.random() * 26;
    for (let k = 0; k < 3; k++) seed[i * 3 + k] = Math.random();
  }
  // Chegada: poeira solta que as molas montam na figura.
  // ("Reduzir movimento", ligado no iPhone do Bruno, não tira a chegada: ela acontece uma vez, quando a seção aparece)
  for (let i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * 6;

  const atributo = (nome, dados, uso) => {
    const buf = gl.createBuffer();
    const loc = gl.getAttribLocation(prog, nome);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, dados, uso);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
    return buf;
  };
  const posBuf = atributo('aPos', pos, gl.DYNAMIC_DRAW);
  atributo('aNor', alvo.nor, gl.STATIC_DRAW);
  atributo('aSeed', seed, gl.STATIC_DRAW);

  const U = (n) => gl.getUniformLocation(prog, n);
  const uCenter = U('uCenter'), uScale = U('uScale'), uSize = U('uSize'), uTime = U('uTime');
  const uBody = U('uBody'), uHead = U('uHead'), uPointer = U('uPointer'), uDensity = U('uDensity');

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  /* ───────── Quadro e ponteiro ───────── */
  const UNIDADES = 2.25; // altura da caixa da figura, em unidades
  let quadro = { w: 0, h: 0, cx: 0, cy: 0, unit: 100 };
  let dpr = 1;
  const medir = () => {
    const c = canvas.getBoundingClientRect();
    const s = slot.getBoundingClientRect();
    if (!c.width || !c.height) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(c.width * dpr));
    const h = Math.max(1, Math.round(c.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    quadro = { w: c.width, h: c.height, cx: s.left - c.left + s.width / 2, cy: s.top - c.top + s.height / 2, unit: s.height / UNIDADES };
  };
  new ResizeObserver(medir).observe(canvas);
  new ResizeObserver(medir).observe(slot);
  medir();

  const ponteiro = { x: 0, y: 0, on: false };
  secao.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    ponteiro.x = e.clientX; ponteiro.y = e.clientY; ponteiro.on = true;
  });
  secao.addEventListener('pointerleave', () => { ponteiro.on = false; });

  let tempo = 0, lookX = 0, lookY = 0, px = 0, py = 0, presenca = 0;

  const passo = (dt) => {
    const amorte = Math.exp(-dt * 7);
    for (let i = 0; i < count; i++) {
      const k = rigidez[i] * dt;
      for (let j = i * 3, fim = j + 3; j < fim; j++) {
        const v = (vel[j] + (alvo.pos[j] - pos[j]) * k) * amorte;
        vel[j] = v;
        pos[j] += v * dt;
      }
    }
    const rect = canvas.getBoundingClientRect();
    const ux = (ponteiro.x - rect.left - quadro.cx) / quadro.unit;
    const uy = -(ponteiro.y - rect.top - quadro.cy) / quadro.unit;
    presenca += ((ponteiro.on ? 1 : 0) - presenca) * Math.min(1, dt * 5);
    if (ponteiro.on) {
      const rapido = Math.min(1, dt * 12);
      px += (ux - px) * rapido;
      py += (uy - py) * rapido;
    }
    const lento = Math.min(1, dt * 3);
    // Sem cursor (celular, ou mouse fora da seção) a cabeça olha em volta sozinha, devagar.
    const alvoX = ponteiro.on ? clamp(ux / 3.5, -1, 1) : Math.sin(tempo * 0.55) * 0.5;
    const alvoY = ponteiro.on ? clamp(-uy / 3, -1, 1) : Math.sin(tempo * 0.38 + 1) * 0.22;
    lookX += (alvoX - lookX) * lento;
    lookY += (alvoY - lookY) * lento;
  };

  const desenhar = () => {
    const { w, h, cx, cy, unit } = quadro;
    if (!w) return;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uCenter, (cx / w) * 2 - 1, 1 - (cy / h) * 2);
    gl.uniform2f(uScale, (unit * 2) / w, (unit * 2) / h);
    gl.uniform1f(uSize, Math.max(1, unit * 0.0052) * dpr);
    gl.uniform1f(uDensity, clamp((unit / 150) ** 0.9, 0.16, 1));
    gl.uniform1f(uTime, tempo);
    gl.uniform2f(uHead, lookX * 0.5, lookY * 0.24);
    gl.uniform2f(uBody, lookX * 0.12 + Math.sin(tempo * 0.4) * 0.05, lookY * 0.05 + Math.sin(tempo * 0.31) * 0.02);
    gl.uniform3f(uPointer, px, py, presenca);
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
    gl.drawArrays(gl.POINTS, 0, count);
  };

  // O laço só roda com a seção na tela.
  let raf = 0, ultimo = 0;
  const tick = (agora) => {
    const dt = Math.min(0.033, (agora - ultimo) / 1000);
    ultimo = agora;
    tempo += dt;
    passo(dt);
    desenhar();
    raf = requestAnimationFrame(tick);
  };
  const ligar = () => { if (raf) return; ultimo = performance.now(); raf = requestAnimationFrame(tick); };
  const desligar = () => { cancelAnimationFrame(raf); raf = 0; };
  new IntersectionObserver(([e]) => (e.isIntersecting ? ligar() : desligar())).observe(secao);
  secao.classList.add('agente--ok');
})();
