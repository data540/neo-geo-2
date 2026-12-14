"use client";

import { CircleHelp } from "lucide-react";
import { usePathname } from "next/navigation";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import { LlmSwitcher } from "@/components/layout/LlmSwitcher";
import { GUIDE_FOR_SECTION, isGuideSection } from "@/lib/guia/guide";
import { cn } from "@/lib/utils";
import { type DrawerState, GuideDrawer } from "./GuideDrawer";

const OPEN_KEY = "mentio_guide_drawer";

/**
 * Cabecera + contenido de cada sección del workspace, con el botón «?» que abre la guía de la
 * sección en un panel a la derecha (empuja el contenido, no lo tapa).
 */
export function GuideShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const segment = pathname.split("/")[2];
  const section = isGuideSection(segment) ? segment : undefined;
  const sectionGuide = section && section !== "guia" ? GUIDE_FOR_SECTION[section] : undefined;

  const [helpOpen, setHelpOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [drawer, setDrawer] = useState<DrawerState | null>(null);

  // El panel recuerda si estaba abierto (se lee tras montar para no romper la hidratación).
  useEffect(() => {
    try {
      setHelpOpen(window.localStorage.getItem(OPEN_KEY) === "1");
    } catch {
      /* almacenamiento no disponible */
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(OPEN_KEY, helpOpen ? "1" : "0");
    } catch {
      /* almacenamiento no disponible */
    }
  }, [helpOpen, loaded]);

  // El panel sigue a la sección activa.
  useEffect(() => {
    if (sectionGuide) setDrawer({ current: { id: sectionGuide }, history: [] });
  }, [sectionGuide]);

  const close = useCallback(() => setHelpOpen(false), []);
  const showDrawer = helpOpen && !!sectionGuide && !!drawer;

  return (
    <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
      <header className="h-14 bg-white border-b border-slate-200 flex items-center px-4 gap-3 shrink-0">
        <LlmSwitcher />
        <div className="flex-1" />
        {sectionGuide && (
          <button
            type="button"
            onClick={() => setHelpOpen((o) => !o)}
            aria-label="Ver la guía de esta sección"
            aria-pressed={showDrawer}
            title="Guía de esta sección"
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full border transition-colors",
              showDrawer
                ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                : "border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <CircleHelp className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </header>
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">{children}</div>
        {showDrawer && drawer && (
          <GuideDrawer state={drawer} onChange={setDrawer} onClose={close} />
        )}
      </div>
    </main>
  );
}
