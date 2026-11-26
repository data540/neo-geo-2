import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import {
  getWorkspaceBrandPerformanceMetrics,
  type MetricsDbClient,
} from "@/lib/metrics/visibility";
import {
  firstBlockedBrandInText,
  isBrandRestrictedWorkspace,
  loadBlockedBrands,
} from "@/lib/prompts/brandGuardrail";
import { createPromptSchema } from "@/lib/validations/schemas";
import { num, rpcOrThrow, str } from "./args";
import type { ResolvedWorkspace } from "./auth";
import { PROMPT_TOOLS } from "./promptTools";

export interface ToolContext {
  supabase: SupabaseClient;
  workspace: ResolvedWorkspace;
}

export interface McpTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  /** Si se define, la tool solo aparece en tools/list y solo se ejecuta si
   * ctx.workspace.scopes incluye este valor. Ausente = disponible para
   * cualquier scope (incluido solo-lectura). */
  requiredScope?: string;
  handler: (args: Record<string, unknown>, ctx: ToolContext) => Promise<unknown>;
}

// Perplexity desactivado desde 2026-11-26 (coste); sus runs históricos siguen en los totales.
const LLM_ENUM = ["chatgpt", "gemini"];
const daysProp = {
  days: { type: "integer", description: "Ventana en días (default 30).", default: 30 },
};
const llmProp = {
  llm_provider: {
    type: "string",
    enum: LLM_ENUM,
    description:
      "Filtra por proveedor LLM: chatgpt (ChatGPT) o gemini (AI Overviews). Omitir para agregado global.",
  },
};
const countryProp = {
  country: {
    type: "string",
    description: "Código de país ISO para filtrar (p. ej. 'ES', 'CO'). Omitir para todos.",
  },
};

// ── definición de tools ──────────────────────────────────────────────────────
export const MCP_TOOLS: McpTool[] = [
  {
    name: "get_workspace_overview",
    description:
      "Resumen del workspace conectado: nombre de marca, dominio, país, marca propia, nº de competidores y nº de prompts activos. Empieza siempre por aquí para orientarte.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    async handler(_args, { supabase, workspace }) {
      const [{ data: ownBrand }, { count: competitors }, { count: activePrompts }] =
        await Promise.all([
          supabase
            .from("brands")
            .select("name")
            .eq("workspace_id", workspace.workspaceId)
            .eq("type", "own")
            .maybeSingle(),
          supabase
            .from("brands")
            .select("*", { count: "exact", head: true })
            .eq("workspace_id", workspace.workspaceId)
            .eq("type", "competitor"),
          supabase
            .from("prompts")
            .select("*", { count: "exact", head: true })
            .eq("workspace_id", workspace.workspaceId)
            .eq("status", "active"),
        ]);
      return {
        name: workspace.name,
        slug: workspace.slug,
        brand: workspace.brandName ?? (ownBrand?.name as string | undefined) ?? null,
        domain: workspace.domain,
        country: workspace.country,
        competitorsTracked: competitors ?? 0,
        activePrompts: activePrompts ?? 0,
      };
    },
  },
  {
    name: "get_dashboard_kpis",
    description:
      "KPIs principales del dashboard GEO (mismo cálculo que la web): visibilidad, posición media, share of voice, consistencia y sentiment de la marca en respuestas de IA, con el periodo anterior para comparar. Sin llm_provider = agregado de todos los LLMs.",
    inputSchema: {
      type: "object",
      properties: {
        days: {
          type: "integer",
          description: "Ventana en días (default 7, como el Dashboard).",
          default: 7,
        },
        ...llmProp,
        ...countryProp,
      },
      additionalProperties: false,
    },
    async handler(args, { supabase, workspace }) {
      const llmKey = str(args, "llm_provider");
      let llmProviderId: string | null = null;
      if (llmKey) {
        const { data: provider, error } = await supabase
          .from("llm_providers")
          .select("id")
          .eq("key", llmKey)
          .maybeSingle();
        if (error) throw new Error(error.message);
        if (!provider) throw new Error(`Proveedor LLM desconocido: ${llmKey}`);
        llmProviderId = provider.id as string;
      }

      const days = num(args, "days", 7);
      const metrics = await getWorkspaceBrandPerformanceMetrics({
        workspaceId: workspace.workspaceId,
        country: str(args, "country"),
        days,
        llmProviderId,
        client: supabase as MetricsDbClient,
      });

      const summarize = (m: typeof metrics.current) => ({
        completed_runs: m.completedRuns,
        runs_with_brand: m.runsWithOwnBrand,
        visibility_pct: m.visibilityPct,
        avg_position: m.avgPosition,
        sov_pct: m.sovPct,
        own_mentions: m.ownMentions,
        total_mentions: m.totalMentions,
        prompts_with_runs: m.promptsWithRuns,
        prompts_with_brand: m.promptsWithOwnBrand,
        brand_consistency_pct: m.consistencyPct,
        avg_sentiment: m.avgSentiment,
      });

      return {
        days,
        llm_provider: llmKey ?? "all",
        current: summarize(metrics.current),
        previous: summarize(metrics.previous),
        visibility_delta_pct: metrics.visibilityDeltaPct,
        avg_position_delta: metrics.avgPositionDelta,
      };
    },
  },
  {
    name: "get_market_share",
    description:
      "Cuota de mercado (share of voice) de la marca propia frente a competidores en las respuestas de IA, normalizada.",
    inputSchema: {
      type: "object",
      properties: { ...daysProp, ...llmProp, ...countryProp },
      additionalProperties: false,
    },
    async handler(args, { supabase, workspace }) {
      return rpcOrThrow(
        await supabase.rpc("get_workspace_market_share", {
          workspace_slug: workspace.slug,
          days: num(args, "days", 30),
          llm_key: str(args, "llm_provider"),
          p_country_filter: str(args, "country"),
        })
      );
    },
  },
  {
    name: "get_top_competitors",
    description:
      "Ranking de los competidores más mencionados por los LLMs, con tendencia respecto al período anterior.",
    inputSchema: {
      type: "object",
      properties: {
        ...daysProp,
        limit: { type: "integer", description: "Nº de competidores (default 10).", default: 10 },
        ...llmProp,
        ...countryProp,
      },
      additionalProperties: false,
    },
    async handler(args, { supabase, workspace }) {
      return rpcOrThrow(
        await supabase.rpc("get_workspace_top_competitors", {
          workspace_slug: workspace.slug,
          days: num(args, "days", 30),
          limit_n: num(args, "limit", 10),
          llm_key: str(args, "llm_provider"),
          p_country_filter: str(args, "country"),
        })
      );
    },
  },
  {
    name: "get_top_sources",
    description:
      "Dominios/fuentes más citados por los LLMs con búsqueda web (source power ranking).",
    inputSchema: {
      type: "object",
      properties: {
        ...daysProp,
        limit: { type: "integer", description: "Nº de fuentes (default 10).", default: 10 },
        ...llmProp,
        ...countryProp,
      },
      additionalProperties: false,
    },
    async handler(args, { supabase, workspace }) {
      return rpcOrThrow(
        await supabase.rpc("get_workspace_top_sources", {
          workspace_slug: workspace.slug,
          days: num(args, "days", 30),
          limit_n: num(args, "limit", 10),
          llm_key: str(args, "llm_provider"),
          p_country_filter: str(args, "country"),
        })
      );
    },
  },
  {
    name: "get_mention_breakdown",
    description:
      "Distribución de las menciones de la marca por tipo (recomendación primaria, opción en lista, comparación, mención general, advertencia).",
    inputSchema: {
      type: "object",
      properties: { ...daysProp, ...llmProp, ...countryProp },
      additionalProperties: false,
    },
    async handler(args, { supabase, workspace }) {
      return rpcOrThrow(
        await supabase.rpc("get_workspace_mention_breakdown", {
          workspace_slug: workspace.slug,
          days: num(args, "days", 30),
          llm_key: str(args, "llm_provider"),
          p_country_filter: str(args, "country"),
        })
      );
    },
  },
  {
    name: "get_llm_comparison",
    description:
      "Comparativa de visibilidad de la marca entre los distintos proveedores LLM (siempre global, sin filtro por LLM).",
    inputSchema: {
      type: "object",
      properties: { ...daysProp, ...countryProp },
      additionalProperties: false,
    },
    async handler(args, { supabase, workspace }) {
      return rpcOrThrow(
        await supabase.rpc("get_workspace_llm_comparison", {
          workspace_slug: workspace.slug,
          days: num(args, "days", 30),
          p_country_filter: str(args, "country"),
        })
      );
    },
  },
  {
    name: "get_prompt_performance",
    description:
      "Rendimiento por prompt: visibilidad, SOV y posición de la marca en cada prompt monitorizado.",
    inputSchema: {
      type: "object",
      properties: { ...llmProp, ...countryProp },
      additionalProperties: false,
    },
    async handler(args, { supabase, workspace }) {
      return rpcOrThrow(
        await supabase.rpc("get_workspace_prompt_performance", {
          p_workspace_slug: workspace.slug,
          p_llm_key: str(args, "llm_provider"),
          p_country_filter: str(args, "country"),
        })
      );
    },
  },
  {
    name: "list_prompts",
    description: "Lista los prompts monitorizados del workspace (texto, país, intención, estado).",
    inputSchema: {
      type: "object",
      properties: {
        status: {
          type: "string",
          enum: ["active", "paused", "all"],
          description: "Filtra por estado (default 'active').",
        },
        limit: { type: "integer", description: "Máximo de prompts (default 100).", default: 100 },
      },
      additionalProperties: false,
    },
    async handler(args, { supabase, workspace }) {
      const status = str(args, "status") ?? "active";
      let query = supabase
        .from("prompts")
        .select("id, text, country, status, intent, funnel_stage, persona, priority_score")
        .eq("workspace_id", workspace.workspaceId)
        .order("priority_score", { ascending: false, nullsFirst: false })
        .limit(num(args, "limit", 100));
      if (status !== "all") query = query.eq("status", status);
      return rpcOrThrow(await query);
    },
  },
  {
    name: "get_recommendations",
    description:
      "Recomendaciones GEO accionables generadas para el workspace (con fuentes de la base de conocimiento y fecha de generación).",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    async handler(_args, { supabase, workspace }) {
      const { data } = await supabase
        .from("workspace_recommendations_cache")
        .select("recommendations, generated_at")
        .eq("workspace_id", workspace.workspaceId)
        .maybeSingle();
      if (!data) return { recommendations: [], generatedAt: null };
      return { recommendations: data.recommendations, generatedAt: data.generated_at };
    },
  },
  {
    name: "get_company_bio",
    description:
      "Company Bio: inteligencia de negocio de la marca (resumen, propuesta de valor, productos, audiencia, alianzas, modelo de negocio).",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    async handler(_args, { supabase, workspace }) {
      const { data } = await supabase
        .from("brand_profiles")
        .select("profile_data, analyzed_at")
        .eq("workspace_id", workspace.workspaceId)
        .maybeSingle();
      if (!data) return null;
      return { profile: data.profile_data, analyzedAt: data.analyzed_at };
    },
  },
  {
    name: "create_prompt",
    description:
      "Crea un prompt nuevo para monitorizar en este workspace. Por defecto se crea en " +
      "pausa (status 'paused'): no entra en el cron diario ni genera coste hasta que se " +
      "active (set_prompt_status) o se ejecute (run_prompts). Pasa status 'active' para " +
      "activarlo directamente. Para varios a la vez usa create_prompts_bulk. Requiere mcp:write.",
    requiredScope: "mcp:write",
    inputSchema: {
      type: "object",
      properties: {
        text: {
          type: "string",
          description: "Texto del prompt a monitorizar (entre 10 y 500 caracteres).",
        },
        country: {
          type: "string",
          description: "Código de país ISO de 2 letras (default 'ES').",
        },
        status: {
          type: "string",
          enum: ["paused", "active"],
          description: "Estado inicial (default 'paused').",
        },
      },
      required: ["text"],
      additionalProperties: false,
    },
    async handler(args, { supabase, workspace }) {
      const parsed = createPromptSchema.omit({ workspaceId: true }).safeParse({
        text: str(args, "text") ?? "",
        country: str(args, "country") ?? "ES",
      });
      if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? "Datos inválidos");
      }
      const { text, country } = parsed.data;

      // Guardrail de marca: en workspaces restringidos, bloquear prompts que
      // mencionen marcas competidoras (solo se permite la marca propia).
      if (isBrandRestrictedWorkspace(workspace.slug)) {
        const blocked = await loadBlockedBrands(supabase, workspace.workspaceId);
        const brand = firstBlockedBrandInText(text, blocked);
        if (brand) {
          throw new Error(
            `No puedes crear prompts que mencionen «${brand}». Este workspace solo permite monitorizar tu propia marca.`
          );
        }
      }

      const status = str(args, "status") === "active" ? "active" : "paused";
      const { data, error } = await supabase
        .from("prompts")
        .insert({ workspace_id: workspace.workspaceId, text, country, status })
        .select("id")
        .single();
      if (error || !data) throw new Error(error?.message ?? "No se pudo crear el prompt");
      revalidatePath(`/${workspace.slug}/prompts`);
      return { id: data.id, status };
    },
  },
  ...PROMPT_TOOLS,
];

export const MCP_TOOLS_BY_NAME = new Map(MCP_TOOLS.map((t) => [t.name, t]));
