/* /servicos: carrossel da abertura em looping contínuo. Repete os cards até cobrir a faixa
   e desliza exatamente um conjunto, para a emenda não aparecer. Pausa com o mouse em cima. */
(() => {
  const trilho = document.querySelector('.carrossel-svc');
  if (!trilho) return;
  const originais = [...trilho.children];
  const faixa = trilho.parentElement;
  const modelos = originais.map((n) => n.cloneNode(true)); // guardadas antes da tradução (js/idiomas.js)
  const VELOCIDADE = 40; // px por segundo

  const monta = () => {
    const conjunto = originais[originais.length - 1].getBoundingClientRect().right - originais[0].getBoundingClientRect().left
      + parseFloat(getComputedStyle(originais[0]).marginRight);
    if (!conjunto) return;
    const precisa = originais.length * (Math.ceil(faixa.clientWidth / conjunto) + 1);
    while (trilho.children.length < precisa) {
      const copia = modelos[trilho.children.length % modelos.length].cloneNode(true);
      copia.setAttribute('aria-hidden', 'true');
      copia.querySelector('a').tabIndex = -1;
      trilho.appendChild(copia);
    }
    trilho.style.setProperty('--passo', `${conjunto}px`);
    trilho.style.setProperty('--tempo', `${conjunto / VELOCIDADE}s`);
    trilho.classList.add('gira');
  };
  addEventListener('resize', monta);
  document.fonts.ready.then(monta);
  monta();
})();
