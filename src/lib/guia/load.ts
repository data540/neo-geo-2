// Solo servidor: lee los markdown de docs/guia. Se incluyen en el despliegue de Vercel con
// `outputFileTracingIncludes` (next.config.ts).
import fs from "node:fs";
import path from "node:path";

const ROOT = path.join(process.cwd(), "docs", "guia");
let cache: Record<string, string> | null = null;

/** Ficheros de la guía: ruta relativa a docs/guia → contenido. En producción se leen una vez. */
export function loadGuideFiles(): Record<string, string> {
  if (cache && process.env.NODE_ENV === "production") return cache;
  const files: Record<string, string> = {};
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".md")) {
        files[path.relative(ROOT, full).replace(/\\/g, "/")] = fs.readFileSync(full, "utf8");
      }
    }
  };
  if (fs.existsSync(ROOT)) walk(ROOT);
  cache = files;
  return files;
}
