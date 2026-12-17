/* Tela do notebook: o site é desenhado como num desktop de 1440px e reduzido para caber.
   O iframe só carrega quando o projeto dele está em destaque e perto da tela. */
(function () {
  const LARGURA = 1440;
  const teste = document.createElement('div');
  teste.style.cssText = 'position:absolute;top:-999px;width:100px;height:100px;overflow:scroll';
  document.body.append(teste);
  const barra = Math.max(18, teste.offsetWidth - teste.clientWidth); // folga para a barra de rolagem ficar cortada para fora
  teste.remove();

  document.querySelectorAll('.note__tela').forEach((tela) => {
    const slide = tela.closest('.casos__slide');
    let quadro = null, perto = false;
    function ajusta() {
      const w = tela.clientWidth, h = tela.clientHeight;
      if (!quadro || !w) return;
      const escala = w / LARGURA;
      quadro.style.width = LARGURA + barra + 'px';
      quadro.style.height = Math.ceil(h / escala) + 'px';
      quadro.style.transform = 'scale(' + escala + ')';
    }
    function carrega() {
      if (quadro || !perto || (slide && !slide.classList.contains('ativo'))) return;
      quadro = document.createElement('iframe');
      quadro.title = tela.dataset.titulo;
      quadro.src = tela.dataset.site;
      ajusta();
      tela.append(quadro);
    }
    new ResizeObserver(ajusta).observe(tela);
    new IntersectionObserver(([e]) => { perto = e.isIntersecting; carrega(); }, { rootMargin: '300px' }).observe(tela.closest('.casos') || tela);
    if (slide) new MutationObserver(carrega).observe(slide, { attributes: true, attributeFilter: ['class'] });
  });
})();
