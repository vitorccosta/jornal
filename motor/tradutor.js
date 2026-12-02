// Tradutor do Jornal: passa pro português o que veio em outra língua. Sem IA paga, sem Claude.
// - Memória: o que já foi traduzido fica em cache/traducoes.json e não é traduzido de novo.
// - Glossário: glossario.json corrige termos depois da tradução (a nossa "base" que vai melhorando).
// - Motor de tradução: tradutor/traduzir.py (roda no PC e no GitHub). Se não existir, o jornal sai com o original.
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PASTA = path.dirname(fileURLToPath(import.meta.url));
const ARQ_CACHE = path.join(PASTA, 'cache', 'traducoes.json');
const ARQ_GLOSSARIO = path.join(PASTA, 'glossario.json');
const SCRIPT = path.join(PASTA, 'tradutor', 'traduzir.py');

const hash = (t) => createHash('sha1').update(t).digest('hex').slice(0, 16);

function acharPython() {
  if (process.env.PYTHON) return process.env.PYTHON;
  const local = path.resolve(PASTA, '..', 'ferramentas', 'python', 'python.exe');
  return existsSync(local) ? local : 'python3';
}

async function lerGlossario() {
  if (!existsSync(ARQ_GLOSSARIO)) return [];
  const g = JSON.parse(await readFile(ARQ_GLOSSARIO, 'utf8'));
  return Object.entries(g.trocar || {}).map(([errado, certo]) => [new RegExp(`(?<![\\p{L}])${errado.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'giu'), certo]);
}
const aplicarGlossario = (t, regras) => regras.reduce((s, [re, certo]) => s.replace(re, certo), t);

// manda os textos pro motor de tradução (Python) e recebe de volta
function rodarMotor(textos, motor) {
  return new Promise(async (resolve, reject) => {
    const entrada = path.join(tmpdir(), `jornal-trad-${process.pid}.json`);
    await writeFile(entrada, JSON.stringify(textos));
    const p = spawn(acharPython(), ['-I', SCRIPT, entrada, '--motor', motor], { stdio: ['ignore', 'pipe', 'inherit'] });
    const pedacos = [];
    p.stdout.on('data', (d) => pedacos.push(d));
    p.on('error', reject);
    p.on('close', async (codigo) => {
      await rm(entrada, { force: true });
      if (codigo !== 0) return reject(new Error(`tradutor saiu com erro ${codigo}`));
      try { resolve(JSON.parse(Buffer.concat(pedacos).toString('utf8'))); } catch (e) { reject(e); }
    });
  });
}

export async function traduzir(noticias, { motor = process.env.TRADUTOR || 'argos' } = {}) {
  const estrangeiras = noticias.filter((n) => n.idioma !== 'pt');
  if (!estrangeiras.length) return { novas: 0, daMemoria: 0 };
  if (!existsSync(SCRIPT)) return { novas: 0, daMemoria: 0, aviso: 'tradutor nao instalado' };

  const cache = existsSync(ARQ_CACHE) ? JSON.parse(await readFile(ARQ_CACHE, 'utf8')) : {};
  const regras = await lerGlossario();

  // junta os textos que ainda não estão na memória
  const pedir = new Map();
  for (const n of estrangeiras) for (const t of [n.titulo, n.resumo]) {
    if (t && !cache[hash(t)]) pedir.set(hash(t), { id: hash(t), de: n.idioma, texto: t });
  }
  let aviso;
  if (pedir.size) {
    try {
      const prontos = await rodarMotor([...pedir.values()], motor);
      const agora = new Date().toISOString().slice(0, 10);
      for (const [id, pt] of Object.entries(prontos)) if (pt) cache[id] = { pt, em: agora, motor };
    } catch (e) { aviso = e.message; }
  }

  let daMemoria = 0;
  for (const n of estrangeiras) {
    const tt = cache[hash(n.titulo)], tr = n.resumo ? cache[hash(n.resumo)] : null;
    if (!tt) continue;
    if (!pedir.has(hash(n.titulo))) daMemoria++;
    let titulo = aplicarGlossario(tt.pt, regras);
    if (!/[.!?]$/.test(n.titulo.trim())) titulo = titulo.replace(/\.$/, ''); // título não leva ponto final
    n.pt = { titulo, resumo: tr ? aplicarGlossario(tr.pt, regras) : '' };
  }

  // memória: guarda só os últimos 60 dias pra não crescer pra sempre
  const limite = new Date(Date.now() - 60 * 86400000).toISOString().slice(0, 10);
  for (const [k, v] of Object.entries(cache)) if (v.em < limite) delete cache[k];
  await mkdir(path.dirname(ARQ_CACHE), { recursive: true });
  await writeFile(ARQ_CACHE, JSON.stringify(cache));
  return { novas: pedir.size, daMemoria, aviso };
}
