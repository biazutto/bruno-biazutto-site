/* Home: depoimentos em faixa contínua (animação portada do InfiniteMovingCards, em React, que o Bruno mandou).
   Desliza sem parar para a esquerda, em loop; para com o mouse em cima, com o dedo segurando ou com foco,
   e dá para arrastar. Roda também com "reduzir movimento", como o resto do site (o iPhone do Bruno usa). */
(() => {
  const raiz = document.querySelector('.depos');
  if (!raiz) return;
  const palco = raiz.querySelector('.depos__palco');
  const trilho = raiz.querySelector('.depos__trilho');
  const originais = [...trilho.children];
  const VELOCIDADE = 44; // px por segundo

  // cópias da lista até cobrir a faixa mais uma volta, para a emenda não aparecer
  // (modelos guardados antes da tradução, js/idiomas.js)
  const modelos = originais.map((card) => card.cloneNode(true));
  const completa = () => {
    const uma = originais[originais.length - 1].offsetLeft + originais[0].offsetWidth - originais[0].offsetLeft;
    if (!uma) return;
    const precisa = originais.length * (Math.ceil(palco.clientWidth / uma) + 1);
    while (trilho.children.length < precisa) {
      const copia = modelos[trilho.children.length % modelos.length].cloneNode(true);
      copia.setAttribute('aria-hidden', 'true');
      trilho.append(copia);
    }
  };
  completa();
  new ResizeObserver(completa).observe(palco);

  let x = 0, antes = 0, quadro = 0, mouseEm = false, arrasto = null;
  const volta = () => trilho.children[originais.length].offsetLeft - originais[0].offsetLeft;
  const poe = (v) => {
    const w = volta();
    if (w) x = ((v % w) - w) % w; // fica sempre entre -w e 0
    trilho.style.transform = `translate3d(${x}px, 0, 0)`;
  };
  const passo = (agora) => {
    const dt = antes ? Math.min(0.05, (agora - antes) / 1000) : 0;
    antes = agora;
    if (!mouseEm && !arrasto && !palco.matches(':focus-visible')) poe(x - VELOCIDADE * dt);
    quadro = requestAnimationFrame(passo);
  };
  // só anima com a seção na tela
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !quadro) { antes = 0; quadro = requestAnimationFrame(passo); }
    else if (!e.isIntersecting && quadro) { cancelAnimationFrame(quadro); quadro = 0; }
  }).observe(palco);

  palco.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') mouseEm = true; });
  palco.addEventListener('pointerleave', () => { mouseEm = false; });
  palco.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    arrasto = { id: e.pointerId, x0: e.clientX, base: x };
    palco.setPointerCapture(e.pointerId);
  });
  palco.addEventListener('pointermove', (e) => { if (arrasto && e.pointerId === arrasto.id) poe(arrasto.base + e.clientX - arrasto.x0); });
  ['pointerup', 'pointercancel'].forEach((ev) => palco.addEventListener(ev, () => { arrasto = null; }));
})();
