import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, extname, resolve, sep } from 'node:path';
import { resource, seed, validate, statuses } from './config.ts';

type Item = { id: number; [key: string]: unknown };
const port = Number(process.env.PORT || 3001);
const directory = resolve('public');
const database = join(process.cwd(), 'data', 'items.json');
let items: Item[];
try { items = JSON.parse(await readFile(database, 'utf8')) as Item[]; }
catch (error) {
  if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  items = seed; await mkdir('data', { recursive: true }); await save();
}
let nextId = Math.max(0, ...items.map(item => item.id)) + 1;
let writes = Promise.resolve();
function save(): Promise<void> { return writeFile(database, JSON.stringify(items, null, 2)); }
function persist(): Promise<void> { writes = writes.catch(() => {}).then(save); return writes; }
function json(res: ServerResponse, status: number, value: unknown): void {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(value));
}
async function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  let raw = ''; for await (const chunk of req) { raw += chunk; if (raw.length > 100000) throw new Error('Request too large.'); }
  const data: unknown = JSON.parse(raw);
  if (typeof data !== 'object' || data === null || Array.isArray(data)) throw new Error('Invalid data.');
  return data as Record<string, unknown>;
}
const mime: Record<string, string> = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };
createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    const parts = url.pathname.split('/').filter(Boolean);
    if (parts[0] === 'api') {
      if (parts[1] !== resource || parts.length > 4) { json(res, 404, { message: 'Not found.' }); return; }
      const id = parts[2] === undefined ? undefined : Number(parts[2]);
      const index = items.findIndex(item => item.id === id);
      if (req.method === 'GET' && id === undefined) { json(res, 200, { data: items }); return; }
      if (req.method === 'GET' && index >= 0 && parts.length === 3) { json(res, 200, { data: items[index] }); return; }
      if (req.method === 'POST' && id === undefined) {
        const data = await readBody(req); const message = validate(data);
        if (message) { json(res, 400, { message }); return; }
        const item = { ...data, id: nextId++ }; items.push(item); await persist(); json(res, 201, { data: item }); return;
      }
      if (index < 0) { json(res, 404, { message: 'Item not found.' }); return; }
      if ((req.method === 'PUT' && parts.length === 3) || (req.method === 'PATCH' && parts[3] === 'status' && statuses.length)) {
        const data = await readBody(req);
        if (req.method === 'PATCH' && !statuses.includes(String(data.status))) { json(res, 400, { message: 'Invalid status.' }); return; }
        const item = { ...items[index], ...(req.method === 'PATCH' ? { status: data.status } : data), id: items[index].id };
        const message = validate(item); if (message) { json(res, 400, { message }); return; }
        items[index] = item; await persist(); json(res, 200, { data: item }); return;
      }
      if (req.method === 'DELETE' && parts.length === 3) { items.splice(index, 1); await persist(); res.writeHead(204); res.end(); return; }
      json(res, 405, { message: 'Method not allowed.' }); return;
    }
    const file = resolve(directory, '.' + decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
    if (!file.startsWith(directory + sep)) { res.writeHead(403); res.end(); return; }
    try { const body = await readFile(file); res.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream' }); res.end(body); }
    catch { if (false && !extname(file)) { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(await readFile(join(directory, 'index.html'))); } else { res.writeHead(404); res.end('Not found'); } }
  } catch (error) { json(res, error instanceof SyntaxError || (error instanceof Error && ['Invalid data.','Request too large.'].includes(error.message)) ? 400 : 500, { message: error instanceof SyntaxError ? 'Invalid JSON.' : 'Request could not be completed.' }); }
}).listen(port, '0.0.0.0', () => console.log(`Open http://localhost:${port}`));
