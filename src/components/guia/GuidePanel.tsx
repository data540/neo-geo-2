"use client";

import { ArrowRight, BookOpen, ChevronLeft, Download, PlayCircle } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { type Guide, groupOf, parseMarkdown, resolveLink } from "@/lib/guia/guide";
import { Blocks, type Navigate, printGuide } from "./GuideBlocks";
import { useGuide } from "./GuideContext";

const formatDate = (iso?: string) => {
  const m = iso?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
};

/** Vista «Guía»: índice agrupado como el menú, atajos, lector con vídeo y descarga en PDF. */
export function GuidePanel() {
  const { guides, shortcuts, workspaceSlug, openGuide } = useGuide();
  const searchParams = useSearchParams();
  const docId = searchParams.get("doc");
  const anchor = searchParams.get("a");
  const guide = docId ? guides.find((g) => g.id === docId) : undefined;
  const scroller = useRef<HTMLDivElement>(null);
  const [popupBlocked, setPopupBlocked] = useState(false);

  // Baja al título pedido, o arriba del todo al cambiar de página.
  // biome-ignore lint/correctness/useExhaustiveDependencies: se recalcula al cambiar de guía o de ancla
  useEffect(() => {
    const el = anchor ? document.getElementById(anchor) : null;
    if (el) el.scrollIntoView({ block: "start" });
    else scroller.current?.scrollTo({ top: 0 });
  }, [docId, anchor]);

  const onLink: Navigate = (href, from) => {
    const target = resolveLink(from, href);
    const to = target && guides.find((g) => g.path === target.path);
    if (to) openGuide(to.id, target?.anchor);
  };

  const download = () => setPopupBlocked(!printGuide(guides, shortcuts));

  const groups = guides.reduce<{ label: string; guides: Guide[] }[]>((acc, g) => {
    const label = groupOf(g);
    const group = acc.find((x) => x.label === label);
    if (group) group.guides.push(g);
    else acc.push({ label, guides: [g] });
    return acc;
  }, []);

  const sectionHref = (g: Guide) =>
    g.section && g.section !== "guia" ? `/${workspaceSlug}/${g.section}` : null;

  return (
    <div className="flex h-full min-h-0 overflow-hidden">
      {/* Índice de la guía, en el orden del menú */}
      <nav className="w-60 shrink-0 overflow-y-auto border-r border-slate-200 bg-white p-3 text-sm">
        <button
          type="button"
          onClick={() => openGuide()}
          className={`flex w-full items-center gap-2 rounded-md px-3 py-2 font-medium ${!guide ? "bg-indigo-50 text-indigo-700" : "text-slate-700 hover:bg-slate-100"}`}
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" /> Índice de la guía
        </button>
        <button
          type="button"
          onClick={download}
          title="Abre la guía entera para guardarla como PDF"
          className="mt-1 flex w-full items-center gap-2 rounded-md px-3 py-2 font-medium text-slate-700 hover:bg-slate-100"
        >
          <Download className="h-4 w-4" aria-hidden="true" /> Descargar PDF
        </button>
        {popupBlocked && (
          <p className="mt-1 px-3 text-xs text-amber-700">
            El navegador ha bloqueado la ventana. Permite las ventanas emergentes y vuelve a pulsar.
          </p>
        )}
        {groups.map((group) => (
          <div key={group.label} className="mt-4">
            <p className="px-3 text-xs font-medium uppercase tracking-wide text-slate-400">
              {group.label}
            </p>
            {group.guides.map((g) => (
              <button
                type="button"
                key={g.id}
                onClick={() => openGuide(g.id)}
                className={`mt-0.5 flex w-full items-start gap-2 rounded-md px-3 py-1.5 text-left ${guide?.id === g.id ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
              >
                <span className="flex-1">{g.title}</span>
                {g.video && (
                  <PlayCircle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                )}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div ref={scroller} className="flex-1 min-w-0 overflow-y-auto bg-slate-50">
        {guide ? (
          <article className="mx-auto max-w-3xl p-8">
            <button
              type="button"
              onClick={() => openGuide()}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" /> Índice de la guía
            </button>
            <div className="mt-3 flex flex-wrap items-start gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-indigo-600">
                  {groupOf(guide)}
                </p>
                <h1 className="mt-1 text-2xl font-bold text-slate-900">{guide.title}</h1>
                <p className="mt-1 text-xs text-slate-500">
                  {guide.updated && <>Actualizado el {formatDate(guide.updated)}</>}
                  {guide.duration && <> · {guide.duration}</>}
                </p>
              </div>
              {sectionHref(guide) && (
                <Link
                  href={sectionHref(guide) as string}
                  className="flex items-center gap-2 rounded-md border border-indigo-200 bg-white px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
                >
                  Ir a la sección <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>
            {guide.video && (
              // biome-ignore lint/a11y/useMediaCaption: el vídeo lleva subtítulos incrustados y el texto de la guía debajo
              <video
                key={guide.video}
                src={guide.video}
                poster={guide.poster}
                controls
                preload="none"
                className="mt-6 w-full rounded-lg border border-slate-200 bg-black shadow-sm"
              />
            )}
            <div className="mt-2 text-[15px]">
              <Blocks blocks={parseMarkdown(guide.body)} from={guide.path} onLink={onLink} />
            </div>
          </article>
        ) : (
          <div className="mx-auto max-w-5xl p-8">
            <h1 className="text-2xl font-bold text-slate-900">Guía de Mentio</h1>
            <p className="mt-2 max-w-3xl text-slate-600">
              Cómo se usa cada sección, en el mismo orden que el menú. Las páginas con vídeo llevan
              el icono <PlayCircle className="inline h-4 w-4" aria-hidden="true" />. Desde cualquier
              sección, el botón <b className="text-slate-900">?</b> de la cabecera abre su guía en
              un panel a la derecha, para seguirla mientras trabajas.
            </p>
            <button
              type="button"
              onClick={download}
              className="mt-4 inline-flex items-center gap-2 rounded-md border border-indigo-200 bg-white px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
            >
              <Download className="h-4 w-4" aria-hidden="true" /> Descargar la guía en PDF
            </button>
            {popupBlocked && (
              <p className="mt-2 text-xs text-amber-700">
                El navegador ha bloqueado la ventana. Permite las ventanas emergentes y vuelve a
                pulsar.
              </p>
            )}
            <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {guides.map((g) => (
                <button
                  type="button"
                  key={g.id}
                  onClick={() => openGuide(g.id)}
                  className="group overflow-hidden rounded-lg border border-slate-200 bg-white text-left transition-colors hover:border-indigo-300"
                >
                  {g.poster ? (
                    <div className="relative aspect-video bg-slate-900">
                      <img
                        src={g.poster}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover opacity-80 group-hover:opacity-100"
                      />
                      <PlayCircle
                        className="absolute inset-0 m-auto h-10 w-10 text-white/90"
                        aria-hidden="true"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-video items-center justify-center bg-slate-100">
                      <BookOpen className="h-8 w-8 text-slate-300" aria-hidden="true" />
                    </div>
                  )}
                  <div className="p-3">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      {groupOf(g)}
                    </p>
                    <p className="mt-0.5 font-semibold text-slate-900">{g.title}</p>
                  </div>
                </button>
              ))}
            </div>
            {shortcuts && (
              <section className="mt-10 text-[15px]">
                <h2 className="text-lg font-bold text-slate-900">¿Qué quiero hacer?</h2>
                <Blocks blocks={parseMarkdown(shortcuts)} from="README.md" onLink={onLink} />
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
