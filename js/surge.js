/* Home, Sobre e Serviços: na Home, a segunda seção, Últimos Projetos e Serviços; os textos e cards sobem e aparecem quando a rolagem chega neles */
(() => {
  if (!('IntersectionObserver' in window)) return;
  const alvos = document.querySelectorAll('.abre-svc__texto > *, .antes-agora > *, .tipos__titulo, .tipos__sub, .tipos__lista > li, .sis__titulo, .sis__abas, .sis .painel, .abre-sobre__texto > *, .oficios__card, .sobre-base__titulo, .sobre-base .linha-tempo li, .competencias li, .sobre-base .link-seta, .oficio__texto > *, .grade-projetos__cabeca, .casos--home .casos__palco, .casos--home .casos__tira, .secao--servicos .secao__titulo, .servicos__sub, .svcs > li');
  const olho = new IntersectionObserver((entradas) => {
    // quem entra junto na tela chega em fila, um depois do outro
    entradas.filter((e) => e.isIntersecting).forEach(({ target }, i) => {
      target.style.setProperty('--atraso', `${i * 0.12}s`);
      target.classList.add('surgiu');
      olho.unobserve(target);
      // terminada a entrada, devolve ao elemento as transições dele (ex.: a cor dos itens que abrem)
      setTimeout(() => target.classList.remove('surge', 'surgiu'), 900 + i * 120);
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  alvos.forEach((el) => { el.classList.add('surge'); olho.observe(el); });
})();
