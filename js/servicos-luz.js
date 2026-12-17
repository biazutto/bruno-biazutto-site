/* Home / Servicos: a luz acompanha o cursor (so com mouse) */
(() => {
  const secao = document.querySelector('.secao--servicos');
  if (!secao || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const cards = [...secao.querySelectorAll('.svc')];
  const palco = secao.querySelector('.svcs-palco') || secao;
  let x = 0, y = 0, pedido = 0;

  const pintar = () => {
    pedido = 0;
    const s = palco.getBoundingClientRect();
    palco.style.setProperty('--x', `${x - s.left}px`);
    palco.style.setProperty('--y', `${y - s.top}px`);
    cards.forEach((card) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${x - r.left}px`);
      card.style.setProperty('--my', `${y - r.top}px`);
    });
  };
  const agendar = () => { if (!pedido) pedido = requestAnimationFrame(pintar); };

  secao.addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    secao.classList.add('is-luz');
    agendar();
  });
  secao.addEventListener('pointerleave', () => secao.classList.remove('is-luz'));
  addEventListener('scroll', () => { if (secao.classList.contains('is-luz')) agendar(); }, { passive: true });
})();
