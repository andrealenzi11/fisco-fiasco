/**
 * Runs automatically after `npm run build` (npm "postbuild" hook): adds the
 * Content-Security-Policy meta tag to every HTML page of the static export.
 */
import console from "node:console";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { URL, fileURLToPath } from "node:url";

import { CONTENT_SECURITY_POLICY } from "../src/config/csp.ts";
import { injectCsp } from "./injectCsp.mjs";

const OUT_DIR = resolve(fileURLToPath(new URL("../out", import.meta.url)));

const entries = await readdir(OUT_DIR, { recursive: true });
const pages = entries.filter((entry) => entry.endsWith(".html"));
if (pages.length === 0) {
  throw new Error(
    `No HTML page found in ${OUT_DIR}: run \`next build\` first.`,
  );
}

for (const page of pages) {
  const file = join(OUT_DIR, page);
  const html = await readFile(file, "utf8");
  await writeFile(file, injectCsp(html, CONTENT_SECURITY_POLICY));
}

console.log(`CSP meta tag injected in ${pages.length} HTML pages.`);
