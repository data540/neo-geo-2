"use client";

import { ChevronLeft, Eye, EyeOff, Maximize2, PictureInPicture2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { groupOf, parseMarkdown, resolveLink } from "@/lib/guia/guide";
import { Blocks, type Navigate } from "./GuideBlocks";
import { useGuide } from "./GuideContext";

export type DrawerTarget = { id: string; anchor?: string };
export type DrawerState = { current: DrawerTarget; history: DrawerTarget[] };

const WIDTH_KEY = "mentio_guide_drawer_width";
const VIDEO_KEY = "mentio_guide_drawer_video";
const DEFAULT_WIDTH = 420;
const MIN_WIDTH = 320;
const maxWidth = () => Math.max(MIN_WIDTH, Math.min(900, Math.round(window.innerWidth * 0.6)));
const clampWidth = (w: number) => Math.min(maxWidth(), Math.max(MIN_WIDTH, w));

const readStorage = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};
const writeStorage = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* almacenamiento no disponible */
  }
};

/**
 * Guía de la sección en un panel a la derecha que empuja el contenido, para seguir el texto y el
 * vídeo mientras se trabaja.
 */
export function GuideDrawer({
  state,
  onChange,
  onClose,
}: {
  state: DrawerState;
  onChange: (state: DrawerState) => void;
  onClose: () => void;
}) {
  const { guides, openGuide } = useGuide();
  const guide = guides.find((g) => g.id === state.current.id);
  const root = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [showVideo, setShowVideo] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [pipSupported, setPipSupported] = useState(false);

  // Preferencias guardadas: se leen tras montar para no romper la hidratación.
  useEffect(() => {
    setWidth(clampWidth(Number(readStorage(WIDTH_KEY)) || DEFAULT_WIDTH));
    setShowVideo(readStorage(VIDEO_KEY) !== "0");
    setPipSupported(!!document.pictureInPictureEnabled);
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) writeStorage(WIDTH_KEY, String(width));
  }, [width, loaded]);
  useEffect(() => {
    if (loaded) writeStorage(VIDEO_KEY, showVideo ? "1" : "0");
  }, [showVideo, loaded]);

  // Baja al título pedido, o arriba del todo al cambiar de página.
  useEffect(() => {
    const anchor = state.current.anchor;
    const el = anchor
      ? root.current?.querySelector<HTMLElement>(`[id="${CSS.escape(anchor)}"]`)
      : null;
    if (el) el.scrollIntoView({ block: "start" });
    else scroller.current?.scrollTo({ top: 0 });
  }, [state.current]);

  // Esc cierra el panel, salvo que se esté escribiendo o haya un diálogo de la app abierto.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const active = document.activeElement;
      const inDrawer = !!active && !!root.current?.contains(active);
      if (!inDrawer && active && active !== document.body) return;
      if (!inDrawer && document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Arrastrar el borde izquierdo cambia el ancho.
  useEffect(() => {
    if (!dragging) return;
    const move = (e: MouseEvent) => setWidth(clampWidth(window.innerWidth - e.clientX));
    const up = () => setDragging(false);
    document.body.style.userSelect = "none";
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    return () => {
      document.body.style.userSelect = "";
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
    };
  }, [dragging]);

  const go = (target: DrawerTarget) =>
    onChange({ current: target, history: [...state.history, state.current] });
  const back = () => {
    const previous = state.history[state.history.length - 1];
    if (previous) onChange({ current: previous, history: state.history.slice(0, -1) });
  };

  const onLink: Navigate = (href, from) => {
    const target = resolveLink(from, href);
    const to = target && guides.find((g) => g.path === target.path);
    if (to) go({ id: to.id, anchor: target?.anchor });
  };

  const pictureInPicture = async () => {
    const el = video.current;
    if (!el) return;
    try {
      if (document.pictureInPictureElement === el) await document.exitPictureInPicture();
      else await el.requestPictureInPicture();
    } catch {
      /* no soportado o el vídeo aún no ha cargado */
    }
  };

  if (!guide) return null;
  const siblings = guides.filter((g) => g.section && groupOf(g) === groupOf(guide));
  const iconButton =
    "flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900";

  return (
    <aside
      ref={root}
      style={{ width }}
      aria-label="Guía de la sección"
      className="relative flex h-full shrink-0 flex-col border-l border-slate-200 bg-white"
    >
      {/* Asa para cambiar el ancho */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: asa de arrastre solo para ratón; el panel funciona sin ella */}
      <div
        onMouseDown={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDoubleClick={() => setWidth(DEFAULT_WIDTH)}
        title="Arrastra para cambiar el ancho (doble clic: ancho normal)"
        className={`absolute -left-1 top-0 z-10 h-full w-2 cursor-col-resize ${dragging ? "bg-indigo-400/40" : "hover:bg-indigo-400/20"}`}
      />

      <div className="flex items-center gap-1 border-b border-slate-200 px-3 py-2">
        {state.history.length > 0 && (
          <button
            type="button"
            onClick={back}
            className={iconButton}
            title="Atrás"
            aria-label="Atrás"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <div className="min-w-0 flex-1 px-1">
          <p className="text-[11px] font-medium uppercase tracking-wide text-indigo-600">
            Guía · {groupOf(guide)}
          </p>
          {siblings.length > 1 ? (
            <select
              value={guide.id}
              onChange={(e) => go({ id: e.target.value })}
              aria-label="Elegir guía"
              className="mt-0.5 w-full truncate rounded-md border border-slate-200 bg-white px-2 py-1 text-sm font-semibold text-slate-900"
            >
              {siblings.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          ) : (
            <p className="truncate text-sm font-semibold text-slate-900">{guide.title}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => openGuide(guide.id, state.current.anchor)}
          className={iconButton}
          title="Abrir en pantalla completa"
          aria-label="Abrir en pantalla completa"
        >
          <Maximize2 className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onClose}
          className={iconButton}
          title="Cerrar (Esc)"
          aria-label="Cerrar la guía"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {guide.video && (
        <div className="shrink-0 border-b border-slate-200 p-3">
          {showVideo && (
            // biome-ignore lint/a11y/useMediaCaption: el vídeo lleva subtítulos incrustados y el texto de la guía debajo
            <video
              ref={video}
              key={guide.video}
              src={guide.video}
              poster={guide.poster}
              controls
              preload="none"
              className="w-full rounded-md border border-slate-200 bg-black"
            />
          )}
          <div
            className={`flex items-center gap-3 text-xs text-slate-500 ${showVideo ? "mt-2" : ""}`}
          >
            <button
              type="button"
              onClick={() => setShowVideo((v) => !v)}
              className="flex items-center gap-1.5 hover:text-slate-900"
            >
              {showVideo ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> Ocultar vídeo
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" /> Mostrar vídeo
                </>
              )}
            </button>
            {showVideo && pipSupported && (
              <button
                type="button"
                onClick={pictureInPicture}
                className="flex items-center gap-1.5 hover:text-slate-900"
                title="El vídeo sigue visible aunque cierres el panel"
              >
                <PictureInPicture2 className="h-3.5 w-3.5" aria-hidden="true" /> Ventana flotante
              </button>
            )}
          </div>
        </div>
      )}

      <div ref={scroller} className="flex-1 overflow-y-auto px-5 pb-8 text-sm">
        <Blocks blocks={parseMarkdown(guide.body)} from={guide.path} onLink={onLink} />
      </div>
    </aside>
  );
}
