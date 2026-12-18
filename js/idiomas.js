/* PT / EN na mesma página.
   - O português fica no HTML; aqui está só o inglês, procurado pelo próprio texto em português.
   - Vale também para o que os outros scripts criam depois (MutationObserver).
   - Quando a mesma palavra muda conforme o lugar, o elemento leva data-en="linha 1|linha 2".
   - Idioma: ?lang=en|pt, senão a última escolha, senão o do navegador (português ou inglês).
   Ao mudar um texto em português no HTML, atualize a chave correspondente abaixo. */
(function () {
  const EN = {
    /* título e descrição da página */
    'Bruno Biazutto — Product designer, UI/UX e IA aplicada': 'Bruno Biazutto — Product designer, UI/UX and applied AI',
    'Product designer: penso o produto, desenho a experiência em UI/UX e aplico IA para construir soluções que vendem.': 'Product designer: I think through the product, design the UI/UX experience and apply AI to build solutions that sell.',

    /* menu */
    'Sobre': 'About',
    'Projetos': 'Projects',
    'Serviços': 'Services',
    'Fale comigo': "Let's talk",
    'Abrir menu': 'Open menu',
    'Fechar menu': 'Close menu',

    /* abertura */
    'SEJA BEM-VINDO': 'WELCOME',
    'PRODUCT DESIGNER • UI/UX • IA APLICADA': 'PRODUCT DESIGNER • UI/UX • APPLIED AI',
    'Tela do projeto': 'Project screen',

    /* do produto ao público */
    'Sobre Bruno Biazutto': 'About Bruno Biazutto',
    'Product designer • UI/UX • IA aplicada': 'Product designer • UI/UX • Applied AI',
    'Do produto ao público. Eu entendo o negócio, olho para o processo e transformo isso em algo concreto: a experiência, a forma de vender e as peças que levam a solução até quem compra.': 'From product to audience. I understand the business, look at the process and turn it into something concrete: the experience, the way to sell and the pieces that take the solution to the people who buy.',
    'Cada lugar por onde passei ensinou uma parte do ofício.': 'Every place I have worked taught me part of the craft.',
    'Indústria': 'Industry',
    'Visão de processos em escala num grupo com duas grandes empresas.': 'A view of processes at scale, in a group with two large companies.',
    'Produto e tecnologia': 'Product and tech',
    'Criação de produto, posicionamento e estratégia de comercialização.': 'Product creation, positioning and go-to-market strategy.',
    'Produtora musical': 'Music company',
    'Marketing ao lado de artistas, influencers e personalidades de TV.': 'Marketing alongside artists, influencers and TV personalities.',
    'Processos em escala': 'Processes at scale',
    'SaaS e ERP': 'SaaS and ERP',
    'Criação e conteúdo': 'Creative and content',
    'UI/UX e marca': 'UI/UX and brand',
    'Do produto ao público': 'Product to audience',
    'Estratégia': 'Strategy',
    'Posicionamento': 'Positioning',

    /* últimos projetos */
    'Últimos projetos': 'Latest projects',
    'Rolagem do site da Reobote Imóveis no notebook': 'Scrolling through the Reobote Imóveis website on a laptop',
    'A Reobote vende, aluga e administra imóveis em Guarulhos. O atendimento acontecia por telefone e redes sociais, sem um lugar que reunisse tudo. Criei uma vitrine com todos os imóveis, cada um com fotos, detalhes e um botão direto para o WhatsApp do responsável.': "Reobote sells, rents and manages properties in Guarulhos, Brazil. Enquiries came in by phone and social media, with no single place that brought everything together. I created a showcase with every property, each with photos, details and a button straight to the agent's WhatsApp.",
    'Cliente': 'Client',
    'Entrega': 'Deliverable',
    'Vitrine': 'Showcase',
    'ver case completo': 'view full case study',
    'Ver case': 'View case study',
    'Fechar case': 'Close case study',
    'Projeto anterior': 'Previous project',
    'Próximo projeto': 'Next project',
    'Slides do treinamento de manutenção com IA passando no notebook': 'Slides from the AI maintenance training playing on a laptop',
    'Manutenção com IA': 'AI maintenance',
    'A Reobote precisava mexer na vitrine toda semana: incluir imóveis, tirar os vendidos, trocar fotos e preços. Montei um jeito de atualizar o site conversando: a pessoa diz o que mudou, a IA faz a alteração e só publica quando ela confirma. Sem código e sem esperar por mim.': 'Reobote needed to update the showcase every week: add properties, remove the sold ones, swap photos and prices. I set up a way to update the website by chatting: you say what changed, the AI makes the edit and only publishes once you confirm. No code, and no waiting for me.',
    'Rolagem do site da 3G Marketing no notebook': 'Scrolling through the 3G Marketing website on a laptop',
    'A 3G Marketing cuida de redes sociais, anúncios e estratégia para pequenas empresas. Desenhei uma página que explica isso em poucos segundos e leva o dono do negócio direto para a conversa no WhatsApp.': '3G Marketing handles social media, ads and strategy for small businesses. I designed a page that explains this in a few seconds and takes the business owner straight to a WhatsApp conversation.',
    'Navegação pelo Portal do cliente no celular': 'Browsing the Client portal on a phone',
    'Portal do cliente': 'Client portal',
    'A 3G produz vídeos, imagens e roteiros para vários clientes, e as aprovações se perdiam entre WhatsApp e e-mail. Criei um portal com login onde a agência sobe os conteúdos e cada cliente aprova ou pede ajuste num só lugar, com um visual calmo e que funciona no celular como app.': '3G produces videos, images and scripts for several clients, and approvals got lost between WhatsApp and email. I created a portal with login where the agency uploads the content and each client approves or asks for changes in one place, with a calm look that works on phones like an app.',
    'Sistema com login': 'System with login',
    'Rolagem do site da Asisto no notebook': 'Scrolling through the Asisto website on a laptop',
    'A Asisto tem seis produtos, do ERP ao FAB, cada um para um público diferente, e o site precisava apresentar tudo sem confundir quem chega procurando só um. Organizei o portfólio em blocos por produto, cada um com a sua mensagem, numa linguagem direta.': 'Asisto has six products, from ERP to FAB, each for a different audience, and the website had to present them all without confusing visitors looking for just one. I organised the portfolio into one block per product, each with its own message, in plain language.',
    'Site institucional': 'Corporate website',
    'Rolagem do site da Nilza Nail Design no celular': 'Scrolling through the Nilza Nail Design website on a phone',
    'A Nilza faz alongamento de unhas com hora marcada, e as clientes chegavam sempre com as mesmas perguntas. Montei uma página que já responde preços, a diferença entre colocação e manutenção, endereço e horário, e leva direto ao WhatsApp para agendar.': 'Nilza does nail extensions by appointment, and clients always arrived with the same questions. I built a page that already answers prices, the difference between a new set and a refill, address and opening hours, and goes straight to WhatsApp to book.',
    'Todos os projetos': 'All projects',
    'Páginas de projetos': 'Project pages',
    'Ver Reobote Imóveis': 'View Reobote Imóveis',
    'Ver Manutenção com IA': 'View AI maintenance',
    'Ver 3G Marketing': 'View 3G Marketing',
    'Ver Portal do cliente': 'View Client portal',
    'Ver Asisto': 'View Asisto',
    'Ver Nilza Nail Design': 'View Nilza Nail Design',

    /* serviços */
    'Por trás de uma história, alguém que entende o que seu negócio precisa.': 'Behind every story, someone who understands what your business needs.',

    /* tarja, contato e rodapé */
    'Ferramentas': 'Tools',
    'Vamos tirar sua ideia do papel?': 'Shall we bring your idea to life?',
    '↳ UI/UX e IA aplicada': '↳ UI/UX and applied AI',
    'Sites — Sistemas': 'Websites — Systems',
    'Navegação do rodapé': 'Footer navigation',
    'Navegação': 'Navigation',
    'Contato': 'Contact',
    'Siga': 'Follow',
    'Product designer, UI/UX e IA aplicada': 'Product designer, UI/UX and applied AI',

    /* páginas */
    'Serviços — Bruno Biazutto': 'Services — Bruno Biazutto',
    'Sites que você atualiza conversando, e sistemas que se adaptam ao seu jeito de trabalhar.': 'Websites you update by chatting, and systems that adapt to the way you work.',
    'Projetos — Bruno Biazutto': 'Projects — Bruno Biazutto',
    'Sites, vitrines e sistemas feitos a partir do negócio de cada cliente.': 'Websites, showcases and systems built around each client\'s business.',
    'Sobre — Bruno Biazutto': 'About — Bruno Biazutto',
    'Do produto ao público: a trajetória de Bruno Biazutto, product designer, UI/UX e IA aplicada.': 'From product to audience: the journey of Bruno Biazutto, product designer, UI/UX and applied AI.',
    'Fale comigo — Bruno Biazutto': 'Let\'s talk — Bruno Biazutto',

    /* serviços */
    'Entrego o site e um treinamento para você mesmo fazer a manutenção com IA. Antes era preciso aprender um painel; agora basta uma conversa.': 'I deliver the website plus training so you can maintain it yourself with AI. You used to have to learn an admin panel; now a conversation is enough.',
    'Antes': 'Before',
    'Aprender um painel': 'Learning an admin panel',
    'Menus e configurações': 'Menus and settings',
    'Tutoriais para cada ajuste': 'A tutorial for every change',
    'Depender de alguém para mudar algo': 'Relying on someone to change anything',
    'Agora': 'Now',
    'Uma conversa': 'A conversation',
    'Exemplo de conversa': 'Sample conversation',
    'Inclua uma casa em Guarulhos': 'Add a house in Guarulhos',
    'Me fale a descrição do imóvel e me envie as imagens.': 'Tell me the property description and send me the photos.',
    'Sobrado com 3 quartos, sala ampla, quintal e 2 vagas de garagem…': 'Two-storey house with 3 bedrooms, a large living room, backyard and 2 parking spaces…',
    'Pronto! A casa já está na vitrine, com as fotos, o preço e o código de referência.': 'Done! The house is now in the showcase, with photos, price and reference code.',
    'Escreva o que precisa…': 'Type what you need…',
    'Seu negócio atualizado no digital.': 'Your business, up to date online.',
    'Landing pages': 'Landing pages',
    'Uma página única com um só objetivo: fazer o visitante agir, seja chamar no WhatsApp, pedir orçamento ou comprar. É a ideal pra divulgar um serviço, um produto ou uma campanha.': 'A single page with a single goal: getting visitors to act, whether that is messaging on WhatsApp, asking for a quote or buying. Ideal for promoting a service, a product or a campaign.',
    'Sites institucionais': 'Corporate websites',
    'É o endereço digital da sua empresa. Mostra quem você é, o que faz, onde está e como falar com você, e passa confiança pra quem te pesquisa antes de fechar negócio.': 'Your company\'s address online. It shows who you are, what you do, where you are and how to reach you, and builds trust with people who look you up before closing a deal.',
    'Vitrine de produtos': 'Product showcase',
    'Seus produtos organizados como numa loja, com fotos e detalhes. O cliente escolhe, monta a lista e finaliza o pedido direto no seu WhatsApp, sem taxa de marketplace.': 'Your products laid out like a shop, with photos and details. Customers choose, build their list and send the order straight to your WhatsApp, with no marketplace fees.',
    'Sistemas': 'Systems',
    'Tipos de sistema': 'Types of system',
    'Sistema Pronto': 'Ready-made system',
    'Sistema Sob Medida': 'Custom system',
    'Pronto pra usar': 'Ready to use',
    'Portal de aprovação': 'Approval portal',
    'Conteúdos aprovados em um só lugar.': 'Content approvals in one place.',
    'Um portal onde você envia e o cliente aprova. Você sobe o conteúdo e o cliente acessa para revisar, aprovar ou pedir ajuste com um clique.': 'A portal where you send and your client approves. You upload the content and the client logs in to review, approve or ask for changes in one click.',
    'Histórico de versões e comentários de cada cliente. Registro de quem aprovou e quando. Organização por cliente e por campanha com dashboard. Um sistema que se paga sozinho.': 'Version history and comments for each client. A record of who approved and when. Organised by client and campaign, with a dashboard. A system that pays for itself.',
    'Você envia o conteúdo': 'You send the content',
    'de vídeo, imagem ou roteiro.': 'video, image or script.',
    'O cliente faz a revisão': 'The client reviews it',
    'aprova ou pede ajuste.': 'approves or asks for changes.',
    'Você atualiza': 'You update',
    'o conteúdo com as alterações.': 'the content with the changes.',
    'Tudo fica registrado': 'Everything is recorded',
    'com data e hora.': 'with date and time.',
    'Quero saber mais': 'I want to know more',
    'Feito pro seu processo': 'Built for your process',
    'Seu processo, do seu jeito.': 'Your process, your way.',
    'Se alguma parte do seu negócio ainda roda em planilha, papel ou mensagem perdida no WhatsApp, ela pode virar um sistema simples. Eu entendo como você trabalha hoje e crio uma ferramenta feita pro seu processo, como pedidos e encomendas, cadastros, aprovações ou área do cliente com login. Funciona no computador e no celular.': 'If part of your business still runs on spreadsheets, paper or messages lost in WhatsApp, it can become a simple system. I learn how you work today and build a tool made for your process, such as orders, records, approvals or a client area with login. It works on computers and phones.',
    'Você me conta o processo': 'You tell me the process',
    'como funciona hoje.': 'how it works today.',
    'Eu desenho a solução': 'I design the solution',
    'telas e fluxo pra você aprovar antes.': 'screens and flow for you to approve first.',
    'Construo e testo': 'I build and test',
    'com o seu jeito de trabalhar.': 'around the way you work.',
    'Entrego funcionando': 'I deliver it running',
    'no ar e com suporte.': 'live and with support.',

    /* projetos */
    'A Reobote vende, aluga e administra imóveis em Guarulhos. O atendimento acontecia por telefone e redes sociais, e faltava um lugar para centralizar as informações onde o cliente pudesse ver os imóveis e chamar o responsável.': 'Reobote sells, rents and manages properties in Guarulhos, Brazil. Enquiries came in by phone and social media, and there was no central place where clients could see the properties and contact the agent.',
    'Site da Reobote Imóveis': 'Reobote Imóveis website',
    'Depoimento': 'Testimonial',
    '5 de 5 estrelas': '5 out of 5 stars',
    'Bruno grato também pela criação do nosso site a qual ficamos surpresos pela dedicação e qualidade e também pelas ferramentas em conhecimento que vieram como transbordo em nossos colaboradores.': 'Bruno, thank you also for creating our website. We were surprised by the dedication and quality, and also by the tools and knowledge that spilled over to our team.',
    'A Reobote precisava mexer na vitrine toda semana: incluir imóveis novos, tirar os vendidos, trocar fotos e preços. Se cada mudança passasse por mim, o site ficaria desatualizado entre um pedido e outro. E a equipe não precisava aprender código para isso.': 'Reobote needed to update the showcase every week: add new properties, remove the sold ones, swap photos and prices. If every change went through me, the website would fall behind between requests. And the team shouldn\'t have to learn code for that.',
    'Treinamento Como atualizar o seu site': 'Training: how to update your website',
    'Passando para agradecer pelo treinamento, pela parceria e pela paciência que teve com minha equipe em treiná-los no passo a passo para a integração do site.': 'Just stopping by to say thank you for the training, the partnership and the patience you had with my team while walking them through the website step by step.',
    'A 3G Marketing cuida de redes sociais, anúncios e estratégia para pequenas empresas. O site precisava explicar isso em poucos segundos e convencer o dono do negócio de que vale a pena começar agora.': '3G Marketing handles social media, ads and strategy for small businesses. The website had to explain that in a few seconds and convince business owners it is worth starting now.',
    'Site da 3G Marketing': '3G Marketing website',
    'Depoimento do cliente em breve.': 'Client testimonial coming soon.',
    'A 3G Marketing produz vídeos, imagens e roteiros para vários clientes ao mesmo tempo. As aprovações aconteciam soltas em conversas de WhatsApp e e-mail, e era difícil saber o que já tinha sido aprovado, o que voltou com ajuste e o que ainda estava parado.': '3G Marketing produces videos, images and scripts for several clients at once. Approvals were scattered across WhatsApp and email, and it was hard to know what had been approved, what came back with changes and what was still waiting.',
    'Demonstração do Portal do cliente': 'Client portal demo',
    'A Asisto é uma empresa de tecnologia criada para simplificar operações complexas. Tem um portfólio de produtos, como ERP, FLOW, ATENDE, VOICE, LMS e FAB, este voltado à cadeia moveleira, além de serviços sob medida.': 'Asisto is a technology company created to simplify complex operations. It has a portfolio of products such as ERP, FLOW, ATENDE, VOICE, LMS and FAB, the last one aimed at the furniture industry, plus custom services.',
    'Site da Asisto': 'Asisto website',
    'A Nilza faz alongamento de unhas e atende com hora marcada. As clientes chegavam pelo Instagram e pelo WhatsApp e sempre faziam as mesmas perguntas: quanto custa, qual a diferença entre colocação e manutenção, onde fica e que horas atende.': 'Nilza does nail extensions by appointment. Clients came through Instagram and WhatsApp and always asked the same questions: how much it costs, the difference between a new set and a refill, where it is and what the opening hours are.',
    'Site da Nilza Nail Design': 'Nilza Nail Design website',

    /* sobre */
    'Do produto ao público: entendo o negócio, olho para o processo e a entrega, transformo isso em algo palpável, desenhando a experiência, a forma de vender e as peças que levam a solução até quem compra.': 'From product to audience: I understand the business, look at the process and the delivery, and turn it into something tangible, designing the experience, the way to sell and the pieces that take the solution to the people who buy.',
    'Cada lugar por onde passei': 'Every place I have worked',
    'ensinou uma parte do ofício.': 'taught me part of the craft.',
    'Formação e repertório': 'Education and background',
    'Bacharelado': 'Bachelor\'s degree',
    'Design Gráfico': 'Graphic Design',
    'Especialização em design de interfaces e experiência': 'Specialisation in interface and experience design',
    'HTML, CSS e JavaScript': 'HTML, CSS and JavaScript',
    'Imersão 8Ps': '8Ps immersion programme',
    'O que eu faço': 'What I do',
    'Produto': 'Product',
    'Processos e documentação': 'Processes and documentation',
    'Comercialização': 'Go-to-market',
    'Estratégia de público': 'Audience strategy',
    'Campanhas': 'Campaigns',
    'Roteiro e conteúdo': 'Scripts and content',
    'Automação com IA': 'AI automation',
    'Baixar currículo em PDF': 'Download résumé (PDF, in Portuguese)',

    /* contato */
    'Qual o assunto?': 'What is it about?',
    'Selecione um assunto ou mais.': 'Select one or more topics.',
    'Assuntos': 'Topics',
    'Selecione o assunto': 'Select a topic',
    'Site Institucional': 'Corporate Website',
    'Vitrine de Produtos': 'Product Showcase',
    'Portal de Aprovação': 'Approval Portal',
    'Falar com o Bruno': 'Talk to Bruno',
    'Enviar mensagem': 'Send message',
    'Selecione pelo menos um assunto.': 'Select at least one topic.',
    'O envio ainda não está ligado.': 'Sending is not enabled yet.',

    /* depoimentos da Home */
    'Depoimentos': 'Testimonials',
    'Inserir depoimento...': 'Add testimonial...',
    'Site': 'Website',
    'Depoimento anterior': 'Previous testimonial',
    'Próximo depoimento': 'Next testimonial',
  };
  /* textos com número */
  const REGRAS = [
    [/^Depoimento (\d+)$/, 'Testimonial $1'],
    [/^Página (\d+) de projetos$/, 'Projects page $1'],
    [/^Tela (\d+)$/, 'Screen $1'],
  ];

  const ATRIBUTOS = ['aria-label', 'alt', 'title', 'placeholder'];
  const CHAVE = 'idioma';
  const guarda = (v) => { try { localStorage.setItem(CHAVE, v); } catch (e) { /* navegação privada */ } };
  const salvo = () => { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } };
  const doEndereco = new URLSearchParams(location.search).get('lang');
  let idioma = ['pt', 'en'].includes(doEndereco) ? doEndereco
    : salvo() || ((navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en');
  if (doEndereco === idioma) guarda(idioma);

  const originais = new WeakMap(); // nó de texto ou elemento → o que estava em português
  const limpa = (s) => s.replace(/\s+/g, ' ').trim();
  function traducao(pt) {
    const chave = limpa(pt);
    if (!chave) return null;
    let en = EN[chave];
    if (en === undefined) {
      const regra = REGRAS.find(([r]) => r.test(chave));
      if (!regra) return null;
      en = chave.replace(regra[0], regra[1]);
    }
    return pt.match(/^\s*/)[0] + en + pt.match(/\s*$/)[0];
  }

  function texto(no) {
    const pai = no.parentElement;
    if (!pai || /^(SCRIPT|STYLE)$/.test(pai.tagName) || pai.closest('.idioma')) return;
    if (idioma === 'pt') {
      if (originais.has(no)) { no.nodeValue = originais.get(no); originais.delete(no); }
      return;
    }
    let en;
    const marcado = pai.closest('[data-en]');
    if (marcado) {
      const irmaos = [...marcado.childNodes].filter((n) => n.nodeType === 3 && limpa(n.nodeValue));
      en = marcado.dataset.en.split('|')[irmaos.indexOf(no)];
    } else en = traducao(no.nodeValue);
    if (en == null || en === no.nodeValue) return;
    originais.set(no, no.nodeValue);
    no.nodeValue = en;
  }

  function atributos(el) {
    const nomes = el.tagName === 'META' && el.name === 'description' ? ['content'] : ATRIBUTOS;
    const antes = originais.get(el) || {};
    nomes.forEach((nome) => {
      const valor = el.getAttribute(nome);
      if (idioma === 'pt') { if (antes[nome] !== undefined) { el.setAttribute(nome, antes[nome]); delete antes[nome]; } return; }
      const en = valor && traducao(valor);
      if (!en || en === valor) return;
      antes[nome] = valor;
      el.setAttribute(nome, en);
    });
    originais.set(el, antes);
  }

  function percorre(raiz) {
    if (raiz.nodeType === 3) return texto(raiz);
    if (raiz.nodeType !== 1) return;
    atributos(raiz);
    raiz.childNodes.forEach(percorre);
  }

  const botoes = [];
  function aplica() {
    document.documentElement.lang = idioma === 'en' ? 'en' : 'pt-BR';
    percorre(document.documentElement);
    botoes.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.idioma === idioma)));
    document.dispatchEvent(new CustomEvent('idioma'));
  }

  /* botão PT | EN no menu */
  const menu = document.querySelector('.menu');
  if (menu) {
    const grupo = document.createElement('div');
    grupo.className = 'idioma';
    grupo.setAttribute('role', 'group');
    grupo.setAttribute('aria-label', 'Idioma / Language');
    ['pt', 'en'].forEach((cod) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.idioma = cod;
      b.lang = cod === 'pt' ? 'pt-BR' : 'en';
      b.textContent = cod.toUpperCase();
      b.addEventListener('click', () => {
        if (cod === idioma) return;
        idioma = cod;
        guarda(cod);
        // um ?lang= no endereço passaria por cima da escolha ao recarregar
        const url = new URL(location.href);
        if (url.searchParams.has('lang')) { url.searchParams.delete('lang'); history.replaceState(null, '', url); }
        aplica();
      });
      botoes.push(b);
      grupo.append(b);
    });
    // em tela larga fica fora da pílula, ao lado; em tela estreita, dentro do menu
    const larga = window.matchMedia('(min-width: 1060px)');
    const posiciona = () => {
      if (larga.matches) menu.closest('.topo').append(grupo);
      else menu.insertBefore(grupo, menu.querySelector('.menu__cta'));
    };
    larga.addEventListener('change', posiciona);
    posiciona();
  }

  aplica();
  new MutationObserver((mudancas) => {
    if (idioma === 'pt') return;
    mudancas.forEach((m) => {
      if (m.type === 'childList') m.addedNodes.forEach(percorre);
      else if (m.type === 'attributes') atributos(m.target);
      else texto(m.target);
    });
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATRIBUTOS });
})();
