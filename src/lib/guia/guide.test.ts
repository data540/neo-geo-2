// Ejecutar con: pnpm test
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import {
  buildGuides,
  GUIDE_FOR_SECTION,
  guideToHtml,
  parseGuide,
  parseInline,
  parseMarkdown,
  readerBody,
  resolveLink,
  slugify,
} from "./guide";

const ROOT = process.cwd();

const DOC = `---
id: prompts
titulo: "Prompts · demo"
seccion: prompts
video: /guia/03-prompts.mp4
actualizado: 2026-12-11
---

# Prompts

### 1. Añade un prompt
**Texto:** Pulsa **Añadir prompt**.
**Voz:** «Pulsa Añadir prompt.»
**Pantalla:** clic en el botón.

## Guion del vídeo
### Escena 1
**Voz:** «Hola.»
`;

test("el frontmatter da id, título, sección, vídeo y póster", () => {
  const g = parseGuide("03-prompts/prompts.md", DOC);
  assert.equal(g.id, "prompts");
  assert.equal(g.title, "Prompts · demo");
  assert.equal(g.section, "prompts");
  assert.equal(g.video, "/guia/03-prompts.mp4");
  assert.equal(g.poster, "/guia/03-prompts.jpg");
  assert.equal(g.updated, "2026-12-11");
});

test("el texto de la app quita el guion del vídeo y las líneas Voz / Pantalla", () => {
  const body = readerBody(DOC.split("---\n").slice(2).join("---\n"));
  assert.match(body, /Pulsa \*\*Añadir prompt\*\*\./);
  assert.doesNotMatch(body, /Voz|Pantalla|Guion|Texto:/);
});

test("un vídeo que no es ruta no cuenta; una sección desconocida tampoco", () => {
  const g = parseGuide("x.md", "---\nid: x\nseccion: (todas)\nvideo: sí\n---\n# X\n");
  assert.equal(g.video, undefined);
  assert.equal(g.section, undefined);
});

test("las anclas coinciden con los enlaces de la guía (con tildes)", () => {
  assert.equal(
    slugify("Tarea: añadir un prompt (Añadir prompt)"),
    "tarea-añadir-un-prompt-añadir-prompt"
  );
  assert.equal(slugify("Periodo y días completos"), "periodo-y-días-completos");
});

test("los enlaces relativos se resuelven a rutas de guía", () => {
  assert.deepEqual(resolveLink("03-prompts/prompts.md", "../00-inicio/conceptos-clave.md#roles"), {
    path: "00-inicio/conceptos-clave.md",
    anchor: "roles",
  });
  assert.deepEqual(resolveLink("03-prompts/prompts.md", "etiquetas.md"), {
    path: "03-prompts/etiquetas.md",
    anchor: undefined,
  });
  assert.equal(resolveLink("README.md", "https://example.com"), undefined);
});

test("bloques: títulos, listas anidadas, tablas y citas", () => {
  const blocks = parseMarkdown(
    [
      "## Tarea",
      "",
      "1. Uno",
      "2. Dos:",
      "   - **A**",
      "   - B",
      "3. Tres",
      "",
      "| Quiero | Ve a |",
      "|---|---|",
      "| x | [Y](y.md) |",
      "",
      "> Nota",
      "",
      "Texto",
      "seguido.",
    ].join("\n")
  );
  assert.deepEqual(
    blocks.map((b) => b.kind),
    ["heading", "list", "table", "quote", "paragraph"]
  );
  const list = blocks[1] as Extract<(typeof blocks)[number], { kind: "list" }>;
  assert.equal(list.ordered, true);
  assert.equal(list.items.length, 3);
  assert.equal(list.items[1]?.children.length, 1);
  assert.equal((blocks[4] as { text: string }).text, "Texto seguido.");
});

test("inline: negrita, cursiva, código y enlaces", () => {
  assert.deepEqual(parseInline("Pulsa **Leer** y *mira* `x` en [Ads](../03-ads/ads.md)."), [
    { kind: "text", text: "Pulsa " },
    { kind: "bold", children: [{ kind: "text", text: "Leer" }] },
    { kind: "text", text: " y " },
    { kind: "italic", children: [{ kind: "text", text: "mira" }] },
    { kind: "text", text: " " },
    { kind: "code", text: "x" },
    { kind: "text", text: " en " },
    { kind: "link", href: "../03-ads/ads.md", children: [{ kind: "text", text: "Ads" }] },
    { kind: "text", text: "." },
  ]);
});

const loadRealGuide = () => {
  const root = path.join(ROOT, "docs", "guia");
  const files: Record<string, string> = {};
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.name.endsWith(".md"))
        files[path.relative(root, full).replace(/\\/g, "/")] = fs.readFileSync(full, "utf8");
    }
  };
  walk(root);
  return buildGuides(files);
};

test("la guía real: cada sección tiene guía y cada enlace y ancla interna existe", () => {
  const { guides, shortcuts } = loadRealGuide();
  assert.ok(shortcuts?.includes("|"), "falta «¿Qué quiero hacer?» en el README");
  const ids = new Set(guides.map((g) => g.id));
  for (const id of Object.values(GUIDE_FOR_SECTION)) assert.ok(ids.has(id), `falta la guía ${id}`);
  const anchorsOf = (p: string) =>
    new Set(
      parseMarkdown(guides.find((g) => g.path === p)?.body ?? "")
        .filter((b) => b.kind === "heading")
        .map((b) => (b as { anchor: string }).anchor)
    );
  const sources: [string, string][] = [
    ...guides.map((g): [string, string] => [g.path, g.body]),
    ["README.md", shortcuts ?? ""],
  ];
  for (const [from, body] of sources) {
    for (const m of body.matchAll(/\]\(([^)\s]+)\)/g)) {
      const target = resolveLink(from, m[1] ?? "");
      if (!target) continue;
      assert.ok(
        guides.some((g) => g.path === target.path),
        `${from}: enlace roto ${m[1]}`
      );
      if (target.anchor)
        assert.ok(anchorsOf(target.path).has(target.anchor), `${from}: ancla rota ${m[1]}`);
    }
  }
});

test("«orden» del frontmatter manda dentro de la carpeta", () => {
  const { guides } = buildGuides({
    "01-x/b.md": "---\nid: b\ntitulo: B\norden: 1\n---\n",
    "01-x/a.md": "---\nid: a\ntitulo: A\norden: 2\n---\n",
    "00-y/z.md": "---\nid: z\ntitulo: Z\n---\n",
  });
  assert.deepEqual(
    guides.map((g) => g.id),
    ["z", "b", "a"]
  );
});

test("la guía en PDF: todas las páginas, enlaces internos válidos y sin Voz/Pantalla", () => {
  const { guides, shortcuts } = loadRealGuide();
  const html = guideToHtml(guides, shortcuts, "https://app.test", "11/12/2026");
  for (const g of guides) assert.ok(html.includes(`id="g-${g.id}"`), `falta ${g.id} en el PDF`);
  const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  for (const m of html.matchAll(/href="#([^"]*)"/g))
    assert.ok(ids.has(m[1]), `enlace roto en el PDF: #${m[1]}`);
  for (const g of guides.filter((x) => x.video))
    assert.ok(html.includes(`https://app.test${g.video}`), `falta el vídeo ${g.video} en el PDF`);
  assert.ok(!/\*\*(Voz|Pantalla)/.test(html));
});

test("los vídeos de la guía existen en public/", () => {
  const { guides } = loadRealGuide();
  for (const g of guides.filter((x) => x.video)) {
    assert.ok(fs.existsSync(path.join(ROOT, "public", `.${g.video}`)), `falta el vídeo ${g.video}`);
  }
});
