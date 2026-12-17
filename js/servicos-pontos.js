/* /servicos, "Sites" no celular: bolinhas embaixo do carrossel mostram quantos cards há e qual está à vista */
(() => {
  const lista = document.querySelector('.tipos__lista');
  if (!lista) return;
  const cards = [...lista.children];
  const pontos = document.createElement('div');
  pontos.className = 'tipos__pontos';
  pontos.setAttribute('aria-hidden', 'true'); // só sinalizam; quem navega é o dedo
  cards.forEach(() => pontos.appendChild(document.createElement('span')));
  lista.after(pontos);

  const marcar = () => {
    const fim = lista.scrollWidth - lista.clientWidth;
    const atual = fim > 0 ? Math.round((lista.scrollLeft / fim) * (cards.length - 1)) : 0;
    [...pontos.children].forEach((p, i) => p.classList.toggle('ativo', i === atual));
  };
  lista.addEventListener('scroll', marcar, { passive: true });
  marcar();
})();
