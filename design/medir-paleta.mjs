// design/medir-paleta.mjs · mide los colores dominantes de las fotos (k-medias sobre miniaturas)
// y escribe design/paleta-medida.json. Sirve para justificar la paleta de design/tokens.json.
// Uso: node design/medir-paleta.mjs
import { readdir, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const GRUPOS = {
  escenario: ['escenario-atardecer', 'escenario-noche', 'publico-espaldas'],
  artistas: ['artista-reggae-cantautor', 'artista-reggae-cantante', 'artista-reggae-banda', 'artista-salsa-cantante', 'artista-salsa-metales', 'artista-salsa-timbalero', 'artista-salsa-pianista', 'artista-fusion-trio'],
  recinto: ['recinto-gastronomia', 'recinto-camping', 'recinto-escenario-sombra', 'recinto-playa'],
  textura: ['textura-papel-cartel']
};
const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
function kmedias(px, k = 6, vueltas = 14) {
  let c = Array.from({ length: k }, (_, i) => px[Math.floor((i + 0.5) * px.length / k)].slice());
  let asig = new Array(px.length).fill(0);
  for (let v = 0; v < vueltas; v++) {
    const s = c.map(() => [0, 0, 0, 0]);
    px.forEach((p, i) => {
      let m = 0, d = Infinity;
      c.forEach((q, j) => { const e = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (e < d) { d = e; m = j; } });
      asig[i] = m; s[m][0] += p[0]; s[m][1] += p[1]; s[m][2] += p[2]; s[m][3]++;
    });
    c = s.map((x, j) => (x[3] ? [x[0] / x[3], x[1] / x[3], x[2] / x[3]] : c[j]));
  }
  const n = c.map((_, j) => asig.filter((a) => a === j).length);
  return c.map((q, j) => ({ color: hex(q), peso: +(n[j] / px.length).toFixed(3) })).sort((a, b) => b.peso - a.peso);
}
const salida = {};
for (const [g, ids] of Object.entries(GRUPOS)) {
  const px = [];
  for (const id of ids) {
    const { data } = await sharp(join(RAIZ, 'Imagenes', id + '.png')).resize(48, 48, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    for (let i = 0; i < data.length; i += 3) px.push([data[i], data[i + 1], data[i + 2]]);
  }
  /* los colores saturados (luces, cielo, vestidos) se miden aparte de los oscuros dominantes */
  const sat = px.filter(([r, g, b]) => Math.max(r, g, b) - Math.min(r, g, b) > 90 && Math.max(r, g, b) > 150);
  salida[g] = { dominantes: kmedias(px), acentos: sat.length > 30 ? kmedias(sat, 5) : [] };
}
await writeFile(join(RAIZ, 'design/paleta-medida.json'), JSON.stringify(salida, null, 1));
console.log(JSON.stringify(salida, null, 1));
