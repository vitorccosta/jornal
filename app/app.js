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
    dados = await r.json();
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
    el('div', { style: 'height:8px' }),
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

// ---------- começar ----------
$('#paginas').replaceChildren(el('section', { class: 'pagina' }, el('p', { class: 'vazio' }, L.carregando)));
carregar();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  aplicarAparencia();
  if (!diaAtual && dados && Date.now() - Date.parse(dados.geradoEm) > 30 * 60000) carregar();
});
