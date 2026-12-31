// Minimal static server for dist/ with clean URLs and the 404 page. No dependencies.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { redirect } from "./redirects.mjs";

const DIST = fileURLToPath(new URL("../dist", import.meta.url));
const PORT = Number(process.env.PORT) || 4173;
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".md": "text/markdown; charset=utf-8", ".webmanifest": "application/manifest+json" };

createServer(async (req, res) => {
  let path, moved;
  // An address that can't be read, like /%zz, is a bad request. Uncaught, it would stop the server for everyone.
  try { moved = redirect(req.url); path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, ""); }
  catch { res.statusCode = 400; return res.end("bad request"); }
  if (moved) { res.writeHead(301, { Location: moved }); return res.end(); }
  let file = join(DIST, path);
  try { if ((await stat(file)).isDirectory()) file = join(file, "index.html"); }
  catch { file = join(DIST, "404.html"); res.statusCode = 404; }
  try {
    const body = await readFile(file);
    res.setHeader("Content-Type", TYPES[extname(file)] || "application/octet-stream");
    res.end(body);
  } catch { res.statusCode = 404; res.end("not found"); }
}).listen(PORT, () => console.log(`serving dist/ at http://localhost:${PORT}`));
