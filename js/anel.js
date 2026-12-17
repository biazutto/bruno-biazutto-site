/* Anel 3D de cards curvos em volta da foto. Versão em JavaScript puro do OrbitRing.tsx.
   Cada card é fatiado em tiras verticais presas num cilindro, por isso ele "curva". */
(function () {
  const raiz = document.querySelector('.orh');
  if (!raiz) return;
  const palco = raiz.querySelector('.orh-stage'), giro = raiz.querySelector('.orh-spin'), orbe = giro.parentNode;

  /* ajustes (em pixels do palco de 920 × 1040) */
  const PALCO_L = 920;
  const RAIO = 370;          // raio do anel
  const VOLTA = 46;          // segundos por volta

  const C = (angle, arc, y, height, title, text) => ({ kind: 'card', angle, arc, y, height, title, text });
  const V = (angle, arc, y, height, kind) => ({ kind: kind || 'glass', angle, arc, y, height });
  const PAINEIS = [
    C(-18.1, 38, -38, 94, 'Indústria', 'Processos em escala'),
    C(-4.9, 38, 114, 84, 'Produto e tecnologia', 'SaaS e ERP'),
    C(47.3, 39, 49, 83, 'Produtora musical', 'Criação e conteúdo'),
    V(-41.5, 29.6, 97, 99),
    V(44.3, 29, 176, 84),
    C(-103.8, 36, -34, 100, 'Design', 'UI/UX e marca'),
    V(112.6, 20.8, -25, 99, 'dark'),
    V(-105.2, 21, 102, 81),
    V(-127.3, 16, 81, 86),
    C(115.5, 36, 134, 80, 'Marketing', 'Do produto ao público'),
    C(150, 34, -34, 100, 'Estratégia', 'Posicionamento'),
    V(178, 26, 78, 93),
    V(-150, 22, -28, 110),
    V(-175, 18, 168, 56)
  ];

  const ICONE = '<svg viewBox="0 0 12 12"><path d="M6 1.3C3.2 1.3 1.2 3.1 1.2 5.4c0 1.2.6 2.3 1.6 3l-.4 2 2.1-1.1c.5.1 1 .2 1.5.2 2.8 0 4.8-1.8 4.8-4.1S8.8 1.3 6 1.3z" fill="#fff"/></svg>';
  const rad = Math.PI / 180;

  function miolo(p, W) {
    const tam = 'width:' + W + 'px;height:' + p.height + 'px';
    if (p.kind !== 'card') return '<div class="pn ' + p.kind + '" style="' + tam + '"></div>';
    return '<div class="pn glass" style="' + tam + '"><div class="ct"><i>' + ICONE + '</i>' +
      '<b style="top:' + (p.height / 2 - 23) + 'px">' + p.title + '</b>' +
      '<small style="top:' + (p.height / 2 + 4) + 'px">' + p.text + '</small></div></div>';
  }

  const caminho = document.createElement('div');
  const s = RAIO + 3;
  caminho.className = 'orh-path';
  caminho.style.cssText = 'width:' + 2 * s + 'px;height:' + 2 * s + 'px;left:' + -s + 'px;top:' + -s + 'px;transform:translateY(-58px) rotateX(90deg)';
  orbe.insertBefore(caminho, giro);

  const cards = PAINEIS.map((p) => {
    const n = Math.ceil(p.arc / 3.4), d = p.arc / n;
    const W = RAIO * p.arc * rad, fatia = W / n;
    const corda = 2 * RAIO * Math.sin((d * rad) / 2) + 1.2;
    const dentro = miolo(p, W.toFixed(1));
    const el = document.createElement('div');
    el.className = 'orh-pnl' + (p.kind === 'card' ? '' : ' vazio');
    let html = '';
    for (let i = 0; i < n; i++) {
      const a = p.angle - p.arc / 2 + d * (i + 0.5);
      html += '<div class="st" style="width:' + corda.toFixed(2) + 'px;height:' + p.height + 'px;left:' + (-corda / 2).toFixed(2) +
        'px;top:' + (p.y - p.height / 2) + 'px;transform:rotateY(' + a.toFixed(3) + 'deg) translateZ(' +
        (RAIO * Math.cos((d * rad) / 2)).toFixed(2) + 'px)"><div style="position:absolute;top:0;left:' +
        (-(i * fatia) - (corda - fatia) / 2).toFixed(2) + 'px">' + dentro + '</div></div>';
    }
    el.innerHTML = html;
    giro.appendChild(el);
    return { el, phi: p.angle, atras: null };
  });

  function posiciona(a) {
    giro.style.transform = 'rotateY(' + a.toFixed(2) + 'deg)';
    cards.forEach((c) => {
      const atras = Math.cos((c.phi + a) * rad) < 0.02;
      if (atras !== c.atras) { c.atras = atras; c.el.classList.toggle('bk', atras); }
    });
  }

  new ResizeObserver(([e]) => raiz.style.setProperty('--orh-s', e.contentRect.width / PALCO_L)).observe(raiz);
  posiciona(0);

  // "Reduzir movimento" (ligado no iPhone do Bruno) não trava o anel: a volta é lenta e suave, então ele segue girando
  const parado = /[?&]still/.test(location.search);
  if (parado) { raiz.classList.add('still', 'viva'); return; }

  // entra quando aparece na tela e só gira enquanto está visível
  let quadro = 0, antes = 0, angulo = 0;
  function passo(agora) {
    if (antes) angulo = (angulo + ((agora - antes) / 1000) * (360 / VOLTA)) % 360;
    antes = agora;
    posiciona(angulo);
    quadro = requestAnimationFrame(passo);
  }
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      raiz.classList.add('viva');
      if (!quadro) { antes = 0; quadro = requestAnimationFrame(passo); }
    } else if (quadro) { cancelAnimationFrame(quadro); quadro = 0; }
  }).observe(raiz);
})();
