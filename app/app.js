// App do Jornal: lê dados/hoje.json (ou uma edição antiga) e monta a página.
// Duas línguas: PT (tudo, com o estrangeiro traduzido) e EN (só o que já veio em inglês).
// Seções lado a lado: arrastar pro lado troca de seção. Temas iguais ao PGR (Prata, Céu, Pérola; claro/escuro).
'use strict';

// ---------- textos nas duas línguas ----------
const T = {
  pt: {
    erro: 'Não deu para carregar o jornal. Confira a internet e tente de novo.',
    semInternet: 'Sem internet: mostrando a última edição baixada.', nenhuma: 'Nenhuma notícia por enquanto.', carregando: 'Carregando…',
    capa: 'Capa', destaques: 'Destaques', verTudo: 'Ver tudo', edicaoAnterior: 'edição anterior',
    atualizado: (h, n) => `Atualizado às ${h} · ${n} notícias`,
    toqueLer: 'Toque para ler mais.', fonte: 'Fonte', oQueE: 'O que é isso?',
    semResumo: 'A fonte não mandou resumo. Toque em "Ler a matéria completa".', selosDesta: 'Selos desta notícia',
    pais: 'País', paisTexto: 'De onde é o veículo que publicou.', quemPublicou: 'Quem publicou', fontesN: (n) => `${n} fontes`,
    lerOriginal: 'Ler a matéria completa', verCores: 'Ver todas as cores', oQueSaoSelos: 'O que são os selos',
    introSelos: 'A bolinha ao lado do nome da fonte mostra que tipo de veículo publicou. Assim você sabe de onde vem antes de ler.',
    cores: 'Cores', selosPequenos: 'Selos pequenos', edicoes: 'Edições anteriores', hoje: 'Hoje', semEdicoes: 'Sem internet para buscar as edições.',
    config: 'Configurações', lingua: 'Língua', fundo: 'Fundo', modo: 'Aparência',
    fundos: { prata: 'Prata', ceu: 'Céu', perola: 'Pérola' }, modos: { auto: 'Automático', light: 'Claro', dark: 'Escuro' },
    modoAuto: 'No automático, fica escuro das 18h às 6h.',
    origem: 'As cores vêm de avaliadores independentes de imprensa (Media Bias/Fact Check, AllSides e Ad Fontes Media). São um aviso, não uma sentença: a fonte não mente por ter uma cor.',
    traduzido: 'Traduzido', traduzidoTexto: (l) => `A matéria original foi escrita em ${l} e traduzida para o português por programas de tradução gratuitos. Toque em "Ler a matéria completa" para ver o texto de origem.`,
    original: (l) => `Em ${l}`, originalTexto: (l) => `A matéria foi escrita em ${l} e ainda não foi traduzida.`,
    revisado: 'Estudo revisado', revisadoTexto: 'O estudo passou pela revisão de outros cientistas antes de ser publicado. É o tipo mais confiável.',
    pre: 'Pré-publicação', preTexto: 'O estudo ainda NÃO foi revisado por outros cientistas. Pode mudar ou estar errado: leia com cautela.',
    varias: 'Várias fontes', variasTexto: (n) => `${n} veículos diferentes publicaram este mesmo fato. Quanto mais fontes, mais confirmado.`,
    legenda: [['🏳️', 'Bandeira', 'País do veículo.'], ['🌐', 'Traduzido', 'A matéria veio de fora e foi traduzida por programa.'],
      ['🔬', 'Estudo revisado', 'Outros cientistas conferiram antes de publicar.'], ['⏳', 'Pré-publicação', 'Estudo ainda não conferido por outros cientistas.'],
      ['📰', 'Várias fontes', 'O mesmo fato saiu em mais de um veículo.']],
    idiomas: { en: 'inglês', es: 'espanhol', fr: 'francês', de: 'alemão', it: 'italiano', ja: 'japonês', zh: 'chinês', pt: 'português' },
    paises: { BR: 'Brasil', GB: 'Reino Unido', US: 'Estados Unidos', DE: 'Alemanha', FR: 'França', ES: 'Espanha', PT: 'Portugal' },
    temas: { tecnologia: 'Tecnologia', inovacao: 'Inovação', ciencia: 'Ciência', estudos: 'Estudos', economia: 'Economia', curiosidades: 'Curiosidades' },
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
    erro: "Couldn't load the paper. Check your connection and try again.",
    semInternet: 'Offline: showing the last edition downloaded.', nenhuma: 'No news yet.', carregando: 'Loading…',
    capa: 'Top', destaques: 'Highlights', verTudo: 'See all', edicaoAnterior: 'past edition',
    atualizado: (h, n) => `Updated at ${h} · ${n} stories`,
    toqueLer: 'Tap to read more.', fonte: 'Source', oQueE: 'What is this?',
    semResumo: 'The source sent no summary. Tap "Read the full story".', selosDesta: 'Labels on this story',
    pais: 'Country', paisTexto: 'Where the outlet is based.', quemPublicou: 'Published by', fontesN: (n) => `${n} sources`,
    lerOriginal: 'Read the full story', verCores: 'See all colors', oQueSaoSelos: 'What the labels mean',
    introSelos: 'The dot next to the source name shows what kind of outlet published it, so you know where it comes from before reading.',
    cores: 'Colors', selosPequenos: 'Small labels', edicoes: 'Past editions', hoje: 'Today', semEdicoes: 'No connection to fetch editions.',
    config: 'Settings', lingua: 'Language', fundo: 'Background', modo: 'Appearance',
    fundos: { prata: 'Silver', ceu: 'Sky', perola: 'Pearl' }, modos: { auto: 'Automatic', light: 'Light', dark: 'Dark' },
    modoAuto: 'Automatic turns dark from 6 pm to 6 am.',
    origem: 'Colors come from independent media raters (Media Bias/Fact Check, AllSides and Ad Fontes Media). They are a heads-up, not a verdict: a source is not lying because of its color.',
    traduzido: 'Translated', traduzidoTexto: () => '', original: (l) => `In ${l}`, originalTexto: (l) => `This story was written in ${l}.`,
    revisado: 'Peer-reviewed', revisadoTexto: 'The study was checked by other scientists before publication. The most reliable kind.',
    pre: 'Preprint', preTexto: 'The study has NOT been peer-reviewed yet. It may change or be wrong: read with caution.',
    varias: 'Several sources', variasTexto: (n) => `${n} different outlets reported this same fact. The more sources, the better confirmed.`,
    legenda: [['🏳️', 'Flag', "Outlet's country."], ['🔬', 'Peer-reviewed', 'Other scientists checked it before publication.'],
      ['⏳', 'Preprint', 'Not yet checked by other scientists.'], ['📰', 'Several sources', 'The same fact was reported by more than one outlet.']],
    idiomas: { en: 'English', pt: 'Portuguese', es: 'Spanish', fr: 'French', de: 'German' },
    paises: { BR: 'Brazil', GB: 'United Kingdom', US: 'United States', DE: 'Germany', FR: 'France', ES: 'Spain', PT: 'Portugal' },
    temas: { tecnologia: 'Technology', inovacao: 'Innovation', ciencia: 'Science', estudos: 'Studies', economia: 'Economy', curiosidades: 'Curiosities' },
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
const linkSeguro = (u) => (/^https?:\/\//i.test(u || '') ? u : null);
const bandeira = (cc) => (cc && cc.length === 2 ? String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0))) : '');
const fraseUm = (t) => {
  if (!t) return '';
  const m = t.match(/^(.{40,}?[.!?])(\s|$)/);
  const f = m ? m[1] : t;
  return f.length > 200 ? f.slice(0, 197).replace(/\s+\S*$/, '') + '…' : f;
};

// ---------- configurações (ficam guardadas no aparelho) ----------
const config = (() => {
  let c = {};
  try { c = JSON.parse(localStorage.getItem('config') || '{}'); } catch { /* sem acesso */ }
  return { lingua: c.lingua || 'pt', fundo: c.fundo || 'prata', modo: c.modo || 'auto' };
})();
function salvarConfig() { try { localStorage.setItem('config', JSON.stringify(config)); } catch { /* sem espaço */ } }
function aplicarAparencia() {
  const h = new Date().getHours();
  const tema = config.modo === 'auto' ? (h >= 18 || h < 6 ? 'dark' : 'light') : config.modo;
  const raiz = document.documentElement;
  raiz.dataset.theme = tema;
  raiz.dataset.bg = config.fundo;
  document.querySelector('meta[name="theme-color"]').setAttribute('content', tema === 'dark' ? '#1a1e25' : '#e9eef3');
}
aplicarAparencia();
setInterval(() => { if (config.modo === 'auto') aplicarAparencia(); }, 60000);

// ---------- estado ----------
let L = T[config.lingua];
let dados = null;
let diaAtual = null;   // null = hoje
let paginas = [];      // ['capa', 'tecnologia', ...]
let atual = 0;         // índice da página aberta

const dataLonga = (dia) => {
  const t = new Date(dia + 'T12:00:00').toLocaleDateString(L.locale, { weekday: 'long', day: 'numeric', month: 'long' });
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
const visiveis = () => (config.lingua === 'en' ? dados.noticias.filter((n) => n.idioma === 'en') : dados.noticias);
function textos(n) {
  if (config.lingua === 'pt' && n.pt) return { titulo: n.pt.titulo || n.titulo, resumo: n.pt.resumo ?? n.resumo };
  return { titulo: n.titulo, resumo: n.resumo };
}

// ---------- carregar ----------
async function carregar(dia) {
  const url = dia ? `dados/edicoes/${dia}.json` : 'dados/hoje.json';
  try {
    const r = await fetch(url, { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    [dados] = await Promise.all([r.json(), dia ? null : carregarMercado()]);
    diaAtual = dia || null;
    mostrarAviso(null);
  } catch {
    if (!dados) {
      $('#paginas').replaceChildren(el('section', { class: 'pagina' }, el('p', { class: 'vazio' }, L.erro)));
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

// ---------- montar ----------
function montar() {
  document.documentElement.lang = config.lingua === 'pt' ? 'pt-BR' : 'en';
  $('#btn-config').setAttribute('aria-label', L.config);
  $('#data-edicao').textContent = dataLonga(dados.dia || dados.geradoEm.slice(0, 10)) + (diaAtual ? ' · ' + L.edicaoAnterior : '');

  const lista = visiveis();
  const conta = lista.reduce((c, n) => ((c[n.tema] = (c[n.tema] || 0) + 1), c), {});
  const antes = paginas[atual];
  paginas = ['capa', ...Object.keys(dados.temas).filter((id) => conta[id])];
  atual = Math.max(0, paginas.indexOf(antes));

  $('#abas').replaceChildren(...paginas.map((id, i) => el('button', {
    class: 'aba', 'aria-current': i === atual ? 'true' : 'false', onclick: () => irPara(i),
  }, id === 'capa' ? L.capa : nomeTema(id))));

  const area = $('#paginas');
  area.replaceChildren(...paginas.map((id) => el('section', { class: 'pagina', 'aria-label': id === 'capa' ? L.capa : nomeTema(id) },
    el('div', { class: 'pagina-dentro' }, ...(id === 'capa' ? capa(lista, conta) : secaoInteira(lista, id))))));
  area.scrollTo({ left: atual * area.clientWidth });
}

// Capa: manchete + destaques variados + um pouco de cada tema
function capa(ns, conta) {
  if (!ns.length) return [el('p', { class: 'vazio' }, L.nenhuma)];
  const manchete = ns.find((n) => n.imagem) || ns[0];
  const usadas = new Set([manchete.id]);
  const porFonte = {}, porTema = {}, destaques = [];
  for (const n of ns) {
    if (destaques.length >= 5) break;
    if (usadas.has(n.id)) continue;
    const f = n.fontes[0].id;
    if ((porFonte[f] || 0) >= 1 || (porTema[n.tema] || 0) >= 2) continue;
    porFonte[f] = (porFonte[f] || 0) + 1;
    porTema[n.tema] = (porTema[n.tema] || 0) + 1;
    destaques.push(n); usadas.add(n.id);
  }
  const partes = [cartao(manchete, 'grande', true), bloco(L.destaques, destaques, null, true)];
  for (const id of paginas.slice(1)) {
    const dele = ns.filter((n) => n.tema === id && !usadas.has(n.id)).slice(0, 3);
    if (dele.length) partes.push(bloco(nomeTema(id), dele, conta[id] > dele.length ? id : null, false));
  }
  const hora = new Date(dados.geradoEm).toLocaleTimeString(L.locale, { hour: '2-digit', minute: '2-digit' });
  partes.push(el('p', { class: 'rodape-info' }, L.atualizado(hora, ns.length)));
  return partes;
}

function secaoInteira(ns, tema) {
  const dele = ns.filter((n) => n.tema === tema);
  const primeira = dele.find((n) => n.imagem) || dele[0];
  return [
    tema === 'economia' && !diaAtual && mercado ? cartaoMercado() : el('div', { style: 'height:8px' }),
    cartao(primeira, 'grande', false),
    el('div', { class: 'lista grade', style: 'margin-top:12px' }, dele.filter((n) => n !== primeira).map((n) => cartao(n, 'linha', false))),
  ];
}

function bloco(titulo, lista, temaVerTudo, mostrarSecao) {
  return el('section', {},
    el('div', { class: 'titulo-secao' },
      el('h2', {}, titulo),
      temaVerTudo ? el('button', { class: 'ver-tudo', onclick: () => irPara(paginas.indexOf(temaVerTudo)) }, `${L.verTudo} ›`) : null),
    el('div', { class: 'lista grade' }, lista.map((n) => cartao(n, 'linha', mostrarSecao))));
}

// ---------- arrastar pro lado ----------
function irPara(i) {
  const area = $('#paginas');
  area.scrollTo({ left: i * area.clientWidth, behavior: 'smooth' });
  marcarAba(i);
}
function marcarAba(i) {
  if (i === atual && document.querySelector('.aba[aria-current="true"]') === $('#abas').children[i]) return;
  atual = i;
  [...$('#abas').children].forEach((b, j) => b.setAttribute('aria-current', j === i ? 'true' : 'false'));
  const aba = $('#abas').children[i];
  if (aba) aba.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
}
$('#paginas').addEventListener('scroll', () => {
  const area = $('#paginas');
  const i = Math.round(area.scrollLeft / area.clientWidth);
  if (i !== atual && i >= 0 && i < paginas.length) marcarAba(i);
}, { passive: true });
window.addEventListener('resize', () => { const a = $('#paginas'); a.scrollTo({ left: atual * a.clientWidth }); });

// ---------- cartão ----------
function cartao(n, tipo, mostrarSecao) {
  const t = n.selos.tendencia;
  const img = linkSeguro(n.imagem);
  const tx = textos(n);
  const resumo = fraseUm(tx.resumo);
  const foto = img ? el('div', { class: 'foto' }, imagem(img)) : null;
  const corpo = el('div', { class: 'corpo' },
    mostrarSecao && tipo === 'grande' ? el('div', { class: 'secao-nome' }, nomeTema(n.tema)) : null,
    el('div', { class: 'fonte-linha' },
      el('button', {
        class: `bolinha t-${t}`, 'aria-label': `${L.fonte} ${tend(t)[0]}. ${L.oQueE}`,
        onclick: (e) => { e.stopPropagation(); explicarTendencia(t); },
      }),
      el('span', { class: 'nome' }, n.fontes[0].nome),
      el('span', { class: 'tempo' }, '· ' + haQuanto(n.data))),
    el('h3', {}, tx.titulo),
    resumo ? el('p', { class: 'resumo' }, resumo) : null,
    tipo === 'grande' ? selosLinha(n) : null);
  return el('article', {
    class: `cartao ${tipo}`, tabindex: '0', role: 'button', 'aria-label': `${tx.titulo}. ${L.toqueLer}`,
    onclick: () => lerMais(n),
    onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lerMais(n); } },
  }, ...(tipo === 'grande' ? [foto, corpo] : [corpo, foto]));
}

function imagem(src) {
  const i = el('img', { src, alt: '', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' });
  i.addEventListener('error', () => i.parentElement?.remove());
  return i;
}

// selos pequenos: [texto, título da explicação, explicação]
function selosExtras(n) {
  const s = n.selos, lista = [];
  if (config.lingua === 'pt' && s.idioma !== 'pt') {
    const idi = nomeIdioma(s.idioma);
    lista.push(n.pt ? [`🌐 ${L.traduzido}`, L.traduzido, L.traduzidoTexto(idi)] : [L.original(idi), L.original(idi), L.originalTexto(idi)]);
  }
  if (s.estudo === 'revisado') lista.push([`🔬 ${L.revisado}`, L.revisado, L.revisadoTexto]);
  if (s.estudo === 'pre-publicacao') lista.push([`⏳ ${L.pre}`, L.pre, L.preTexto]);
  if (s.variasFontes > 1) lista.push([`📰 ${L.fontesN(s.variasFontes)}`, L.varias, L.variasTexto(s.variasFontes)]);
  return lista;
}
function selosLinha(n) {
  const ss = selosExtras(n);
  return ss.length ? el('div', { class: 'selos' }, ss.map(([txt, titulo, texto]) => el('button', {
    class: 'selo', onclick: (e) => { e.stopPropagation(); explicarSelo(titulo, texto); },
  }, txt))) : null;
}

// ---------- gaveta ----------
const gaveta = $('#gaveta');
function abrirGaveta(...conteudo) {
  $('#gaveta-corpo').replaceChildren(...conteudo.filter(Boolean));
  if (!gaveta.open) {
    gaveta.showModal();
    history.pushState({ gaveta: 1 }, ''); // botão "voltar" do Android fecha a gaveta em vez de sair do app
  }
  gaveta.scrollTop = 0;
}
gaveta.addEventListener('close', () => { if (history.state?.gaveta) history.back(); });
window.addEventListener('popstate', () => { if (gaveta.open) gaveta.close(); });
$('#gaveta-fechar').addEventListener('click', () => gaveta.close());
gaveta.addEventListener('click', (e) => { if (e.target === gaveta) gaveta.close(); });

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
    original ? el('a', { class: 'botao-principal', href: original, target: '_blank', rel: 'noopener noreferrer' }, L.lerOriginal + ' ↗') : null,
    el('h4', {}, L.selosDesta),
    el('ul', { class: 'explica grupo' },
      itemExplica(el('span', { class: `ponto t-${t}` }), `${L.fonte} ${tend(t)[0]}`, tend(t)[1]),
      itemExplica(el('span', { class: 'emoji' }, bandeira(n.selos.pais)), `${L.pais}: ${L.paises[n.selos.pais] || n.selos.pais}`, L.paisTexto),
      ...selosExtras(n).map(([txt, titulo, texto]) => itemExplica(el('span', { class: 'emoji' }, txt.split(' ')[0]), titulo, texto))),
    el('h4', {}, n.fontes.length > 1 ? `${L.quemPublicou} · ${L.fontesN(n.fontes.length)}` : L.quemPublicou),
    el('ul', { class: 'fontes-lista grupo' }, n.fontes.map((f) => {
      const u = linkSeguro(f.link);
      return el('li', {}, el(u ? 'a' : 'div', { href: u, target: '_blank', rel: 'noopener noreferrer' },
        el('span', { class: `t-${f.tendencia}`, style: 'width:10px;height:10px;border-radius:50%;background:var(--cor);flex:none' }),
        el('span', {}, el('span', { class: 'f-nome' }, `${bandeira(f.pais)} ${f.nome}`), el('span', { class: 'f-titulo' }, f.titulo))));
    })),
  );
}
function itemExplica(icone, titulo, texto) {
  return el('li', {}, icone, el('div', {}, el('b', {}, titulo), texto ? el('span', {}, texto) : null));
}
function explicarTendencia(t) {
  abrirGaveta(
    el('h2', { id: 'gaveta-titulo' }, `${L.fonte} ${tend(t)[0]}`),
    el('p', { class: 'texto' }, tend(t)[1]),
    el('p', { class: 'meta', style: 'margin-top:14px' }, L.origem),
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
    el('ul', { class: 'explica grupo' }, ['neutro', 'cientifica', 'centro-esquerda', 'centro-direita', 'oficial', 'comunicado']
      .map((t) => itemExplica(el('span', { class: `ponto t-${t}` }), tend(t)[0], tend(t)[1]))),
    el('h4', {}, L.selosPequenos),
    el('ul', { class: 'explica grupo' }, L.legenda.map(([e, a, b]) => itemExplica(el('span', { class: 'emoji' }, e), a, b))),
    el('p', { class: 'meta', style: 'margin-top:18px' }, L.origem));
}

// ---------- configurações ----------
const AMOSTRAS = {
  prata: 'linear-gradient(135deg,#f5f7f9,#bfcbd8,#c5ebfd)',
  ceu: 'radial-gradient(#d4f0fe,#8fd3fb)',
  perola: 'linear-gradient(135deg,#fbfbfd,#ffe2f0,#cef0ff)',
};
function segmentado(opcoes, valor, aoEscolher) {
  return el('div', { class: 'segmentado', role: 'group' }, opcoes.map(([v, rotulo, amostra]) => el('button', {
    'aria-pressed': v === valor ? 'true' : 'false', onclick: () => aoEscolher(v),
  }, amostra ? el('span', { class: 'amostra', style: `background:${amostra}` }) : null, rotulo)));
}
function abrirConfig() {
  abrirGaveta(
    el('h2', { id: 'gaveta-titulo' }, L.config),
    el('div', { class: 'opcao' }, el('label', {}, L.lingua),
      segmentado([['pt', 'Português'], ['en', 'English']], config.lingua, (v) => {
        config.lingua = v; L = T[v]; salvarConfig(); if (dados) montar(); abrirConfig();
      })),
    el('div', { class: 'opcao' }, el('label', {}, L.fundo),
      segmentado(Object.keys(AMOSTRAS).map((v) => [v, L.fundos[v], AMOSTRAS[v]]), config.fundo, (v) => {
        config.fundo = v; salvarConfig(); aplicarAparencia(); abrirConfig();
      })),
    el('div', { class: 'opcao' }, el('label', {}, L.modo),
      segmentado(['auto', 'light', 'dark'].map((v) => [v, L.modos[v]]), config.modo, (v) => {
        config.modo = v; salvarConfig(); aplicarAparencia(); abrirConfig();
      }),
      el('p', { class: 'meta', style: 'margin:8px 4px 0' }, L.modoAuto)),
    el('div', { class: 'opcao' }, el('ul', { class: 'menu grupo' },
      el('li', {}, el('button', { onclick: abrirEdicoes }, L.edicoes)),
      el('li', {}, el('button', { onclick: explicarTodos }, L.oQueSaoSelos)))));
}
$('#btn-config').addEventListener('click', abrirConfig);

async function abrirEdicoes() {
  let dias = [];
  try { dias = (await (await fetch('dados/edicoes/indice.json', { cache: 'no-cache' })).json()).dias; } catch { /* sem internet */ }
  abrirGaveta(
    el('h2', { id: 'gaveta-titulo' }, L.edicoes),
    dias.length ? el('ul', { class: 'menu grupo' }, dias.map((d, i) => el('li', {}, el('button', {
      'aria-current': (i === 0 ? !diaAtual : diaAtual === d) ? 'true' : 'false',
      onclick: () => { gaveta.close(); atual = 0; carregar(i === 0 ? null : d); },
    }, (i === 0 ? L.hoje + ' · ' : '') + dataLonga(d))))) : el('p', { class: 'meta' }, L.semEdicoes));
}

// ---------- mercado (aba Economia) ----------
const TM = {
  pt: {
    titulo: 'Mercado hoje', abrir: 'Ver gráficos', atualizado: (h) => `Atualizado às ${h} · pode ter até 1 h de atraso`,
    termometro: 'Termômetro do dia', grafico: 'Gráfico', brasil: 'Maiores empresas do Brasil', mundo: 'Gigantes de fora (tecnologia)',
    indicadores: 'Números do Brasil', dia: 'Dia', mes: 'Mês', ano: 'Ano', noPeriodo: { dia: 'hoje', mes: 'em 1 mês', ano: 'em 12 meses' },
    aviso: 'Fontes: Yahoo Finance e Banco Central do Brasil. Só informação do que aconteceu: não é recomendação de compra ou venda.',
    fechado: 'fechamento',
    explica: {
      ibov: 'A "nota geral" da bolsa brasileira: média das maiores empresas negociadas no Brasil. Subiu = as ações, no geral, valorizaram hoje.',
      dolar: 'Quantos reais custa 1 dólar. Dólar alto encarece importados, eletrônicos, viagens e até combustível.',
      spx: 'A "nota geral" da bolsa americana: as 500 maiores empresas dos EUA. É o principal termômetro da economia mundial.',
      nasdaq: 'Bolsa americana das empresas de tecnologia (Apple, Nvidia, Google...). Mostra o humor do mercado com a tecnologia.',
      petroleo: 'Preço do barril de petróleo Brent, em dólares. Mexe no preço da gasolina, do diesel e do frete.',
      ouro: 'Preço da onça de ouro (31 g), em dólares. Costuma subir quando o mundo fica nervoso: é o "porto seguro".',
      bitcoin: 'A criptomoeda mais conhecida, em dólares. Sobe e desce muito, mais do que ações.',
      selic: 'Os juros básicos do Brasil, definidos pelo Banco Central. Juros altos seguram a inflação, mas deixam empréstimos e parcelas mais caros.',
      ipca: 'A inflação oficial (IPCA): quanto os preços subiram nos últimos 12 meses. A meta do governo é perto de 3%.',
      desemprego: 'Parte das pessoas que querem trabalhar e não acham emprego (pesquisa do IBGE, média de 3 meses).',
    },
    nomes: { selic: 'Selic (juros)', ipca: 'Inflação', desemprego: 'Desemprego', ibov: 'Ibovespa', dolar: 'Dólar', petroleo: 'Petróleo', ouro: 'Ouro' },
    unidades: { '% ao ano': '% ao ano', '% em 12 meses': '% em 12 meses', '%': '%' },
    de: (d) => `dado de ${d}`, antes: (v) => `antes: ${v}`,
  },
  en: {
    titulo: 'Markets today', abrir: 'See charts', atualizado: (h) => `Updated at ${h} · may be up to 1 h delayed`,
    termometro: "Today's snapshot", grafico: 'Chart', brasil: "Brazil's largest companies", mundo: 'Global tech giants',
    indicadores: 'Brazil in numbers', dia: 'Day', mes: 'Month', ano: 'Year', noPeriodo: { dia: 'today', mes: 'past month', ano: 'past year' },
    aviso: 'Sources: Yahoo Finance and Central Bank of Brazil. Information only: not a recommendation to buy or sell.',
    fechado: 'close',
    explica: {
      ibov: "Brazil's main stock index: the average of the largest companies traded in Brazil.",
      dolar: 'How many Brazilian reais one US dollar costs.',
      spx: "The 500 largest US companies. The world economy's main thermometer.",
      nasdaq: 'US stock index of technology companies (Apple, Nvidia, Google...).',
      petroleo: 'Price of a barrel of Brent crude oil, in dollars. Drives fuel and freight prices.',
      ouro: 'Price of a troy ounce of gold (31 g). Tends to rise when the world gets nervous.',
      bitcoin: 'The best-known cryptocurrency, in dollars. Very volatile.',
      selic: "Brazil's base interest rate, set by the Central Bank.",
      ipca: "Brazil's official inflation (IPCA) over the last 12 months.",
      desemprego: "Brazil's unemployment rate (IBGE survey, 3-month average).",
    },
    nomes: { selic: 'Selic (interest)', ipca: 'Inflation', desemprego: 'Unemployment', ibov: 'Ibovespa', dolar: 'US dollar', petroleo: 'Oil (Brent)', ouro: 'Gold' },
    unidades: { '% ao ano': '% a year', '% em 12 meses': '% (12 months)', '%': '%' },
    de: (d) => `as of ${d}`, antes: (v) => `before: ${v}`,
  },
};
let mercado = null;
const estadoGrafico = { ativo: 'ibov', periodo: 'dia' };
const M = () => TM[config.lingua];

async function carregarMercado() {
  try {
    const r = await fetch('dados/mercado.json', { cache: 'no-cache' });
    if (r.ok) mercado = await r.json();
  } catch { /* sem internet: fica com o que tinha */ }
}

const num = (v, casas) => new Intl.NumberFormat(L.locale, { minimumFractionDigits: casas, maximumFractionDigits: casas }).format(v);
function valorAtivo(t) {
  if (t.unidade === 'pts') return num(t.preco, 0);
  if (t.unidade === 'R$') return 'R$ ' + num(t.preco, 2);
  return 'US$ ' + num(t.preco, t.preco >= 1000 ? 0 : 2);
}
const dinheiro = (v, moeda) => (moeda === 'BRL' ? 'R$ ' : 'US$ ') + num(v, 2);
const classeVar = (v) => (v > 0.005 ? 'sobe' : v < -0.005 ? 'desce' : 'parado');
const textoVar = (v) => (v == null ? '–' : (v > 0 ? '+' : v < 0 ? '−' : '') + num(Math.abs(v), 2) + '%');
const nomeAtivo = (t) => M().nomes[t.id] || t.nome;

// linha em SVG (sem biblioteca)
function linhaSvg(valores, { largura = 100, altura = 30, area = false, base = null, sobe = null } = {}) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${largura} ${altura}`);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  const vs = (valores || []).filter((v) => v != null);
  if (vs.length < 2) return svg;
  const min = Math.min(...vs, base ?? Infinity), max = Math.max(...vs, base ?? -Infinity);
  const faixa = max - min || 1, m = 2;
  const x = (i) => (i / (vs.length - 1)) * largura;
  const y = (v) => m + (1 - (v - min) / faixa) * (altura - 2 * m);
  const d = vs.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(2)},${y(v).toFixed(2)}`).join('');
  const cor = (sobe ?? vs.at(-1) >= (base ?? vs[0])) ? 'var(--sobe)' : 'var(--desce)';
  if (base != null) {
    const l = document.createElementNS(ns, 'line');
    Object.entries({ x1: 0, x2: largura, y1: y(base), y2: y(base), stroke: 'var(--texto-3)', 'stroke-width': 1, 'stroke-dasharray': '3 3', 'vector-effect': 'non-scaling-stroke', opacity: '.6' })
      .forEach(([k, v]) => l.setAttribute(k, v));
    svg.append(l);
  }
  if (area) {
    const id = 'g' + Math.random().toString(36).slice(2, 8);
    svg.insertAdjacentHTML('beforeend', `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cor}" stop-opacity=".28"/><stop offset="1" stop-color="${cor}" stop-opacity="0"/></linearGradient></defs>`);
    const a = document.createElementNS(ns, 'path');
    a.setAttribute('d', `${d}L${largura},${altura}L0,${altura}Z`);
    a.setAttribute('fill', `url(#${id})`);
    svg.append(a);
  }
  const p = document.createElementNS(ns, 'path');
  Object.entries({ d, fill: 'none', stroke: cor, 'stroke-width': area ? 2.2 : 1.8, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' })
    .forEach(([k, v]) => p.setAttribute(k, v));
  svg.append(p);
  return svg;
}

// cartão no topo da aba Economia
function cartaoMercado() {
  const pegar = (id) => mercado.termometro.find((t) => t.id === id);
  const tres = ['ibov', 'dolar', 'spx'].map(pegar).filter(Boolean);
  return el('button', { class: 'cartao mercado-cartao', onclick: abrirMercado, 'aria-label': `${M().titulo}. ${M().abrir}` },
    el('div', { class: 'topo-m' }, el('b', {}, '📈 ' + M().titulo), el('span', {}, M().abrir + ' ›')),
    el('div', { class: 'mini-numeros' }, tres.map((t) => el('div', {},
      el('small', {}, nomeAtivo(t)), el('strong', {}, valorAtivo(t)), el('em', { class: classeVar(t.variacao) }, textoVar(t.variacao))))));
}

function abrirMercado() {
  const m = M();
  const hora = new Date(mercado.geradoEm).toLocaleTimeString(L.locale, { hour: '2-digit', minute: '2-digit' });
  const caixaGrafico = el('div', { class: 'grafico-caixa' });
  desenharGrafico(caixaGrafico);
  abrirGaveta(
    el('h2', { id: 'gaveta-titulo' }, m.titulo),
    el('p', { class: 'meta' }, m.atualizado(hora)),
    el('h4', {}, m.termometro),
    el('div', { class: 'termometro' }, mercado.termometro.map((t) => el('button', {
      class: 'tile', onclick: () => explicarAtivo(nomeAtivo(t), m.explica[t.id]),
    }, el('small', {}, nomeAtivo(t)), el('strong', {}, valorAtivo(t)), el('em', { class: classeVar(t.variacao) }, textoVar(t.variacao)), linhaSvg(t.linha, { sobe: (t.variacao ?? 0) >= 0 })))),
    el('h4', {}, m.grafico),
    caixaGrafico,
    listaEmpresas(m.brasil, mercado.brasil),
    listaEmpresas(m.mundo, mercado.mundo),
    el('h4', {}, m.indicadores),
    el('ul', { class: 'explica grupo' }, mercado.indicadores.map((i) => el('li', { style: 'grid-template-columns:1fr auto' },
      el('div', {}, el('b', {}, m.nomes[i.id]), el('span', {}, m.explica[i.id]),
        el('span', { style: 'display:block;font-size:12.5px;color:var(--texto-3);margin-top:3px' },
          m.de(new Date(i.data + 'T12:00:00').toLocaleDateString(L.locale, i.id === 'selic' ? { day: 'numeric', month: 'short' } : { month: 'long', year: 'numeric' }))
          + (i.antes != null ? ' · ' + m.antes(num(i.antes, i.id === 'desemprego' ? 1 : 2) + '%') : ''))),
      el('strong', { style: 'font-size:18px;white-space:nowrap' }, num(i.valor, i.id === 'desemprego' ? 1 : 2) + '%')))),
    el('p', { class: 'meta aviso-mercado' }, m.aviso),
  );
}
function explicarAtivo(titulo, texto) {
  abrirGaveta(el('h2', { id: 'gaveta-titulo' }, titulo), el('p', { class: 'texto' }, texto),
    el('button', { class: 'botao-principal', onclick: abrirMercado }, '‹ ' + M().titulo));
}

function desenharGrafico(caixa) {
  const m = M();
  const { ativo, periodo } = estadoGrafico;
  const t = mercado.termometro.find((x) => x.id === ativo);
  const serie = mercado.graficos[ativo]?.[periodo] || [];
  // no "dia", compara com o fechamento de ontem; no mês/ano, com o primeiro ponto
  const base = periodo === 'dia' && t ? t.preco / (1 + t.variacao / 100) : serie[0];
  const ultimo = periodo === 'dia' && t ? t.preco : serie.at(-1);
  const variacao = base && ultimo != null ? ((ultimo - base) / base) * 100 : null;
  const trocar = (k, v) => { estadoGrafico[k] = v; desenharGrafico(caixa); };
  const vs = serie.filter((v) => v != null);
  caixa.replaceChildren(
    segmentado([['ibov', 'Ibovespa'], ['spx', 'S&P 500']], ativo, (v) => trocar('ativo', v)),
    el('div', { class: 'grafico-cabeca' },
      el('strong', {}, ultimo != null ? num(ultimo, 0) : '–'),
      el('em', { class: classeVar(variacao) }, `${textoVar(variacao)} ${m.noPeriodo[periodo]}`)),
    comClasse(linhaSvg(serie, { largura: 320, altura: 170, area: true, base: periodo === 'dia' ? base : null }), 'grafico'),
    vs.length ? el('div', { class: 'grafico-faixa' }, el('span', {}, '↓ ' + num(Math.min(...vs), 0)), el('span', {}, '↑ ' + num(Math.max(...vs), 0))) : null,
    segmentado([['dia', m.dia], ['mes', m.mes], ['ano', m.ano]], periodo, (v) => trocar('periodo', v)),
  );
}

const comClasse = (e, c) => (e.setAttribute('class', c), e);
function listaEmpresas(titulo, lista) {
  if (!lista?.length) return null;
  const ordenada = [...lista].sort((a, b) => (b.variacao ?? 0) - (a.variacao ?? 0));
  return el('div', {},
    el('h4', {}, titulo),
    el('ul', { class: 'empresas grupo' }, ordenada.map((e) => el('li', {},
      el('div', {}, el('b', {}, e.nome), el('small', {}, e.simbolo)),
      el('span', { class: 'preco' }, dinheiro(e.preco, e.moeda)),
      el('span', { class: `pilula ${classeVar(e.variacao)}` }, textoVar(e.variacao))))));
}

// ---------- começar ----------
$('#paginas').replaceChildren(el('section', { class: 'pagina' }, el('p', { class: 'vazio' }, L.carregando)));
carregar();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  aplicarAparencia();
  if (!diaAtual && dados && Date.now() - Date.parse(dados.geradoEm) > 30 * 60000) carregar();
});
