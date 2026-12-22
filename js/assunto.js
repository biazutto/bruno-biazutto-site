/* /contato: monta a mensagem com os assuntos marcados e abre o WhatsApp */
(() => {
  // número com país e DDD, só dígitos
  const WHATSAPP = '5511945922976';
  const form = document.getElementById('assunto-form');
  if (!form) return;
  const aviso = form.querySelector('.assunto__aviso');
  const gatilho = form.querySelector('.assunto__gatilho');
  const lista = form.querySelector('.assunto__lista');
  const rotulo = gatilho.querySelector('span');
  const abre = (sim) => { lista.hidden = !sim; gatilho.setAttribute('aria-expanded', String(sim)); };
  const escolhidos = () => [...form.querySelectorAll('input:checked')].map((i) => i.parentElement.textContent.trim()); // o nome como está na tela
  gatilho.addEventListener('click', () => abre(lista.hidden));
  // a lista continua aberta para marcar mais de um; fecha ao clicar fora ou no Esc
  document.addEventListener('click', (e) => { if (!e.target.closest('.assunto__campo')) abre(false); });
  form.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lista.hidden) { abre(false); gatilho.focus(); } });
  const escreve = () => { rotulo.textContent = escolhidos().join(', ') || 'Selecione o assunto'; };
  form.addEventListener('change', () => { aviso.textContent = ''; escreve(); });
  // quem chega por um botão com ?assunto= já encontra a opção marcada
  const pedido = new URLSearchParams(location.search).get('assunto');
  form.querySelectorAll('input[name="assunto"]').forEach((i) => { if (i.value === pedido) i.checked = true; });
  escreve();
  // ao voltar para a página, o navegador pode trazer as marcações de antes
  window.addEventListener('pageshow', escreve);
  document.addEventListener('idioma', escreve);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const marcados = escolhidos();
    if (!marcados.length) { aviso.textContent = 'Selecione pelo menos um assunto.'; return; }
    if (!WHATSAPP) { aviso.textContent = 'O envio ainda não está ligado.'; return; }
    const abertura = document.documentElement.lang === 'en' ? "Hi Bruno! I'd like to talk about" : 'Olá, Bruno! Quero falar sobre';
    const texto = `${abertura}: ${marcados.join(', ')}.`;
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
  });
})();
