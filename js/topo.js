/* Menu: abre e fecha no celular; no topo da página fica nas pontas e, ao rolar, recolhe para o centro */
(function () {
  const topo = document.querySelector('.topo'), botao = document.querySelector('.menu-botao');
  if (!topo || !botao) return;
  const fecha = () => { topo.classList.remove('aberto'); botao.setAttribute('aria-expanded', 'false'); botao.setAttribute('aria-label', 'Abrir menu'); };
  botao.addEventListener('click', () => {
    const aberto = topo.classList.toggle('aberto');
    botao.setAttribute('aria-expanded', String(aberto));
    botao.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
  });
  document.querySelectorAll('.menu a').forEach((a) => a.addEventListener('click', fecha));
  const rolagem = () => topo.classList.toggle('rolado', window.scrollY > 24);
  window.addEventListener('scroll', rolagem, { passive: true });
  rolagem();
})();

/* "Fale comigo" (menu e fim da página): a onda de cor acompanha o mouse */
document.querySelectorAll('.menu__cta').forEach((botao) => {
  const onda = document.createElement('span');
  onda.className = 'cta__onda';
  onda.setAttribute('aria-hidden', 'true');
  botao.append(onda);
  const leva = (x, y) => {
    const lado = Math.max(botao.offsetWidth, botao.offsetHeight) * 2.2;
    Object.assign(onda.style, { width: `${lado}px`, height: `${lado}px`, left: `${x}px`, top: `${y}px` });
  };
  const noMouse = (e) => { const r = botao.getBoundingClientRect(); leva(e.clientX - r.left - botao.clientLeft, e.clientY - r.top - botao.clientTop); };
  botao.addEventListener('pointerenter', (e) => { noMouse(e); botao.classList.add('cheio'); });
  botao.addEventListener('pointermove', noMouse);
  botao.addEventListener('pointerleave', (e) => { noMouse(e); botao.classList.remove('cheio'); });
  // pelo teclado, a onda nasce no meio
  botao.addEventListener('focus', () => { if (botao.matches(':focus-visible')) { leva(botao.clientWidth / 2, botao.clientHeight / 2); botao.classList.add('cheio'); } });
  botao.addEventListener('blur', () => botao.classList.remove('cheio'));
});
