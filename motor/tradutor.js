// Tradutor do Jornal: usa o Super Tradutor (projeto à parte, Desktop\Tradutor / github.com/vitorccosta/tradutor).
// - A memória do Jornal fica em cache/memoria-tradutor.json (o que já foi traduzido volta na hora).
// - glossario.json daqui soma com o glossário do Super Tradutor.
// - Se o Super Tradutor não estiver instalado, o jornal sai com o original (selo "Original em inglês").
import { writeFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PASTA = path.dirname(fileURLToPath(import.meta.url));
const MEMORIA = path.join(PASTA, 'cache', 'memoria-tradutor.json');
const GLOSSARIO = path.join(PASTA, 'glossario.json');

function acharTradutor() {
  const opcoes = [process.env.TRADUTOR_DIR, path.resolve(PASTA, '..', '..', 'Tradutor'), path.resolve(PASTA, '..', 'tradutor')];
  return opcoes.find((p) => p && existsSync(path.join(p, 'traduzir.py')));
}
function acharPython(dir) {
  if (process.env.PYTHON) return process.env.PYTHON;
  const local = path.join(dir, 'ferramentas', 'python', 'python.exe');
  return existsSync(local) ? local : 'python3';
}

const hash = (t) => createHash('sha1').update(t).digest('hex').slice(0, 16);

function rodar(dir, itens) {
  return new Promise(async (resolve, reject) => {
    const entrada = path.join(tmpdir(), `jornal-trad-${process.pid}.json`);
    await writeFile(entrada, JSON.stringify(itens));
    const args = ['-I', path.join(dir, 'traduzir.py'), entrada, '--memoria', MEMORIA, '--glossario', GLOSSARIO,
      '--limite-revisor', process.env.LIMITE_REVISOR || '30'];
    const p = spawn(acharPython(dir), args, { stdio: ['ignore', 'pipe', 'inherit'] });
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

export async function traduzir(noticias) {
  const estrangeiras = noticias.filter((n) => n.idioma !== 'pt');
  if (!estrangeiras.length) return { total: 0 };
  const dir = acharTradutor();
  if (!dir) return { total: 0, aviso: 'Super Tradutor nao encontrado' };

  // a ordem importa: as mais importantes primeiro (a IA revisora, quando existe, começa por elas)
  const itens = new Map();
  for (const n of estrangeiras) for (const t of [n.titulo, n.resumo]) if (t) itens.set(hash(t), { id: hash(t), de: n.idioma, texto: t });
  let prontos;
  try { prontos = await rodar(dir, [...itens.values()]); } catch (e) { return { total: 0, aviso: e.message }; }

  let total = 0;
  for (const n of estrangeiras) {
    let titulo = prontos[hash(n.titulo)];
    if (!titulo) continue;
    if (!/[.!?]$/.test(n.titulo.trim())) titulo = titulo.replace(/\.$/, ''); // título não leva ponto final
    n.pt = { titulo, resumo: n.resumo ? prontos[hash(n.resumo)] || '' : '' };
    total++;
  }
  return { total };
}
