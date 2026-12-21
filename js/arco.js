/* Miniaturas de "Últimos Projetos" como uma tira sem fim em WebGL.
   Porte para JS puro da animação do componente ArcGallery (React) que o Bruno mandou:
   com velocidade, a imagem que passa pelo meio cresce, as outras recuam, as cores se separam
   e as fotos deslizam dentro da moldura; parado, tudo volta ao plano.
   A tira anda ao arrastar, ao rolar a página e quando o projeto em destaque troca.
   Sem WebGL2, ficam as miniaturas normais. */
(() => {
  const raiz = document.querySelector('.casos--home');
  const tira = raiz && raiz.querySelector('.casos__tira');
  if (!tira) return;
  const minis = [...tira.querySelectorAll('.casos__mini')];
  const fotos = minis.map((m) => m.querySelector('img'));
  if (!fotos.length || fotos.some((f) => !f)) return;

  const caixa = document.createElement('div');
  caixa.className = 'casos__arco';
  caixa.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  caixa.appendChild(canvas);
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: true });
  if (!gl) return;

  const VERT = `#version 300 es
in vec2 aPos;
uniform vec2 uView, uCenter, uSize;
uniform float uBend, uDist, uReveal;
out vec2 vUv;
out float vBack;
void main() {
  vec2 p = uCenter + aPos * uSize + vec2(0.0, (1.0 - uReveal) * uSize.y * 0.22);
  float nx = p.x / (uView.x * 0.5);
  float g = exp(-pow(nx / 0.5, 2.0));
  float z = uBend * uDist * (0.2 * g - 0.1);
  float s = uDist / (uDist - z);
  gl_Position = vec4(p.x * s / (uView.x * 0.5), -p.y * s / (uView.y * 0.5), 0.0, 1.0);
  vUv = aPos + 0.5;
  vBack = clamp(-z / (uDist * 0.2), 0.0, 1.0);
}`;
  const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uPhoto;
uniform vec2 uSize;
uniform float uPhotoAspect, uPar, uSplit, uReveal, uAtivo;
in vec2 vUv;
in float vBack;
out vec4 o;
vec2 photoUv(vec2 local) {
  float rect = uSize.x / uSize.y;
  vec2 fit = rect > uPhotoAspect ? vec2(1.0, uPhotoAspect / rect) : vec2(rect / uPhotoAspect, 1.0);
  fit /= 1.12;
  return (local - 0.5) * fit + 0.5 + vec2(uPar * (1.0 - fit.x) * 0.5, 0.0);
}
void main() {
  float edge = 1.0 - uReveal * 1.12;
  float shown = smoothstep(edge - 0.06, edge + 0.06, vUv.y);
  if (shown <= 0.0) discard;
  vec2 split = vec2(uSplit, 0.0);
  float raio = 12.0;
  vec2 hs = uSize * 0.5;
  vec2 q = abs(vUv * uSize - hs) - hs + raio;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - raio;
  float dentro = 1.0 - smoothstep(-0.75, 0.75, d);
  vec2 puv = photoUv(vUv);
  vec3 cor = vec3(texture(uPhoto, puv + split * 1.4).r, texture(uPhoto, puv).g, texture(uPhoto, puv - split * 1.4).b);
  cor *= mix(0.62, 1.0, uAtivo);
  // contorno: lilás no projeto em destaque, quase invisível nos outros
  float aro = smoothstep(-2.4, -1.0, d);
  cor = mix(cor, mix(vec3(0.235, 0.239, 0.243), vec3(0.000, 0.247, 1.000), uAtivo), aro);
  cor *= 1.0 - vBack * 0.3;
  o = vec4(cor, 1.0) * dentro * shown;
}`;

  const shader = (tipo, fonte) => {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, fonte);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

  // uma malha fina, para a imagem curvar sem quinas
  const SX = 48, SY = 6, verts = [], idx = [];
  for (let j = 0; j <= SY; j++) for (let i = 0; i <= SX; i++) verts.push(i / SX - 0.5, j / SY - 0.5);
  for (let j = 0; j < SY; j++) {
    for (let i = 0; i < SX; i++) {
      const a = j * (SX + 1) + i;
      idx.push(a, a + 1, a + SX + 1, a + 1, a + SX + 2, a + SX + 1);
    }
  }
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  const U = {};
  ['uView', 'uCenter', 'uSize', 'uBend', 'uDist', 'uReveal', 'uPhoto', 'uPhotoAspect', 'uPar', 'uSplit', 'uAtivo']
    .forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });

  tira.after(caixa);
  raiz.classList.add('tem-arco');

  const n = minis.length;
  const texturas = minis.map(() => gl.createTexture());
  const proporcao = minis.map(() => 16 / 9);
  function sobe(i) {
    const img = fotos[i];
    if (!img.complete || !img.naturalWidth) return;
    proporcao[i] = img.naturalWidth / img.naturalHeight;
    gl.bindTexture(gl.TEXTURE_2D, texturas[i]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  // como no anel da foto: "Reduzir movimento" (ligado no iPhone do Bruno) não desliga a animação da tira
  const calmo = false;
  const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  let W = 0, H = 0, w = 0, h = 0, espaco = 18;
  let raf = 0, rodando = false, visivel = false, antes = performance.now(), nasceu = 0;
  const pos = { x: 0, v: 0 };      // posição da tira, em miniaturas, numa mola macia
  const curva = { x: 0, v: 0 };
  const arrasto = { alvo: 0, vel: 0, preso: false, x: 0, t: 0, v: 0, andou: 0, id: -1 };
  let desenhadas = [];
  const ativo = () => Math.max(0, minis.findIndex((m) => m.classList.contains('ativo')));

  function medir() {
    W = caixa.clientWidth;
    const fone = W < 640;
    w = fone ? Math.min(W * 0.62, 300) : limita(W * 0.19, 200, 320);
    h = w * 0.68;  // um pouco mais alto que 16:9
    espaco = fone ? 12 : 18;
    H = Math.round(h * 1.26);
    caixa.style.height = `${H}px`;
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  }

  function quadro(agora) {
    const dt = Math.min(0.05, Math.max(0, (agora - antes) / 1000));
    antes = agora;
    const passo = w + espaco;
    if (!arrasto.preso) {
      arrasto.alvo += arrasto.vel * dt;
      arrasto.vel *= Math.exp(-dt * 2.2);
    }
    const fatias = Math.ceil(dt / 0.008);
    for (let q = 0; q < fatias; q++) {
      const t = dt / fatias;
      pos.v += (34 * (arrasto.alvo - pos.x) - 2 * Math.sqrt(34) * 0.95 * pos.v) * t;
      pos.x += pos.v * t;
      // a curva segue a velocidade: incha enquanto anda e assenta quando para
      const meta = calmo ? 0 : Math.min(1.4, Math.abs(pos.v) * 0.55);
      curva.v += (28 * (meta - curva.x) - 2 * Math.sqrt(28) * 0.8 * curva.v) * t;
      curva.x += curva.v * t;
    }

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(prog);
    gl.bindVertexArray(vao);
    gl.uniform2f(U.uView, W, H);
    gl.uniform2f(U.uSize, w, h);
    gl.uniform1f(U.uBend, curva.x);
    gl.uniform1f(U.uDist, Math.max(900, W * 1.1));
    gl.uniform1f(U.uSplit, calmo ? 0 : limita(pos.v * 0.0022, -0.008, 0.008));
    gl.uniform1i(U.uPhoto, 0);
    const desde = calmo ? 99 : (performance.now() - nasceu) / 1000;
    const base = Math.floor(pos.x), alcance = Math.ceil((W / 2 + w) / passo) + 1, atual = ativo();
    desenhadas = [];
    for (let k = base - alcance; k <= base + alcance; k++) {
      const i = ((k % n) + n) % n;
      const x = (k - pos.x) * passo;
      if (Math.abs(x) > W / 2 + w) continue;
      // entrada: uma depois da outra, da esquerda para a direita
      const t = limita((desde - 0.15 - ((x + W / 2) / W) * 0.45) / 1.1);
      const entra = 1 - (1 - t) ** 3;
      if (entra <= 0) continue;
      gl.uniform1f(U.uReveal, entra);
      gl.uniform1f(U.uPar, calmo ? 0 : limita(x / (W * 0.5), -1.4, 1.4));
      gl.uniform1f(U.uPhotoAspect, proporcao[i]);
      gl.uniform1f(U.uAtivo, i === atual ? 1 : 0);
      gl.uniform2f(U.uCenter, x, 0);
      gl.bindTexture(gl.TEXTURE_2D, texturas[i]);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      desenhadas.push({ x, i, k });
    }

    const andando = desde < 2 || Math.abs(arrasto.alvo - pos.x) > 1e-4 || Math.abs(pos.v) > 1e-3
      || curva.x > 1e-3 || Math.abs(curva.v) > 1e-3 || arrasto.preso || Math.abs(arrasto.vel) > 1e-3;
    if (visivel && andando) raf = requestAnimationFrame(quadro);
    else rodando = false;
  }
  function acorda() {
    if (rodando || !visivel) return;
    rodando = true;
    antes = performance.now();
    raf = requestAnimationFrame(quadro);
  }

  // leva a miniatura i para o meio pelo caminho mais curto
  function centraliza(i) {
    const perto = Math.round(arrasto.alvo);
    let d = (((i - perto) % n) + n) % n;
    if (d > n / 2) d -= n;
    arrasto.alvo = perto + d;
    arrasto.vel = 0;
    acorda();
  }
  let ultimo = ativo();
  new MutationObserver(() => {
    const i = ativo();
    if (i !== ultimo) { ultimo = i; centraliza(i); }
  }).observe(tira, { subtree: true, attributes: true, attributeFilter: ['class'] });
  arrasto.alvo = pos.x = ultimo;

  new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting;
    if (visivel && !nasceu) nasceu = performance.now();
    acorda();
  }).observe(caixa);
  fotos.forEach((img, i) => {
    img.loading = 'eager';
    img.addEventListener('load', () => { sobe(i); acorda(); });
    sobe(i);
  });
  new ResizeObserver(() => { medir(); acorda(); }).observe(tira.parentElement);
  medir();

  // rolar a página também empurra a tira (sem prender a rolagem)
  let rolagem = scrollY;
  addEventListener('scroll', () => {
    const d = scrollY - rolagem;
    rolagem = scrollY;
    if (!visivel || calmo || Math.abs(d) > 400) return;
    arrasto.alvo += (d / (w + espaco)) * 0.45;
    acorda();
  }, { passive: true });

  // arrastar e soltar com impulso
  caixa.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    Object.assign(arrasto, { preso: true, id: e.pointerId, x: e.clientX, t: performance.now(), v: 0, vel: 0, andou: 0 });
    acorda();
  });
  caixa.addEventListener('pointermove', (e) => {
    if (!arrasto.preso || e.pointerId !== arrasto.id) return;
    const agora = performance.now(), dx = e.clientX - arrasto.x, passo = w + espaco;
    arrasto.andou += Math.abs(dx);
    if (arrasto.andou > 6 && !caixa.hasPointerCapture(e.pointerId)) caixa.setPointerCapture(e.pointerId);
    arrasto.alvo -= dx / passo;
    arrasto.v += (-dx / passo / Math.max(0.008, (agora - arrasto.t) / 1000) - arrasto.v) * 0.35;
    arrasto.x = e.clientX;
    arrasto.t = agora;
  });
  const solta = (e) => {
    if (!arrasto.preso || e.pointerId !== arrasto.id) return;
    arrasto.preso = false;
    arrasto.vel = limita(arrasto.v, -6, 6);
    acorda();
  };
  caixa.addEventListener('pointerup', solta);
  caixa.addEventListener('pointercancel', solta);
  // roda/trackpad na horizontal move a tira; a vertical continua rolando a página
  caixa.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    arrasto.alvo += (e.deltaX / (w + espaco)) * 0.9;
    acorda();
  }, { passive: false });

  // clique numa miniatura troca o projeto em destaque
  const sob = (e) => {
    const b = caixa.getBoundingClientRect();
    const x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2;
    return Math.abs(y) < h / 2 ? desenhadas.find((d) => Math.abs(x - d.x) < w / 2) : null;
  };
  caixa.addEventListener('pointermove', (e) => { caixa.style.cursor = arrasto.preso && arrasto.andou > 6 ? 'grabbing' : sob(e) ? 'pointer' : 'grab'; });
  caixa.addEventListener('click', (e) => {
    if (arrasto.andou > 6) return;
    const d = sob(e);
    if (!d) return;
    arrasto.alvo = d.k;
    arrasto.vel = 0;
    ultimo = d.i;
    minis[d.i].click();
    acorda();
  });
})();
