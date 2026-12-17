/* Seção de contato: a seção gruda na tela e o progresso da rolagem endireita (--p)
   e depois aproxima (--z) o mural de projetos — começa deitado em perspectiva sob o título,
   termina reto ocupando a tela, com as cores naturais. Rolando de volta, inverte. */
(function () {
  const secao = document.querySelector('.contato');
  const fixo = secao && secao.querySelector('.contato__fixo');
  if (!fixo) return;
  const RETO = 0.55; // até aqui o mural se endireita (--p); depois só aproxima (--z)

  let pedido = 0;
  function atualiza() {
    pedido = 0;
    const percurso = secao.offsetHeight - fixo.offsetHeight;
    const r = secao.getBoundingClientRect();
    const bruto = percurso > 0 ? -r.top / percurso : 1;
    const t = Math.min(1, Math.max(0, bruto));
    const suave = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    secao.style.setProperty('--p', suave(t / RETO).toFixed(4));
    secao.style.setProperty('--z', suave((t - RETO) / (1 - RETO)).toFixed(4));
  }
  const pede = () => { if (!pedido) pedido = requestAnimationFrame(atualiza); };
  window.addEventListener('scroll', pede, { passive: true });
  window.addEventListener('resize', pede);
  atualiza();
})();
