/* "Vamos tirar sua ideia do papel?": um morro de gradiente sobe conforme a rolagem.
   Porte para JS puro do componente Scroll Gradient Reveal by Cycloto (https://cycloto.com).
   A tela fica presa (sticky), o fundo claro vira escuro e o texto troca junto.
   Sem WebGL, vira um fade simples. */
(() => {
  const trilho = document.querySelector('.revela');
  if (!trilho) return;
  const palco = trilho.querySelector('.revela__palco');
  const canvas = trilho.querySelector('canvas');
  const fade = trilho.querySelector('.revela__fade');
  const depois = trilho.querySelector('.revela__depois');

  // ── Ajustes ───────────────────────────────────────────────
  const CORES = ['#e2e2e0', '#e0ecff', '#a5c5f9', '#003fff', '#003fff', '#0e0e0e']; // antes, borda do morro, depois
  const ALTURA = 0.6, LARGURA = 0.25, CENTRO = 0.5, BORDA = 0.38, GRAO = 4, SUAVE = 0.12;
  const MAX = 8;

  const VERT = 'attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }';
  const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uP;
uniform vec3 uCol[${MAX}];
uniform float uCount, uAmp, uWidth, uCenter, uBand, uGrain, uTeto;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 ramp(float t){
  float seg = t * (uCount - 1.0);
  vec3 c = uCol[0];
  for (int i = 1; i < ${MAX}; i++) {
    if (float(i) < uCount) c = mix(c, uCol[i], clamp(seg - float(i - 1), 0.0, 1.0));
  }
  return c;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float p = clamp(uP, 0.0, 1.0);
  float g = clamp(p / 0.5, 0.0, 1.0);
  float grow = 1.0 - (1.0 - g) * (1.0 - g);
  float rise = pow(p * p * (3.0 - 2.0 * p), 1.35);
  float aspect = uRes.x / uRes.y;
  float w = uWidth * clamp(1.6 / aspect, 1.0, 1.9);
  float a = (uv.x - uCenter) / max(w, 0.01);
  float edge = rise * (1.0 + uBand + 0.02) + uAmp * grow * exp(-a * a);
  // acima de 0.6 o topo é comprimido até o teto, para o pico não ser cortado na emenda
  if (edge > 0.6) edge = 0.6 + (uTeto - 0.6) * (1.0 - exp(-(edge - 0.6) / (uTeto - 0.6)));
  float t = clamp((edge - uv.y) / max(uBand, 0.001), 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  vec3 col = ramp(t);
  col += (hash(gl_FragCoord.xy + fract(uP * 97.0)) - 0.5) * (uGrain / 255.0);
  gl_FragColor = vec4(col, 1.0);
}`;

  function iniciarGL() {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) return null;
    const prog = gl.createProgram();
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const sh = gl.createShader(tipo);
      gl.shaderSource(sh, fonte);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
      gl.attachShader(prog, sh);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    const u = {};
    ['uRes', 'uP', 'uCol', 'uCount', 'uAmp', 'uWidth', 'uCenter', 'uBand', 'uGrain', 'uTeto']
      .forEach((n) => { u[n] = gl.getUniformLocation(prog, n); });
    const cores = new Float32Array(MAX * 3);
    CORES.forEach((c, i) => {
      const n = parseInt(c.slice(1), 16);
      cores.set([((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255], i * 3);
    });
    gl.uniform3fv(u.uCol, cores);
    gl.uniform1f(u.uCount, CORES.length);
    gl.uniform1f(u.uAmp, ALTURA);
    gl.uniform1f(u.uWidth, LARGURA);
    gl.uniform1f(u.uCenter, CENTRO);
    gl.uniform1f(u.uBand, BORDA);
    gl.uniform1f(u.uGrain, GRAO);
    return { gl, u };
  }

  const limita = (v) => Math.min(1, Math.max(0, v));
  const suave = (a, b, v) => { const t = limita((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  let cena = iniciarGL(), atual = 0, alvo = 0, raf = 0, visivel = true;

  function semGL() {
    cena = null;
    canvas.style.display = 'none';
    fade.style.display = 'block';
  }
  if (!cena) semGL();

  function desenhar() {
    // o gradiente usa os primeiros 85% da rolagem; o resto é uma pausa para ler e clicar
    const p = limita(atual / 0.85);
    if (cena) {
      // enquanto a seção ainda está entrando, o morro é desenhado só na parte que aparece
      const topo = Math.max(0, trilho.getBoundingClientRect().top);
      const visto = Math.max(1, palco.offsetHeight - topo);
      canvas.style.height = `${visto}px`;
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const { gl, u } = cena;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(u.uRes, w, h);
      gl.uniform1f(u.uP, p);
      // teto justo enquanto a seção entra; solto quando ela gruda no topo
      gl.uniform1f(u.uTeto, 0.98 + 30 * (1 - suave(0, 220, topo)));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else {
      fade.style.opacity = p;
    }
    const entra = suave(0.78, 1, p);
    depois.style.opacity = entra;
    depois.style.transform = `translate(-50%, -50%) translateY(${(1 - entra) * 24}px)`;
    depois.style.filter = entra < 0.99 ? `blur(${(1 - entra) * 6}px)` : 'none';
    depois.style.pointerEvents = entra > 0.5 ? 'auto' : 'none';
  }

  function ler() {
    const r = trilho.getBoundingClientRect();
    // começa assim que a seção aparece por baixo, sem esperar ela grudar no topo
    alvo = limita((palco.offsetHeight - r.top) / r.height);
  }
  function quadro() {
    raf = 0;
    const k = calmo.matches ? 1 : 1 - SUAVE * 0.9;
    atual = Math.abs(alvo - atual) < 0.0005 ? alvo : atual + (alvo - atual) * k;
    desenhar();
    if (atual !== alvo) raf = requestAnimationFrame(quadro);
  }
  function mexer() {
    if (!visivel) return;
    ler();
    if (!raf) raf = requestAnimationFrame(quadro);
  }

  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) mexer(); }).observe(trilho);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); semGL(); desenhar(); });
  addEventListener('scroll', mexer, { passive: true });
  addEventListener('resize', () => { desenhar(); mexer(); });
  ler();
  atual = alvo;
  desenhar();
})();
