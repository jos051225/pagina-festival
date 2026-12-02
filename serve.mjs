// serve.mjs · servidor local sin dependencias.  Uso: node serve.mjs [puerto] [carpeta]
// Sirve sitio\ (lo mismo que publica Netlify). Es SENSIBLE A MAYÚSCULAS, como Linux/Netlify:
// cada tramo de la ruta se compara con el nombre real en disco; si pide imagenes/x.webp y el
// archivo se llama Imagenes/x.webp, responde 404 (en Windows, sin esto, «funcionaría» en local).
import { createServer } from 'node:http';
import { readFile, stat, readdir } from 'node:fs/promises';
import { join, extname, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const PUERTO = Number(process.argv[2] || process.env.PORT || 5173);
const RAIZ = resolve(AQUI, process.argv[3] || 'sitio');
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webp': 'image/webp',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8', '.ico': 'image/x-icon'
};

/* Resuelve la ruta tramo a tramo con los nombres exactos del disco; null si algún tramo no coincide. */
async function exacta(tramos) {
  let dir = RAIZ;
  for (const t of tramos) {
    if (!t || t === '.' || t === '..') return null;
    const hay = await readdir(dir).catch(() => null);
    if (!hay || !hay.includes(t)) return null;
    dir = join(dir, t);
  }
  return dir;
}

createServer(async (req, res) => {
  try {
    let ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (ruta.endsWith('/')) ruta += 'index.html';
    const archivo = await exacta(ruta.split('/').filter(Boolean));
    if (!archivo) throw new Error('404');
    const info = await stat(archivo);
    if (info.isDirectory()) { res.writeHead(302, { Location: ruta + '/' }).end(); return; }
    const cuerpo = await readFile(archivo);
    res.writeHead(200, { 'Content-Type': TIPOS[extname(archivo).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(cuerpo);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('No encontrado');
  }
}).listen(PUERTO, '127.0.0.1', () => {
  console.log(`Festival Pacífico en http://localhost:${PUERTO}  (sirve ${RAIZ}; Ctrl + C para detener)`);
});
