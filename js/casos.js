/* /projetos: carrossel de cases.
   - um projeto em destaque por vez; setas e miniaturas trocam o projeto
   - "Ver case" abre o case logo abaixo do card (um aberto por vez)
   - as miniaturas andam de seis em seis; os pontos são as páginas
   - o endereço ganha #id-do-projeto quando um case é aberto, para mandar o link direto */
(function () {
  const raiz = document.querySelector('[data-carrossel]');
  if (!raiz) return;
  const slides = [...raiz.querySelectorAll('.casos__slide')];
  const minis = [...raiz.querySelectorAll('.casos__mini')];
  const trilho = raiz.querySelector('.casos__trilho');
  const pontos = raiz.querySelector('.casos__pontos');
  const POR_PAGINA = () => (window.matchMedia('(max-width: 900px)').matches ? 2 : 6);
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)');
  let atual = 0;
  let pagina = 0;
  let modoCase = false; // true enquanto a pessoa está lendo cases em sequência (só sai quando ela fecha um case)
  let ultimoUso = 0; // última vez que a pessoa mexeu no carrossel
  const marcaUso = () => { ultimoUso = Date.now(); };

  const idDe = (i) => slides[i].dataset.id;
  const casoAberto = () => raiz.querySelector('.case-painel.aberto');

  /* ---------- case aberto / fechado ---------- */
  function fechaCase(slide, mexeHash = true) {
    const botao = slide.querySelector('.caso__abrir');
    const painel = slide.querySelector('.case-painel');
    if (!botao || !painel) return;
    botao.setAttribute('aria-expanded', 'false');
    botao.querySelector('.caso__abrir-texto').textContent = 'Ver case';
    painel.classList.remove('aberto');
    painel.setAttribute('inert', '');
    if (mexeHash && location.hash) history.replaceState(null, '', location.pathname + location.search);
  }
  function abreCase(slide, rola = true) {
    const botao = slide.querySelector('.caso__abrir');
    const painel = slide.querySelector('.case-painel');
    if (!botao || !painel) return;
    botao.setAttribute('aria-expanded', 'true');
    botao.querySelector('.caso__abrir-texto').textContent = 'Fechar case';
    painel.removeAttribute('inert');
    void painel.offsetHeight; // registra o estado fechado antes de abrir, para a animação rodar
    painel.classList.add('aberto');
    history.replaceState(null, '', '#' + slide.dataset.id);
    modoCase = true;
    if (rola) slide.querySelector('.caso').scrollIntoView({ behavior: reduz.matches ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---------- miniaturas em páginas ---------- */
  function montaPontos() {
    const total = Math.ceil(minis.length / POR_PAGINA());
    pontos.innerHTML = '';
    for (let p = 0; p < total; p++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'casos__ponto';
      b.setAttribute('aria-label', 'Página ' + (p + 1) + ' de projetos');
      b.addEventListener('click', () => vaiPagina(p));
      pontos.appendChild(b);
    }
    pontos.hidden = total < 2;
  }
  // posição da tira (px deslocados para a esquerda); limite = o último card encosta na borda direita
  let x = 0;
  const maximo = () => Math.max(0, trilho.scrollWidth - trilho.parentElement.clientWidth);
  const limita = (v) => Math.max(0, Math.min(maximo(), v));
  const alvoDaPagina = (p) => limita(minis[Math.min(minis.length - 1, p * POR_PAGINA())].offsetLeft);
  function atualizaPontos() {
    // o ponto ativo é a página cujo começo está mais perto da posição atual
    const total = Math.ceil(minis.length / POR_PAGINA());
    let melhor = 0, dist = Infinity;
    for (let p = 0; p < total; p++) {
      const d = Math.abs(alvoDaPagina(p) - x);
      if (d < dist) { dist = d; melhor = p; }
    }
    pagina = melhor;
    [...pontos.children].forEach((b, i) => b.classList.toggle('ativo', i === pagina));
  }
  function poe(nx, anima) {
    x = limita(nx);
    trilho.style.transition = anima ? '' : 'none';
    trilho.style.transform = 'translateX(' + -x + 'px)';
    atualizaPontos();
  }
  function vaiPagina(p) {
    const total = Math.ceil(minis.length / POR_PAGINA());
    poe(alvoDaPagina(Math.max(0, Math.min(total - 1, p))), true);
  }

  /* ---------- puxar e arrastar a tira de miniaturas ---------- */
  let arrasto = null; // { id, x0, base, moveu }
  let engoleClique = false;
  const tira = trilho.parentElement;
  tira.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    arrasto = { id: e.pointerId, x0: e.clientX, base: x, moveu: false };
  });
  tira.addEventListener('pointermove', (e) => {
    if (!arrasto || e.pointerId !== arrasto.id) return;
    const dx = e.clientX - arrasto.x0;
    if (!arrasto.moveu && Math.abs(dx) < 6) return;
    if (!arrasto.moveu) {
      arrasto.moveu = true;
      tira.setPointerCapture(e.pointerId);
      tira.classList.add('arrastando');
    }
    // fora das pontas a tira resiste (anda um terço do que o dedo anda)
    const bruto = arrasto.base - dx;
    const fora = bruto < 0 ? bruto : bruto > maximo() ? bruto - maximo() : 0;
    x = bruto - fora * 0.66;
    trilho.style.transition = 'none';
    trilho.style.transform = 'translateX(' + -x + 'px)';
    atualizaPontos();
  });
  function soltou(e) {
    if (!arrasto || e.pointerId !== arrasto.id) return;
    const moveu = arrasto.moveu;
    arrasto = null;
    tira.classList.remove('arrastando');
    if (!moveu) return;
    engoleClique = true;
    setTimeout(() => { engoleClique = false; }, 0);
    // encaixa no card mais próximo do começo da janela
    let melhor = minis[0], dist = Infinity;
    minis.forEach((m) => { const d = Math.abs(limita(m.offsetLeft) - x); if (d < dist) { dist = d; melhor = m; } });
    poe(melhor.offsetLeft, true);
    marcaUso();
  }
  tira.addEventListener('pointerup', soltou);
  tira.addEventListener('pointercancel', soltou);
  // depois de arrastar, o clique que o navegador dispara em cima da miniatura não deve trocar de projeto
  tira.addEventListener('click', (e) => { if (engoleClique) { e.stopPropagation(); e.preventDefault(); } }, true);

  /* ---------- arrastar o card com o dedo (celular e tablet) ---------- */
  const palco = raiz.querySelector('.casos__palco');
  let puxa = null; // { id, x0, y0, slide, dx, moveu }
  let engoleToque = false;
  palco.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || !e.isPrimary || !e.target.closest('.caso--destaque')) return;
    puxa = { id: e.pointerId, x0: e.clientX, y0: e.clientY, slide: slides[atual], dx: 0, moveu: false };
    marcaUso();
  });
  palco.addEventListener('pointermove', (e) => {
    if (!puxa || e.pointerId !== puxa.id) return;
    const dx = e.clientX - puxa.x0, dy = e.clientY - puxa.y0;
    if (!puxa.moveu) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dy) > Math.abs(dx)) { puxa = null; return; } // é rolagem da página
      puxa.moveu = true;
      palco.setPointerCapture(e.pointerId);
    }
    puxa.dx = dx;
    Object.assign(puxa.slide.style, { transition: 'none', translate: `${dx}px 0`, opacity: Math.max(0.4, 1 - Math.abs(dx) / 500) });
  });
  function largou(e) {
    if (!puxa || e.pointerId !== puxa.id) return;
    const { slide, dx, moveu } = puxa;
    puxa = null;
    if (!moveu) return;
    engoleToque = true;
    setTimeout(() => { engoleToque = false; }, 50);
    marcaUso();
    // puxão curto volta ao lugar; a partir de 50px troca de projeto
    const troca = e.type === 'pointerup' && Math.abs(dx) > 50;
    Object.assign(slide.style, { transition: troca ? '' : 'translate .25s, opacity .25s', translate: '', opacity: '' });
    if (!troca) return;
    vai(atual + (dx < 0 ? 1 : -1));
    mostraCapa();
    const novo = slides[atual], lado = dx < 0 ? 'vem-direita' : 'vem-esquerda';
    novo.classList.add(lado);
    novo.addEventListener('animationend', () => novo.classList.remove(lado), { once: true });
  }
  palco.addEventListener('pointerup', largou);
  palco.addEventListener('pointercancel', largou);
  // arrastar começando em cima do botão não deve abrir o case
  palco.addEventListener('click', (e) => { if (engoleToque) { e.stopPropagation(); e.preventDefault(); } }, true);

  /* ---------- celular: depois de a pessoa trocar de projeto, a leitura recomeça pela capa ---------- */
  function mostraCapa() {
    if (!window.matchMedia('(max-width: 900px)').matches) return;
    const capa = slides[atual].querySelector('.caso__visual');
    if (!capa) return;
    const FOLGA = 82; // altura do menu fixo mais um respiro
    // mede pelo palco, que não se mexe com a animação de entrada do card
    const topo = palco.getBoundingClientRect().top;
    if (topo >= FOLGA - 2 && topo + capa.offsetHeight <= window.innerHeight) return; // a capa já está inteira na tela
    window.scrollTo({ top: window.scrollY + topo - FOLGA, behavior: reduz.matches ? 'auto' : 'smooth' });
  }

  /* ---------- trocar de projeto ---------- */
  function vai(i, { manterCase = false } = {}) {
    i = (i + slides.length) % slides.length;
    if (i === atual && slides[i].classList.contains('ativo')) return;
    // com um case aberto, o case do próximo projeto abre também (a pessoa segue lendo os cases em sequência)
    const reabre = !manterCase && modoCase;
    if (!manterCase) fechaCase(slides[atual], !reabre);
    slides[atual].classList.remove('ativo');
    minis[atual].classList.remove('ativo');
    atual = i;
    slides[atual].classList.add('ativo');
    minis[atual].classList.add('ativo');
    // só o vídeo do projeto que está na tela fica rodando
    slides.forEach((s, n) => s.querySelectorAll('video').forEach((v) => (n === atual ? v.play().catch(() => {}) : v.pause())));
    const por = POR_PAGINA();
    vaiPagina(Math.floor(atual / por));
    if (raiz.hasAttribute('data-fixo')) history.replaceState(null, '', '#' + slides[atual].dataset.id);
    if (reabre) {
      if (slides[atual].querySelector('.case-painel')) abreCase(slides[atual]);
      else if (location.hash) history.replaceState(null, '', location.pathname + location.search); // projeto sem case: limpa o endereço
    }
  }

  slides.forEach((slide, i) => {
    const ant = slide.querySelector('.casos__seta--ant');
    const prox = slide.querySelector('.casos__seta--prox');
    if (ant) ant.addEventListener('click', () => { marcaUso(); vai(atual - 1); mostraCapa(); });
    if (prox) prox.addEventListener('click', () => { marcaUso(); vai(atual + 1); mostraCapa(); });
    const botao = slide.querySelector('.caso__abrir');
    if (botao) {
      botao.addEventListener('click', () => {
        if (botao.getAttribute('aria-expanded') === 'true') { modoCase = false; fechaCase(slide); }
        else abreCase(slide);
      });
    }
    const fechar = slide.querySelector('[data-fecha]');
    if (fechar) {
      fechar.addEventListener('click', () => {
        modoCase = false;
        fechaCase(slide);
        slide.querySelector('.caso').scrollIntoView({ behavior: 'auto', block: 'start' });
        if (botao) botao.focus({ preventScroll: true });
      });
    }
  });
  minis.forEach((m, i) => m.addEventListener('click', () => { marcaUso(); vai(i); mostraCapa(); }));
  pontos.addEventListener('click', marcaUso);
  raiz.addEventListener('click', marcaUso);

  /* ---------- link direto: /projetos/#id abre esse case ---------- */
  function doHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    const i = slides.findIndex((s) => s.dataset.id === id);
    if (i < 0) return;
    vai(i, { manterCase: false });
    if (!slides[i].querySelector('.case-painel.aberto')) abreCase(slides[i]);
  }


  /* ---------- automático: passa para o próximo projeto sozinho ---------- */
  const INTERVALO = 6000;  // tempo em cada projeto
  const PAUSA = 9000;      // depois de a pessoa mexer, espera esse tempo antes de voltar
  let naTela = true, mouseEm = false;
  new IntersectionObserver(([en]) => { naTela = en.isIntersecting; }).observe(raiz);
  raiz.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') mouseEm = true; });
  raiz.addEventListener('pointerleave', () => { mouseEm = false; marcaUso(); });
  setInterval(() => {
    if (raiz.hasAttribute('data-fixo')) return; // na página de projetos quem troca é a pessoa
    if (document.hidden || !naTela || mouseEm || arrasto) return;
    if (document.activeElement?.matches('.note__tela iframe')) return; // pessoa navegando no site dentro do notebook
    if (Date.now() - ultimoUso < PAUSA) return;
    if (modoCase || raiz.querySelector('.case-painel.aberto')) return; // não troca de projeto enquanto a pessoa lê cases
    vai(atual + 1);
  }, INTERVALO);

  montaPontos();
  vaiPagina(0);
  window.addEventListener('resize', () => { montaPontos(); vaiPagina(Math.floor(atual / POR_PAGINA())); });
  doHash();
  window.addEventListener('hashchange', doHash);
})();
