// Motor do Mercado: busca os números do dia (bolsas, dólar, empresas, Selic, inflação, desemprego)
// em fontes gratuitas e salva em app/dados/mercado.json. Só fatos: nada de "compre" ou "venda".
// Se uma fonte falhar, mantém o último número que deu certo.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SAIDA = path.join(RAIZ, 'app', 'dados', 'mercado.json');
const AGENTE = 'JornalMotor/1.0 (painel de mercado)';

// Termômetro do dia
const TERMOMETRO = [
  { id: 'ibov', simbolo: '^BVSP', nome: 'Ibovespa', unidade: 'pts' },
  { id: 'dolar', simbolo: 'BRL=X', nome: 'Dólar', unidade: 'R$' },
  { id: 'spx', simbolo: '^GSPC', nome: 'S&P 500', unidade: 'pts' },
  { id: 'nasdaq', simbolo: '^IXIC', nome: 'Nasdaq', unidade: 'pts' },
  { id: 'petroleo', simbolo: 'BZ=F', nome: 'Petróleo', unidade: 'US$' },
  { id: 'ouro', simbolo: 'GC=F', nome: 'Ouro', unidade: 'US$' },
  { id: 'bitcoin', simbolo: 'BTC-USD', nome: 'Bitcoin', unidade: 'US$' },
];
// Gráficos grandes (dia, mês, ano)
const GRAFICOS = [{ id: 'ibov', simbolo: '^BVSP' }, { id: 'spx', simbolo: '^GSPC' }];
const BRASIL = [
  ['PETR4.SA', 'Petrobras'], ['VALE3.SA', 'Vale'], ['ITUB4.SA', 'Itaú'], ['BBAS3.SA', 'Banco do Brasil'],
  ['BBDC4.SA', 'Bradesco'], ['ABEV3.SA', 'Ambev'], ['WEGE3.SA', 'WEG'],
];
const MUNDO = [
  ['NVDA', 'Nvidia'], ['AAPL', 'Apple'], ['MSFT', 'Microsoft'], ['GOOGL', 'Google'],
  ['AMZN', 'Amazon'], ['META', 'Meta'], ['TSLA', 'Tesla'],
];
// Banco Central (séries oficiais)
const INDICADORES = [
  { id: 'selic', serie: 432, unidade: '% ao ano' },
  { id: 'ipca', serie: 13522, unidade: '% em 12 meses' },
  { id: 'desemprego', serie: 24369, unidade: '%' },
];

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const arred = (v, c = 2) => (v == null || !Number.isFinite(v) ? null : Math.round(v * 10 ** c) / 10 ** c);

async function yahoo(simbolo, range, interval) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(simbolo)}?range=${range}&interval=${interval}`;
  for (let tentativa = 0; tentativa < 2; tentativa++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': AGENTE }, signal: AbortSignal.timeout(15000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const res = (await r.json()).chart?.result?.[0];
      if (!res) throw new Error('sem dados');
      const ts = res.timestamp || [];
      const fech = res.indicators?.quote?.[0]?.close || [];
      const pontos = ts.map((t, i) => [t, arred(fech[i], 4)]).filter((p) => p[1] != null);
      return { meta: res.meta, pontos };
    } catch (e) {
      if (tentativa) throw e;
      await espera(1500);
    }
  }
}

// resumo de um ativo: preço, variação do dia, hora do último negócio, linha do dia
async function cotacao(simbolo) {
  const { meta, pontos } = await yahoo(simbolo, '1d', '5m');
  const preco = meta.regularMarketPrice;
  const anterior = meta.chartPreviousClose ?? meta.previousClose;
  const variacao = meta.regularMarketChangePercent ?? (anterior ? ((preco - anterior) / anterior) * 100 : null);
  return {
    preco: arred(preco, 4), variacao: arred(variacao, 2), moeda: meta.currency,
    hora: new Date(meta.regularMarketTime * 1000).toISOString(),
    linha: reduzir(pontos, 60).map((p) => p[1]),
  };
}
// deixa a linha mais leve (no máximo N pontos)
function reduzir(pontos, n) {
  if (pontos.length <= n) return pontos;
  const passo = (pontos.length - 1) / (n - 1);
  return Array.from({ length: n }, (_, i) => pontos[Math.round(i * passo)]);
}

async function bancoCentral(serie) {
  const url = `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${serie}/dados/ultimos/20?formato=json`;
  const r = await fetch(url, { headers: { 'User-Agent': AGENTE }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const hoje = new Date().toISOString().slice(0, 10);
  const lista = (await r.json()).map((x) => ({ data: x.data.split('/').reverse().join('-'), valor: Number(x.valor) }))
    .filter((x) => x.data <= hoje && Number.isFinite(x.valor)); // a Selic vem com datas futuras: ignora
  const ult = lista.at(-1);
  if (!ult) throw new Error('sem dados');
  // valor anterior diferente (pra mostrar se subiu ou desceu)
  const antes = [...lista].reverse().find((x) => x.valor !== ult.valor);
  return { valor: ult.valor, data: ult.data, antes: antes?.valor ?? null };
}

// ---------- montar ----------
let velho = {};
try { velho = JSON.parse(await readFile(SAIDA, 'utf8')); } catch { /* primeira vez */ }
const falhas = [];
async function tentar(rotulo, fn, reserva) {
  try { return await fn(); } catch (e) { falhas.push(`${rotulo}: ${e.message}`); return reserva ?? null; }
}

const termometro = [];
for (const t of TERMOMETRO) {
  const c = await tentar(t.nome, () => cotacao(t.simbolo), velho.termometro?.find((x) => x.id === t.id));
  if (c) termometro.push({ ...c, id: t.id, nome: t.nome, unidade: t.unidade });
  await espera(300);
}

const graficos = {};
for (const g of GRAFICOS) {
  const dia = termometro.find((x) => x.id === g.id);
  const mes = await tentar(g.id + ' mês', async () => (await yahoo(g.simbolo, '1mo', '1d')).pontos.map((p) => p[1]), velho.graficos?.[g.id]?.mes);
  await espera(300);
  const ano = await tentar(g.id + ' ano', async () => reduzir((await yahoo(g.simbolo, '1y', '1d')).pontos, 130).map((p) => p[1]), velho.graficos?.[g.id]?.ano);
  await espera(300);
  graficos[g.id] = { dia: dia?.linha || [], mes: mes || [], ano: ano || [] };
}

async function empresas(lista, grupo) {
  const saida = [];
  for (const [simbolo, nome] of lista) {
    const c = await tentar(nome, () => cotacao(simbolo), velho[grupo]?.find((x) => x.simbolo === simbolo.replace('.SA', '')));
    if (c) saida.push({ simbolo: simbolo.replace('.SA', ''), nome, preco: c.preco, variacao: c.variacao, moeda: c.moeda, hora: c.hora });
    await espera(300);
  }
  return saida;
}
const brasil = await empresas(BRASIL, 'brasil');
const mundo = await empresas(MUNDO, 'mundo');

const indicadores = [];
for (const ind of INDICADORES) {
  const v = await tentar(ind.id, () => bancoCentral(ind.serie), velho.indicadores?.find((x) => x.id === ind.id));
  if (v) indicadores.push({ ...v, id: ind.id, unidade: ind.unidade });
}

if (!termometro.length && !brasil.length && !indicadores.length) {
  console.log('Mercado: nenhuma fonte respondeu, mantive o arquivo antigo.');
  process.exit(0);
}
await writeFile(SAIDA, JSON.stringify({ geradoEm: new Date().toISOString(), termometro, graficos, brasil, mundo, indicadores }));
console.log(`Mercado: ${termometro.length} termometro, ${brasil.length + mundo.length} empresas, ${indicadores.length} indicadores.`);
if (falhas.length) console.log('  Falharam (mantido o ultimo valor):', falhas.join(' | '));
