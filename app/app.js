// App do Jornal: lê dados/hoje.json (ou uma edição antiga) e monta a página.
// Duas línguas: PT (tudo, com o estrangeiro traduzido) e EN (só o que já veio em inglês, sem tradução).
'use strict';

// ---------- textos nas duas línguas ----------
const T = {
  pt: {
    carregando: 'Carregando o jornal…', erro: 'Não deu para carregar o jornal. Confira a internet e tente de novo.',
    semInternet: 'Sem internet: mostrando a última edição baixada.', nenhuma: 'Nenhuma notícia por enquanto.',
    capa: 'Capa', manchete: 'Manchete', destaques: 'Destaques', verTudo: 'Ver tudo', edicaoAnterior: 'edição anterior',
    atualizado: (h, n, f) => `Atualizado às ${h} · ${n} notícias de ${f} fontes`,
    rodape: 'Só fatos. Cada notícia mostra de onde veio e para que lado a fonte costuma puxar.',
    toqueLer: 'Toque para ler mais.', fonte: 'Fonte', oQueE: 'O que é isso?',
    semResumo: 'A fonte não mandou resumo. Toque em "Ler o original".', selosDesta: 'Selos desta notícia',
    pais: 'País', paisTexto: 'De onde é o veículo que publicou.', quemPublicou: 'Quem publicou', fontesN: (n) => `${n} fontes`,
    lerOriginal: 'Ler o original ↗', verCores: 'Ver todas as cores', oQueSaoSelos: 'O que são os selos',
    introSelos: 'A bolinha no canto de cada notícia mostra que tipo de fonte publicou. Assim você sabe de onde vem antes de ler.',
    cores: 'Cores', selosPequenos: 'Selos pequenos', edicoes: 'Edições', hoje: 'Hoje', semEdicoes: 'Sem internet para buscar as edições.',
    lingua: 'Language: English', linguaCurta: 'EN',
    origem: 'As cores vêm de avaliadores independentes de imprensa (Media Bias/Fact Check, AllSides e Ad Fontes Media). São um aviso, não uma sentença: a fonte não mente por ter uma cor.',
    traduzido: 'Traduzido', traduzidoTexto: (l) => `A matéria original foi escrita em ${l} e traduzida para o português por um programa de tradução automática. Toque em "Ler o original" para ver o texto de origem.`,
    original: (l) => `Original em ${l}`, originalTexto: (l) => `A matéria foi escrita em ${l} e ainda não foi traduzida.`,
    revisado: 'Estudo revisado', revisadoTexto: 'O estudo passou pela revisão de outros cientistas antes de ser publicado. É o tipo mais confiável.',
    pre: 'Pré-publicação', preTexto: 'O estudo ainda NÃO foi revisado por outros cientistas. Pode mudar ou estar errado: leia com cautela.',
    varias: 'Várias fontes', variasTexto: (n) => `${n} veículos diferentes publicaram este mesmo fato. Quanto mais fontes, mais confirmado.`,
    legenda: [['🏳️', 'Bandeira', 'País do veículo.'], ['🌐', 'Traduzido', 'A matéria veio de fora e foi traduzida por programa.'],
      ['🔬', 'Estudo revisado', 'Outros cientistas conferiram antes de publicar.'], ['⏳', 'Pré-publicação', 'Estudo ainda não conferido por outros cientistas.'],
      ['📰', 'Várias fontes', 'O mesmo fato saiu em mais de um veículo.']],
    idiomas: { en: 'inglês', es: 'espanhol', fr: 'francês', de: 'alemão', it: 'italiano', ja: 'japonês', zh: 'chinês', pt: 'português' },
    paises: { BR: 'Brasil', GB: 'Reino Unido', US: 'Estados Unidos', DE: 'Alemanha', FR: 'França', ES: 'Espanha', PT: 'Portugal' },
    temas: { tecnologia: 'Tecnologia', inovacao: 'Inovação', ciencia: 'Ciência', estudos: 'Estudos novos', economia: 'Economia e mundo', curiosidades: 'Curiosidades' },
    tendencias: {
      neutro: ['Neutro', 'Avaliadores independentes de imprensa consideram esta fonte de centro, sem puxar para um lado.'],
      cientifica: ['Científica', 'Revista científica, universidade ou agência espacial. Fala de ciência, não de política.'],
      'centro-esquerda': ['Centro-esquerda', 'Os fatos são confiáveis, mas a fonte puxa um pouco para a esquerda na escolha dos assuntos ou no tom.'],
      'centro-direita': ['Centro-direita', 'Os fatos são confiáveis, mas a fonte puxa um pouco para a direita na escolha dos assuntos ou no tom.'],
      esquerda: ['Esquerda', 'A fonte puxa forte para a esquerda.'], direita: ['Direita', 'A fonte puxa forte para a direita.'],
      oficial: ['Oficial de governo', 'Mídia pública, paga por um governo. Boa para dados e anúncios oficiais; pode evitar criticar quem está no poder.'],
      comunicado: ['Comunicado', 'Texto escrito pela própria universidade ou empresa sobre o próprio trabalho. Bom para saber da novidade, mas tende a "vender" o resultado.'],
    },
    tempo: { min: (n) => `há ${n} min`, h: (n) => `há ${n} h`, ontem: 'ontem', dias: (n) => `há ${n} dias` },
    locale: 'pt-BR',
  },
  en: {
    carregando: 'Loading the paper…', erro: "Couldn't load the paper. Check your connection and try again.",
    semInternet: 'Offline: showing the last edition downloaded.', nenhuma: 'No news yet.',
    capa: 'Front page', manchete: 'Top story', destaques: 'Highlights', verTudo: 'See all', edicaoAnterior: 'past edition',
    atualizado: (h, n, f) => `Updated at ${h} · ${n} stories from ${f} sources`,
    rodape: 'Just facts. Every story shows where it came from and which way the source tends to lean.',
    toqueLer: 'Tap to read more.', fonte: 'Source', oQueE: 'What is this?',
    semResumo: 'The source sent no summary. Tap "Read the original".', selosDesta: 'Labels on this story',
    pais: 'Country', paisTexto: 'Where the outlet is based.', quemPublicou: 'Published by', fontesN: (n) => `${n} sources`,
    lerOriginal: 'Read the original ↗', verCores: 'See all colors', oQueSaoSelos: 'What the labels mean',
    introSelos: 'The dot in the corner of each story shows what kind of source published it, so you know where it comes from before reading.',
    cores: 'Colors', selosPequenos: 'Small labels', edicoes: 'Editions', hoje: 'Today', semEdicoes: 'No connection to fetch editions.',
    lingua: 'Língua: Português', linguaCurta: 'PT',
    origem: 'Colors come from independent media raters (Media Bias/Fact Check, AllSides and Ad Fontes Media). They are a heads-up, not a verdict: a source is not lying because of its color.',
    traduzido: 'Translated', traduzidoTexto: () => '', original: (l) => `Original in ${l}`, originalTexto: (l) => `This story was written in ${l}.`,
    revisado: 'Peer-reviewed', revisadoTexto: 'The study was checked by other scientists before publication. The most reliable kind.',
    pre: 'Preprint', preTexto: 'The study has NOT been peer-reviewed yet. It may change or be wrong: read with caution.',
    varias: 'Several sources', variasTexto: (n) => `${n} different outlets reported this same fact. The more sources, the better confirmed.`,
    legenda: [['🏳️', 'Flag', "Outlet's country."], ['🔬', 'Peer-reviewed', 'Other scientists checked it before publication.'],
      ['⏳', 'Preprint', 'Not yet checked by other scientists.'], ['📰', 'Several sources', 'The same fact was reported by more than one outlet.']],
    idiomas: { en: 'English', pt: 'Portuguese', es: 'Spanish', fr: 'French', de: 'German' },
    paises: { BR: 'Brazil', GB: 'United Kingdom', US: 'United States', DE: 'Germany', FR: 'France', ES: 'Spain', PT: 'Portugal' },
    temas: { tecnologia: 'Technology', inovacao: 'Innovation', ciencia: 'Science', estudos: 'New studies', economia: 'Economy & world', curiosidades: 'Curiosities' },
    tendencias: {
      neutro: ['Neutral', 'Independent media raters consider this source centrist, not leaning either way.'],
      cientifica: ['Scientific', 'Scientific journal, university or space agency. Covers science, not politics.'],
      'centro-esquerda': ['Center-left', 'Facts are reliable, but the source leans slightly left in story choice or tone.'],
      'centro-direita': ['Center-right', 'Facts are reliable, but the source leans slightly right in story choice or tone.'],
      esquerda: ['Left', 'The source leans strongly left.'], direita: ['Right', 'The source leans strongly right.'],
      oficial: ['Government media', 'Publicly funded by a government. Good for official data; may avoid criticizing those in power.'],
      comunicado: ['Press release', 'Written by the university or company about its own work. Good to learn what is new, but tends to "sell" the result.'],
    },
    tempo: { min: (n) => `${n} min ago`, h: (n) => `${n} h ago`, ontem: 'yesterday', dias: (n) => `${n} days ago` },
    locale: 'en-GB',
  },
};

// ---------- utilidades ----------
const $ = (s) => document.querySelector(s);
function el(tag, attrs = {}, ...filhos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat()) if (f != null && f !== false) e.append(f.nodeType ? f : String(f));
  return e;
}
const guardar = { ler: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, gravar: (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem espaço */ } } };
const linkSeguro = (u) => (/^https?:\/\//i.test(u || '') ? u : null);
const bandeira = (cc) => (cc && cc.length === 2 ? String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0))) : '');
const fraseUm = (t) => {
  if (!t) return '';
  const m = t.match(/^(.{40,}?[.!?])(\s|$)/);
  const f = m ? m[1] : t;
  return f.length > 220 ? f.slice(0, 217).replace(/\s+\S*$/, '') + '…' : f;
};

// ---------- estado ----------
let lingua = guardar.ler('lingua') || 'pt';
let L = T[lingua];
let dados = null;
let abaAtual = 'capa';
let diaAtual = null; // null = hoje (mais recente)

const dataLonga = (dia) => {
  const t = new Date(dia + 'T12:00:00').toLocaleDateString(L.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return t.charAt(0).toUpperCase() + t.slice(1);
};
function haQuanto(iso) {
  const min = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (min < 60) return L.tempo.min(Math.max(1, min));
  const h = Math.round(min / 60);
  if (h < 24) return L.tempo.h(h);
  const d = Math.round(h / 24);
  return d === 1 ? L.tempo.ontem : L.tempo.dias(d);
}
const nomeTema = (id) => L.temas[id] || dados.temas[id];
const tend = (t) => L.tendencias[t] || [t, ''];
const nomeIdioma = (c) => L.idiomas[c] || c;

// Notícias visíveis na língua escolhida
function visiveis() {
  if (lingua === 'en') return dados.noticias.filter((n) => n.idioma === 'en');
  return dados.noticias;
}
// Título e resumo na língua escolhida
function textos(n) {
  if (lingua === 'pt' && n.pt) return { titulo: n.pt.titulo || n.titulo, resumo: n.pt.resumo ?? n.resumo, traduzido: true };
  return { titulo: n.titulo, resumo: n.resumo, traduzido: false };
}

// ---------- carregar ----------
async function carregar(dia) {
  const url = dia ? `dados/edicoes/${dia}.json` : 'dados/hoje.json';
  try {
    const r = await fetch(url, { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    dados = await r.json();
    diaAtual = dia || null;
    mostrarAviso(null);
  } catch {
    if (!dados) {
      $('#conteudo').replaceChildren(el('p', { class: 'vazio' }, L.erro));
      return;
    }
    mostrarAviso(L.semInternet);
  }
  montar();
}
function mostrarAviso(msg) {
  const a = $('#aviso');
  a.hidden = !msg;
  a.textContent = msg || '';
}

// ---------- montar a página ----------
function montar() {
  document.documentElement.lang = lingua === 'pt' ? 'pt-BR' : 'en';
  $('#btn-lingua').textContent = L.linguaCurta;
  $('#btn-lingua').setAttribute('aria-label', L.lingua);
  $('#rodape-texto').textContent = L.rodape;
  $('#data-edicao').textContent = dataLonga(dados.dia || dados.geradoEm.slice(0, 10)) + (diaAtual ? ' · ' + L.edicaoAnterior : '');
  const hora = new Date(dados.geradoEm).toLocaleTimeString(L.locale, { hour: '2-digit', minute: '2-digit' });
  const lista = visiveis();
  const nFontes = new Set(lista.flatMap((n) => n.fontes.map((f) => f.id))).size;
  $('#rodape-info').textContent = L.atualizado(hora, lista.length, nFontes);
  montarAbas(lista);
  $('#conteudo').replaceChildren(...(abaAtual === 'capa' ? capa(lista) : secaoInteira(lista, abaAtual)));
  window.scrollTo({ top: 0 });
}

const contarTemas = (lista) => lista.reduce((c, n) => ((c[n.tema] = (c[n.tema] || 0) + 1), c), {});

function montarAbas(lista) {
  const conta = contarTemas(lista);
  if (abaAtual !== 'capa' && !conta[abaAtual]) abaAtual = 'capa';
  const abas = [['capa', L.capa], ...Object.keys(dados.temas).filter((id) => conta[id]).map((id) => [id, nomeTema(id)])];
  $('#abas').replaceChildren(...abas.map(([id, nome]) => el('button', {
    class: 'aba', 'aria-current': id === abaAtual ? 'true' : 'false',
    onclick: () => { abaAtual = id; montar(); },
  }, nome)));
}

// Capa: manchete + destaques variados + um pouco de cada tema
function capa(ns) {
  if (!ns.length) return [el('p', { class: 'vazio' }, L.nenhuma)];
  const conta = contarTemas(ns);
  const manchete = ns.find((n) => n.imagem) || ns[0];
  const usadas = new Set([manchete.id]);
  const porFonte = {}, porTema = {};
  const destaques = [];
  for (const n of ns) {
    if (destaques.length >= 5) break;
    if (usadas.has(n.id)) continue;
    const f = n.fontes[0].id;
    if ((porFonte[f] || 0) >= 1 || (porTema[n.tema] || 0) >= 2) continue;
    porFonte[f] = (porFonte[f] || 0) + 1;
    porTema[n.tema] = (porTema[n.tema] || 0) + 1;
    destaques.push(n); usadas.add(n.id);
  }
  const partes = [
    el('div', { class: 'rotulo-manchete' }, L.manchete),
    cartao(manchete, 'manchete'),
    secao(L.destaques, destaques, null, conta),
  ];
  for (const id of Object.keys(dados.temas)) {
    const dele = ns.filter((n) => n.tema === id && !usadas.has(n.id)).slice(0, 4);
    if (dele.length) partes.push(secao(nomeTema(id), dele, id, conta));
  }
  return partes;
}

function secaoInteira(ns, tema) {
  return [secao(nomeTema(tema), ns.filter((n) => n.tema === tema), null, {})];
}

function secao(titulo, lista, temaVerTudo, conta) {
  return el('section', { class: 'secao' },
    el('div', { class: 'secao-cabeca' },
      el('h2', {}, titulo),
      temaVerTudo && conta[temaVerTudo] > lista.length
        ? el('button', { class: 'ver-tudo', onclick: () => { abaAtual = temaVerTudo; montar(); } }, `${L.verTudo} (${conta[temaVerTudo]})`)
        : null),
    el('div', { class: 'lista duas' }, lista.map((n) => cartao(n, n.imagem ? '' : 'compacto'))));
}

// ---------- cartão ----------
function cartao(n, tipo) {
  const t = n.selos.tendencia;
  const img = linkSeguro(n.imagem);
  const tx = textos(n);
  const resumo = fraseUm(tx.resumo);
  return el('article', {
    class: `cartao ${tipo || ''} ${img ? 'tem-img' : ''}`, tabindex: '0', role: 'button',
    'aria-label': `${tx.titulo}. ${L.toqueLer}`,
    onclick: () => lerMais(n),
    onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lerMais(n); } },
  },
  img ? el('div', { class: 'cartao-img' }, imagem(img)) : null,
  el('button', {
    class: `bolinha t-${t}`, 'aria-label': `${L.fonte} ${tend(t)[0]}. ${L.oQueE}`,
    onclick: (e) => { e.stopPropagation(); explicarTendencia(t); },
  }),
  el('div', { class: 'cartao-corpo' },
    el('div', { class: 'cartao-tema' }, nomeTema(n.tema)),
    el('h3', {}, tx.titulo),
    resumo ? el('p', { class: 'resumo' }, resumo) : null,
    el('div', { class: 'cartao-pe' },
      el('span', { class: 'fonte-nome' }, `${bandeira(n.selos.pais)} ${n.fontes[0].nome}`),
      el('span', {}, '· ' + haQuanto(n.data)),
      ...selosExtras(n).map(([txt, titulo, texto]) => el('button', {
        class: 'selo', onclick: (e) => { e.stopPropagation(); explicarSelo(titulo, texto); },
      }, txt)))));
}

function imagem(src) {
  const i = el('img', { src, alt: '', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' });
  i.addEventListener('error', () => i.parentElement?.remove());
  return i;
}

// selos pequenos: [texto do selo, título da explicação, explicação]
function selosExtras(n) {
  const s = n.selos, lista = [];
  if (lingua === 'pt' && s.idioma !== 'pt') {
    const idi = nomeIdioma(s.idioma);
    lista.push(n.pt ? [`🌐 ${L.traduzido}`, L.traduzido, L.traduzidoTexto(idi)] : [L.original(idi), L.original(idi), L.originalTexto(idi)]);
  }
  if (s.estudo === 'revisado') lista.push([L.revisado, L.revisado, L.revisadoTexto]);
  if (s.estudo === 'pre-publicacao') lista.push([L.pre, L.pre, L.preTexto]);
  if (s.variasFontes > 1) lista.push([L.fontesN(s.variasFontes), L.varias, L.variasTexto(s.variasFontes)]);
  return lista;
}

// ---------- gaveta ----------
const gaveta = $('#gaveta');
function abrirGaveta(...conteudo) {
  $('#gaveta-corpo').replaceChildren(...conteudo);
  if (!gaveta.open) gaveta.showModal();
  gaveta.scrollTop = 0;
}
$('#gaveta-fechar').addEventListener('click', () => gaveta.close());
gaveta.addEventListener('click', (e) => { if (e.target === gaveta) gaveta.close(); }); // toque fora fecha

function lerMais(n) {
  const t = n.selos.tendencia;
  const img = linkSeguro(n.imagem);
  const original = linkSeguro(n.link);
  const tx = textos(n);
  abrirGaveta(
    el('p', { class: 'meta' }, `${nomeTema(n.tema)} · ${haQuanto(n.data)}`),
    el('h2', { id: 'gaveta-titulo' }, tx.titulo),
    img ? el('div', { class: 'imagem-grande' }, imagem(img)) : null,
    tx.resumo ? el('p', { class: 'texto' }, tx.resumo) : el('p', { class: 'texto meta' }, L.semResumo),
    el('h4', {}, L.selosDesta),
    el('ul', { class: 'explica' },
      itemExplica(el('span', { class: `ponto t-${t}` }), `${L.fonte} ${tend(t)[0]}`, tend(t)[1]),
      itemExplica(el('span', { class: 'emoji' }, bandeira(n.selos.pais)), `${L.pais}: ${L.paises[n.selos.pais] || n.selos.pais}`, L.paisTexto),
      ...selosExtras(n).map(([, titulo, texto]) => itemExplica(el('span', { class: 'emoji' }, '•'), titulo, texto))),
    el('h4', {}, n.fontes.length > 1 ? `${L.quemPublicou} (${L.fontesN(n.fontes.length)})` : L.quemPublicou),
    el('ul', { class: 'fontes-lista' }, n.fontes.map((f) => {
      const u = linkSeguro(f.link);
      return el('li', {}, el(u ? 'a' : 'div', { href: u, target: '_blank', rel: 'noopener noreferrer' },
        el('span', { class: `t-${f.tendencia}`, style: 'width:10px;height:10px;border-radius:50%;background:var(--cor);flex:none' }),
        el('span', {}, el('span', { class: 'f-nome' }, `${bandeira(f.pais)} ${f.nome}`), el('span', { class: 'f-titulo' }, f.titulo))));
    })),
    original ? el('a', { class: 'botao-principal', href: original, target: '_blank', rel: 'noopener noreferrer' }, L.lerOriginal) : null,
  );
}

function itemExplica(icone, titulo, texto) {
  return el('li', {}, icone, el('div', {}, el('b', {}, titulo), texto ? el('span', {}, texto) : null));
}

function explicarTendencia(t) {
  abrirGaveta(
    el('h2', { id: 'gaveta-titulo' }, `${L.fonte} ${tend(t)[0]}`),
    el('p', { class: 'texto' }, tend(t)[1]),
    el('p', { class: 'meta' }, L.origem),
    el('button', { class: 'botao-principal', onclick: explicarTodos }, L.verCores));
}
function explicarSelo(titulo, texto) {
  abrirGaveta(el('h2', { id: 'gaveta-titulo' }, titulo), el('p', { class: 'texto' }, texto));
}
function explicarTodos() {
  abrirGaveta(
    el('h2', { id: 'gaveta-titulo' }, L.oQueSaoSelos),
    el('p', { class: 'meta' }, L.introSelos),
    el('h4', {}, L.cores),
    el('ul', { class: 'explica' }, ['neutro', 'cientifica', 'centro-esquerda', 'centro-direita', 'oficial', 'comunicado']
      .map((t) => itemExplica(el('span', { class: `ponto t-${t}` }), tend(t)[0], tend(t)[1]))),
    el('h4', {}, L.selosPequenos),
    el('ul', { class: 'explica' }, L.legenda.map(([e, a, b]) => itemExplica(el('span', { class: 'emoji' }, e), a, b))),
    el('p', { class: 'meta', style: 'margin-top:18px' }, L.origem));
}
$('#btn-selos').addEventListener('click', explicarTodos);

// ---------- língua ----------
$('#btn-lingua').addEventListener('click', () => {
  lingua = lingua === 'pt' ? 'en' : 'pt';
  L = T[lingua];
  guardar.gravar('lingua', lingua);
  if (dados) montar();
});

// ---------- edições anteriores ----------
$('#btn-edicoes').addEventListener('click', async () => {
  let dias = [];
  try { dias = (await (await fetch('dados/edicoes/indice.json', { cache: 'no-cache' })).json()).dias; } catch { /* sem internet */ }
  abrirGaveta(
    el('h2', { id: 'gaveta-titulo' }, L.edicoes),
    dias.length ? el('ul', { class: 'lista-edicoes' }, dias.map((d, i) => el('li', {}, el('button', {
      'aria-current': (i === 0 ? !diaAtual : diaAtual === d) ? 'true' : 'false',
      onclick: () => { gaveta.close(); abaAtual = 'capa'; carregar(i === 0 ? null : d); },
    }, (i === 0 ? L.hoje + ' · ' : '') + dataLonga(d))))) : el('p', { class: 'meta' }, L.semEdicoes));
});

// ---------- começar ----------
$('#conteudo').replaceChildren(el('p', { class: 'carregando' }, L.carregando));
carregar();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
// quando volta pro app depois de um tempo, busca notícia nova
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && !diaAtual && dados && Date.now() - Date.parse(dados.geradoEm) > 30 * 60000) carregar();
});
