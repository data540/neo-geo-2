"use client";

import { useRouter } from "next/navigation";
import { createContext, type ReactNode, useCallback, useContext, useMemo } from "react";
import { buildGuides, type Guide } from "@/lib/guia/guide";

interface GuideContextValue {
  guides: Guide[];
  shortcuts?: string;
  workspaceSlug: string;
  /** Abre la vista Guía en esa guía (y ancla); sin id, el índice. */
  openGuide: (id?: string, anchor?: string) => void;
}

const GuideContext = createContext<GuideContextValue | null>(null);

export function guideHref(workspaceSlug: string, id?: string, anchor?: string) {
  const params = new URLSearchParams();
  if (id) params.set("doc", id);
  if (id && anchor) params.set("a", anchor);
  const query = params.toString();
  return `/${workspaceSlug}/guia${query ? `?${query}` : ""}`;
}

export function GuideProvider({
  files,
  workspaceSlug,
  children,
}: {
  files: Record<string, string>;
  workspaceSlug: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const { guides, shortcuts } = useMemo(() => buildGuides(files), [files]);
  const openGuide = useCallback(
    (id?: string, anchor?: string) => router.push(guideHref(workspaceSlug, id, anchor)),
    [router, workspaceSlug]
  );
  const value = useMemo(
    () => ({ guides, shortcuts, workspaceSlug, openGuide }),
    [guides, shortcuts, workspaceSlug, openGuide]
  );
  return <GuideContext.Provider value={value}>{children}</GuideContext.Provider>;
}

export function useGuide(): GuideContextValue {
  const ctx = useContext(GuideContext);
  if (!ctx) throw new Error("useGuide debe usarse dentro de GuideProvider");
  return ctx;
}
