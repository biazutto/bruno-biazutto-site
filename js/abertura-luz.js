/* /servicos, abertura: a luz acompanha o cursor (só com mouse), igual à seção de Serviços da Home */
(() => {
  const secao = document.querySelector('.abre-svc');
  if (!secao || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const cards = [...secao.querySelectorAll('.svc')];
  let x = 0, y = 0, ativo = false, quadro = 0;

  // o carrossel anda sozinho, então os cards são relidos a cada quadro enquanto a luz está acesa
  const pintar = () => {
    const s = secao.getBoundingClientRect();
    secao.style.setProperty('--x', `${x - s.left}px`);
    secao.style.setProperty('--y', `${y - s.top}px`);
    cards.forEach((card) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${x - r.left}px`);
      card.style.setProperty('--my', `${y - r.top}px`);
    });
    quadro = ativo ? requestAnimationFrame(pintar) : 0;
  };

  secao.addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    secao.classList.add('is-luz');
    ativo = true;
    if (!quadro) quadro = requestAnimationFrame(pintar);
  });
  secao.addEventListener('pointerleave', () => { ativo = false; secao.classList.remove('is-luz'); });
})();
