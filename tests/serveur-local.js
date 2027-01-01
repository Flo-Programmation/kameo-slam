// Serveur de développement : le site et les fonctions api/, comme sur Vercel. Demande DATABASE_URL et BETTER_AUTH_URL.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const PORT = process.env.PORT || 3000, RACINE = new URL('../public/', import.meta.url).pathname;
process.env.BETTER_AUTH_URL ||= `http://localhost:${PORT}`;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

createServer(async (req, res) => {
  const url = new URL(req.url, process.env.BETTER_AUTH_URL), m = url.pathname.match(/^\/api\/(auth|progression|secours)(\/|$)/);
  if (m) {
    const morceaux = [];
    for await (const x of req) morceaux.push(x);
    const fonction = (await import(`../api/${m[1]}.js`))[req.method];
    if (!fonction) return res.writeHead(405).end();
    const headers = new Headers(Object.entries(req.headers).filter(([, v]) => typeof v === 'string'));
    if (!headers.has('x-forwarded-for')) headers.set('x-forwarded-for', '127.0.0.1');
    const r = await fonction(new Request(url, { method: req.method, headers, body: morceaux.length ? Buffer.concat(morceaux) : undefined }));
    res.writeHead(r.status, { ...Object.fromEntries(r.headers), ...(r.headers.getSetCookie().length ? { 'set-cookie': r.headers.getSetCookie() } : {}) });
    return res.end(Buffer.from(await r.arrayBuffer()));
  }
  const chemin = normalize(decodeURIComponent(url.pathname)).replace(/\/$/, '/index.html');
  try { const f = await readFile(join(RACINE, chemin)); res.writeHead(200, { 'Content-Type': TYPES[extname(chemin)] || 'application/octet-stream' }).end(f); } catch { res.writeHead(404).end(); }
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
