/**
 * Serves the static export (`out/`) the way GitHub Pages does:
 *  - under the base path (http://localhost:4173/fisco-fiasco/),
 *  - `/about` resolves to `about.html`,
 *  - unknown URLs return `404.html` with status 404.
 *
 * Usage: `npm run build && npm run preview` (optional env var PORT).
 */
import console from "node:console";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import process from "node:process";
import { URL, fileURLToPath } from "node:url";

import { BASE_PATH } from "../src/config/site.ts";

const OUT_DIR = resolve(fileURLToPath(new URL("../out", import.meta.url)));
const PORT = Number(process.env.PORT ?? 4173);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

/** Candidate files for a path below the base path, like GitHub Pages. */
const candidates = (relPath) =>
  relPath === "" || relPath.endsWith("/")
    ? [join(relPath, "index.html")]
    : extname(relPath)
      ? [relPath]
      : [`${relPath}.html`, join(relPath, "index.html")];

async function readFromOut(relPath) {
  for (const candidate of candidates(relPath)) {
    const file = normalize(join(OUT_DIR, candidate));
    if (!file.startsWith(OUT_DIR + sep)) continue; // path traversal guard
    try {
      return { file, body: await readFile(file) };
    } catch {
      // try next candidate
    }
  }
  return null;
}

const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? "/", "http://localhost");
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    // Malformed percent-encoding (e.g. "/%"): do not crash the server.
    res.writeHead(400, { "Content-Type": MIME[".txt"] }).end("Bad request");
    return;
  }

  if (decoded === "/") {
    res.writeHead(302, { Location: `${BASE_PATH}/` }).end();
    return;
  }

  // `/fisco-fiasco` and `/fisco-fiasco/` both serve the home page. A redirect
  // would be upgraded to https by the page CSP and fail on plain-http localhost.
  const inScope = decoded === BASE_PATH || decoded.startsWith(`${BASE_PATH}/`);
  const found = inScope
    ? await readFromOut(decoded.slice(BASE_PATH.length + 1))
    : null;
  if (found) {
    res.writeHead(200, {
      "Content-Type": MIME[extname(found.file)] ?? "application/octet-stream",
    });
    res.end(found.body);
    return;
  }

  const notFound = await readFromOut("404.html");
  res.writeHead(404, { "Content-Type": MIME[".html"] });
  res.end(notFound?.body ?? "Not found");
});

server.listen(PORT, () => {
  console.log(
    `Preview: http://localhost:${PORT}${BASE_PATH}/  (Ctrl+C to stop)`,
  );
});
