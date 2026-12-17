/* /projetos: a tela do projeto em destaque.
   - o site só é carregado quando o projeto aparece
   - o iframe é desenhado em largura de computador (ou de celular) e reduzido para caber
   - "ver case completo" leva até a tela */
(function () {
  const raiz = document.querySelector('[data-carrossel]');
  if (!raiz) return;
  const slides = [...raiz.querySelectorAll('.casos__slide')];

  function ajusta(tela) {
    const quadro = tela.querySelector('iframe');
    const w = tela.clientWidth, h = tela.clientHeight;
    if (!quadro || !w) return;
    const largura = w < 600 ? 390 : 1280;
    const k = w / largura;
    quadro.style.width = largura + 'px';
    quadro.style.height = h / k + 'px';
    quadro.style.transform = 'scale(' + k + ')';
  }
  function carrega() {
    const slide = slides.find((s) => s.classList.contains('ativo'));
    const tela = slide && slide.querySelector('.ver__tela');
    const quadro = tela && tela.querySelector('iframe');
    if (!tela) return;
    ajusta(tela);
    if (quadro && !quadro.src) quadro.src = quadro.dataset.src;
    // vídeos dos projetos escondidos param
    slides.forEach((s) => s.querySelectorAll('video').forEach((v) => (s === slide ? v.play().catch(() => {}) : v.pause())));
  }
  const olho = new MutationObserver(carrega);
  slides.forEach((s) => olho.observe(s, { attributes: true, attributeFilter: ['class'] }));
  const medida = new ResizeObserver((lista) => lista.forEach((e) => ajusta(e.target)));
  raiz.querySelectorAll('.ver__tela').forEach((t) => medida.observe(t));
  raiz.querySelectorAll('[data-tela]').forEach((b) => b.addEventListener('click', () => {
    document.getElementById('tela-' + b.dataset.tela).scrollIntoView({ behavior: 'smooth', block: 'center' });
  }));
  carrega();
})();
