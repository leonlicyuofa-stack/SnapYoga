// Tiny static server for previewing marketing/index.html
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';

const root = join(process.cwd(), 'marketing');
// Take the port the harness assigns, so two chats can preview at once.
const port = Number(process.env.PORT) || 4321;
const types = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  // every image in marketing/images is a .webp — without this they were
  // served as application/octet-stream
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.json': 'application/json',
};

createServer(async (req, res) => {
  const path = decodeURIComponent(req.url.split('?')[0]);
  const file = join(root, path === '/' ? 'index.html' : path);
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
}).listen(port, () => console.log(`marketing preview on http://localhost:${port}`));
