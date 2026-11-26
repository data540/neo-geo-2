import { notFound } from "next/navigation";
import { PromptKpiCards } from "@/components/prompts/PromptKpiCards";
import { PromptPerformanceCard } from "@/components/prompts/PromptPerformanceCard";
import { ProductSelector } from "@/components/layout/ProductSelector";
import { PromptsPageHeader } from "@/components/prompts/PromptsPageHeader";
import { getWorkspaceBrandPerformanceMetrics } from "@/lib/metrics/visibility";
import { createClient } from "@/lib/supabase/server";
import { resolveWorkspaceCountryFilter } from "@/lib/workspace-country";
import {
  countPromptsByProduct,
  getWorkspaceProducts,
  promptMatchesProduct,
  resolveWorkspaceProduct,
} from "@/lib/workspace-products";
import type { PromptPerformanceRow, RunStatus, WorkspaceKpis, WorkspaceMemberRole } from "@/types";

interface EnabledLlm {
  key: string;
  name: string;
}

interface Props {
  params: Promise<{ workspace: string }>;
  searchParams: Promise<{ llm?: string; country?: string; product?: string }>;
}

const KPI_PERIOD_DAYS = 7;

export default async function PromptsPage({ params, searchParams }: Props) {
  const { workspace: slug } = await params;
  const { llm, country, product } = await searchParams;

  const supabase = await createClient();

  const { data: workspace } = await supabase
    .from("workspaces")
    .select("id, name, country")
    .eq("slug", slug)
    .single();

  if (!workspace) notFound();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: membership } = user
    ? await supabase
        .from("workspace_members")
        .select("role")
        .eq("workspace_id", workspace.id)
        .eq("user_id", user.id)
        .single()
    : { data: null };
  const countryFilter = resolveWorkspaceCountryFilter({
    workspaceSlug: slug,
    requestedCountry: country,
    userRole: (membership?.role as WorkspaceMemberRole | undefined) ?? null,
  });

  // Producto (?product=): mismas palabras clave que el Dashboard.
  const products = getWorkspaceProducts(slug);
  const selectedProduct = resolveWorkspaceProduct(slug, product);

  // LLMs habilitados del workspace
  const { data: llmConfigs } = await supabase
    .from("workspace_llm_config")
    .select("llm_provider_id, llm_providers!inner(key, name, enabled)")
    .eq("workspace_id", workspace.id)
    .eq("enabled", true)
    .eq("llm_providers.enabled", true);

  const enabledLlms: EnabledLlm[] = (llmConfigs ?? []).map((c) => {
    const provider = c.llm_providers as unknown as { key: string; name: string };
    return { key: provider.key, name: provider.name };
  });

  const usagePct = enabledLlms.length > 0 ? Math.round(100 / enabledLlms.length) : 100;

  // Proveedor LLM activo (para filtrar POSICIÓN MEDIA igual que el resto de KPIs).
  // "All LLMs" (llm undefined) => null => métricas agregadas de todos los proveedores.
  const focusLlmConfig = llm
    ? (llmConfigs ?? []).find((c) => {
        const provider = c.llm_providers as unknown as { key: string };
        return provider.key === llm;
      })
    : undefined;
  const focusLlmProviderId = (focusLlmConfig?.llm_provider_id as string) ?? null;

  // Métricas cross-LLM (sin filtro de LLM, o filtradas por el LLM seleccionado)
  const { data: rows } = await supabase.rpc("get_workspace_prompt_performance", {
    p_workspace_slug: slug,
    p_llm_key: llm ?? null,
    p_country_filter: countryFilter,
  });

  // KPIs: mismas reglas y misma ventana (7 días) que el Dashboard.
  const brandMetrics = await getWorkspaceBrandPerformanceMetrics({
    workspaceId: workspace.id,
    days: KPI_PERIOD_DAYS,
    country: countryFilter,
    promptPattern: selectedProduct?.pattern ?? null,
    llmProviderId: focusLlmProviderId,
  });

  // Tags disponibles
  const { data: allTags } = await supabase
    .from("prompt_tags")
    .select("id, name, color")
    .eq("workspace_id", workspace.id)
    .order("name");

  const allPromptRows = (rows ?? []) as PromptPerformanceRow[];
  const productCounts =
    products.length > 0
      ? countPromptsByProduct(
          allPromptRows.map((r) => r.prompt_text ?? ""),
          products
        )
      : undefined;
  const promptRows = selectedProduct
    ? allPromptRows.filter((r) => promptMatchesProduct(r.prompt_text ?? "", selectedProduct))
    : allPromptRows;
  const promptIds = promptRows.map((r) => r.prompt_id);

  const promptTags: Record<string, { id: string; name: string; color: string }[]> = {};
  // latestStatusByPrompt: status del último run por prompt (cross-LLM o por el LLM seleccionado)
  const latestStatusByPrompt: Record<string, RunStatus> = {};

  if (promptIds.length > 0) {
    const { data: assignments } = await supabase
      .from("prompt_tag_assignments")
      .select("prompt_id, tag_id, prompt_tags!inner(id, name, color)")
      .in("prompt_id", promptIds);

    if (assignments) {
      for (const a of assignments) {
        if (!promptTags[a.prompt_id]) promptTags[a.prompt_id] = [];
        const tag = a.prompt_tags as unknown as { id: string; name: string; color: string };
        promptTags[a.prompt_id]?.push(tag);
      }
    }

    // Último run por prompt (cross-LLM o filtrado por el LLM seleccionado)
    let runsQuery = supabase
      .from("prompt_runs")
      .select("prompt_id, status, llm_provider_id, created_at")
      .in("prompt_id", promptIds)
      .order("created_at", { ascending: false });

    if (llm) {
      const { data: focusProvider } = await supabase
        .from("llm_providers")
        .select("id")
        .eq("key", llm)
        .single();
      if (focusProvider) {
        runsQuery = runsQuery.eq("llm_provider_id", focusProvider.id);
      }
    }

    const { data: latestRuns } = await runsQuery;
    for (const r of latestRuns ?? []) {
      if (!latestStatusByPrompt[r.prompt_id as string]) {
        latestStatusByPrompt[r.prompt_id as string] = r.status as RunStatus;
      }
    }
  }

  const workspaceKpis: WorkspaceKpis = {
    activePromptsCount: brandMetrics.current.promptsWithRuns,
    brandMentionsCount: brandMetrics.current.promptsWithOwnBrand,
    avgPosition: brandMetrics.current.avgPosition,
    brandConsistency: brandMetrics.current.consistencyPct ?? 0,
    avgSov: brandMetrics.current.sovPct,
  };

  const activeCount = promptRows.filter((r) => r.prompt_status === "active").length;

  return (
    <div className="flex-1 overflow-auto min-h-0">
      <div className="p-6 space-y-6 max-w-screen-xl mx-auto">
        <PromptsPageHeader
          workspaceId={workspace.id}
          workspaceCountry={workspace.country ?? "ES"}
          totalActive={activeCount}
        />

        {products.length > 0 && (
          <ProductSelector
            products={products.map(({ key, label }) => ({ key, label }))}
            selectedKey={selectedProduct?.key ?? null}
            counts={productCounts}
          />
        )}

        <PromptKpiCards kpis={workspaceKpis} enabledLlms={enabledLlms} usagePct={usagePct} />

        <PromptPerformanceCard
          rows={promptRows}
          workspaceId={workspace.id}
          availableTags={allTags ?? []}
          promptTags={promptTags}
          latestStatusByPrompt={latestStatusByPrompt}
        />
      </div>
    </div>
  );
}
