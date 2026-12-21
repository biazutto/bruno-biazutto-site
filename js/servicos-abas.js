/* /servicos: abas de Sistemas (clique ou setas do teclado). */
(() => {
  const abas = [...document.querySelectorAll('.sis__abas [role="tab"]')];
  if (!abas.length) return;
  const escolhe = (aba) => {
    const antes = abas.findIndex((a) => a.getAttribute('aria-selected') === 'true');
    const agora = abas.indexOf(aba);
    if (antes === agora) return;
    abas.forEach((a) => {
      const sim = a === aba;
      a.setAttribute('aria-selected', sim);
      a.tabIndex = sim ? 0 : -1;
      const painel = document.getElementById(a.getAttribute('aria-controls'));
      // o card novo entra pelo lado para onde a pílula correu
      painel.classList.remove('surge', 'surgiu', 'entra-direita', 'entra-esquerda');
      painel.hidden = !sim;
      if (sim) painel.classList.add(agora > antes ? 'entra-direita' : 'entra-esquerda');
    });
  };

  /* a pílula roxa: fica atrás da aba selecionada e corre de uma para a outra */
  const trilho = abas[0].parentElement;
  const pilula = document.createElement('span');
  pilula.className = 'sis__pilula';
  pilula.setAttribute('aria-hidden', 'true');
  trilho.prepend(pilula);
  const posiciona = () => {
    const a = abas.find((b) => b.getAttribute('aria-selected') === 'true');
    Object.assign(pilula.style, { width: `${a.offsetWidth}px`, height: `${a.offsetHeight}px`, transform: `translate(${a.offsetLeft}px, ${a.offsetTop}px)` });
  };
  // quando os botões mudam de tamanho (fonte carregando, tela girando), a pílula acompanha
  if ('ResizeObserver' in window) { const olho = new ResizeObserver(posiciona); abas.forEach((a) => olho.observe(a)); olho.observe(trilho); }
  posiciona();

  /* os dois cards com a mesma altura (a do maior), para a página não pular ao trocar de aba */
  const paineis = abas.map((a) => document.getElementById(a.getAttribute('aria-controls')));
  const iguala = () => {
    paineis.forEach((p) => { p.style.minHeight = ''; });
    const alturas = paineis.map((p) => {
      const escondido = p.hidden;
      p.hidden = false;
      const h = p.offsetHeight;
      p.hidden = escondido;
      return h;
    });
    const maior = `${Math.max(...alturas)}px`;
    paineis.forEach((p) => { p.style.minHeight = maior; });
  };
  iguala();
  // mede de novo quando a largura, a fonte ou o idioma mudam
  addEventListener('resize', iguala);
  document.fonts?.ready.then(iguala);

  abas.forEach((aba, i) => {
    aba.addEventListener('click', () => { iguala(); escolhe(aba); posiciona(); });
    aba.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      const outra = abas[(i + d + abas.length) % abas.length];
      escolhe(outra); posiciona(); outra.focus();
    });
  });
})();
