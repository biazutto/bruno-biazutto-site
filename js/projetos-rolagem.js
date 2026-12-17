/* Home / Últimos Projetos: efeito curto de rolagem, sem prender a tela.
   O título sobe e aparece; o card vem deitado um pouco para trás, menor, e se endireita.
   Rolando de volta, desfaz. Com "reduzir movimento", fica parado. */
(() => {
  const secao = document.querySelector('.grade-projetos');
  const carrossel = secao && secao.querySelector('.casos--home');
  const palco = carrossel && carrossel.querySelector('.casos__palco');
  const titulo = secao && secao.querySelector('.secao__titulo');
  if (!palco || !titulo || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cabeca = [...titulo.parentElement.children].filter((el) => el !== carrossel && !el.contains(carrossel));

  const limita = (v) => Math.min(1, Math.max(0, v));
  const solta = (t) => 1 - (1 - t) ** 3;
  let pedido = 0;

  function pintar() {
    pedido = 0;
    const H = innerHeight;
    // cada parte mede a própria posição sem transformação (o pai não se mexe)
    const topoSecao = secao.getBoundingClientRect().top;
    const t = solta(limita((H - topoSecao) / (H * 0.55)));
    cabeca.forEach((el) => {
      el.style.opacity = t >= 1 ? '' : t;
      el.style.translate = t >= 1 ? '' : `0 ${(1 - t) * 40}px`;
    });
    const topoCard = carrossel.getBoundingClientRect().top;
    const c = solta(limita((H - topoCard) / (H * 0.6)));
    palco.style.opacity = c >= 1 ? '' : 0.25 + c * 0.75;
    palco.style.transformOrigin = '50% 0';
    palco.style.transform = c >= 1 ? '' : `perspective(1400px) translateY(${(1 - c) * 70}px) rotateX(${(1 - c) * 14}deg) scale(${0.9 + c * 0.1})`;
  }
  const agendar = () => { if (!pedido) pedido = requestAnimationFrame(pintar); };
  addEventListener('scroll', agendar, { passive: true });
  addEventListener('resize', agendar);
  pintar();
})();
