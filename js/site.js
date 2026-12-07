/* Araújo Lima Advogados — proposta "Painel modular" */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ponteiroFino = matchMedia('(pointer: fine)').matches;
  const WPP = '5561984379199';
  const img = (id, w = 1100) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;

  /* Formas da marca em border-radius */
  const FORMAS = {
    qtl: '100% 0 0 0', qtr: '0 100% 0 0', qbr: '0 0 100% 0', qbl: '0 0 0 100%',
    leafa: '100% 0 100% 0', leafb: '0 100% 0 100%',
    circ: '100% 100% 100% 100%', sq: '0 0 0 0'
  };

  /* ---------------- Índices de atraso ---------------- */
  $$('.peca').forEach((el, i) => el.style.setProperty('--i', i));
  $$('.valores li').forEach((el, i) => el.style.setProperty('--i', i));
  $$('.menu-movel nav a').forEach((el, i) => el.style.setProperty('--i', i));
  $$('.tempo li').forEach((el, i) => el.style.setProperty('--i', i));

  /* ---------------- Abertura ---------------- */
  const pre = $('#preload');
  let iniciado = false;
  const iniciar = () => {
    if (iniciado) return;
    iniciado = true;
    document.body.classList.add('pronto');
    if (pre) {
      pre.classList.add('is-fora');
      setTimeout(() => pre.remove(), 900);
    }
  };
  const t0 = performance.now();
  Promise.race([
    document.fonts ? document.fonts.ready : Promise.resolve(),
    new Promise(r => setTimeout(r, 1800))
  ]).then(() => {
    const falta = reduz ? 0 : Math.max(0, 950 - (performance.now() - t0));
    setTimeout(iniciar, falta);
  });
  setTimeout(iniciar, 3200);

  /* ---------------- Topo, progresso, botão flutuante ---------------- */
  const topo = $('#topo');
  const barra = $('#progresso');
  const flut = $('.flutuante');
  const radarFoto = $('.radar__foto');
  let rolando = false;

  const aoRolar = () => {
    const y = scrollY;
    const h = document.documentElement.scrollHeight - innerHeight;
    topo.classList.toggle('is-solido', y > 30);
    barra.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    flut.classList.toggle('is-visivel', y > innerHeight * 0.6);
    if (radarFoto && !reduz) {
      const r = radarFoto.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) radarFoto.style.setProperty('--par', `${(r.top * -0.12).toFixed(1)}px`);
    }
    rolando = false;
  };
  addEventListener('scroll', () => {
    if (!rolando) { requestAnimationFrame(aoRolar); rolando = true; }
  }, { passive: true });
  aoRolar();

  /* Menu: seção atual */
  const linksMenu = $$('.menu a');
  const ioMenu = new IntersectionObserver(ents => {
    ents.forEach(e => {
      if (e.isIntersecting) {
        linksMenu.forEach(a => a.classList.toggle('is-atual', a.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  linksMenu.forEach(a => { const s = $(a.getAttribute('href')); if (s) ioMenu.observe(s); });

  /* Menu do celular */
  const hamb = $('#hamb');
  const menuMovel = $('#menu-movel');
  const fecharMenu = () => {
    if (menuMovel.hidden) return;
    hamb.setAttribute('aria-expanded', 'false');
    hamb.setAttribute('aria-label', 'Abrir menu');
    menuMovel.hidden = true;
    document.body.classList.remove('trava');
  };
  hamb.addEventListener('click', () => {
    if (hamb.getAttribute('aria-expanded') === 'true') { fecharMenu(); return; }
    hamb.setAttribute('aria-expanded', 'true');
    hamb.setAttribute('aria-label', 'Fechar menu');
    menuMovel.hidden = false;
    document.body.classList.add('trava');
  });
  $$('a', menuMovel).forEach(a => a.addEventListener('click', fecharMenu));

  /* ---------------- Títulos palavra por palavra ---------------- */
  const dividir = el => {
    let i = 0;
    const andar = no => {
      [...no.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            const s = document.createElement('span');
            s.textContent = p;
            s.style.setProperty('--i', i++);
            w.appendChild(s);
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          andar(n);
        }
      });
    };
    andar(el);
  };
  if (!reduz) $$('[data-palavras]').forEach(dividir);

  /* ---------------- Revelação por módulos ---------------- */
  $$('.revela').forEach(el => {
    const t = document.createElement('span');
    t.className = 'tampa';
    t.setAttribute('aria-hidden', 'true');
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const i = document.createElement('i');
        i.style.setProperty('--d', r + c);
        i.style.setProperty('--o', `${c < 2 ? '0' : '100%'} ${r < 2 ? '0' : '100%'}`);
        t.appendChild(i);
      }
    }
    el.appendChild(t);
  });

  const ioEntra = new IntersectionObserver(ents => {
    ents.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); ioEntra.unobserve(e.target); }
    });
  }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
  $$('[data-palavras], .revela, .clausula, .termo, .termo__assina, .tempo').forEach(el => ioEntra.observe(el));

  /* ---------------- Mosaico vivo ---------------- */
  const mosaico = $('#mosaico');
  const pecas = $$('.peca').map(el => ({
    el, f: $('.peca__f', el), seq: el.dataset.formas.split(','), k: 0, ultimo: 0
  }));
  const aplicarForma = p => { p.f.style.borderRadius = FORMAS[p.seq[p.k % p.seq.length]]; };
  const girarPeca = p => {
    const agora = performance.now();
    if (agora - p.ultimo < 750) return;
    p.ultimo = agora;
    p.k++;
    aplicarForma(p);
  };
  pecas.forEach(p => {
    aplicarForma(p);
    p.el.addEventListener('pointerenter', () => girarPeca(p));
    p.el.addEventListener('click', () => girarPeca(p));
  });

  let heroVisivel = true;
  new IntersectionObserver(([e]) => { heroVisivel = e.isIntersecting; }).observe($('#inicio'));
  if (!reduz) {
    let ultimaPeca = -1;
    setInterval(() => {
      if (!heroVisivel || document.hidden || !iniciado) return;
      let i;
      do { i = Math.floor(Math.random() * pecas.length); } while (i === ultimaPeca && pecas.length > 1);
      ultimaPeca = i;
      girarPeca(pecas[i]);
    }, 2300);
  }

  if (ponteiroFino && !reduz && mosaico) {
    let pend = false, nx = 0, ny = 0;
    $('#inicio').addEventListener('pointermove', e => {
      nx = (e.clientX / innerWidth) * 2 - 1;
      ny = (e.clientY / innerHeight) * 2 - 1;
      if (pend) return;
      pend = true;
      requestAnimationFrame(() => {
        mosaico.style.setProperty('--px', `${(-nx * 12).toFixed(1)}px`);
        mosaico.style.setProperty('--py', `${(-ny * 10).toFixed(1)}px`);
        pecas.forEach(p => {
          p.f.style.setProperty('--ix', `${(nx * 12).toFixed(1)}px`);
          p.f.style.setProperty('--iy', `${(ny * 10).toFixed(1)}px`);
        });
        pend = false;
      });
    });
  }

  /* ---------------- Um entre mil (canvas) ---------------- */
  const mil = $('#mil');
  const tela = $('#mil-tela');
  if (mil && tela && !reduz) {
    const ctx = tela.getContext('2d');
    const fases = $$('.mil__fase', mil);
    const dica = $('.mil__rolar', mil);
    let W = 0, H = 0, cel = 28, mods = [], escolhido = null, alvo = null, visivel = false, faseAtual = 0;

    const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const mix = (a, b, t) => a + (b - a) * t;

    const forma = (t, x, y, s, rot) => {
      const h = s / 2;
      ctx.beginPath();
      if (t === 0) {
        ctx.rect(x - h, y - h, s, s);
      } else if (t === 1) {
        ctx.arc(x, y, h, 0, Math.PI * 2);
      } else {
        const cx = x - h + ((rot === 1 || rot === 2) ? s : 0);
        const cy = y - h + (rot >= 2 ? s : 0);
        const a0 = [0, Math.PI / 2, Math.PI, Math.PI * 1.5][rot];
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, s, a0, a0 + Math.PI / 2);
        ctx.closePath();
      }
      ctx.fill();
    };

    const montar = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = tela.clientWidth;
      H = tela.clientHeight;
      tela.width = Math.round(W * dpr);
      tela.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const movel = W < 760;
      cel = movel ? 22 : 28;
      const cols = Math.ceil(W / cel) + 1;
      const rows = Math.ceil(H / cel) + 1;
      const ox = (W - (cols - 1) * cel) / 2;
      const oy = (H - (rows - 1) * cel) / 2;
      const ac = Math.round((movel ? 0.5 : 0.7) * (cols - 1));
      const ar = Math.round((movel ? 0.3 : 0.5) * (rows - 1));
      mods = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const m = {
            x: ox + c * cel, y: oy + r * cel,
            t: Math.floor(hash(i + 1) * 3), rot: Math.floor(hash(i + 7) * 4),
            tom: hash(i + 3), fase: hash(i + 11) * 6.283
          };
          if (r === ar && c === ac) escolhido = m; else mods.push(m);
        }
      }
      escolhido.t = 2;
      escolhido.rot = 0;
      alvo = { x: movel ? W / 2 : W * 0.7, y: movel ? H * 0.3 : H * 0.5, R: Math.min(W, H) * (movel ? 0.34 : 0.38) };
    };

    const progresso = () => {
      const r = mil.getBoundingClientRect();
      const total = mil.offsetHeight - innerHeight;
      return total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
    };

    const desenhar = (p, tempo) => {
      ctx.clearRect(0, 0, W, H);
      const f = suave(0.14, 0.48, p);
      const g = suave(0.42, 0.86, p);
      const s = cel * 0.56;
      const ex = escolhido.x, ey = escolhido.y;
      for (let k = 0; k < mods.length; k++) {
        const m = mods[k];
        const brilho = 0.82 + 0.18 * Math.sin(tempo * 0.0013 + m.fase);
        const a = (0.2 + m.tom * 0.45) * brilho * (1 - 0.88 * f);
        if (a < 0.012) continue;
        const dx = m.x - ex, dy = m.y - ey;
        const d = Math.hypot(dx, dy) || 1;
        const empurra = f * 28 * Math.min(1, 240 / d);
        ctx.globalAlpha = a;
        ctx.fillStyle = m.tom > 0.86 ? '#3F7A55' : (m.tom > 0.72 ? '#4B5059' : '#2B3139');
        forma(m.t, m.x + (dx / d) * empurra, m.y + (dy / d) * empurra, s, m.rot);
      }
      ctx.globalAlpha = 1;
      const tam = mix(s, alvo.R, g);
      const cx = mix(ex, alvo.x, g);
      const cy = mix(ey, alvo.y, g);
      if (f > 0.02 && g < 0.9) {
        ctx.globalAlpha = f * (1 - g) * (0.55 + 0.45 * Math.sin(tempo * 0.004));
        ctx.strokeStyle = '#C99A5B';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cx, cy, tam * 1.15 + 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = `rgb(${Math.round(mix(43, 201, f))},${Math.round(mix(49, 154, f))},${Math.round(mix(57, 91, f))})`;
      forma(2, cx, cy, tam, 0);
      if (g > 0.55) {
        const k = suave(0.55, 1, g);
        const pad = 20 + 14 * (1 - k);
        ctx.globalAlpha = k * 0.7;
        ctx.strokeStyle = '#C99A5B';
        ctx.lineWidth = 1;
        ctx.strokeRect(cx - tam / 2 - pad, cy - tam / 2 - pad, tam + pad * 2, tam + pad * 2);
        ctx.globalAlpha = k;
        ctx.fillStyle = '#E2BD86';
        ctx.font = `italic ${Math.round(Math.max(18, tam * 0.085))}px "Instrument Serif", Georgia, serif`;
        ctx.textBaseline = 'top';
        ctx.fillText('o seu caso', cx - tam / 2 - pad, cy + tam / 2 + pad + 12);
        ctx.globalAlpha = 1;
      }
    };

    const quadro = tempo => {
      if (!visivel) return;
      const p = progresso();
      desenhar(p, tempo);
      const fase = p < 0.3 ? 0 : (p < 0.62 ? 1 : 2);
      if (fase !== faseAtual) {
        faseAtual = fase;
        fases.forEach((el, i) => {
          el.classList.toggle('is-on', i === fase);
          el.classList.toggle('is-passou', i < fase);
        });
      }
      dica.style.opacity = p > 0.04 ? 0 : 1;
      requestAnimationFrame(quadro);
    };

    montar();
    new IntersectionObserver(([e]) => {
      const antes = visivel;
      visivel = e.isIntersecting;
      if (visivel && !antes) requestAnimationFrame(quadro);
    }).observe(mil);

    let tRes;
    addEventListener('resize', () => {
      clearTimeout(tRes);
      tRes = setTimeout(() => { montar(); desenhar(progresso(), performance.now()); }, 150);
    });
  }

  /* ---------------- Frentes: filtros e gaveta ---------------- */
  const AREAS = {
    societario: {
      nome: 'Empresarial e Societário', form: 'Empresarial e Societário', img: 'photo-1603796846097-bee99e4a601f',
      resumo: 'Contratos, sociedades, acordos de sócios e reorganizações, para que a empresa cresça com regras claras entre quem a constrói.',
      itens: ['Constituição, revisão e reorganização de empresas', 'Contratos empresariais e orientação jurídica em negociações', 'Acordos de sócios, deliberações e regras de governança', 'Entrada e saída de sócios e solução de conflitos', 'Acompanhamento jurídico contínuo da empresa']
    },
    tributario: {
      nome: 'Tributário', form: 'Tributário', img: 'photo-1554224155-6726b3ff858f',
      resumo: 'Planejamento, defesa administrativa e disputas judiciais, inclusive no CARF e nos Tribunais Superiores.',
      itens: ['Análise jurídica de obrigações e riscos tributários', 'Defesa em autos de infração e processos administrativos, inclusive no CARF', 'Questionamento judicial de cobranças tributárias', 'Acompanhamento de execuções fiscais e medidas sobre o patrimônio', 'Avaliação de alternativas de regularização e negociação de débitos']
    },
    penal: {
      nome: 'Penal Econômico', form: 'Penal Econômico', img: 'photo-1779700210487-a01758a3c55a',
      resumo: 'Prevenção de riscos penais na atividade da empresa e defesa de sócios e gestores em investigações e processos.',
      itens: ['Avaliação de riscos penais ligados à atividade empresarial', 'Acompanhamento de investigações e procedimentos criminais', 'Defesa de sócios, administradores e gestores', 'Apoio jurídico a empresas vítimas de fraudes e outros crimes', 'Orientação sobre controles internos e prevenção']
    },
    incorporacoes: {
      nome: 'Incorporações Imobiliárias', form: 'Incorporações Imobiliárias', img: 'photo-1485083269755-a7b559a4fe5e',
      resumo: 'Contratos com adquirentes, recebíveis, distratos, regularização e estruturação societária de empreendimentos.',
      itens: ['Contratos com adquirentes e gestão de recebíveis', 'Distratos e renegociações com compradores', 'Regularização de empreendimentos e unidades', 'Estruturação societária da incorporação', 'Gestão jurídica de condomínios']
    },
    tribunais: {
      nome: 'Tribunais Superiores', form: 'Tribunais Superiores (STJ/STF)', img: 'photo-1601782000994-aa2099bd26c6',
      resumo: 'Recursos, memoriais e sustentação oral no STJ e no STF, com estudo do caso desde a origem.',
      itens: ['Análise de viabilidade recursal', 'Recursos especiais e extraordinários', 'Memoriais, despachos e sustentação oral', 'Acompanhamento de pautas e julgamentos', 'Atuação conjunta com advogados de outros estados']
    },
    regulatorio: {
      nome: 'Agências Reguladoras', form: 'Agências Reguladoras', img: 'photo-1736383173563-30f833812031',
      resumo: 'Processos administrativos e regulatórios perante agências e órgãos federais, como CADE, ANEEL, Banco Central e Anvisa.',
      itens: ['Defesa em processos administrativos sancionadores', 'Atuação perante CADE, ANEEL, Banco Central e Anvisa', 'Memoriais e despachos junto aos órgãos', 'Integração entre a esfera administrativa e a judicial']
    },
    consultoria: {
      nome: 'Consultoria empresarial', form: 'Empresarial e Societário', img: 'photo-1721761602774-d483e6411dab',
      resumo: 'Estruturar operações, contratos e parcerias antes que o risco vire conflito.',
      itens: ['Análise de risco jurídico em operações e decisões', 'Revisão de contratos e parcerias', 'Organização societária e de governança', 'Suporte jurídico contínuo à gestão']
    },
    contratos: {
      nome: 'Contratos e Negociações', form: 'Empresarial e Societário', img: 'photo-1450101499163-c8848c66ca85',
      resumo: 'Redação, revisão e condução jurídica de negociações empresariais.',
      itens: ['Contratos com fornecedores, clientes e parceiros', 'Acompanhamento de negociações', 'Revisão de cláusulas de risco', 'Notificações e renegociações']
    },
    conflitos: {
      nome: 'Conflitos Societários', form: 'Conflitos entre sócios', img: 'photo-1431540015161-0bf868a2d407',
      resumo: 'Divergências entre sócios tratadas com estratégia, do acordo à disputa judicial.',
      itens: ['Mediação e negociação entre sócios', 'Retirada, exclusão e apuração de haveres', 'Disputas sobre administração e distribuição de lucros', 'Medidas judiciais urgentes']
    },
    patrimonial: {
      nome: 'Planejamento Patrimonial e Sucessório', form: 'Outro assunto', img: 'photo-1625795785654-5f676fa27d81',
      resumo: 'Organização do patrimônio e da sucessão, com atenção especial às empresas familiares.',
      itens: ['Estruturação patrimonial', 'Planejamento da sucessão na empresa familiar', 'Regras para a entrada de herdeiros', 'Acordos familiares e de sócios']
    },
    imoveis: {
      nome: 'Regularização de Imóveis', form: 'Outro assunto', img: 'photo-1598986347094-3857f4505fff',
      resumo: 'Regularização documental e registral de imóveis e empreendimentos.',
      itens: ['Diagnóstico da situação documental', 'Regularização junto a cartórios e órgãos públicos', 'Apoio jurídico em compra, venda e financiamento', 'Solução de pendências que travam negócios']
    },
    trabalhista: {
      nome: 'Trabalhista Empresarial', form: 'Outro assunto', img: 'photo-1606836559739-7b1d9fbf8a6e',
      resumo: 'Prevenção de passivos e defesa da empresa em demandas trabalhistas.',
      itens: ['Revisão de contratos e políticas internas', 'Cuidados na promoção de funcionários a sócios', 'Defesa em reclamações trabalhistas', 'Acordos e negociações']
    },
    agro: {
      nome: 'Agronegócio e Direito Agrário', form: 'Outro assunto', img: 'photo-1562702100-a38e4a6e79b3',
      resumo: 'Contratos agrários, propriedade rural e operações do agronegócio.',
      itens: ['Contratos de arrendamento e parceria rural', 'Regularização da propriedade rural', 'Operações de crédito e garantias do agro', 'Disputas envolvendo a atividade rural']
    },
    falencias: {
      nome: 'Falências e Recuperações Judiciais', form: 'Outro assunto', img: 'photo-1598383566790-e699aaea2bf3',
      resumo: 'Atuação para empresas devedoras e para credores em recuperação judicial e falência.',
      itens: ['Análise da situação da empresa em crise', 'Recuperação judicial e extrajudicial', 'Habilitação e defesa de créditos', 'Acompanhamento de processos de falência']
    }
  };

  const filtros = $$('.filtro');
  const cartoes = $$('#painel-frentes .frente');
  filtros.forEach(b => b.addEventListener('click', () => {
    const f = b.dataset.filtro;
    filtros.forEach(x => {
      const on = x === b;
      x.classList.toggle('is-on', on);
      x.setAttribute('aria-pressed', String(on));
    });
    cartoes.forEach(c => {
      const apaga = f !== 'todas' && !(c.dataset.tags || '').split(' ').includes(f);
      c.classList.toggle('is-apagada', apaga);
      c.tabIndex = apaga ? -1 : 0;
      c.setAttribute('aria-hidden', apaga ? 'true' : 'false');
    });
  }));

  const gaveta = $('#gaveta');
  const gavetaCaixa = $('.gaveta__caixa', gaveta);
  let areaAtual = null;
  let focoGaveta = null;

  const abrirGaveta = chave => {
    const a = AREAS[chave];
    if (!a) return;
    areaAtual = a;
    focoGaveta = document.activeElement;
    $('#gaveta-img').style.setProperty('--img', `url('${img(a.img, 1100)}')`);
    $('#gaveta-titulo').textContent = a.nome;
    $('#gaveta-resumo').textContent = a.resumo;
    const ul = $('#gaveta-lista');
    ul.textContent = '';
    a.itens.forEach((t, i) => {
      const li = document.createElement('li');
      const s = document.createElement('span');
      s.textContent = t;
      li.appendChild(s);
      li.style.setProperty('--i', i);
      ul.appendChild(li);
    });
    $('#gaveta-cta').textContent = `Conversar sobre ${a.nome}`;
    gaveta.hidden = false;
    gavetaCaixa.scrollTop = 0;
    document.body.classList.add('trava');
    requestAnimationFrame(() => requestAnimationFrame(() => gaveta.classList.add('is-aberta')));
    setTimeout(() => $('.fechar', gaveta).focus({ preventScroll: true }), 60);
  };
  const fecharGaveta = (devolverFoco = true) => {
    if (gaveta.hidden) return;
    gaveta.classList.remove('is-aberta');
    if ($('#modal').hidden) document.body.classList.remove('trava');
    setTimeout(() => { if (!gaveta.classList.contains('is-aberta')) gaveta.hidden = true; }, 700);
    if (devolverFoco && focoGaveta) focoGaveta.focus({ preventScroll: true });
  };
  cartoes.forEach(c => c.addEventListener('click', () => { if (c.dataset.area) abrirGaveta(c.dataset.area); }));
  $$('[data-fechar-gaveta]').forEach(b => b.addEventListener('click', () => fecharGaveta()));
  $('#gaveta-cta').addEventListener('click', () => {
    const a = areaAtual;
    fecharGaveta(false);
    abrirForm({ area: a.form, detalhe: a.nome });
  });

  /* ---------------- Diagnóstico ---------------- */
  const sinais = $$('#sinais input');
  const celulas = $$('#diag-mosaico span');
  const painelDiag = $('.diag__painel');
  const RES = [
    { t: 'Marque os sinais que você reconhece.', d: 'O resultado aparece aqui, na hora e sem cadastro.' },
    { t: 'Atenção pontual.', d: 'Alguns ajustes no contrato social ou um acordo de sócios bem escrito costumam resolver antes que vire conflito.' },
    { t: 'Hora de conversar.', d: 'O desgaste já começou. Organizar as regras agora custa menos do que discutir depois, com a empresa no meio.' },
    { t: 'Prioridade.', d: 'Há risco concreto de disputa societária. Vale uma análise jurídica antes da próxima decisão importante.' }
  ];
  let nSinais = 0;
  let nivelDiag = 0;
  const atualizarDiag = () => {
    nSinais = sinais.filter(s => s.checked).length;
    celulas.forEach((c, i) => {
      const on = i < nSinais;
      c.classList.toggle('is-aceso', on);
      c.style.borderRadius = on ? FORMAS[c.dataset.f] : '0';
    });
    $('#diag-n').textContent = nSinais;
    const nivel = nSinais === 0 ? 0 : nSinais <= 2 ? 1 : nSinais <= 5 ? 2 : 3;
    if (nivel !== nivelDiag) {
      nivelDiag = nivel;
      $('#diag-titulo').textContent = RES[nivel].t;
      $('#diag-texto').textContent = RES[nivel].d;
      painelDiag.classList.remove('is-pulso');
      void painelDiag.offsetWidth;
      painelDiag.classList.add('is-pulso');
    }
  };
  sinais.forEach(s => s.addEventListener('change', atualizarDiag));

  /* ---------------- Radar de Brasília ---------------- */
  const NOS = [
    { sigla: 'STF', nome: 'Supremo Tribunal Federal', anel: 1, ang: -55, desc: 'Recursos extraordinários, memoriais e sustentação oral em questões constitucionais que afetam empresas e empresários.' },
    { sigla: 'STJ', nome: 'Superior Tribunal de Justiça', anel: 1, ang: 125, desc: 'Recursos especiais, memoriais e sustentação oral, com estudo do processo desde a primeira instância.' },
    { sigla: 'CARF', nome: 'Conselho Administrativo de Recursos Fiscais', anel: 2, ang: 12, desc: 'Defesa em autos de infração e recursos no contencioso tributário federal, antes de a discussão chegar ao Judiciário.' },
    { sigla: 'CADE', nome: 'Conselho Administrativo de Defesa Econômica', anel: 2, ang: 80, desc: 'Acompanhamento e defesa em processos administrativos ligados à concorrência.' },
    { sigla: 'ANEEL', nome: 'Agência Nacional de Energia Elétrica', anel: 2, ang: 157, desc: 'Processos regulatórios e sancionadores de empresas do setor elétrico.' },
    { sigla: 'Bacen', nome: 'Banco Central do Brasil', anel: 2, ang: 216, desc: 'Processos administrativos sancionadores e questões regulatórias do sistema financeiro.' },
    { sigla: 'Anvisa', nome: 'Agência Nacional de Vigilância Sanitária', anel: 2, ang: 292, desc: 'Processos regulatórios e sancionadores de produtos e empresas sujeitos à vigilância sanitária.' },
    { sigla: 'Brasil', rotulo: 'Todo o país', nome: 'Processos em todo o país', anel: 3, ang: 90, desc: 'Atuação nacional a partir de Brasília, em conjunto com advogados locais quando o caso pede presença em outro estado.' }
  ];
  const RAIO = { 1: 20, 2: 34, 3: 46 };
  const caixaNos = $('.radar__nos');
  const raio = $('#radar-raio');
  const info = $('.radar__info');
  const botoesNo = [];
  const pos = (ang, r) => {
    const a = ang * Math.PI / 180;
    return { x: 50 + Math.cos(a) * r, y: 50 + Math.sin(a) * r };
  };
  if (caixaNos) {
    [20, 48, 70, 118, 140, 178, 196, 238, 256, 312, 334, 352].forEach((ang, i) => {
      const p = pos(ang, RAIO[3]);
      const d = document.createElement('span');
      d.className = 'ponto';
      d.style.left = p.x + '%';
      d.style.top = p.y + '%';
      d.style.setProperty('--d', (i * 0.37).toFixed(2) + 's');
      caixaNos.appendChild(d);
    });
    NOS.forEach((n, i) => {
      const p = pos(n.ang, RAIO[n.anel]);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'no';
      b.dataset.anel = n.anel;
      b.textContent = n.rotulo || n.sigla;
      b.style.left = p.x + '%';
      b.style.top = p.y + '%';
      b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', `${n.sigla}: ${n.nome}`);
      b.addEventListener('click', () => { pararCiclo(); selecionarNo(i); });
      caixaNos.appendChild(b);
      botoesNo.push(b);
    });
  }
  let noAtual = -1;
  const selecionarNo = i => {
    if (i === noAtual) return;
    noAtual = i;
    const n = NOS[i];
    botoesNo.forEach((b, k) => {
      b.classList.toggle('is-ativo', k === i);
      b.setAttribute('aria-pressed', String(k === i));
    });
    $('#radar-sigla').textContent = n.sigla;
    $('#radar-nome').textContent = n.nome;
    $('#radar-desc').textContent = n.desc;
    info.classList.remove('is-troca');
    void info.offsetWidth;
    info.classList.add('is-troca');
    raio.style.setProperty('--s', 0);
    raio.style.setProperty('--len', RAIO[n.anel] + '%');
    raio.style.setProperty('--ang', n.ang + 'deg');
    requestAnimationFrame(() => requestAnimationFrame(() => raio.style.setProperty('--s', 1)));
  };
  let cicloRadar = null;
  const pararCiclo = () => { clearInterval(cicloRadar); cicloRadar = null; };
  if (botoesNo.length) {
    selecionarNo(1);
    const mapa = $('#radar-mapa');
    mapa.addEventListener('pointerenter', () => { if (ponteiroFino) pararCiclo(); });
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !cicloRadar && !reduz && noAtual !== -2) {
        cicloRadar = setInterval(() => selecionarNo((noAtual + 1) % NOS.length), 4200);
      } else if (!e.isIntersecting) {
        pararCiclo();
      }
    }, { threshold: 0.3 }).observe(mapa);
  }

  /* ---------------- Método ---------------- */
  const listaPassos = $('#passos');
  if (listaPassos) {
    const passos = $$('.passo', listaPassos);
    const ioPasso = new IntersectionObserver(ents => {
      ents.forEach(e => {
        if (!e.isIntersecting) return;
        const p = e.target;
        p.classList.add('is-in');
        setTimeout(() => p.classList.add('is-pronto'), 1800);
        ioPasso.unobserve(p);
      });
    }, { threshold: 0.3 });
    passos.forEach(p => ioPasso.observe(p));

    /* Os módulos giram devagar enquanto a seção passa pela tela */
    if (!reduz) {
      const formasM = $$('.passo__forma', listaPassos);
      let pedido = false;
      const girar = () => {
        pedido = false;
        const rl = listaPassos.getBoundingClientRect();
        if (rl.bottom < -200 || rl.top > innerHeight + 200) return;
        /* Por ladrilho: -1 entrando, 0 no centro da tela, 1 saindo; o cubo deixa as formas retas na leitura */
        formasM.forEach((f, i) => {
          const r = f.parentElement.getBoundingClientRect();
          const g = Math.min(1, Math.max(-1, ((r.top + r.height / 2) - innerHeight / 2) / -(innerHeight / 2 + r.height / 2)));
          f.style.setProperty('--giro', ((i % 2 ? -1 : 1) * g * g * g * 90).toFixed(1));
        });
      };
      addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(girar); } }, { passive: true });
      girar();
    }
  }

  /* ---------------- Trilho arrastável ---------------- */
  const trilho = $('#trilho');
  const barraTrilho = $('#trilho-barra');
  if (trilho) {
    let arr = null;
    let arrastou = false;
    trilho.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      arr = { x: e.clientX, s: trilho.scrollLeft };
      arrastou = false;
    });
    addEventListener('pointermove', e => {
      if (!arr) return;
      const dx = e.clientX - arr.x;
      if (!arrastou && Math.abs(dx) > 5) { arrastou = true; trilho.classList.add('is-arrastando'); }
      if (arrastou) trilho.scrollLeft = arr.s - dx;
    });
    addEventListener('pointerup', () => {
      if (!arr) return;
      arr = null;
      setTimeout(() => trilho.classList.remove('is-arrastando'), 0);
    });
    trilho.addEventListener('click', e => {
      if (arrastou) { e.preventDefault(); e.stopPropagation(); arrastou = false; }
    }, true);
    trilho.addEventListener('dragstart', e => e.preventDefault());
    const passo = () => {
      const n = $('.nota', trilho);
      return n ? n.getBoundingClientRect().width + 18 : 320;
    };
    $$('[data-trilho]').forEach(b => b.addEventListener('click', () => {
      trilho.scrollBy({ left: Number(b.dataset.trilho) * passo(), behavior: reduz ? 'auto' : 'smooth' });
    }));
    const atualizarBarra = () => {
      const max = trilho.scrollWidth - trilho.clientWidth;
      const r = max > 0 ? trilho.scrollLeft / max : 0;
      barraTrilho.style.transform = `scaleX(${(0.12 + 0.88 * r).toFixed(3)})`;
    };
    trilho.addEventListener('scroll', atualizarBarra, { passive: true });
    atualizarBarra();
  }

  /* ---------------- Formulário de qualificação ---------------- */
  const modal = $('#modal');
  const caixaModal = $('.modal__caixa', modal);
  const form = $('#form-wpp');
  const sucesso = $('#sucesso');
  const nos = $$('.no-l', modal);
  const etapaTxt = $('#modal-etapa');
  const PERGUNTAS = ['perfil', 'area', 'momento'];
  let etapa = 1;
  let extra = {};
  let focoModal = null;
  let toqueOpcao = 0;

  const marcada = nome => !!form.querySelector(`input[name="${nome}"]:checked`);
  /* Só deixa pular para frente se as perguntas anteriores já foram respondidas */
  const podeIr = k => PERGUNTAS.slice(0, k - 1).every(marcada);

  const irEtapa = (n, volta = false) => {
    etapa = n;
    form.dataset.etapa = n;
    $$('.etapa', form).forEach(fs => {
      const on = Number(fs.dataset.etapa) === n;
      fs.classList.toggle('is-on', on);
      fs.classList.toggle('is-volta', on && volta);
    });
    nos.forEach((no, i) => {
      const k = i + 1;
      no.classList.toggle('is-atual', k === n);
      no.classList.toggle('is-feito', k < n);
      const b = $('button', no);
      if (b) b.disabled = k === n || !(k < n || podeIr(k));
    });
    etapaTxt.textContent = `Pergunta ${n} de 4`;
    $$('.erro', form).forEach(e => e.classList.remove('is-visivel'));
    caixaModal.scrollTop = 0;
  };

  const focarEtapa = () => {
    const fs = $(`.etapa[data-etapa="${etapa}"]`, form);
    const alvo = $('input:checked', fs) || $('input', fs);
    if (alvo) alvo.focus({ preventScroll: true });
  };

  const campos = form.elements;

  /* Linha do tempo: cada resposta aparece ao lado e o marco leva de volta à pergunta */
  const rotulo = nome => {
    const r = form.querySelector(`input[name="${nome}"]:checked`);
    return r ? r.nextElementSibling.textContent.trim() : '';
  };
  const mostrar = (nome, txt) => {
    const el = $(`[data-resp="${nome}"]`, modal);
    if (el.textContent === txt) return;
    el.textContent = txt;
    el.classList.toggle('is-novo', false);
    void el.offsetWidth;
    el.classList.toggle('is-novo', !!txt);
  };
  const atualizarResp = () => {
    PERGUNTAS.forEach(n => mostrar(n, rotulo(n)));
    const primeiroNome = campos.nome.value.trim().split(/\s+/)[0] || '';
    mostrar('contato', [primeiroNome, campos.fone.value.trim()].filter(Boolean).join(' · '));
    if (!form.hidden) nos.forEach((no, i) => {
      const b = $('button', no);
      if (b) b.disabled = i + 1 === etapa || !(i + 1 < etapa || podeIr(i + 1));
    });
  };
  $$('button[data-ir]', modal).forEach(b => b.addEventListener('click', () => {
    const k = Number(b.dataset.ir);
    if (k === etapa || form.hidden || !podeIr(k)) return;
    irEtapa(k, k < etapa);
    focarEtapa();
  }));
  form.addEventListener('change', atualizarResp);
  campos.nome.addEventListener('input', atualizarResp);

  const validar = n => {
    if (n <= 3) {
      const nome = ['perfil', 'area', 'momento'][n - 1];
      const ok = !!form.querySelector(`input[name="${nome}"]:checked`);
      $(`[data-erro="${nome}"]`, form).classList.toggle('is-visivel', !ok);
      return ok;
    }
    const nome = campos.nome.value.trim();
    const fone = campos.fone.value.replace(/\D/g, '');
    const okNome = nome.length >= 2;
    const okFone = fone.length >= 10 && fone.length <= 11;
    const okAceite = campos.aceite.checked;
    campos.nome.closest('.campo').classList.toggle('is-invalido', !okNome);
    campos.fone.closest('.campo').classList.toggle('is-invalido', !okFone);
    const ok = okNome && okFone && okAceite;
    $('[data-erro="contato"]', form).classList.toggle('is-visivel', !ok);
    if (!ok) (!okNome ? campos.nome : !okFone ? campos.fone : campos.aceite).focus();
    return ok;
  };

  $('#form-avancar').addEventListener('click', () => {
    if (validar(etapa) && etapa < 4) { irEtapa(etapa + 1); focarEtapa(); }
  });
  $('#form-voltar').addEventListener('click', () => {
    if (etapa > 1) { irEtapa(etapa - 1, true); focarEtapa(); }
  });

  /* Avança sozinho quando a escolha é feita com toque ou clique */
  $$('.opcao', form).forEach(l => l.addEventListener('pointerdown', () => { toqueOpcao = performance.now(); }));
  $$('.opcao input', form).forEach(inp => inp.addEventListener('change', () => {
    const daEtapa = Number(inp.closest('.etapa').dataset.etapa);
    if (daEtapa !== etapa || etapa > 3) return;
    if (performance.now() - toqueOpcao > 900) return;
    setTimeout(() => { if (etapa === daEtapa && validar(etapa)) { irEtapa(etapa + 1); focarEtapa(); } }, 340);
  }));

  /* Máscara de telefone */
  campos.fone.addEventListener('input', e => {
    const d = e.target.value.replace(/\D/g, '').slice(0, 11);
    let v = d;
    if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 6) {
      const corte = d.length === 11 ? 7 : 6;
      v = `(${d.slice(0, 2)}) ${d.slice(2, corte)}-${d.slice(corte)}`;
    }
    e.target.value = v;
    atualizarResp();
  });

  const escolhido = nome => {
    const r = form.querySelector(`input[name="${nome}"]:checked`);
    return r ? r.value : '';
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (etapa !== 4) { $('#form-avancar').click(); return; }
    if (!validar(4)) return;
    const v = n => (campos[n].value || '').trim();
    const linhas = [
      'Olá! Vim pelo site do Araújo Lima Advogados e gostaria de uma orientação inicial.',
      '',
      `*Nome:* ${v('nome')}`,
      `*WhatsApp:* ${v('fone')}`
    ];
    if (v('cidade')) linhas.push(`*Cidade/UF:* ${v('cidade')}`);
    if (v('empresa')) linhas.push(`*Empresa:* ${v('empresa')}`);
    linhas.push(`*Perfil:* ${escolhido('perfil')}`, `*Assunto:* ${escolhido('area')}`);
    if (extra.detalhe && extra.detalhe !== escolhido('area')) linhas.push(`*Área vista no site:* ${extra.detalhe}`);
    linhas.push(`*Momento:* ${escolhido('momento')}`);
    if (extra.origem === 'diagnostico') linhas.push(`*Diagnóstico societário do site:* ${nSinais} de 9 sinais marcados`);
    if (v('resumo')) linhas.push('', `*Resumo:* ${v('resumo')}`);
    const link = `https://wa.me/${WPP}?text=${encodeURIComponent(linhas.join('\n'))}`;

    window.open(link, '_blank', 'noopener');

    $('#sucesso-wpp').href = link;
    const primeiro = v('nome').split(/\s+/)[0];
    $('#sucesso-titulo').textContent = primeiro ? `Tudo certo, ${primeiro}!` : 'Tudo certo!';
    nos.forEach(no => {
      no.classList.remove('is-atual');
      no.classList.add('is-feito');
      const b = $('button', no);
      if (b) b.disabled = true;
    });
    etapaTxt.textContent = 'Formulário concluído';
    form.hidden = true;
    sucesso.hidden = false;
    caixaModal.scrollTop = 0;
    setTimeout(() => $('#sucesso-titulo').focus({ preventScroll: true }), 60);
  });

  const refazer = () => {
    form.reset();
    extra = {};
    $$('.campo', form).forEach(c => c.classList.remove('is-invalido'));
    sucesso.hidden = true;
    form.hidden = false;
    irEtapa(1);
    atualizarResp();
  };
  $('#sucesso-refazer').addEventListener('click', () => { refazer(); focarEtapa(); });

  const abrirForm = (o = {}) => {
    fecharMenu();
    focoModal = document.activeElement;
    if (!sucesso.hidden) refazer();
    extra = { origem: o.origem || '', detalhe: o.detalhe || '' };
    if (o.area) {
      const r = form.querySelector(`input[name="area"][value="${CSS.escape(o.area)}"]`);
      if (r) r.checked = true;
    }
    let inicio = 1;
    if (o.perfil) {
      const r = form.querySelector(`input[name="perfil"][value="${CSS.escape(o.perfil)}"]`);
      if (r) { r.checked = true; inicio = 2; }
    }
    irEtapa(inicio);
    atualizarResp();
    modal.hidden = false;
    document.body.classList.add('trava');
    requestAnimationFrame(() => requestAnimationFrame(() => modal.classList.add('is-aberto')));
    setTimeout(focarEtapa, 140);
  };

  const fecharForm = () => {
    if (modal.hidden) return;
    modal.classList.remove('is-aberto');
    if (gaveta.hidden) document.body.classList.remove('trava');
    setTimeout(() => { if (!modal.classList.contains('is-aberto')) modal.hidden = true; }, 650);
    if (focoModal && document.contains(focoModal)) focoModal.focus({ preventScroll: true });
  };

  $$('[data-abrir-form]').forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    abrirForm({
      area: b.dataset.area,
      perfil: b.dataset.perfil,
      origem: b.dataset.origem,
      detalhe: b.dataset.area
    });
  }));
  $$('[data-fechar]', modal).forEach(b => b.addEventListener('click', fecharForm));

  /* Teclado: Esc fecha, Tab circula dentro do diálogo aberto */
  const prenderFoco = (cont, e) => {
    const foc = $$('a[href], button:not([disabled]), input:not([disabled]), textarea, [tabindex]:not([tabindex="-1"])', cont)
      .filter(el => el.offsetParent !== null && !el.closest('[hidden]') && getComputedStyle(el).visibility !== 'hidden');
    if (!foc.length) return;
    const primeiro = foc[0];
    const ultimo = foc[foc.length - 1];
    if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
  };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!modal.hidden) fecharForm();
      else if (!gaveta.hidden) fecharGaveta();
      else if (!menuMovel.hidden) { fecharMenu(); hamb.focus(); }
    } else if (e.key === 'Tab') {
      if (!modal.hidden) prenderFoco(caixaModal, e);
      else if (!gaveta.hidden) prenderFoco(gavetaCaixa, e);
    }
  });

  /* Ano */
  const ano = $('#ano');
  if (ano) ano.textContent = new Date().getFullYear();
})();
