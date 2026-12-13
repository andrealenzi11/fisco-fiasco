/**
 * Module hooks used by the test suite (loaded with `node --import`).
 *
 * The application source is written for the Next.js bundler and relies on:
 *  - the "@/..." path alias (tsconfig "paths")
 *  - extensionless relative imports ("../types")
 *  - non-erasable TypeScript syntax (`enum Region`), which Node's built-in
 *    type stripping rejects
 * Plain Node ESM supports none of these, so the hooks below add them for
 * tests only, without touching the production code.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { createRequire, registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SRC_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../src",
);
const EXTENSIONS = [".ts", ".tsx", "/index.ts", "/index.tsx"];
const ts = createRequire(import.meta.url)("typescript");

function resolveFile(basePath) {
  if (existsSync(basePath) && statSync(basePath).isFile()) return basePath;
  for (const ext of EXTENSIONS) {
    const candidate = basePath + ext;
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    let basePath = null;

    if (specifier.startsWith("@/")) {
      basePath = path.join(SRC_DIR, specifier.slice(2));
    } else if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      context.parentURL?.startsWith("file:") &&
      !path.extname(specifier)
    ) {
      basePath = path.resolve(
        path.dirname(fileURLToPath(context.parentURL)),
        specifier,
      );
    }

    const file = basePath && resolveFile(basePath);
    return nextResolve(file ? pathToFileURL(file).href : specifier, context);
  },

  load(url, context, nextLoad) {
    if (url.startsWith("file:") && /\.tsx?(\?.*)?$/.test(url)) {
      const filePath = fileURLToPath(url);
      if (filePath.startsWith(SRC_DIR + path.sep)) {
        const { outputText } = ts.transpileModule(
          readFileSync(filePath, "utf8"),
          {
            fileName: filePath,
            compilerOptions: {
              module: ts.ModuleKind.ESNext,
              target: ts.ScriptTarget.ES2022,
              jsx: ts.JsxEmit.ReactJSX,
              isolatedModules: true,
            },
          },
        );
        return { format: "module", source: outputText, shortCircuit: true };
      }
    }
    return nextLoad(url, context);
  },
});
