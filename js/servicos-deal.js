/* Home / Serviços: os cards chegam um a um conforme a rolagem, como folhas no vento.
   Porte para JS puro da animação do componente CardDeal (React) que o Bruno mandou:
   cada card sobe do canto de baixo do seu lado, virado e curvado, cheio de luz; desenrola,
   assenta no lugar e a luz escorre quando o próximo pousa.
   Enquanto voa, o card é uma cópia em tiras; parado, volta a ser o card de verdade.
   Com "reduzir movimento", ou se a seção não couber na tela, fica tudo parado. */
(() => {
  const secao = document.querySelector('.secao--servicos');
  const palco = secao && secao.querySelector('.svcs-palco');
  if (!palco || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const grade = palco.querySelector('.svcs');
  const itens = [...grade.children];
  const n = itens.length;

  const TIRAS = 20, METADE = TIRAS / 2;
  const CURVA = 100;            // quanto o card se curva em voo, em graus
  const COMECO = 0.04;
  const VOO = (0.8 - COMECO) / (1 + (n - 1) * 0.32);
  const PASSO = VOO * 0.32;     // o próximo sai antes de o anterior pousar

  const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const suave = (t) => t * t * (3 - 2 * t);
  const cria = (classe) => { const d = document.createElement('div'); d.className = classe; return d; };

  // a face do card: normal, a mesma cheia de luz (atrás de uma máscara redonda) e o sombreado
  function face(card) {
    const f = document.createDocumentFragment();
    for (const classe of ['deal-face', 'deal-face deal-face--luz']) {
      const d = cria(classe);
      d.innerHTML = card.innerHTML;
      f.appendChild(d);
    }
    for (const classe of ['deal-sombra', 'deal-sombra deal-sombra--d', 'deal-sombra deal-sombra--e']) f.appendChild(cria(classe));
    return f;
  }

  // uma tira do card; a seguinte fica presa na borda de fora dela
  function tira(card, lado, k) {
    const a = lado > 0 ? 0.5 + k / TIRAS : 0.5 - (k + 1) / TIRAS;
    const b = 1 - a - 1 / TIRAS;
    const corte = (v) => `calc(${(v * 100).toFixed(3)}% - 1px)`;
    const t = cria('deal-tira');
    t.style.width = k === 0 ? `${100 / TIRAS}%` : '100%';
    if (lado > 0) { t.style.left = k === 0 ? '50%' : '100%'; t.style.transformOrigin = '0 50%'; }
    else { t.style.right = k === 0 ? '50%' : '100%'; t.style.transformOrigin = '100% 50%'; }
    const variavel = lado > 0 ? '--r' : '--l';
    const fator = (k === 0 ? 0.5 : 1) * (lado > 0 ? 1 : -1);
    t.style.transform = `rotateY(calc(var(${variavel}) * ${fator}deg))`;
    const recorte = cria('deal-recorte');
    recorte.style.left = `${(-a * TIRAS * 100).toFixed(3)}%`;
    recorte.style.width = `${TIRAS * 100}%`;
    recorte.style.clipPath = `inset(0 ${corte(b)} 0 ${corte(a)})`;
    recorte.appendChild(face(card));
    t.appendChild(recorte);
    if (k + 1 < METADE) {
      const resto = cria('deal-resto');
      resto.appendChild(tira(card, lado, k + 1));
      t.appendChild(resto);
    }
    return t;
  }

  const cartas = itens.map((li) => {
    const card = li.querySelector('.svc');
    const voo = cria('deal-voo');
    voo.setAttribute('aria-hidden', 'true');
    voo.append(tira(card, 1, 0), tira(card, -1, 0));
    // a luz por cima do card de verdade, enquanto escorre depois do pouso
    const luz = cria('deal-face deal-face--luz deal-resto-luz');
    luz.setAttribute('aria-hidden', 'true');
    luz.innerHTML = card.innerHTML;
    li.append(luz, voo);
    return { li, card, voo, luz, x: 0, y: 0, h: 0, lado: -1 };
  });

  let ativo = false, P = -1, W = 0, H = 0, raf = 0, antes = performance.now(), visivel = false;

  function parar() {
    ativo = false;
    secao.classList.remove('com-deal', 'pousou');
    cartas.forEach(({ li }) => { li.style.transform = ''; li.style.visibility = ''; li.classList.remove('voando'); li.style.setProperty('--fill', 0); });
  }

  function medir() {
    secao.classList.add('com-deal');
    W = palco.clientWidth;
    H = palco.clientHeight;
    // só prende a tela se o título e os cards couberem inteiros nela
    const conteudo = palco.querySelector('.container').offsetHeight;
    if (conteudo > H - 70) { parar(); return; }
    ativo = true;
    grade.style.perspective = `${Math.max(900, W * 1.1)}px`;
    const base = palco.getBoundingClientRect();
    const g = grade.getBoundingClientRect();
    cartas.forEach((c, i) => {
      c.x = g.left - base.left + c.li.offsetLeft + c.li.offsetWidth / 2 - W / 2;
      c.y = g.top - base.top + c.li.offsetTop + c.li.offsetHeight / 2 - H / 2;
      c.h = c.li.offsetHeight;
      // metade esquerda sobe do canto esquerdo; o do meio alterna
      c.lado = Math.abs(c.x) < 4 ? (i % 2 ? 1 : -1) : c.x < 0 ? -1 : 1;
    });
    P = -1;
    acorda();
  }

  function quadro(agora) {
    const dt = Math.min(0.05, Math.max(0, (agora - antes) / 1000));
    antes = agora;
    raf = 0;
    if (!ativo) return;
    const r = secao.getBoundingClientRect();
    // começa um pouco antes de a tela prender, para não sobrar rolagem vazia
    const folga = H * 0.6;
    const alvo = limita((folga - r.top) / (folga + r.height - H));
    P = P < 0 ? alvo : P + (alvo - P) * (1 - Math.exp(-dt * 7));
    if (Math.abs(alvo - P) < 0.0002) P = alvo;

    cartas.forEach((c, i) => {
      const s = c.lado;
      const corre = (P - COMECO - i * PASSO) / VOO;
      const t = limita(corre);
      const e = 1 - (1 - t) ** 1.45;
      const u = 1 - e;
      // trajeto: do canto de baixo até o lugar, em curva
      const deX = s * W * 0.2, deY = H / 2 + c.h * 0.75 + H * 0.08 - c.y;
      const x = u * u * deX + 2 * u * e * (s * W * 0.03);
      const y = u * u * deY + 2 * u * e * (H * 0.3);
      const z = Math.sin(Math.PI * t) * 140;
      const v = (1 - t) ** 1.5;
      const rx = 28 * v, ry = -s * 62 * v ** 1.3, rz = -s * 58 * v ** 1.2;
      c.li.style.transform = t >= 1 ? '' : `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
      c.li.style.visibility = t <= 0 ? 'hidden' : '';

      const dobra = CURVA * (1 - t) ** 1.2;
      const dentro = dobra / METADE, fora = (dobra * 0.08) / METADE;
      c.li.classList.toggle('voando', dobra >= 0.25);
      c.li.style.setProperty('--r', (s < 0 ? dentro : fora).toFixed(3));
      c.li.style.setProperty('--l', (s < 0 ? fora : dentro).toFixed(3));
      const frente = Math.cos((ry * Math.PI) / 180) * Math.cos((rx * Math.PI) / 180);
      c.li.style.setProperty('--sh', (0.35 * (1 - frente * frente)).toFixed(3));
      const borda = Math.min(0.32, dobra / 320).toFixed(3);
      c.li.style.setProperty('--edge-r', s < 0 ? borda : 0);
      c.li.style.setProperty('--edge-l', s < 0 ? 0 : borda);
      // a luz enche o card na subida e escorre quando o próximo pousa
      const cheio = suave(limita(t / 0.55)) * (1 - suave(limita((corre - 0.95) / 0.4)));
      c.li.style.setProperty('--fill', cheio.toFixed(3));
      c.li.classList.toggle('acesa', cheio > 0.002);
    });
    // todos pousados: tira o 3D para o texto ficar nítido
    secao.classList.toggle('pousou', cartas.every((c) => !c.li.style.transform));

    if (visivel && P !== alvo) raf = requestAnimationFrame(quadro);
  }
  function acorda() {
    if (raf || !visivel || !ativo) return;
    antes = performance.now();
    raf = requestAnimationFrame(quadro);
  }

  new IntersectionObserver(([en]) => { visivel = en.isIntersecting; acorda(); }, { rootMargin: '100px' }).observe(secao);
  addEventListener('scroll', acorda, { passive: true });
  let largura = 0, altura = 0;
  const refaz = () => {
    if (innerWidth === largura && Math.abs(innerHeight - altura) < 90) return; // barra do celular subindo/descendo
    largura = innerWidth; altura = innerHeight;
    medir();
  };
  addEventListener('resize', refaz);
  document.fonts.ready.then(() => { largura = 0; refaz(); });
  refaz();
})();
