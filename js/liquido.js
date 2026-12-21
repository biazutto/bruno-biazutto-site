/* Assinatura líquida do rodapé ("biazutto" em Clash Display).
   Portado para JS puro a partir do componente LiquidText (React) que o Bruno mandou.
   A palavra vira um campo de distância (SDF) e um shader WebGL2 junta esse campo com uma
   trilha de gotas que segue o cursor: arrastando por uma letra, puxa-se uma gota de tinta;
   ao soltar, ela volta para o traço mais próximo. Sem WebGL2 ou com "reduzir movimento",
   fica o texto normal. */
(function () {
  const alvo = document.querySelector('.rodape__assinatura');
  if (!alvo) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // ─── Ajustes ─────────────────────────────────────────────
  const TEXTO = 'biazutto';
  const FAMILIA = '"Clash Display", sans-serif';
  const PESO = 600;
  const TRACKING = -0.045;     // em fração do tamanho da fonte (igual ao CSS)
  const PREENCHE = 0.985;      // quanto da largura a palavra ocupa
  const COR = '#F5F5F7';       // tinta
  const BRILHO = '#FFFFFF';    // reflexo
  const ACENTO = '#003fff';    // leve tom lavanda onde a tinta é puxada
  const VISCOSIDADE = 0.55;    // 0 = rala, 1 = grossa e lenta
  const TRILHA = 8;            // gotas da trilha (2 a 10)
  const AUTOPLAY = true;       // uma gota passeia sozinha quando ninguém mexe
  const MAX_TRAIL = 10;

  // ─── Suporte ─────────────────────────────────────────────
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return;

  const scratch = document.createElement('canvas').getContext('2d');

  function cor(txt) {
    scratch.fillStyle = '#000';
    scratch.fillStyle = txt;
    const v = String(scratch.fillStyle);
    const n = parseInt(v.slice(1, 7), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  function fonte(ctx, px) {
    ctx.font = `${PESO} ${px}px ${FAMILIA}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${TRACKING * px}px`;
  }

  // ─── Layout: a palavra ocupa a largura toda ───────────────
  function calculaLayout(width) {
    if (width < 8) return null;
    // mede o contorno real das letras (a largura tipográfica, com o espaçamento negativo,
    // é menor que o desenho e cortava o "o" final)
    scratch.textAlign = 'left';
    fonte(scratch, 100);
    const m100 = scratch.measureText(TEXTO);
    const tinta100 = Math.max(1, (m100.actualBoundingBoxLeft || 0) + (m100.actualBoundingBoxRight || m100.width));
    const fontSize = Math.max(14, (width * PREENCHE * 100) / tinta100);
    fonte(scratch, fontSize);
    const m = scratch.measureText(TEXTO);
    const esq = m.actualBoundingBoxLeft || 0, dir = m.actualBoundingBoxRight || m.width;
    const asc = m.actualBoundingBoxAscent || fontSize * 0.72;
    const desc = m.actualBoundingBoxDescent || 0;
    // espaço acima das letras para as gotas puxadas
    const height = Math.round(asc + desc + fontSize * 0.34);
    const baseline = height - desc - fontSize * 0.04;
    return {
      width, height, fontSize, baseline,
      tracking: TRACKING * fontSize,
      textWidth: esq + dir,
      originX: (width - (esq + dir)) / 2 + esq,
      inkTop: baseline - asc,
      inkBottom: baseline + desc,
    };
  }

  // ─── Campo de distância (estilo TinySDF) ──────────────────
  const INF = 1e20;
  function edt1d(grid, offset, stride, length, f, v, z) {
    v[0] = 0; z[0] = -INF; z[1] = INF; f[0] = grid[offset];
    for (let q = 1, k = 0, s = 0; q < length; q++) {
      f[q] = grid[offset + q * stride];
      const q2 = q * q;
      do { const r = v[k]; s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    for (let q = 0, k = 0; q < length; q++) {
      while (z[k + 1] < q) k++;
      const r = v[k], qr = q - r;
      grid[offset + q * stride] = f[r] + qr * qr;
    }
  }
  function edt(grid, w, h, f, v, z) {
    for (let x = 0; x < w; x++) edt1d(grid, x, w, h, f, v, z);
    for (let y = 0; y < h; y++) edt1d(grid, y * w, 1, w, f, v, z);
  }
  function boxBlur(src, dst, len, lines, r, step, stride) {
    const span = 2 * r + 1;
    for (let line = 0; line < lines; line++) {
      const base = line * stride;
      let acc = 0;
      for (let k = -r; k <= r; k++) acc += src[base + Math.min(len - 1, Math.max(0, k)) * step];
      for (let i = 0; i < len; i++) {
        dst[base + i * step] = acc / span;
        const out = Math.max(0, i - r), inn = Math.min(len - 1, i + r + 1);
        acc += src[base + inn * step] - src[base + out * step];
      }
    }
  }
  function montaCampo(lay) {
    const scale = Math.min(1.25, 1800 / lay.width);
    const w = Math.max(2, Math.round(lay.width * scale));
    const h = Math.max(2, Math.round(lay.height * scale));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.scale(scale, scale);
    fonte(ctx, lay.fontSize);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#fff';
    ctx.fillText(TEXTO, lay.originX, lay.baseline);
    const img = ctx.getImageData(0, 0, w, h).data;
    const n = w * h;
    const outer = new Float64Array(n), inner = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const a = img[i * 4 + 3] / 255;
      if (a >= 1) { outer[i] = 0; inner[i] = INF; }
      else if (a <= 0) { outer[i] = INF; inner[i] = 0; }
      else { const d = 0.5 - a; outer[i] = d > 0 ? d * d : 0; inner[i] = d < 0 ? d * d : 0; }
    }
    const len = Math.max(w, h);
    const f = new Float64Array(len), v = new Uint32Array(len), z = new Float64Array(len + 1);
    edt(outer, w, h, f, v, z);
    edt(inner, w, h, f, v, z);
    const data = new Float32Array(n);
    for (let i = 0; i < n; i++) data[i] = (Math.sqrt(outer[i]) - Math.sqrt(inner[i])) / scale;
    // cópia suavizada: arredonda as cristas para a superfície sombrear como gota, não como chanfro
    const soft = Float32Array.from(data), tmp = new Float32Array(n);
    const radius = Math.max(1, Math.round(lay.fontSize * 0.035 * scale));
    for (let p = 0; p < 3; p++) { boxBlur(soft, tmp, w, h, radius, 1, w); boxBlur(tmp, soft, h, w, radius, w, 1); }
    const packed = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { packed[i * 2] = data[i]; packed[i * 2 + 1] = soft[i]; }
    return { data, packed, w, h, scale };
  }
  function amostra(field, x, y) {
    const fx = Math.min(field.w - 1, Math.max(0, Math.round(x * field.scale)));
    const fy = Math.min(field.h - 1, Math.max(0, Math.round(y * field.scale)));
    return field.data[fy * field.w + fx];
  }
  // leva um ponto para dentro da letra, seguindo o gradiente do campo
  function maisPertoDentro(field, x, y, inset) {
    let px = x, py = y;
    for (let i = 0; i < 10; i++) {
      const d = amostra(field, px, py) + inset;
      if (Math.abs(d) < 0.5) break;
      const e = 1.5;
      const gx = (amostra(field, px + e, py) - amostra(field, px - e, py)) / (2 * e);
      const gy = (amostra(field, px, py + e) - amostra(field, px, py - e)) / (2 * e);
      const gl2 = Math.hypot(gx, gy) || 1;
      px -= (gx / gl2) * d; py -= (gy / gl2) * d;
    }
    return [px, py];
  }

  // ─── Shaders ─────────────────────────────────────────────
  const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;
  const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uSdf;
uniform vec2 uSize;
uniform float uDpr;
uniform float uCanvasH;
uniform vec4 uBlob[${MAX_TRAIL}];
uniform vec2 uWarp[${MAX_TRAIL}];
uniform int uCount;
uniform float uSigma;
uniform float uBevel;
uniform vec3 uInk;
uniform vec3 uHi;
uniform vec4 uAccent;
uniform float uSpec;
uniform float uShade;
out vec4 outColor;
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float glyph(vec2 p, float soft) { vec2 t = texture(uSdf, p / uSize).rg; return mix(t.r, t.g, soft); }
float field(vec2 p, float soft, out float g0) {
  vec2 warp = vec2(0.0); float wsum = 0.0;
  for (int i = 0; i < ${MAX_TRAIL}; i++) {
    if (i >= uCount) break;
    vec2 d = p - uBlob[i].xy;
    float g = exp(-dot(d, d) / (uSigma * uSigma));
    warp += uWarp[i] * g; wsum += g;
  }
  warp /= max(1.0, wsum);
  float f = glyph(p - warp, soft);
  g0 = f;
  for (int i = 0; i < ${MAX_TRAIL}; i++) {
    if (i >= uCount) break;
    float r = uBlob[i].z;
    if (r < 0.05) continue;
    float b = length(p - uBlob[i].xy) - r;
    f = smin(f, b, r * 1.45);
  }
  return f;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uCanvasH - gl_FragCoord.y) / uDpr;
  float g0;
  float f = field(p, 0.0, g0);
  float fw = max(fwidth(f), 1e-4);
  float alpha = clamp(0.5 - f / fw, 0.0, 1.0);
  if (alpha <= 0.0) { outColor = vec4(0.0); return; }
  float e = 1.0; float tmp;
  vec2 grad = vec2(
    field(p + vec2(e, 0.0), 1.0, tmp) - field(p - vec2(e, 0.0), 1.0, tmp),
    field(p + vec2(0.0, e), 1.0, tmp) - field(p - vec2(0.0, e), 1.0, tmp)
  ) / (2.0 * e);
  float fs = field(p, 1.0, tmp);
  float gl = length(grad);
  vec2 n2 = gl > 1e-4 ? grad / gl : vec2(0.0);
  float s = 1.0 - clamp(-min(fs, f + 0.5) / uBevel, 0.0, 1.0);
  s = pow(s, 1.6);
  vec3 N = normalize(vec3(n2 * s, sqrt(max(0.0, 1.0 - s * s))));
  vec3 L = normalize(vec3(-0.45, -0.7, 0.62));
  float diff = clamp(dot(N, L), 0.0, 1.0);
  vec3 H = normalize(L + vec3(0.000, 0.384, 1.000));
  float spec = pow(max(dot(N, H), 0.0), 48.0);
  vec3 col = uInk * mix(1.0 - uShade, 1.0, diff);
  float pulled = clamp((g0 - f) / (uBevel * 1.4), 0.0, 1.0);
  col = mix(col, uAccent.rgb, pulled * uAccent.a);
  col += uHi * spec * uSpec;
  outColor = vec4(col * alpha, alpha);
}`;

  function compila(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { console.warn('Assinatura líquida:', gl.getShaderInfoLog(sh)); return null; }
    return sh;
  }
  const vs = compila(gl.VERTEX_SHADER, VERT), fs = compila(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs);
  gl.bindAttribLocation(prog, 0, 'aPos');
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const u = {};
  ['uSdf', 'uSize', 'uDpr', 'uCanvasH', 'uBlob', 'uWarp', 'uCount', 'uSigma', 'uBevel', 'uInk', 'uHi', 'uAccent', 'uSpec', 'uShade']
    .forEach((n) => { u[n] = gl.getUniformLocation(prog, n); });

  const tinta = cor(COR), brilho = cor(BRILHO), acento = cor(ACENTO);

  // ─── Simulação da trilha ──────────────────────────────────
  const sim = {
    n: TRILHA, x: new Float32Array(MAX_TRAIL), y: new Float32Array(MAX_TRAIL),
    vx: new Float32Array(MAX_TRAIL), vy: new Float32Array(MAX_TRAIL),
    mass: 0, massV: 0, load: 0.5, mode: 'idle', tx: 0, ty: 0, homeX: 0, homeY: 0,
    releaseT: 0, idleBlend: 1, clock: 0, seeded: false, anchorX: 0, anchorY: 0, tether: 0,
  };

  function pontoLivre(lay, t) {
    const cx = lay.width / 2, capH = lay.inkBottom - lay.inkTop, ax = lay.textWidth * 0.44;
    const y = lay.inkTop + capH * (0.04 + 0.2 * Math.sin(t * 0.53 + 1.1) + 0.08 * Math.sin(t * 1.27));
    return [cx + ax * Math.sin(t * 0.21), y];
  }

  function passo(dt, lay, field) {
    const n = Math.max(2, Math.min(MAX_TRAIL, TRILHA));
    sim.n = n;
    const visc = VISCOSIDADE;
    if (!sim.seeded) {
      const [ix, iy] = pontoLivre(lay, sim.clock);
      for (let i = 0; i < MAX_TRAIL; i++) { sim.x[i] = ix; sim.y[i] = iy; }
      sim.seeded = true;
    }
    let massTarget = 0, gx = sim.tx, gy = sim.ty;
    if (sim.mode === 'pointer') massTarget = 1;
    else if (sim.mode === 'release') {
      sim.releaseT += dt; gx = sim.homeX; gy = sim.homeY;
      if (sim.releaseT > 2.2 && AUTOPLAY) { sim.mode = 'idle'; sim.idleBlend = 0; }
    }
    if (sim.mode === 'idle') {
      if (!AUTOPLAY) { gx = sim.homeX; gy = sim.homeY; }
      else {
        sim.clock += dt;
        sim.idleBlend = Math.min(1, sim.idleBlend + dt / 2.4);
        const b = sim.idleBlend * sim.idleBlend * (3 - 2 * sim.idleBlend);
        const [ix, iy] = pontoLivre(lay, sim.clock);
        gx = sim.homeX + (ix - sim.homeX) * b;
        gy = sim.homeY + (iy - sim.homeY) * b;
        massTarget = 0.55 * b;
      }
    }
    const k = 330 - 270 * visc, c = 2 * 0.62 * Math.sqrt(k);
    const kf = k * 1.25, cf = 2 * 0.48 * Math.sqrt(kf);
    const km = 70, cm = 2 * 0.3 * Math.sqrt(km);

    // tensão superficial: a gota que sai da letra fica presa a ela pelo "pescoço" até estourar
    const headD = amostra(field, sim.x[0], sim.y[0]);
    if (sim.mode === 'pointer' || (sim.mode === 'idle' && AUTOPLAY)) {
      if (headD < 0) {
        sim.tether = Math.min(1, sim.tether + dt * 8);
        const [ax, ay] = maisPertoDentro(field, sim.x[0], sim.y[0], lay.fontSize * 0.04);
        sim.anchorX = ax; sim.anchorY = ay;
      } else if (sim.tether > 0) {
        const stretch = Math.hypot(sim.x[0] - sim.anchorX, sim.y[0] - sim.anchorY);
        if (stretch > lay.fontSize * (0.42 + 0.4 * visc)) sim.tether = 0;
      }
    } else sim.tether = Math.max(0, sim.tether - dt * 3);

    const steps = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / steps;
    for (let s = 0; s < steps; s++) {
      for (let i = 0; i < n; i++) {
        const tx = i === 0 ? gx : sim.x[i - 1], ty = i === 0 ? gy : sim.y[i - 1];
        const kk = i === 0 ? k : kf, cc = i === 0 ? c : cf;
        let fx = (tx - sim.x[i]) * kk, fy = (ty - sim.y[i]) * kk;
        if (i > 0 && sim.tether > 0) {
          const w = sim.tether * Math.pow(i / (n - 1), 1.3) * 1.6;
          fx += (sim.anchorX - sim.x[i]) * kk * w;
          fy += (sim.anchorY - sim.y[i]) * kk * w;
        }
        sim.vx[i] += (fx - sim.vx[i] * cc) * h;
        sim.vy[i] += (fy - sim.vy[i] * cc) * h;
        sim.x[i] += sim.vx[i] * h;
        sim.y[i] += sim.vy[i] * h;
      }
      sim.massV += ((massTarget - sim.mass) * km - sim.massV * cm) * h;
      sim.mass += sim.massV * h;
    }
    for (let i = n; i < MAX_TRAIL; i++) { sim.x[i] = sim.x[n - 1]; sim.y[i] = sim.y[n - 1]; sim.vx[i] = 0; sim.vy[i] = 0; }
    const dentro = amostra(field, sim.x[0], sim.y[0]) < lay.fontSize * 0.02;
    sim.load = dentro ? Math.min(1, sim.load + dt * 5) : Math.max(0.4, sim.load - dt * 0.35);
  }

  // ─── Desenho ─────────────────────────────────────────────
  let lay = null, campo = null, dpr = 1;
  const blob = new Float32Array(MAX_TRAIL * 4), warp = new Float32Array(MAX_TRAIL * 2);

  function desenha() {
    if (!lay || gl.isContextLost()) return;
    const R = lay.fontSize * 0.13, n = sim.n, visc = VISCOSIDADE;
    const maxWarp = lay.fontSize * 0.05, warpTime = 0.028 - visc * 0.01, mass = Math.max(0, sim.mass);
    for (let i = 0; i < MAX_TRAIL; i++) {
      const taper = i === 0 ? 1 : 0.62 - 0.34 * (1 - 0.6 * sim.tether) * ((i - 1) / Math.max(1, n - 2));
      blob[i * 4] = sim.x[i];
      blob[i * 4 + 1] = sim.y[i];
      blob[i * 4 + 2] = i < n ? R * mass * (0.45 + 0.55 * sim.load) * taper : 0;
      blob[i * 4 + 3] = 0;
      let wx = sim.vx[i] * warpTime * Math.min(1, mass * 1.4), wy = sim.vy[i] * warpTime * Math.min(1, mass * 1.4);
      const wl = Math.hypot(wx, wy);
      if (wl > maxWarp) { wx *= maxWarp / wl; wy *= maxWarp / wl; }
      warp[i * 2] = wx; warp[i * 2 + 1] = wy;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(u.uSdf, 0);
    gl.uniform2f(u.uSize, lay.width, lay.height);
    gl.uniform1f(u.uDpr, dpr);
    gl.uniform1f(u.uCanvasH, canvas.height);
    gl.uniform4fv(u.uBlob, blob);
    gl.uniform2fv(u.uWarp, warp);
    gl.uniform1i(u.uCount, n);
    gl.uniform1f(u.uSigma, R * 1.8);
    gl.uniform1f(u.uBevel, Math.max(2, lay.fontSize * 0.085));
    gl.uniform3f(u.uInk, tinta[0], tinta[1], tinta[2]);
    gl.uniform3f(u.uHi, brilho[0], brilho[1], brilho[2]);
    gl.uniform4f(u.uAccent, acento[0], acento[1], acento[2], 0.35);
    gl.uniform1f(u.uSpec, 0.55);
    gl.uniform1f(u.uShade, 0.32);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // ─── Medidas (refeitas ao redimensionar) ───────────────────
  function mede() {
    const width = Math.round(alvo.clientWidth);
    const novo = calculaLayout(width);
    if (!novo) return;
    if (lay && lay.width === novo.width) return;
    lay = novo;
    campo = montaCampo(lay);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(lay.width * dpr);
    canvas.height = Math.round(lay.height * dpr);
    canvas.style.width = lay.width + 'px';
    canvas.style.height = lay.height + 'px';
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, campo.w, campo.h, 0, gl.RG, gl.FLOAT, campo.packed);
    const [hx, hy] = maisPertoDentro(campo, lay.width / 2, (lay.inkTop + lay.inkBottom) / 2, lay.fontSize * 0.03);
    sim.homeX = hx; sim.homeY = hy;
    desenha();
  }

  // ─── Laço (só enquanto aparece na tela) ────────────────────
  let rodando = false, visivel = false, ultimo = 0;
  function quadro(t) {
    if (!visivel || document.hidden) { rodando = false; return; }
    const dt = Math.min(0.05, ultimo ? (t - ultimo) / 1000 : 1 / 60);
    ultimo = t;
    if (lay && campo) { passo(dt, lay, campo); desenha(); }
    requestAnimationFrame(quadro);
  }
  function liga() { if (!rodando && visivel && !document.hidden) { rodando = true; ultimo = 0; requestAnimationFrame(quadro); } }

  // ─── Cursor ──────────────────────────────────────────────
  function local(e) {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) * (lay.width / r.width), (e.clientY - r.top) * (lay.height / r.height)];
  }
  function move(e) {
    if (!lay) return;
    const [x, y] = local(e);
    sim.mode = 'pointer';
    const m = lay.fontSize * 0.1;
    sim.tx = Math.min(lay.width - m, Math.max(m, x));
    sim.ty = Math.min(lay.height - m, Math.max(m, y));
  }
  function solta() {
    if (sim.mode !== 'pointer' || !campo) return;
    const [hx, hy] = maisPertoDentro(campo, sim.x[0], sim.y[0], lay.fontSize * 0.03);
    sim.homeX = hx; sim.homeY = hy;
    sim.mode = 'release'; sim.releaseT = 0;
  }

  // ─── Monta ───────────────────────────────────────────────
  document.fonts.load(`${PESO} 100px ${FAMILIA}`, TEXTO).then(iniciar, iniciar);
  function iniciar() {
    canvas.setAttribute('aria-hidden', 'true');
    canvas.className = 'rodape__liquido';
    alvo.appendChild(canvas);
    alvo.classList.add('liquido');
    mede();
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerdown', move);
    canvas.addEventListener('pointerleave', solta);
    canvas.addEventListener('pointercancel', solta);
    canvas.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') solta(); });
    let espera = 0;
    window.addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(mede, 150); });
    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; liga(); }).observe(alvo);
    document.addEventListener('visibilitychange', liga);
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
  }
})();
