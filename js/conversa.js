/* /servicos, card "Agora": a conversa se escreve sozinha e recomeça, com duas mensagens por vez.
   Com "reduzir movimento" no computador ficam paradas as duas últimas. */
(() => {
  const conversa = document.querySelector('.conversa');
  const janela = conversa && conversa.querySelector('.conversa__janela');
  if (!janela) return;
  const falas = [...janela.querySelectorAll('.fala')];
  // no celular a conversa roda mesmo com "reduzir movimento" (pedido dele); no computador a preferência vale
  const parada = matchMedia('(prefers-reduced-motion: reduce)').matches && !matchMedia('(max-width: 900px)').matches;
  if (parada || !('IntersectionObserver' in window)) return;

  const campo = document.createElement('div');
  campo.className = 'campo';
  campo.setAttribute('aria-hidden', 'true');
  campo.innerHTML = '<p><span class="campo__texto"></span><b></b><em>Escreva o que precisa…</em></p><span class="campo__enviar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></span>';
  conversa.appendChild(campo);
  falas.forEach((f) => {
    if (f.classList.contains('fala--ia')) f.insertAdjacentHTML('beforeend', '<span class="pontos" aria-hidden="true"><i></i><i></i><i></i></span>');
  });
  conversa.classList.add('conversa--viva');
  const texto = campo.querySelector('.campo__texto');

  let rodando = false, relogio = 0;
  const depois = (ms, fazer) => { relogio = setTimeout(fazer, ms); };
  const limpa = () => {
    texto.textContent = '';
    campo.classList.remove('escrevendo', 'enviando');
    falas.forEach((f) => f.classList.remove('veio', 'pensando', 'saiu'));
  };
  // entra uma mensagem; só as duas mais novas ficam na janela
  const mostra = (i, classe) => {
    if (i >= 2) falas[i - 2].classList.add('saiu');
    falas[i].classList.add(classe);
  };
  const digita = (i, n) => {
    const frase = falas[i].textContent.trim();
    campo.classList.add('escrevendo');
    texto.textContent = frase.slice(0, n);
    if (n < frase.length) { depois(40, () => digita(i, n + 1)); return; }
    depois(600, () => {
      campo.classList.add('enviando');            // o "enter"
      depois(220, () => {
        texto.textContent = '';
        campo.classList.remove('escrevendo', 'enviando');
        mostra(i, 'veio');
        depois(600, () => responde(i + 1));
      });
    });
  };
  const responde = (i) => {
    mostra(i, 'pensando');
    depois(1400, () => {
      falas[i].classList.replace('pensando', 'veio');
      if (i + 1 < falas.length) depois(1600, () => digita(i + 1, 1));
      else depois(4500, () => { limpa(); depois(700, () => digita(0, 1)); });
    });
  };

  // só roda enquanto o card está na tela
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !rodando) { rodando = true; depois(500, () => digita(0, 1)); }
    else if (!e.isIntersecting && rodando) { rodando = false; clearTimeout(relogio); limpa(); }
  }, { threshold: 0.35 }).observe(conversa);
})();
