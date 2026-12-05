// Type Tuner (local only, Danielle, 5 Dec 2026).
//
// Serves the last build in dist/ at http://localhost:4361 and the tuner at
// http://localhost:4361/__typelab/. The tuner opens the site in a frame on the
// same address, so it can reach into each page and restyle the text live.
// Nothing here is part of either site's build.
//
// Changes are saved to docs/type-lab/changes.json as she makes them, so Claude
// can read exactly what she settled on and put it into the real CSS.
import http from "node:http";
import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { extname, join, normalize } from "node:path";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const DIST = join(ROOT, "dist");
const LAB = fileURLToPath(new URL("./", import.meta.url));
const SAVE_DIR = join(ROOT, "docs", "type-lab");
const PORT = Number(process.env.PORT) || 4361;

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif",
  ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".mp4": "video/mp4", ".webm": "video/webm",
  ".ico": "image/x-icon", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8",
};

async function fileFor(base, urlPath) {
  const clean = normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, "");
  const p = join(base, clean);
  if (!p.startsWith(base)) return null;
  for (const c of [p, join(p, "index.html"), p + ".html"]) {
    try { if ((await stat(c)).isFile()) return c; } catch (_) {}
  }
  return null;
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  try {
    if (url.pathname === "/__typelab/save" && req.method === "POST") {
      let body = "";
      for await (const chunk of req) body += chunk;
      JSON.parse(body); // refuse anything that isn't JSON
      await mkdir(SAVE_DIR, { recursive: true });
      await writeFile(join(SAVE_DIR, "changes.json"), body);
      res.writeHead(204).end();
      return;
    }
    if (url.pathname === "/__typelab/load") {
      let body = "{}";
      try { body = await readFile(join(SAVE_DIR, "changes.json"), "utf8"); } catch (_) {}
      res.writeHead(200, { "Content-Type": TYPES[".json"], "Cache-Control": "no-store" }).end(body);
      return;
    }
    const inLab = url.pathname === "/__typelab" || url.pathname.startsWith("/__typelab/");
    const file = inLab
      ? await fileFor(LAB, url.pathname.replace(/^\/__typelab\/?/, "/") === "/" ? "/index.html" : url.pathname.replace(/^\/__typelab/, ""))
      : await fileFor(DIST, url.pathname);
    if (!file) {
      const nf = await fileFor(DIST, "/404.html");
      res.writeHead(404, { "Content-Type": TYPES[".html"] }).end(nf ? await readFile(nf) : "Not found");
      return;
    }
    res.writeHead(200, { "Content-Type": TYPES[extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(await readFile(file));
  } catch (e) {
    res.writeHead(500).end(String(e && e.message || e));
  }
}).listen(PORT, () => console.log(`Type Tuner: http://localhost:${PORT}/__typelab/`));
