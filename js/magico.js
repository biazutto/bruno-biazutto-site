/* Título "Vamos tirar sua ideia do papel?" feito de partículas que flutuam e brilham;
   com o mouse em cima, elas voltam para o lugar e o texto se forma.
   Porte para JS puro do componente MagicTextReveal (React) que o Bruno mandou.
   Em tela de toque: as partículas se juntam sozinhas depois de um instante e um toque alterna.
   Com "reduzir movimento", fica só o texto. */
(() => {
  const caixa = document.querySelector('.revela__magico');
  if (!caixa) return;
  const titulo = caixa.querySelector('.revela__titulo');
  const depois = caixa.closest('.revela__depois');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { caixa.classList.add('texto'); return; }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) { caixa.classList.add('texto'); return; }
  caixa.prepend(canvas);
  const temEspaco = 'letterSpacing' in ctx;
  if (!temEspaco) caixa.classList.add('sem-ls');

  const toque = matchMedia('(hover: none)').matches;
  let particulas = [], hover = false, raf = 0, visivel = false, antes = performance.now(), dpr = 1, cssW = 0, cssH = 0;
  let manual = false, juntou = false, vistoDesde = 0;

  function montar() {
    const cs = getComputedStyle(titulo);
    const fs = parseFloat(cs.fontSize);
    const pad = Math.max(fs * 0.5, 24);
    dpr = Math.min(2, devicePixelRatio || 1) * 1.25;
    const linhas = [...titulo.childNodes].map((no) => ({
      texto: (no.textContent || '').trim(),
      cor: no.nodeType === 1 ? 'rgba(245, 245, 247,0.5)' : '#ffffff',
    })).filter((l) => l.texto);
    const r0 = titulo.getBoundingClientRect();
    cssW = Math.ceil(r0.width + pad * 2);
    cssH = Math.ceil(r0.height + pad * 2);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;

    // linha de base de cada linha do título, medida no próprio texto, para as partículas caírem em cima das letras
    const bases = [titulo.firstChild, titulo.querySelector('span')].map((alvo) => {
      const sonda = document.createElement('span');
      sonda.style.cssText = 'display:inline-block;width:0;height:0';
      if (alvo && alvo.nodeType === 3) titulo.insertBefore(sonda, alvo); else if (alvo) alvo.prepend(sonda);
      const y = sonda.getBoundingClientRect().bottom - r0.top + pad;
      sonda.remove();
      return y;
    });

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = `${cs.fontWeight} ${fs * dpr}px ${cs.fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    if (temEspaco) ctx.letterSpacing = `${-0.03 * fs * dpr}px`;
    linhas.forEach((l, i) => {
      ctx.fillStyle = l.cor;
      ctx.fillText(l.texto, canvas.width / 2, bases[i] * dpr);
    });
    const dados = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const passo = Math.max(2, Math.round(2 * dpr));
    const espalha = Math.max(canvas.width, canvas.height) * 0.04;
    particulas = [];
    for (let y = 0; y < canvas.height; y += passo) {
      for (let x = 0; x < canvas.width; x += passo) {
        const i = (y * canvas.width + x) * 4, a = dados[i + 3];
        if (a < 8) continue;
        const alfa = a / 255, ang = Math.random() * Math.PI * 2, d = Math.random() * espalha;
        particulas.push({
          x: x + Math.cos(ang) * d, y: y + Math.sin(ang) * d, ox: x, oy: y,
          rgb: `${dados[i]},${dados[i + 1]},${dados[i + 2]}`, alfa, op: alfa * 0.3,
          alvo: Math.random() * alfa * 0.5, brilho: Math.random() * 2 + 1,
          vel: Math.random() * 2 + 1, ang: Math.random() * Math.PI * 2,
        });
      }
    }
  }

  const RAIO = () => 14 * dpr, VEL = 0.5, VOLTA = 3, FUGA = 13, RUIDO = 0.6, CAOS = 1.3;
  function quadro(agora) {
    raf = 0;
    const dt = Math.min(0.05, (agora - antes) / 1000);
    antes = agora;
    const alvoHover = manual || (toque ? juntou : hover);
    const raio = RAIO(), t = agora * 0.001;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of particulas) {
      if (alvoHover) {
        const dx = p.ox - p.x, dy = p.oy - p.y, d = Math.hypot(dx, dy);
        if (d > 0.1) { p.x += (dx / d) * VOLTA * dt * 60 * (dpr / 2); p.y += (dy / d) * VOLTA * dt * 60 * (dpr / 2); }
        else { p.x = p.ox; p.y = p.oy; }
        p.op = Math.max(0, p.op - FUGA * dt);
      } else {
        p.ang += dt * p.vel * (1 + Math.random() * CAOS);
        const unico = p.vel * 2000;
        const nx = (Math.sin(t * p.vel + p.ang) * 1.2 + Math.sin((t + unico) * 0.5) * 0.8 + (Math.random() - 0.5) * CAOS) * RUIDO;
        const ny = (Math.cos(t * p.vel + p.ang * 1.5) * 0.6 + Math.cos((t + unico) * 0.5) * 0.4 + (Math.random() - 0.5) * CAOS) * RUIDO;
        const dx = p.ox + raio * nx - p.x, dy = p.oy + raio * ny - p.y;
        const esc = Math.min(1, Math.hypot(dx, dy) / (raio * 1.5));
        p.x += dx * 5 * VEL * dt + (Math.random() - 0.5) * VEL * esc * dpr;
        p.y += dy * 5 * VEL * dt + (Math.random() - 0.5) * VEL * esc * dpr;
        const fora = Math.hypot(p.x - p.ox, p.y - p.oy);
        if (fora > raio) {
          const ang = Math.atan2(p.y - p.oy, p.x - p.ox), volta = (fora - raio) * 0.1;
          p.x -= Math.cos(ang) * volta;
          p.y -= Math.sin(ang) * volta;
        }
        const dif = p.alvo - p.op;
        p.op += dif * p.brilho * dt * 3;
        if (Math.abs(dif) < 0.01) { p.alvo = Math.random() < 0.5 ? Math.random() * 0.1 * p.alfa : p.alfa * 3; p.brilho = Math.random() * 3 + 1; }
      }
      if (p.op <= 0.01) continue;
      ctx.fillStyle = `rgba(${p.rgb},${Math.min(1, p.op).toFixed(2)})`;
      ctx.fillRect(p.x, p.y, 1.5 * dpr, 1.5 * dpr);
    }
    caixa.classList.toggle('texto', alvoHover);
    if (toque && !juntou && visivel) {
      // em tela de toque: junta sozinho depois de o bloco aparecer por inteiro
      if (parseFloat(getComputedStyle(depois).opacity) > 0.95) { vistoDesde = vistoDesde || agora; if (agora - vistoDesde > 2200) juntou = true; }
      else vistoDesde = 0;
    }
    if (visivel) raf = requestAnimationFrame(quadro);
  }
  const acorda = () => { if (!raf && visivel && particulas.length) { antes = performance.now(); raf = requestAnimationFrame(quadro); } };

  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; acorda(); }, { rootMargin: '50px' }).observe(caixa);
  caixa.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
  caixa.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hover = false; });
  // toque: alterna entre texto formado e partículas
  caixa.addEventListener('click', (e) => {
    if (!toque) return;
    e.preventDefault();
    juntou = !juntou;
    vistoDesde = juntou ? 0 : Infinity;
  });

  let larg = 0;
  const refaz = () => {
    if (innerWidth === larg) return;
    larg = innerWidth;
    montar();
    acorda();
  };
  addEventListener('resize', refaz);
  document.fonts.ready.then(() => { larg = 0; refaz(); });
})();
