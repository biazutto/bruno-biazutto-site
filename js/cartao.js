/* Abertura de /servicos: um único cartão de crédito curvado (corrente de faixas, como o leque de /projetos),
   com a frase dentro. Gera também a cópia que vira sombra e inclina o cartão conforme o mouse. */
(function () {
  const secao = document.querySelector('.marca--cartao');
  if (!secao) return;
  const frase = secao.dataset.frase || '';
  const FAIXAS = 1; // vidro não combina com faixas emendadas: cartão inteiro, sem curvatura
  const P = { x: 0, y: 0, z: 0, rz: -5, ry: -10, curva: 0 };
  const div = (cls) => { const d = document.createElement('div'); d.className = cls; return d; };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const CONTATOLESS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M8.5 8.5a5 5 0 0 1 0 7"/><path d="M12 6a8.5 8.5 0 0 1 0 12"/><path d="M15.5 3.5a12 12 0 0 1 0 17"/></svg>';

  function face() {
    const f = div('marca__face cartao__face');
    f.innerHTML =
      '<div class="cartao__topo"><span>Serviços</span></div>' +
      '<p class="cartao__frase">' + esc(frase) + '</p>' +
      '<div class="cartao__pe">Sites • Sistemas</div>' +
      '<div class="cartao__brilho" aria-hidden="true"></div>';
    return f;
  }

  function cartao() {
    const sw = 'calc(var(--cw) / ' + FAIXAS + ')';
    let dentro = null;
    for (let s = FAIXAS - 1; s >= 0; s--) {
      const faixa = div('marca__faixa');
      faixa.style.left = s === 0 ? '0' : sw;
      faixa.style.transform = 'rotateY(' + (s === 0 ? -P.curva * 1.5 : P.curva) + 'deg)';
      const recorte = div('marca__recorte');
      const f = face();
      f.style.left = 'calc(' + sw + ' * ' + -s + ')';
      recorte.appendChild(f);
      faixa.appendChild(recorte);
      if (dentro) faixa.appendChild(dentro);
      dentro = faixa;
    }
    return dentro;
  }

  function leque(atraso) {
    const l = div('marca__leque');
    const vaga = div('marca__vaga');
    vaga.style.transform = 'translate(-50%, -50%) rotateZ(' + P.rz + 'deg) rotateY(' + P.ry + 'deg)';
    const voo = div('marca__voo'); voo.style.setProperty('--d', atraso + 's');
    const boia = div('marca__boia');
    boia.appendChild(cartao());
    voo.appendChild(boia);
    // depois da entrada, a animação de opacidade sai: ela isolava o fundo e o desfoque do vidro não enxergava as letras
    voo.addEventListener('animationend', () => { voo.style.animation = 'none'; });
    vaga.appendChild(voo);
    l.appendChild(vaga);
    return l;
  }

  secao.querySelector('.marca__sombras .marca__palco').appendChild(leque(0.6));
  secao.querySelector('.marca__palco--cards').appendChild(leque(0.6));

  /* VIDRO: o desfoque nativo (backdrop-filter) falha com o cartão em 3D, então a camada abaixo mostra uma cópia
     borrada da palavra, recortada exatamente na forma do cartão (os cantos são lidos a cada quadro). */
  const palavra = secao.querySelector('.marca__palavra');
  const vidro = div('marca__vidro');
  const copia = div('marca__palavra marca__palavra--copia');
  copia.setAttribute('aria-hidden', 'true');
  copia.appendChild(palavra.querySelector('svg').cloneNode(true));
  vidro.appendChild(copia);
  secao.insertBefore(vidro, secao.querySelector('.marca__sombras'));
  const faceReal = secao.querySelector('.marca__palco--cards .cartao__face');
  // pontos ao longo do contorno do cartão, com os cantos arredondados (raio = 6% da largura, igual ao CSS)
  const R = 0.06, PASSOS = [0, 22.5, 45, 67.5, 90].map((g) => g * Math.PI / 180);
  const pos = (px, py) => [px, py]; // [left, top] já em calc()
  const contorno = [];
  PASSOS.forEach((t) => { contorno.push(['calc(var(--cw) * ' + (R * (1 - Math.cos(t))).toFixed(4) + ')', 'calc(var(--cw) * ' + (R * (1 - Math.sin(t))).toFixed(4) + ')']); }); // canto sup. esquerdo
  PASSOS.slice().reverse().forEach((t) => { contorno.push(['calc(100% - var(--cw) * ' + (R * (1 - Math.cos(t))).toFixed(4) + ')', 'calc(var(--cw) * ' + (R * (1 - Math.sin(t))).toFixed(4) + ')']); }); // sup. direito
  PASSOS.forEach((t) => { contorno.push(['calc(100% - var(--cw) * ' + (R * (1 - Math.cos(t))).toFixed(4) + ')', 'calc(100% - var(--cw) * ' + (R * (1 - Math.sin(t))).toFixed(4) + ')']); }); // inf. direito
  PASSOS.slice().reverse().forEach((t) => { contorno.push(['calc(var(--cw) * ' + (R * (1 - Math.cos(t))).toFixed(4) + ')', 'calc(100% - var(--cw) * ' + (R * (1 - Math.sin(t))).toFixed(4) + ')']); }); // inf. esquerdo
  const sondas = contorno.map(([l, t]) => {
    const d = div('cartao__sonda');
    d.style.left = l; d.style.top = t;
    faceReal.appendChild(d);
    return d;
  });
  let pronto = false;
  const recorta = () => {
    const R = secao.getBoundingClientRect();
    const pts = sondas.map((d) => { const r = d.getBoundingClientRect(); return ((r.left + r.right) / 2 - R.left).toFixed(1) + 'px ' + ((r.top + r.bottom) / 2 - R.top).toFixed(1) + 'px'; });
    vidro.style.clipPath = 'polygon(' + pts.join(',') + ')';
  };
  let vivo = true;
  const quadro = () => { if (vivo && pronto) recorta(); requestAnimationFrame(quadro); };
  new IntersectionObserver(([e]) => { vivo = e.isIntersecting; }).observe(secao);
  setTimeout(() => { pronto = true; recorta(); vidro.classList.add('pronto'); }, 2300);
  requestAnimationFrame(quadro);
  window.addEventListener('resize', () => { if (pronto) recorta(); });

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let tx = 0, ty = 0, x = 0, y = 0, raf = 0, visivel = true;
  const passo = () => {
    raf = 0;
    x += (tx - x) * 0.06; y += (ty - y) * 0.06;
    secao.style.setProperty('--px', x.toFixed(4));
    secao.style.setProperty('--py', y.toFixed(4));
    if (visivel && (Math.abs(tx - x) > 0.0005 || Math.abs(ty - y) > 0.0005)) raf = requestAnimationFrame(passo);
  };
  const liga = () => { if (!raf && visivel) raf = requestAnimationFrame(passo); };
  secao.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = secao.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    liga();
  });
  secao.addEventListener('pointerleave', () => { tx = 0; ty = 0; liga(); });
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) liga(); }).observe(secao);
})();
