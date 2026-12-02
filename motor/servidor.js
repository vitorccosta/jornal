// Abre o jornal no PC (e no celular, se estiver no mesmo Wi-Fi). Só pra testar; o oficial fica no GitHub.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'app');
const PORTA = 8080;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };

http.createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const arq = path.join(APP, path.normalize(p));
  if (!arq.startsWith(APP)) { res.writeHead(403).end(); return; }
  try {
    const dados = await readFile(arq);
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arq)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }).end(dados);
  } catch { res.writeHead(404).end('nao achei'); }
}).listen(PORTA, () => {
  const ips = Object.values(networkInterfaces()).flat().filter((i) => i && i.family === 'IPv4' && !i.internal).map((i) => i.address);
  console.log(`\nJornal aberto em: http://localhost:${PORTA}`);
  for (const ip of ips) console.log(`No celular (mesmo Wi-Fi): http://${ip}:${PORTA}`);
  console.log('\nDeixe esta janela aberta enquanto usa. Feche pra desligar.\n');
});
