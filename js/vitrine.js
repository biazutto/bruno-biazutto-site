/* Vitrine de projetos da Home: a seção gruda na tela e, conforme a rolagem da página,
   os projetos passam em tela cheia (com parallax na imagem) e a minivitrine do centro acompanha.
   Usa a rolagem normal da página (não prende a roda do mouse). */
(function () {
  const secao = document.querySelector('.vitrine');
  if (!secao) return;
  const fixo = secao.querySelector('.vitrine__fixo');
  const fundos = [...secao.querySelectorAll('.vitrine__fundo')];
  const imagens = [...secao.querySelectorAll('.minivitrine__imagem')];
  const infos = [...secao.querySelectorAll('.minivitrine__info')];
  const caixaImagens = secao.querySelector('.minivitrine__imagens');
  const caixaInfos = secao.querySelector('.minivitrine__infos');
  const n = fundos.length;
  secao.style.setProperty('--n', n);

  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)');
  const SUAVE = 0.09;      // quanto a posição corre atrás da rolagem (0–1)
  const PARALLAX = 0.2;    // quanto a imagem anda mais devagar que o quadro

  let atual = 0, alvo = 0, rodando = false, visivel = false;

  // alvo = quantos projetos já passaram (0 até n-1), a partir da rolagem da página
  function calculaAlvo() {
    const r = secao.getBoundingClientRect();
    const percurso = secao.offsetHeight - fixo.offsetHeight;
    const p = percurso > 0 ? Math.min(Math.max(-r.top / percurso, 0), 1) : 0;
    alvo = p * (n - 1);
  }

  function posiciona() {
    const H = fixo.offsetHeight;
    // altura da área da imagem e da área de texto (iguais no desktop; diferentes no card em pé do mobile)
    const mH = caixaImagens.offsetHeight;
    const iH = caixaInfos.offsetHeight;
    const par = reduz.matches ? 0 : PARALLAX;
    fundos.forEach((el, i) => {
      const y = (i - atual) * H;
      el.style.transform = `translate3d(0, ${y}px, 0)`;
      el.firstElementChild.style.transform = `translate3d(0, ${-y * par}px, 0) scale(1.15)`;
    });
    imagens.forEach((el, i) => {
      const y = (i - atual) * mH;
      el.style.transform = `translate3d(0, ${y}px, 0)`; // capa inteira, sem zoom/parallax
    });
    infos.forEach((el, i) => { el.style.transform = `translate3d(0, ${(i - atual) * iH}px, 0)`; });
  }

  function quadro() {
    calculaAlvo();
    atual += (alvo - atual) * (reduz.matches ? 1 : SUAVE);
    if (Math.abs(alvo - atual) < 0.0005) atual = alvo;
    posiciona();
    if (visivel || atual !== alvo) requestAnimationFrame(quadro);
    else rodando = false;
  }
  function liga() { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } }

  // só anima enquanto a seção está na tela
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) liga(); }).observe(secao);
  window.addEventListener('resize', liga);

  calculaAlvo();
  atual = alvo;
  posiciona();
})();
