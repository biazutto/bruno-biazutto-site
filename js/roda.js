/* Roda de projetos: cards girando num eixo 3D. Entra rápido e desacelera,
   pode ser arrastada, e a câmera se aproxima quando a página rola. */
(function () {
  const root = document.querySelector('.roda');
  if (!root) return;

  const IDLE = 14;     // graus/s em repouso
  const BURST = 760;   // graus/s na entrada
  const SETTLE = 1.15; // s para voltar quase ao repouso
  const FAIXAS = 3;
  const FANTASMAS = 2;

  const relax = (vel, dt) => {
    const idle = vel < 0 ? -IDLE : IDLE;
    return idle + (vel - idle) * Math.exp(-dt / (SETTLE / 2.3));
  };
  const blurAmount = (vel) => {
    const k = (Math.abs(vel) - IDLE * 1.5) / (BURST * 0.55);
    return k < 0 ? 0 : k > 1 ? 1 : k;
  };
  const zoomFor = (progress) => {
    const p = progress < 0 ? 0 : progress > 1 ? 1 : progress;
    const e = p * p * (3 - 2 * p);
    return { scale: 1 + e * 0.75, tilt: -58 + e * 40, lift: e * 6 };
  };

  const lista = JSON.parse(root.dataset.projetos);
  const n = lista.length;
  const angulos = lista.map((_, i) => (360 / n) * i);

  const palco = root.querySelector('.roda__palco');
  const camera = root.querySelector('.roda__camera');
  const eixo = root.querySelector('.roda__eixo');

  /* monta cada card em 3 faixas encadeadas (para curvar) + 2 fantasmas de rastro */
  const raio = (j) => (j === 0 ? '10px 0 0 10px' : j === FAIXAS - 1 ? '0 10px 10px 0' : '0');
  function montaCard(img, k, g) {
    const card = document.createElement('div');
    card.className = 'roda__card' + (g ? ' roda__fantasma' : '');
    card.dataset.k = k; card.dataset.g = g;
    let pai = card;
    for (let j = 0; j < FAIXAS; j++) {
      const faixa = document.createElement('div');
      faixa.className = 'roda__faixa';
      const frente = document.createElement('div');
      frente.className = 'roda__face';
      frente.style.backgroundImage = `url("${img.src}")`;
      frente.style.backgroundPosition = (j / (FAIXAS - 1)) * 100 + '% 0';
      frente.style.borderRadius = raio(j);
      const verso = document.createElement('div');
      verso.className = 'roda__face roda__verso';
      verso.style.backgroundImage = `url("${img.src}")`;
      verso.style.backgroundPosition = ((FAIXAS - 1 - j) / (FAIXAS - 1)) * 100 + '% 0';
      verso.style.borderRadius = raio(j);
      faixa.append(frente, verso);
      pai.appendChild(faixa);
      pai = faixa;
    }
    return card;
  }
  lista.forEach((img, k) => {
    for (let g = FANTASMAS; g >= 0; g--) eixo.appendChild(montaCard(img, k, g));
  });

  const cards = [...eixo.querySelectorAll('.roda__card')];
  const faixasDe = cards.map((el) => [...el.querySelectorAll('.roda__faixa')]);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const st = { angle: -30, vel: reduce.matches ? IDLE : BURST, drag: false, lastX: 0, lastT: 0, zoom: 0, zoomT: 0 };
  let raf = 0, last = performance.now(), visivel = true;

  const leRolagem = () => {
    const r = root.getBoundingClientRect();
    st.zoomT = r.height > 0 ? -r.top / r.height : 0;
  };
  window.addEventListener('scroll', leRolagem, { passive: true });
  leRolagem();

  function frame() {
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // com "reduzir movimento" a roda gira devagar, sem a entrada rápida
    if (!st.drag) st.vel = reduce.matches ? (st.vel < 0 ? -IDLE : IDLE) : relax(st.vel, dt);
    st.angle += st.vel * dt;
    st.zoom += (Math.max(0, Math.min(1, st.zoomT)) - st.zoom) * (reduce.matches ? 1 : Math.min(1, dt * 6));
    const z = zoomFor(st.zoom);
    camera.style.transform = `translateY(${-z.lift}vh) scale(${z.scale}) rotateX(${z.tilt}deg) rotateZ(-14deg)`;
    eixo.style.transform = `rotateY(${st.angle}deg)`;
    const blur = blurAmount(st.vel);
    // os cards curvam contra o giro, mais quanto mais rápido; os fantasmas ficam para trás
    const curva = (st.vel < 0 ? -1 : 1) * (8 + blur * 26);
    for (let c = 0; c < cards.length; c++) {
      const el = cards[c];
      const k = Number(el.dataset.k), g = Number(el.dataset.g);
      const atraso = g * (st.vel / 60) * 2.4;
      el.style.transform = `rotateY(${angulos[k] - atraso}deg)`;
      el.style.opacity = g === 0 ? '1' : String(blur * (g === 1 ? 0.3 : 0.12));
      el.style.visibility = g && blur < 0.02 ? 'hidden' : 'visible';
      faixasDe[c].forEach((s, j) => { s.style.transform = j === 0 ? 'none' : `rotateY(${-curva / FAIXAS}deg)`; });
    }
    raf = visivel ? requestAnimationFrame(frame) : 0;
  }

  palco.addEventListener('pointerdown', (e) => {
    st.drag = true; st.lastX = e.clientX; st.lastT = performance.now();
    palco.setPointerCapture(e.pointerId);
  });
  palco.addEventListener('pointermove', (e) => {
    if (!st.drag) return;
    const now = performance.now();
    const dx = e.clientX - st.lastX, dtm = Math.max(8, now - st.lastT);
    st.angle += dx * 0.35;
    st.vel = st.vel * 0.6 + ((dx * 0.35) / dtm) * 1000 * 0.4;
    st.lastX = e.clientX; st.lastT = now;
  });
  const solta = () => { st.drag = false; };
  palco.addEventListener('pointerup', solta);
  palco.addEventListener('pointercancel', solta);

  new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting;
    if (visivel && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }).observe(root);
  raf = requestAnimationFrame(frame);
})();
