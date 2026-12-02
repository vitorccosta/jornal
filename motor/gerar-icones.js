// Desenha o ícone provisório do app (uma folha de jornal) e salva em app/icones. Sem programas extras.
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SAIDA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'app', 'icones');
mkdirSync(SAIDA, { recursive: true });

const crcTab = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcTab[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function bloco(tipo, dados) {
  const t = Buffer.from(tipo), tam = Buffer.alloc(4), cr = Buffer.alloc(4);
  tam.writeUInt32BE(dados.length); cr.writeUInt32BE(crc(Buffer.concat([t, dados])));
  return Buffer.concat([tam, t, dados, cr]);
}
function png(lado, pintar) {
  const linhas = Buffer.alloc((lado * 3 + 1) * lado);
  for (let y = 0; y < lado; y++) for (let x = 0; x < lado; x++) {
    const [r, g, b] = pintar(x / lado, y / lado);
    const i = y * (lado * 3 + 1) + 1 + x * 3; linhas[i] = r; linhas[i + 1] = g; linhas[i + 2] = b;
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(lado, 0); ihdr.writeUInt32BE(lado, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', ihdr), bloco('IDAT', deflateSync(linhas)), bloco('IEND', Buffer.alloc(0))]);
}

const FUNDO = [138, 28, 28], PAPEL = [255, 253, 249], TINTA = [28, 29, 32], CINZA = [190, 186, 178];
const dentro = (x, y, x0, y0, x1, y1, r = 0) => {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.min(Math.max(x, x0 + r), x1 - r), cy = Math.min(Math.max(y, y0 + r), y1 - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
};
// folha dentro da "zona segura" (centro 64%), pra funcionar nos ícones redondos do Android
function pintar(x, y) {
  if (!dentro(x, y, 0.24, 0.2, 0.76, 0.8, 0.04)) return FUNDO;
  if (dentro(x, y, 0.3, 0.27, 0.7, 0.35)) return TINTA;                   // nome do jornal
  if (dentro(x, y, 0.3, 0.4, 0.48, 0.58, 0.01)) return CINZA;              // foto
  for (const ly of [0.41, 0.46, 0.51, 0.56]) if (dentro(x, y, 0.52, ly, 0.7, ly + 0.025)) return TINTA;
  for (const ly of [0.63, 0.68, 0.73]) if (dentro(x, y, 0.3, ly, 0.7, ly + 0.025)) return CINZA;
  return PAPEL;
}
for (const lado of [180, 192, 512]) writeFileSync(path.join(SAIDA, `icone-${lado}.png`), png(lado, pintar));
// versão grande pro APK do Android
const APK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'apk', 'recursos');
mkdirSync(APK, { recursive: true });
for (const nome of ['icon-only.png', 'icon-foreground.png']) writeFileSync(path.join(APK, nome), png(1024, pintar));
writeFileSync(path.join(APK, 'icon-background.png'), png(1024, () => FUNDO));
console.log('Icones salvos em app/icones e apk/recursos');
