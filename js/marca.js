/* Abertura de /projetos: monta os cards do leque (e a cópia que vira sombra) a partir de
   .marca__dados e inclina o leque conforme o mouse. Port em JS puro do "Wordmark Card Hero". */
(function () {
  const secao = document.querySelector('.marca');
  if (!secao) return;
  const dados = [...secao.querySelectorAll('.marca__dados li')].map((li) => li.dataset);
  const FAIXAS = 7;
  // posição de cada card: deslocamento (em larguras de card), profundidade, giro, inclinação e curva por faixa
  const POSE = [
    { x: -1.08, y: 0.1, z: -60, rz: -16, ry: 22, curva: 7 },
    { x: 0, y: -0.02, z: 0, rz: -4, ry: 4, curva: -6 },
    { x: 1.02, y: -0.16, z: 60, rz: 12, ry: -20, curva: 8 },
  ];
  const div = (cls) => { const d = document.createElement('div'); d.className = cls; return d; };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function face(c, i) {
    const f = div('marca__face');
    f.innerHTML =
      '<div class="marca__nome">' + esc(c.nome) + '</div>' +
      '<div class="marca__tipo"><b>' + esc(c.tipo) + '</b>' + esc(c.info) + '</div>' +
      '<div class="marca__regua"></div>' +
      '<div class="marca__foto"><img src="' + esc(c.foto) + '" alt="" width="420" height="420" draggable="false"></div>' +
      '<div class="marca__num">' + String(i + 1).padStart(2, '0') + ' / ' + String(dados.length).padStart(2, '0') + '</div>';
    return f;
  }

  // corrente de faixas: cada uma mostra a fatia seguinte do mesmo card, presa na anterior
  function card(c, i) {
    const p = POSE[i % POSE.length];
    const sw = 'calc(var(--cw) / ' + FAIXAS + ')';
    let dentro = null;
    for (let s = FAIXAS - 1; s >= 0; s--) {
      const faixa = div('marca__faixa');
      faixa.style.left = s === 0 ? '0' : sw;
      faixa.style.transform = 'rotateY(' + (s === 0 ? -p.curva * 1.5 : p.curva) + 'deg)';
      const recorte = div('marca__recorte');
      const f = face(c, i);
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
    dados.forEach((c, i) => {
      const p = POSE[i % POSE.length];
      const vaga = div('marca__vaga');
      vaga.style.transform = 'translate(-50%, -50%) translate3d(calc(var(--cw) * ' + p.x + '), calc(var(--cw) * ' + p.y + '), ' + p.z + 'px) rotateZ(' + p.rz + 'deg) rotateY(' + p.ry + 'deg)';
      const voo = div('marca__voo'); voo.style.setProperty('--d', (atraso + i * 0.16) + 's');
      const boia = div('marca__boia'); boia.style.setProperty('--b', (-i * 2.1) + 's');
      boia.appendChild(card(c, i));
      voo.appendChild(boia);
      vaga.appendChild(voo);
      l.appendChild(vaga);
    });
    return l;
  }

  secao.querySelector('.marca__sombras .marca__palco').appendChild(leque(0.6));
  secao.querySelector('.marca__palco--cards').appendChild(leque(0.6));

  // o mouse inclina o leque e empurra as sombras para o lado oposto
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
