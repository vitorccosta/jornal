// Motor do Jornal: busca as notícias, tira repetidos, separa por tema, dá nota e coloca selos.
// Sem IA. Resultado: dados/hoje.json
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { XMLParser } from 'fast-xml-parser';
import { createHash } from 'node:crypto';
import { traduzir } from './tradutor.js';

const PASTA = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(PASTA, '..');
const HORAS = 36;            // pega notícias das últimas X horas
const MAX_POR_FEED = 40;     // evita que uma fonte inunde o jornal
const NAVEGADOR = 'JornalMotor/1.0 (leitor de RSS)';

const lerJson = async (p) => JSON.parse(await readFile(p, 'utf8'));
const { fontes } = await lerJson(path.join(PASTA, 'fontes.json'));
const { temas, descartar } = await lerJson(path.join(PASTA, 'temas.json'));

// ---------- utilidades de texto ----------
const semAcento = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
// Alguns sites mandam o resumo como código de página "escondido" (&lt;p&gt;...): primeiro desescondo, depois tiro o código.
const ENTIDADES = { nbsp: ' ', amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', ndash: '–', mdash: '—', hellip: '…',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', laquo: '«', raquo: '»', ordm: 'º', ordf: 'ª', deg: '°', euro: '€' };
const desescapar = (s) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&([a-z]+);/gi, (m, n) => ENTIDADES[n.toLowerCase()] ?? m);
function limparHtml(s = '') {
  let t = String(s).replace(/<!\[CDATA\[|\]\]>/g, '');
  for (let i = 0; i < 3; i++) { // até 3 camadas de "embrulho"
    const antes = t;
    t = desescapar(t.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' '));
    if (t === antes) break;
  }
  return t.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
// corta num fim de frase (ou de palavra), nunca no meio
function cortar(t, max) {
  if (t.length <= max) return t;
  const pedaco = t.slice(0, max);
  const fim = Math.max(pedaco.lastIndexOf('. '), pedaco.lastIndexOf('! '), pedaco.lastIndexOf('? '));
  return fim > max * 0.4 ? pedaco.slice(0, fim + 1) : pedaco.replace(/\s+\S*$/, '') + '…';
}
const normal = (s) => ' ' + semAcento(s.toLowerCase()).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ') + ' ';
const texto = (v) => (v == null ? '' : typeof v === 'object' ? (v['#text'] ?? '') : String(v));

const PALAVRAS_VAZIAS = new Set(('the a an of to in on for and or is are was were be by with from at as its it this that new says after over how why what '
  + 'o a os as de do da dos das e em no na nos nas um uma para por com que se ao mais diz apos como sobre ser foi sao').split(' '));
const palavrasChave = (titulo) => new Set(normal(titulo).trim().split(' ').filter((p) => p.length > 2 && !PALAVRAS_VAZIAS.has(p)));

// ---------- busca ----------
async function baixar(url) {
  const r = await fetch(url, { headers: { 'User-Agent': NAVEGADOR, Accept: '*/*' }, signal: AbortSignal.timeout(25000) });
  if (!r.ok) throw new Error(`resposta ${r.status}`);
  return r.text();
}

const leitor = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@', textNodeName: '#text', processEntities: false });
const lista = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);

function lerFeed(xml) {
  const d = leitor.parse(xml);
  if (d.rss) return lista(d.rss.channel?.item).map((i) => ({
    titulo: texto(i.title), link: texto(i.link) || texto(i.guid),
    resumo: texto(i.description) || texto(i['content:encoded']),
    data: texto(i.pubDate) || texto(i['dc:date']),
    imagem: i['media:content']?.['@url'] || lista(i['media:content'])[0]?.['@url'] || i['media:thumbnail']?.['@url'] || i.enclosure?.['@url'] || texto(i['imagem-destaque']).trim() || null,
  }));
  if (d.feed) return lista(d.feed.entry).map((i) => ({
    titulo: texto(i.title), link: lista(i.link).find((l) => !l['@rel'] || l['@rel'] === 'alternate')?.['@href'] || '',
    resumo: texto(i.summary) || texto(i.content), data: texto(i.updated) || texto(i.published), imagem: null,
  }));
  if (d['rdf:RDF']) return lista(d['rdf:RDF'].item).map((i) => ({
    titulo: texto(i.title), link: texto(i.link), resumo: texto(i.description), data: texto(i['dc:date']), imagem: null,
  }));
  throw new Error('formato desconhecido');
}

async function chaveGuardian() {
  if (process.env.GUARDIAN_KEY) return process.env.GUARDIAN_KEY;
  const arq = path.join(PASTA, 'chaves.json');
  if (existsSync(arq)) return (await lerJson(arq)).guardian || null;
  return null;
}

async function coletarFonte(f) {
  const itens = [];
  if (f.api === 'guardian') {
    const chave = await chaveGuardian();
    if (!chave) return { itens, aviso: 'sem chave (opcional)' };
    for (const s of f.secoes) {
      const url = `https://content.guardianapis.com/search?section=${s.secao}&page-size=30&order-by=newest&show-fields=trailText,thumbnail&api-key=${chave}`;
      const d = JSON.parse(await baixar(url));
      for (const r of d.response.results) itens.push({ titulo: r.webTitle, link: r.webUrl, resumo: r.fields?.trailText || '', data: r.webPublicationDate, imagem: r.fields?.thumbnail || null, temaFeed: s.tema });
    }
    return { itens };
  }
  for (const feed of f.feeds) {
    const brutos = lerFeed(await baixar(feed.url)).slice(0, MAX_POR_FEED);
    for (const b of brutos) itens.push({ ...b, temaFeed: feed.tema });
  }
  return { itens };
}

// ---------- tema, filtro e selos ----------
function acharTema(n, temaFeed) {
  const pontos = {};
  for (const [id, t] of Object.entries(temas)) {
    pontos[id] = t.palavras.reduce((s, p) => s + (n.includes(' ' + p + ' ') || (p.length > 6 && n.includes(' ' + p)) ? 1 : 0), 0);
  }
  const palavrasDoTema = { ...pontos };
  if (temaFeed) pontos[temaFeed] += 1.5;
  const [melhor, valor] = Object.entries(pontos).sort((a, b) => b[1] - a[1])[0];
  // feeds gerais e de mundo/economia trazem muita política pura: só entra se tiver palavra do tema
  if ((!temaFeed || temaFeed === 'economia') && palavrasDoTema[melhor] < 1) return null;
  return valor >= 1 ? melhor : null; // sem tema = fora do jornal
}

function acharEstudo(n, fonte) {
  if (/ (preprint|arxiv|biorxiv|medrxiv|pre print|not yet peer reviewed|ainda nao revisad)/.test(n)) return 'pre-publicacao';
  if (/ (peer reviewed|published in|published today in|revisado por pares|publicado na revista|publicado no periodico)/.test(n)) return 'revisado';
  return fonte.estudo || null;
}

// ---------- programa ----------
const agora = Date.now();
const limite = agora - HORAS * 3600 * 1000;
const relatorio = [];
let noticias = [];

await Promise.all(fontes.filter((f) => f.ativa).map(async (f) => {
  try {
    const { itens, aviso } = await coletarFonte(f);
    let aceitas = 0;
    for (const i of itens) {
      const titulo = limparHtml(i.titulo);
      // alguns sites repetem o título dentro do resumo: tira
      const resumoTodo = limparHtml(i.resumo).split(titulo).join(' ').replace(/\s+/g, ' ').trim();
      const resumo = cortar(resumoTodo, 800);
      if (!titulo || !i.link) continue;
      const quando = i.data ? Date.parse(i.data) : NaN;
      if (!Number.isNaN(quando) && quando < limite) continue;
      const n = normal(titulo + ' ' + resumo);
      if (descartar.some((p) => n.includes(' ' + p + ' '))) continue;
      const tema = acharTema(n, i.temaFeed);
      if (!tema) continue;
      noticias.push({
        titulo, resumo, link: String(i.link).trim(), imagem: i.imagem,
        data: Number.isNaN(quando) ? new Date(agora).toISOString() : new Date(quando).toISOString(),
        tema, idioma: f.idioma, estudo: tema === 'estudos' || tema === 'ciencia' ? acharEstudo(n, f) : null,
        fonte: { id: f.id, nome: f.nome, pais: f.pais, tendencia: f.tendencia, peso: f.peso },
        chaves: palavrasChave(titulo),
      });
      aceitas++;
    }
    relatorio.push({ fonte: f.nome, ok: true, lidas: itens.length, aceitas, aviso });
  } catch (e) {
    relatorio.push({ fonte: f.nome, ok: false, erro: e.message });
  }
}));

// Tirar repetidos: títulos muito parecidos (na mesma língua) viram uma notícia só, com todas as fontes.
function parecidas(a, b) {
  if (a.idioma !== b.idioma) return false;
  let comuns = 0;
  for (const p of a.chaves) if (b.chaves.has(p)) comuns++;
  const uniao = a.chaves.size + b.chaves.size - comuns;
  return comuns >= 3 && comuns / uniao >= 0.4;
}
noticias.sort((a, b) => b.fonte.peso - a.fonte.peso);
const grupos = [];
for (const n of noticias) {
  const g = grupos.find((g) => g.some((x) => x.link === n.link || parecidas(x, n)));
  if (g) g.push(n); else grupos.push([n]);
}

const BONUS_TENDENCIA = { neutro: 1, cientifica: 1, 'centro-esquerda': 0, 'centro-direita': 0, oficial: 0, comunicado: 0 };
const final = grupos.map((g) => {
  const principal = g[0];
  const fontesUnicas = [...new Map(g.map((x) => [x.fonte.id, { ...x.fonte, link: x.link, titulo: x.titulo }])).values()];
  const horas = (agora - Date.parse(principal.data)) / 3600000;
  const nota = principal.fonte.peso
    + BONUS_TENDENCIA[principal.fonte.tendencia]
    + temas[principal.tema].bonus
    + 2 * (fontesUnicas.length - 1)
    + Math.max(0, 2 - horas / 12)
    + (principal.imagem ? 0.5 : 0);
  return {
    id: createHash('sha1').update(principal.link).digest('hex').slice(0, 12),
    titulo: principal.titulo,
    resumo: principal.resumo,
    idioma: principal.idioma,
    link: principal.link,
    imagem: principal.imagem || g.find((x) => x.imagem)?.imagem || null,
    data: principal.data,
    tema: principal.tema,
    nota: Math.round(nota * 10) / 10,
    selos: {
      tendencia: principal.fonte.tendencia,
      pais: principal.fonte.pais,
      traduzir: principal.idioma !== 'pt',
      idioma: principal.idioma,
      estudo: principal.estudo,
      variasFontes: fontesUnicas.length,
    },
    fontes: fontesUnicas.map(({ peso, ...resto }) => resto),
  };
}).sort((a, b) => b.nota - a.nota);

// ---------- traduzir pro português o que veio de fora ----------
console.log('Traduzindo o que veio em outra lingua...');
const trad = await traduzir(final);

// ---------- salvar (dentro da pasta do app, que é o que vai pro ar) ----------
const porTema = Object.fromEntries(Object.keys(temas).map((t) => [t, final.filter((n) => n.tema === t).length]));
const dia = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date(agora)); // AAAA-MM-DD
const DADOS = path.join(RAIZ, 'app', 'dados');
const EDICOES = path.join(DADOS, 'edicoes');
await mkdir(EDICOES, { recursive: true });
const conteudo = JSON.stringify({
  dia, geradoEm: new Date(agora).toISOString(), total: final.length, porTema,
  temas: Object.fromEntries(Object.entries(temas).map(([id, t]) => [id, t.nome])),
  fontes: relatorio, noticias: final,
});
await writeFile(path.join(DADOS, 'hoje.json'), conteudo);
await writeFile(path.join(EDICOES, `${dia}.json`), conteudo); // edição do dia (a última coleta do dia fica guardada)

// índice das edições guardadas (até 60 dias)
const arqIndice = path.join(EDICOES, 'indice.json');
const indice = existsSync(arqIndice) ? await lerJson(arqIndice) : { dias: [] };
indice.dias = [...new Set([dia, ...indice.dias])].sort().reverse().slice(0, 60);
await writeFile(arqIndice, JSON.stringify(indice));

// ---------- resumo na tela ----------
console.log('\n=== FONTES ===');
for (const r of relatorio.sort((a, b) => a.fonte.localeCompare(b.fonte))) {
  console.log(r.ok ? `  OK    ${r.fonte}: ${r.aceitas} de ${r.lidas}${r.aviso ? ' (' + r.aviso + ')' : ''}` : `  ERRO  ${r.fonte}: ${r.erro}`);
}
console.log(`\n=== ${final.length} noticias (de ${noticias.length} coletadas; ${noticias.length - final.length} repetidas juntadas) ===`);
for (const [t, q] of Object.entries(porTema)) console.log(`  ${temas[t].nome}: ${q}`);
console.log(`\n=== TRADUCAO: ${trad.total} noticias em portugues pelo Super Tradutor${trad.aviso ? " (aviso: " + trad.aviso + ")" : ""} ===`);
console.log('\n=== AS 10 MAIS IMPORTANTES ===');
for (const n of final.slice(0, 10)) console.log(`  [${n.nota}] ${n.pt?.titulo || n.titulo}  (${n.fontes.map((f) => f.nome).join(', ')})`);
console.log(`\nSalvo em: app\\dados\\hoje.json (edicao de ${dia})\n`);
