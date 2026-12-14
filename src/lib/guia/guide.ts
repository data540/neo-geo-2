// Guía de uso in-app: lee los markdown de docs/guia (fuente única de la app, el PDF y los vídeos).
// Solo se soporta el subconjunto de markdown que usan esos ficheros: títulos, párrafos, listas,
// tablas y citas.

/** Secciones de la app con guía propia: el segmento de ruta tras /[workspace]/. */
export const GUIDE_SECTIONS = [
  "company-bio",
  "dashboard",
  "prompts",
  "tags",
  "prompt-research",
  "recommendations",
  "sources",
  "competitors",
  "analytics",
  "team",
  "settings",
  "admin",
  "mcp",
  "guia",
] as const;
export type GuideSection = (typeof GUIDE_SECTIONS)[number];

export const isGuideSection = (value: string | undefined): value is GuideSection =>
  !!value && (GUIDE_SECTIONS as readonly string[]).includes(value);

/** Nombre de cada sección tal como aparece en el menú. */
export const SECTION_LABELS: Record<GuideSection, string> = {
  "company-bio": "Company Bio",
  dashboard: "Dashboard",
  prompts: "Prompts",
  tags: "Prompts",
  "prompt-research": "GEO Research",
  recommendations: "Recomendaciones",
  sources: "Sources",
  competitors: "Competitors",
  analytics: "Analytics",
  team: "Team",
  settings: "Settings",
  admin: "Admin",
  mcp: "MCP",
  guia: "Guía",
};

/** Guía que abre el botón «?» de cada sección. */
export const GUIDE_FOR_SECTION: Record<GuideSection, string> = {
  "company-bio": "company-bio",
  dashboard: "dashboard",
  prompts: "prompts",
  tags: "etiquetas",
  "prompt-research": "geo-research",
  recommendations: "recomendaciones",
  sources: "sources",
  competitors: "competitors",
  analytics: "analytics",
  team: "team",
  settings: "settings",
  admin: "admin",
  mcp: "mcp",
  guia: "guia",
};

export interface Guide {
  id: string;
  /** Ruta relativa a docs/guia, p. ej. "03-prompts/prompts.md". */
  path: string;
  title: string;
  /** Sección de la app de la que trata («Ir a la sección»); undefined en páginas generales. */
  section?: GuideSection;
  /** Vídeo servido ("/guia/03-prompts.mp4") y su póster. */
  video?: string;
  poster?: string;
  updated?: string;
  duration?: string;
  /** Posición dentro de su carpeta (frontmatter «orden»); sin ella, orden alfabético. */
  order?: number;
  /** Markdown que se muestra: sin frontmatter, sin guion del vídeo y sin líneas Voz/Pantalla. */
  body: string;
}

const frontmatterOf = (raw: string): { meta: Record<string, string>; rest: string } => {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { meta: {}, rest: raw };
  const meta: Record<string, string> = {};
  for (const line of (match[1] ?? "").split(/\r?\n/)) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (kv?.[1]) meta[kv[1]] = (kv[2] ?? "").trim().replace(/^"(.*)"$/, "$1");
  }
  return { meta, rest: raw.slice(match[0].length) };
};

/** Quita lo que solo usa el grabador de vídeos: «## Guion del vídeo» y las líneas Voz / Pantalla. */
export const readerBody = (markdown: string): string => {
  const out: string[] = [];
  let skipping = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (/^##\s/.test(line)) skipping = /^##\s+Guion del v[ií]deo/i.test(line);
    if (skipping) continue;
    if (/^\*\*(Voz|Pantalla):\*\*/.test(line)) continue;
    out.push(line.replace(/^\*\*Texto:\*\*\s*/, ""));
  }
  return out
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
};

export const parseGuide = (path: string, raw: string): Guide => {
  const { meta, rest } = frontmatterOf(raw);
  const video = meta.video?.startsWith("/") ? meta.video : undefined;
  const section = isGuideSection(meta.seccion) ? meta.seccion : undefined;
  const fallbackTitle = (rest.match(/^#\s+(.+)$/m) || [])[1] || path;
  return {
    id: meta.id || path.replace(/\.md$/, ""),
    path,
    title: meta.titulo || fallbackTitle,
    section,
    video,
    poster: video?.replace(/\.mp4$/, ".jpg"),
    updated: meta.actualizado,
    duration: meta.duracion,
    order: meta.orden ? Number(meta.orden) : undefined,
    body: readerBody(rest),
  };
};

/** Ancla estilo GitHub: «Tarea: añadir un prompt (Añadir prompt)» → «tarea-añadir-un-prompt-añadir-prompt». */
export const slugify = (text: string): string =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s/g, "-");

/** Resuelve un enlace escrito en `fromPath` («../03-prompts/prompts.md#x») a ruta de guía + ancla. */
export const resolveLink = (
  fromPath: string,
  href: string
): { path: string; anchor?: string } | undefined => {
  if (/^[a-z]+:/i.test(href)) return undefined; // externo
  const [file, anchor] = href.split("#");
  if (!file) return { path: fromPath, anchor };
  if (!file.endsWith(".md")) return undefined;
  const parts = fromPath.split("/").slice(0, -1);
  for (const piece of file.split("/")) {
    if (piece === "..") parts.pop();
    else if (piece !== ".") parts.push(piece);
  }
  return { path: parts.join("/"), anchor };
};

// --- Markdown → bloques ----------------------------------------------------------------------

export type ListItem = { text: string; children: Block[] };
export type Block =
  | { kind: "heading"; level: number; text: string; anchor: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; ordered: boolean; items: ListItem[] }
  | { kind: "table"; header: string[]; rows: string[][] }
  | { kind: "quote"; text: string };

const LIST_ITEM = /^(\s*)([-*]|\d+\.)\s+(.*)$/;
const cells = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((c) => c.trim());

/** Lee las líneas de lista desde `start` con sangría >= `indent`; devuelve la lista y la siguiente línea. */
const parseList = (
  lines: string[],
  start: number,
  indent: number
): { block: Block; next: number } => {
  const first = (lines[start] ?? "").match(LIST_ITEM);
  const ordered = /\d/.test(first?.[2] ?? "");
  const items: ListItem[] = [];
  let i = start;
  while (i < lines.length) {
    const current = lines[i] ?? "";
    const m = current.match(LIST_ITEM);
    const last = items[items.length - 1];
    if (!m) {
      // Continuación del elemento actual (texto sangrado) o fin de la lista.
      if (current.trim() && /^\s+/.test(current) && last) {
        last.text += ` ${current.trim()}`;
        i++;
        continue;
      }
      break;
    }
    const itemIndent = (m[1] ?? "").length;
    if (itemIndent < indent) break;
    if (itemIndent > indent && last) {
      const nested = parseList(lines, i, itemIndent);
      last.children.push(nested.block);
      i = nested.next;
      continue;
    }
    items.push({ text: m[3] ?? "", children: [] });
    i++;
  }
  return { block: { kind: "list", ordered, items }, next: i };
};

export const parseMarkdown = (markdown: string): Block[] => {
  const lines = markdown.split(/\r?\n/);
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i] ?? "";
    if (!line.trim()) {
      i++;
      continue;
    }
    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      blocks.push({
        kind: "heading",
        level: (heading[1] ?? "").length,
        text: (heading[2] ?? "").trim(),
        anchor: slugify(heading[2] ?? ""),
      });
      i++;
      continue;
    }
    if (
      /^\s*\|/.test(line) &&
      i + 1 < lines.length &&
      /^\s*\|?\s*:?-{2,}/.test(lines[i + 1] ?? "")
    ) {
      const header = cells(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && /^\s*\|/.test(lines[i] ?? "")) rows.push(cells(lines[i++] ?? ""));
      blocks.push({ kind: "table", header, rows });
      continue;
    }
    if (/^>\s?/.test(line)) {
      const text: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i] ?? ""))
        text.push((lines[i++] ?? "").replace(/^>\s?/, ""));
      blocks.push({ kind: "quote", text: text.join(" ") });
      continue;
    }
    const listStart = line.match(LIST_ITEM);
    if (listStart) {
      const { block, next } = parseList(lines, i, (listStart[1] ?? "").length);
      blocks.push(block);
      i = next;
      continue;
    }
    const text: string[] = [];
    while (
      i < lines.length &&
      (lines[i] ?? "").trim() &&
      !/^(#{1,4}\s|>|\s*\|)/.test(lines[i] ?? "") &&
      !LIST_ITEM.test(lines[i] ?? "")
    ) {
      text.push((lines[i++] ?? "").trim());
    }
    blocks.push({ kind: "paragraph", text: text.join(" ") });
  }
  return blocks;
};

// --- Inline ------------------------------------------------------------------------------------

export type Inline =
  | { kind: "text"; text: string }
  | { kind: "bold"; children: Inline[] }
  | { kind: "italic"; children: Inline[] }
  | { kind: "code"; text: string }
  | { kind: "link"; href: string; children: Inline[] };

const INLINE = /(\*\*([^*]+?)\*\*)|(`([^`]+)`)|(\[([^\]]+)\]\(([^)\s]+)\))|(\*([^*\s][^*]*?)\*)/;

export const parseInline = (text: string): Inline[] => {
  const out: Inline[] = [];
  let rest = text;
  while (rest) {
    const m = rest.match(INLINE);
    if (!m || m.index === undefined) {
      out.push({ kind: "text", text: rest });
      break;
    }
    if (m.index > 0) out.push({ kind: "text", text: rest.slice(0, m.index) });
    if (m[1]) out.push({ kind: "bold", children: parseInline(m[2] ?? "") });
    else if (m[3]) out.push({ kind: "code", text: m[4] ?? "" });
    else if (m[5]) out.push({ kind: "link", href: m[7] ?? "", children: parseInline(m[6] ?? "") });
    else out.push({ kind: "italic", children: parseInline(m[9] ?? "") });
    rest = rest.slice(m.index + m[0].length);
  }
  return out;
};

// --- Índice ------------------------------------------------------------------------------------

/** Guías en el orden del menú (las carpetas empiezan por su posición). El README raíz da los atajos. */
export const buildGuides = (
  files: Record<string, string>
): { guides: Guide[]; shortcuts?: string } => {
  const guides: Guide[] = [];
  let shortcuts: string | undefined;
  const key = (p: string) => p.replace(/README\.md$/, "0README.md");
  for (const path of Object.keys(files).sort((a, b) => key(a).localeCompare(key(b)))) {
    if (path === "README.md") {
      const match = (files[path] ?? "").match(
        /##\s+¿Qué quiero hacer\?[^\n]*\n([\s\S]*?)(?=\n##\s|$)/
      );
      shortcuts = match?.[1]?.trim();
      continue;
    }
    guides.push(parseGuide(path, files[path] ?? ""));
  }
  const folder = (g: Guide) => g.path.split("/").slice(0, -1).join("/");
  guides.sort(
    (a, b) => key(folder(a)).localeCompare(key(folder(b))) || (a.order ?? 99) - (b.order ?? 99)
  );
  return { guides, shortcuts };
};

export const groupOf = (g: Guide) => (g.section ? SECTION_LABELS[g.section] : "Inicio");

// --- Documento imprimible ------------------------------------------------------------------------

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Id de una guía (y opcionalmente de uno de sus títulos) dentro del documento imprimible. */
const printId = (guideId: string, anchor?: string) => `g-${guideId}${anchor ? `--${anchor}` : ""}`;

/**
 * La guía entera como un HTML autónomo, para «Descargar PDF» (lo imprime el navegador).
 * Los enlaces entre guías apuntan dentro del documento; los vídeos, a `origin` + ruta.
 */
export const guideToHtml = (
  guides: Guide[],
  shortcuts: string | undefined,
  origin: string,
  today: string
): string => {
  const byPath = new Map(guides.map((g) => [g.path, g]));

  const inline = (nodes: Inline[], from: string): string =>
    nodes
      .map((n) => {
        switch (n.kind) {
          case "text":
            return escapeHtml(n.text);
          case "bold":
            return `<strong>${inline(n.children, from)}</strong>`;
          case "italic":
            return `<em>${inline(n.children, from)}</em>`;
          case "code":
            return `<code>${escapeHtml(n.text)}</code>`;
          case "link": {
            const target = resolveLink(from, n.href);
            const guide = target && byPath.get(target.path);
            const href = guide ? `#${printId(guide.id, target?.anchor)}` : target ? "#" : n.href;
            return `<a href="${escapeHtml(href)}">${inline(n.children, from)}</a>`;
          }
        }
        return "";
      })
      .join("");

  const blocks = (list: Block[], from: string, guideId: string): string =>
    list
      .map((b) => {
        const text = (s: string) => inline(parseInline(s), from);
        switch (b.kind) {
          case "heading":
            if (b.level === 1) return "";
            return `<h${b.level + 1} id="${printId(guideId, b.anchor)}">${text(b.text)}</h${b.level + 1}>`;
          case "paragraph":
            return `<p>${text(b.text)}</p>`;
          case "quote":
            return `<blockquote>${text(b.text)}</blockquote>`;
          case "list": {
            const tag = b.ordered ? "ol" : "ul";
            const items = b.items
              .map((item) => `<li>${text(item.text)}${blocks(item.children, from, guideId)}</li>`)
              .join("");
            return `<${tag}>${items}</${tag}>`;
          }
          case "table":
            return `<table><thead><tr>${b.header.map((h) => `<th>${text(h)}</th>`).join("")}</tr></thead><tbody>${b.rows
              .map((row) => `<tr>${row.map((c) => `<td>${text(c)}</td>`).join("")}</tr>`)
              .join("")}</tbody></table>`;
        }
        return "";
      })
      .join("\n");

  const toc = guides
    .map(
      (g) =>
        `<li><a href="#${printId(g.id)}">${escapeHtml(g.title)}</a>${g.video ? ' <span class="tag">vídeo</span>' : ""}</li>`
    )
    .join("");
  const pages = guides
    .map((g) => {
      const meta = [
        g.updated && `Actualizado el ${g.updated.split("-").reverse().join("/")}`,
        g.duration,
      ]
        .filter(Boolean)
        .join(" · ");
      const video = g.video
        ? `<p class="video">Vídeo: <a href="${escapeHtml(origin + g.video)}">${escapeHtml(origin + g.video)}</a></p>` +
          (g.poster
            ? `<a href="${escapeHtml(origin + g.video)}"><img src="${escapeHtml(origin + g.poster)}" alt="Vídeo: ${escapeHtml(g.title)}"></a>`
            : "")
        : "";
      return `<section class="page" id="${printId(g.id)}"><h1>${escapeHtml(g.title)}</h1>${meta ? `<p class="meta">${escapeHtml(meta)}</p>` : ""}${video}\n${blocks(parseMarkdown(g.body), g.path, g.id)}</section>`;
    })
    .join("\n");

  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Guía de Mentio</title>
<style>
  @page { size: A4; margin: 18mm 16mm; }
  body { font: 11pt/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #1e293b; max-width: 820px; margin: 0 auto; padding: 24px; }
  h1 { font-size: 20pt; color: #0f172a; margin: 0 0 4px; }
  h3 { font-size: 13pt; color: #0f172a; margin: 22px 0 6px; padding-bottom: 4px; border-bottom: 1px solid #e2e8f0; }
  h4, h5 { font-size: 11.5pt; color: #0f172a; margin: 16px 0 4px; }
  p, li { margin: 4px 0; } ul, ol { padding-left: 22px; }
  a { color: #4338ca; } code { font: 9.5pt ui-monospace, Consolas, monospace; background: #f1f5f9; padding: 1px 4px; border-radius: 3px; word-break: break-all; }
  blockquote { margin: 8px 0; padding-left: 12px; border-left: 3px solid #6366f1; color: #475569; }
  table { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 10pt; page-break-inside: auto; }
  th, td { border: 1px solid #cbd5e1; padding: 5px 7px; text-align: left; vertical-align: top; } th { background: #f1f5f9; }
  tr { page-break-inside: avoid; }
  .meta { color: #64748b; font-size: 9.5pt; margin: 0 0 10px; }
  .video { font-size: 9.5pt; } img { width: 100%; max-width: 560px; border-radius: 6px; border: 1px solid #cbd5e1; margin: 6px 0 10px; }
  .page { page-break-before: always; }
  .cover h1 { font-size: 28pt; margin-top: 40px; } .tag { font-size: 8pt; color: #4338ca; border: 1px solid #6366f1; border-radius: 8px; padding: 0 5px; }
  h3, h4, h5 { page-break-after: avoid; }
</style></head>
<body>
<section class="cover">
  <h1>Guía de Mentio</h1>
  <p class="meta">Generada el ${escapeHtml(today)} · ${escapeHtml(origin)}</p>
  <p>Cómo se usa cada sección de Mentio, en el mismo orden que el menú. Los vídeos se ven en la sección <strong>Guía</strong> de la app o en los enlaces de cada página.</p>
  <h3>Índice</h3><ol>${toc}</ol>
  ${shortcuts ? `<h3>¿Qué quiero hacer?</h3>${blocks(parseMarkdown(shortcuts), "README.md", "index")}` : ""}
</section>
${pages}
</body></html>`;
};
