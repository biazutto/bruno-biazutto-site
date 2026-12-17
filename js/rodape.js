/* Rodapé: entrada animada (arco cresce do canto, colunas e letras sobem)
   e, no desktop, as letras de "biazutto" se levantam perto do cursor. */
(function () {
  const cartao = document.querySelector('.rodape__cartao');
  if (!cartao || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // esconde sem transição (senão as letras já desceriam animadas ao carregar a página)
  cartao.classList.add('sem-transicao', 'anima');
  void cartao.offsetWidth;
  cartao.classList.remove('sem-transicao');
  const obs = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    cartao.classList.add('visivel');
    setTimeout(() => cartao.classList.add('pronto'), 2200);
    obs.disconnect();
  }, { threshold: 0.25 });
  obs.observe(cartao);

  // letras reagem ao cursor (só com mouse)
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const assinatura = cartao.querySelector('.rodape__assinatura');
  const letras = [...assinatura.querySelectorAll('span')];
  const RAIO = 260;     // alcance do cursor, em px
  const ALTURA = 0.14;  // quanto a letra mais próxima sobe, em fração do tamanho da fonte
  let pedido = 0, x = 0, y = 0;

  function atualiza() {
    pedido = 0;
    const r = assinatura.getBoundingClientRect();
    const perto = y > r.top - 120 && y < r.bottom + 60;
    const fonte = parseFloat(getComputedStyle(assinatura).fontSize);
    letras.forEach((l) => {
      const b = l.getBoundingClientRect();
      const d = Math.abs(x - (b.left + b.width / 2));
      const f = perto ? Math.max(0, 1 - d / RAIO) : 0;
      l.style.translate = f ? `0 ${-(f * f) * ALTURA * fonte}px` : '';
    });
  }
  cartao.addEventListener('mousemove', (e) => {
    // com a assinatura líquida ativa, quem reage ao cursor é ela
    if (!cartao.classList.contains('pronto') || assinatura.classList.contains('liquido')) return;
    x = e.clientX; y = e.clientY;
    if (!pedido) pedido = requestAnimationFrame(atualiza);
  });
  cartao.addEventListener('mouseleave', () => letras.forEach((l) => { l.style.translate = ''; }));
})();
