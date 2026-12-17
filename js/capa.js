/* /projetos: a capa de cada case vira um carrossel com as telas do projeto (setas, pontos, arrastar e automático) */
(function () {
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.case-painel').forEach((painel) => {
    const capa = painel.querySelector('.case-painel__capa');
    if (!capa) return;
    const vistas = new Set();
    const imgs = [];
    [capa.querySelector('img'), ...painel.querySelectorAll('.telas img')].forEach((im) => {
      if (!im) return;
      const chave = im.getAttribute('src').split('?')[0];
      if (vistas.has(chave)) return;
      vistas.add(chave);
      imgs.push(im);
    });
    if (imgs.length < 2) return;

    const trilho = document.createElement('div');
    trilho.className = 'capa__trilho';
    imgs.forEach((im) => {
      const li = document.createElement('div');
      li.className = 'capa__slide';
      const c = im.cloneNode(true);
      c.loading = 'lazy'; c.draggable = false;
      li.appendChild(c);
      trilho.appendChild(li);
    });
    capa.innerHTML = '';
    capa.classList.add('capa--carrossel');
    capa.appendChild(trilho);

    const pontos = document.createElement('div');
    pontos.className = 'capa__pontos';
    const mk = (cls, rot, d) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'capa__seta ' + cls; b.setAttribute('aria-label', rot);
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
      return b;
    };
    const ant = mk('capa__seta--ant', 'Tela anterior', 'M15 6l-6 6 6 6');
    const prox = mk('capa__seta--prox', 'Próxima tela', 'M9 6l6 6-6 6');
    capa.append(ant, prox, pontos);

    let i = 0, ultimo = 0, dentro = false, arr = null;
    const bolas = imgs.map((_, n) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'capa__ponto'; b.setAttribute('aria-label', 'Tela ' + (n + 1));
      b.addEventListener('click', () => { ultimo = Date.now(); vai(n); });
      pontos.appendChild(b);
      return b;
    });
    function vai(n, anima = true) {
      i = (n + imgs.length) % imgs.length;
      trilho.style.transition = anima ? '' : 'none';
      trilho.style.transform = 'translateX(' + (-i * 100) + '%)';
      bolas.forEach((b, k) => b.classList.toggle('ativo', k === i));
    }
    ant.addEventListener('click', () => { ultimo = Date.now(); vai(i - 1); });
    prox.addEventListener('click', () => { ultimo = Date.now(); vai(i + 1); });

    capa.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      arr = { id: e.pointerId, x0: e.clientX, dx: 0, moveu: false };
    });
    capa.addEventListener('pointermove', (e) => {
      if (!arr || e.pointerId !== arr.id) return;
      arr.dx = e.clientX - arr.x0;
      if (!arr.moveu && Math.abs(arr.dx) < 6) return;
      if (!arr.moveu) { arr.moveu = true; capa.setPointerCapture(e.pointerId); capa.classList.add('arrastando'); }
      trilho.style.transition = 'none';
      trilho.style.transform = 'translateX(calc(' + (-i * 100) + '% + ' + arr.dx + 'px))';
    });
    const solta = (e) => {
      if (!arr || e.pointerId !== arr.id) return;
      const { dx, moveu } = arr; arr = null;
      capa.classList.remove('arrastando');
      if (!moveu) return;
      ultimo = Date.now();
      const lim = capa.clientWidth * 0.15;
      vai(dx < -lim ? i + 1 : dx > lim ? i - 1 : i);
    };
    capa.addEventListener('pointerup', solta);
    capa.addEventListener('pointercancel', solta);

    capa.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') dentro = true; });
    capa.addEventListener('pointerleave', () => { dentro = false; ultimo = Date.now(); });
    setInterval(() => {
      if (document.hidden || dentro || arr || reduz.matches) return;
      if (!painel.classList.contains('aberto')) return;
      if (Date.now() - ultimo < 6000) return;
      const r = capa.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      vai(i + 1);
    }, 5000);
    vai(0, false);
  });
})();
