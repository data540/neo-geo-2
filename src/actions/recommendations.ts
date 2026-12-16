"use server";

import { COLLECTION_PAUSED_MESSAGE, isCollectionEnabled } from "@/lib/collectionPause";
import { generateRecommendations } from "@/lib/geo/generateRecommendations";
import { buildRetrievalQueries, retrieveRelevantKnowledge } from "@/lib/geo/knowledgeRetrieval";
import { getWorkspaceBrandPerformanceMetrics } from "@/lib/metrics/visibility";
import { createClient } from "@/lib/supabase/server";
import { resolveWorkspaceCountryFilter } from "@/lib/workspace-country";
import type { ActionResult, GeoRecommendation, RetrievedChunk } from "@/types";

// ── helpers ────────────────────────────────────────────────────────────────

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Cuenta dominios DISTINTOS citados (no filas de sources). Pagina porque `sources`
 * puede superar el límite de 1000 filas por request de supabase-js, lo que daría
 * un recuento truncado.
 */
async function countDistinctSourceDomains(
  supabase: Awaited<ReturnType<typeof createClient>>,
  workspaceId: string
): Promise<number> {
  const PAGE = 1000;
  const domains = new Set<string>();
  for (let offset = 0; ; offset += PAGE) {
    const { data, error } = await supabase
      .from("sources")
      .select("domain")
      .eq("workspace_id", workspaceId)
      .not("domain", "is", null)
      .range(offset, offset + PAGE - 1);
    if (error) throw error;
    const rows = (data ?? []) as { domain: string | null }[];
    for (const row of rows) {
      if (row.domain) domains.add(row.domain);
    }
    if (rows.length < PAGE) break;
  }
  return domains.size;
}

async function buildMetrics(
  supabase: Awaited<ReturnType<typeof createClient>>,
  workspaceId: string,
  workspaceCountry: string,
  brandProfilePositioning: string | null,
  /** Mismo filtro de país que el Dashboard para que las cifras coincidan. */
  countryFilter: string | null
) {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const since = sevenDaysAgo.toISOString().slice(0, 10);

  const [
    brandPerformanceMetrics,
    { data: promptMetrics },
    sourcesCount,
    { data: promptRows },
    { data: workspace },
  ] = await Promise.all([
    getWorkspaceBrandPerformanceMetrics({ workspaceId, country: countryFilter, days: 7 }),
    supabase.from("daily_prompt_metrics").select("sov, prompt_id").eq("workspace_id", workspaceId).gte("date", since),
    countDistinctSourceDomains(supabase, workspaceId),
    supabase.from("prompts").select("funnel_stage").eq("workspace_id", workspaceId).eq("status", "active"),
    supabase.from("workspaces").select("brand_name").eq("id", workspaceId).single(),
  ]);

  // Mismas cifras que el Dashboard (últimos 7 días cerrados, cálculo en vivo).
  const avgConsistency = brandPerformanceMetrics.current.consistencyPct;
  const totalMentions = brandPerformanceMetrics.current.runsWithOwnBrand;
  // Prompts DISTINTOS con SOV bajo, no filas prompt-día (evita cifras infladas tipo "363 prompts").
  const lowSovCount = new Set(
    (promptMetrics ?? [])
      .filter((p) => (p.sov ?? 0) < 30)
      .map((p) => (p as { prompt_id: string | null }).prompt_id)
      .filter((id): id is string => typeof id === "string")
  ).size;
  // Recuento REAL de prompts activos, no la última fila de daily_workspace_metrics
  // (que refleja prompts ejecutados ese día, no los configurados como activos).
  const totalPrompts = promptRows?.length ?? 0;
  const topPct = totalPrompts > 0 ? Math.round(((promptRows?.filter((p) => p.funnel_stage === "top").length ?? 0) / totalPrompts) * 100) : 0;
  const midPct = totalPrompts > 0 ? Math.round(((promptRows?.filter((p) => p.funnel_stage === "middle").length ?? 0) / totalPrompts) * 100) : 0;
  const bottomPct = totalPrompts > 0 ? Math.round(((promptRows?.filter((p) => p.funnel_stage === "bottom").length ?? 0) / totalPrompts) * 100) : 0;

  return {
    brandName: (workspace as { brand_name?: string } | null)?.brand_name ?? "",
    sector: brandProfilePositioning ?? "aerolínea",
    country: workspaceCountry,
    visibilityPct: brandPerformanceMetrics.current.visibilityPct,
    avgPosition: brandPerformanceMetrics.current.avgPosition,
    consistencyPct: avgConsistency,
    brandMentionsCount: totalMentions,
    activePromptsCount: totalPrompts,
    topFunnelPct: topPct,
    midFunnelPct: midPct,
    bottomFunnelPct: bottomPct,
    lowSovPromptsCount: lowSovCount,
    sourcesCount,
  };
}

// ── Server Actions ─────────────────────────────────────────────────────────

export type RecommendationsCacheResult = ActionResult<{
  recommendations: GeoRecommendation[];
  chunks: RetrievedChunk[];
  generatedAt: string;
  canRegenerate: boolean;
}>;

/** Lee la caché de recomendaciones para un workspace. */
export async function getRecommendationsCacheAction(
  workspaceId: string
): Promise<RecommendationsCacheResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const { data: cache } = await supabase
    .from("workspace_recommendations_cache")
    .select("recommendations, chunks, generated_at, last_attempt_at")
    .eq("workspace_id", workspaceId)
    .single();

  if (!cache) return { success: false, error: "no_cache" };

  const lastAttemptDate = cache.last_attempt_at
    ? (cache.last_attempt_at as string).slice(0, 10)
    : null;
  const canRegenerate = lastAttemptDate !== todayUtc();

  return {
    success: true,
    data: {
      recommendations: (cache.recommendations as GeoRecommendation[]) ?? [],
      chunks: (cache.chunks as RetrievedChunk[]) ?? [],
      generatedAt: cache.generated_at as string,
      canRegenerate,
    },
  };
}

/** Regenera las recomendaciones LLM. Limitado a 1 vez por día por workspace. */
export async function generateRecommendationsAction(
  workspaceId: string
): Promise<ActionResult<GeoRecommendation[]>> {
  if (!isCollectionEnabled()) return { success: false, error: COLLECTION_PAUSED_MESSAGE };
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const { data: workspace } = await supabase
    .from("workspaces")
    .select("id, slug, brand_name, country")
    .eq("id", workspaceId)
    .single();
  if (!workspace) return { success: false, error: "Workspace not found" };

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", workspaceId)
    .eq("user_id", user.id)
    .single();
  if (!membership) return { success: false, error: "Not a member" };

  // ── Rate limit: 1 regeneración por día ────────────────────────────────
  const { data: cache } = await supabase
    .from("workspace_recommendations_cache")
    .select("last_attempt_at")
    .eq("workspace_id", workspaceId)
    .single();

  if (cache?.last_attempt_at) {
    const lastDate = (cache.last_attempt_at as string).slice(0, 10);
    if (lastDate === todayUtc()) {
      return { success: false, error: "rate_limited" };
    }
  }

  const { data: brandProfile } = await supabase
    .from("brand_profiles")
    .select("positioning")
    .eq("workspace_id", workspaceId)
    .single();

  const metricsForRetrieval = await buildMetrics(
    supabase,
    workspaceId,
    workspace.country,
    brandProfile?.positioning ?? null,
    resolveWorkspaceCountryFilter({ workspaceSlug: workspace.slug })
  );
  // Sobreescribir brandName con el valor correcto del workspace
  metricsForRetrieval.brandName = workspace.brand_name;

  const queries = buildRetrievalQueries(metricsForRetrieval);
  const chunks = await retrieveRelevantKnowledge(queries, 4, 10);
  const recommendations = await generateRecommendations({ workspace: metricsForRetrieval, chunks });

  // ── Guardar en caché ───────────────────────────────────────────────────
  await supabase.from("workspace_recommendations_cache").upsert(
    {
      workspace_id: workspaceId,
      recommendations,
      chunks,
      generated_at: new Date().toISOString(),
      last_attempt_at: new Date().toISOString(),
    },
    { onConflict: "workspace_id" }
  );

  return { success: true, data: recommendations };
}
