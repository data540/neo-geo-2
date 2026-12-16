"use server";

import { COLLECTION_PAUSED_MESSAGE, isCollectionEnabled } from "@/lib/collectionPause";
import { revalidatePath } from "next/cache";
import { inngest } from "@/inngest/client";
import { generatePromptCandidates } from "@/lib/geo/conversationalPromptGenerator";
import { auditPromptCoverage } from "@/lib/geo/promptCoverageAuditor";
import { prioritizePrompts } from "@/lib/geo/promptPrioritizer";
import {
  type InitialContext,
  prepareInitialContext,
  retrievePhaseKnowledge,
} from "@/lib/geo/promptResearchSkill";
import {
  filterBlockedTexts,
  isBrandRestrictedWorkspace,
  loadBlockedBrands,
} from "@/lib/prompts/brandGuardrail";
import { createClient } from "@/lib/supabase/server";
import { acceptPromptsSchema, geoResearchInputSchema } from "@/lib/validations/schemas";
import type {
  ActionResult,
  CoverageAuditResult,
  GeoResearchInput,
  PrioritizedPrompt,
  PromptCandidate,
} from "@/types";

async function requireManage(workspaceId: string): Promise<boolean> {
  const supabase = await createClient();
  const { data } = await supabase.rpc("can_manage_workspace", {
    p_workspace_id: workspaceId,
  });
  return data === true;
}

export async function generatePromptsAction(
  formData: FormData
): Promise<ActionResult<{ sessionId: string; candidates: PromptCandidate[] }>> {
  if (!isCollectionEnabled()) return { success: false, error: COLLECTION_PAUSED_MESSAGE };
  const raw = {
    workspaceId: formData.get("workspaceId") as string,
    brandName: formData.get("brandName") as string,
    domain: formData.get("domain") as string,
    brandStatement: formData.get("brandStatement") as string,
    country: (formData.get("country") as string) || "ES",
    location: formData.get("location") as string,
    category: formData.get("category") as string,
    productsServices: formData.get("productsServices") as string,
    targetAudience: formData.get("targetAudience") as string,
    competitors:
      (formData.get("competitors") as string)
        ?.split(",")
        .map((s) => s.trim())
        .filter(Boolean) ?? [],
    differentiators: formData.get("differentiators") as string,
    numberOfPrompts: Number(formData.get("numberOfPrompts") || "10"),
  };

  const parsed = geoResearchInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  const { workspaceId, ...researchInput } = parsed.data;

  const canManage = await requireManage(workspaceId);
  if (!canManage) return { success: false, error: "Sin permisos" };

  let candidates: Awaited<ReturnType<typeof generatePromptCandidates>>;
  try {
    const knowledgeChunks = await retrievePhaseKnowledge("generator", researchInput);
    candidates = await generatePromptCandidates(researchInput, knowledgeChunks);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("[generatePrompts] generation failed:", message);
    return {
      success: false,
      error: /\b402\b|Insufficient credits/i.test(message)
        ? "No se pudieron generar los prompts: OpenRouter no tiene saldo. Avisa al administrador."
        : "No se pudieron generar los prompts: la IA no ha respondido. Inténtalo de nuevo en unos minutos.",
    };
  }

  const sessionId = crypto.randomUUID();
  const supabase = await createClient();

  const { error: insertError } = await supabase.from("prompt_candidates").insert(
    candidates.map((c) => ({
      workspace_id: workspaceId,
      session_id: sessionId,
      prompt: c.prompt,
      intent: c.intent,
      funnel_stage: c.funnel_stage,
      persona: c.persona,
      includes_brand: c.includes_brand,
      includes_competitor: c.includes_competitor,
      strategic_value: c.strategic_value,
      conversion_intent: c.conversion_intent,
      ai_search_likelihood: c.ai_search_likelihood,
      priority_score: c.priority_score,
      reason: c.reason,
      coverage_area: c.coverage_area,
      selected: true,
    }))
  );

  if (insertError) {
    console.error("[generatePrompts] insertError:", insertError.message, insertError.code);
    return { success: false, error: `Error al guardar candidatos: ${insertError.message}` };
  }

  const { data: saved } = await supabase
    .from("prompt_candidates")
    .select("*")
    .eq("session_id", sessionId)
    .order("created_at");

  return {
    success: true,
    data: { sessionId, candidates: (saved ?? []) as PromptCandidate[] },
  };
}

export async function auditCoverageAction(
  workspaceId: string,
  sessionId: string,
  brandName: string,
  category: string
): Promise<ActionResult<CoverageAuditResult>> {
  if (!isCollectionEnabled()) return { success: false, error: COLLECTION_PAUSED_MESSAGE };
  const canManage = await requireManage(workspaceId);
  if (!canManage) return { success: false, error: "Sin permisos" };

  const supabase = await createClient();

  const { data: candidates } = await supabase
    .from("prompt_candidates")
    .select("*")
    .eq("workspace_id", workspaceId)
    .eq("session_id", sessionId)
    .eq("selected", true);

  if (!candidates || candidates.length === 0) {
    return { success: false, error: "No hay candidatos para auditar" };
  }

  const { data: workspace } = await supabase
    .from("workspaces")
    .select("country, brand_statement")
    .eq("id", workspaceId)
    .single();

  const { data: competitors } = await supabase
    .from("brands")
    .select("name")
    .eq("workspace_id", workspaceId)
    .eq("type", "competitor");

  const auditorInputForRag: GeoResearchInput = {
    brandName,
    domain: "",
    brandStatement: workspace?.brand_statement ?? "",
    country: workspace?.country ?? "ES",
    location: "",
    category,
    productsServices: "",
    targetAudience: workspace?.brand_statement ?? "",
    competitors: (competitors ?? []).map((c) => c.name as string),
    differentiators: "",
    numberOfPrompts: candidates.length,
  };
  const knowledgeChunks = await retrievePhaseKnowledge("auditor", auditorInputForRag);

  const result = await auditPromptCoverage({
    brandName,
    category,
    country: workspace?.country ?? "ES",
    targetAudience: workspace?.brand_statement ?? "",
    competitors: (competitors ?? []).map((c) => c.name as string),
    candidates: candidates as PromptCandidate[],
    knowledgeChunks,
  });

  return { success: true, data: result };
}

export async function prioritizePromptsAction(
  workspaceId: string,
  sessionId: string,
  limit: number
): Promise<ActionResult<PrioritizedPrompt[]>> {
  if (!isCollectionEnabled()) return { success: false, error: COLLECTION_PAUSED_MESSAGE };
  const canManage = await requireManage(workspaceId);
  if (!canManage) return { success: false, error: "Sin permisos" };

  const supabase = await createClient();

  const { data: candidates } = await supabase
    .from("prompt_candidates")
    .select("*")
    .eq("workspace_id", workspaceId)
    .eq("session_id", sessionId)
    .eq("selected", true);

  if (!candidates || candidates.length === 0) {
    return { success: false, error: "No hay candidatos para priorizar" };
  }

  const { data: workspace } = await supabase
    .from("workspaces")
    .select("country, brand_name")
    .eq("id", workspaceId)
    .single();

  const prioritizerInputForRag: GeoResearchInput = {
    brandName: (workspace?.brand_name as string) ?? "",
    domain: "",
    brandStatement: "",
    country: workspace?.country ?? "ES",
    location: "",
    category: "",
    productsServices: "",
    targetAudience: "",
    competitors: [],
    differentiators: "",
    numberOfPrompts: candidates.length,
  };
  const knowledgeChunks = await retrievePhaseKnowledge("prioritizer", prioritizerInputForRag);

  const prioritized = await prioritizePrompts(
    candidates as PromptCandidate[],
    limit,
    knowledgeChunks
  );

  // Actualizar priority_rank en DB (en paralelo)
  await Promise.all(
    prioritized.map((p) => {
      const match = (candidates as PromptCandidate[]).find((c) => c.prompt === p.prompt);
      if (!match) return null;
      return supabase
        .from("prompt_candidates")
        .update({ priority_rank: p.priorityRank, risk_if_brand_absent: p.riskIfBrandAbsent })
        .eq("id", match.id)
        .eq("session_id", sessionId);
    })
  );

  return { success: true, data: prioritized };
}

export async function acceptPromptsAction(
  data: unknown
): Promise<ActionResult<{ activated: number; skipped: number }>> {
  const parsed = acceptPromptsSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: "Datos inválidos" };
  }

  const { workspaceId, sessionId, selectedIds } = parsed.data;

  const canManage = await requireManage(workspaceId);
  if (!canManage) return { success: false, error: "Sin permisos" };

  const supabase = await createClient();

  const { data: candidates } = await supabase
    .from("prompt_candidates")
    .select("*")
    .eq("workspace_id", workspaceId)
    .eq("session_id", sessionId)
    .in("id", selectedIds);

  if (!candidates || candidates.length === 0) {
    return { success: false, error: "No se encontraron candidatos seleccionados" };
  }

  const { data: workspace } = await supabase
    .from("workspaces")
    .select("slug, country")
    .eq("id", workspaceId)
    .single();

  // Guardrail de marca: en workspaces restringidos, omitir los candidatos que
  // mencionen marcas competidoras y activar solo el resto.
  let acceptedCandidates = candidates as PromptCandidate[];
  let skipped = 0;
  if (workspace?.slug && isBrandRestrictedWorkspace(workspace.slug)) {
    const blockedBrands = await loadBlockedBrands(supabase, workspaceId);
    acceptedCandidates = acceptedCandidates.filter(
      (c) => filterBlockedTexts([c.prompt], blockedBrands).allowed.length > 0
    );
    skipped = candidates.length - acceptedCandidates.length;
    if (acceptedCandidates.length === 0) {
      return {
        success: false,
        error:
          "Todos los prompts seleccionados mencionaban otras marcas. Este workspace solo permite monitorizar tu propia marca.",
      };
    }
  }

  const acceptedIds = acceptedCandidates.map((c) => c.id);

  // Insertar en tabla prompts
  await supabase.from("prompts").insert(
    acceptedCandidates.map((c) => ({
      workspace_id: workspaceId,
      text: c.prompt,
      country: c.country || workspace?.country || "ES",
      status: "active",
      intent: c.intent,
      funnel_stage: c.funnel_stage,
      persona: c.persona,
      includes_brand: c.includes_brand,
      includes_competitor: c.includes_competitor,
      strategic_value: c.strategic_value,
      conversion_intent: c.conversion_intent,
      ai_search_likelihood: c.ai_search_likelihood,
      priority_score: c.priority_score,
      research_reason: c.reason,
      coverage_area: c.coverage_area,
    }))
  );

  // Marcar candidatos activados (solo los aceptados)
  await supabase
    .from("prompt_candidates")
    .update({ activated: true })
    .eq("session_id", sessionId)
    .in("id", acceptedIds);

  if (workspace?.slug) {
    revalidatePath(`/${workspace.slug}/prompts`);
    revalidatePath(`/${workspace.slug}/prompt-research`);
  }

  return { success: true, data: { activated: acceptedCandidates.length, skipped } };
}

export async function getInitialContextAction(
  workspaceId: string
): Promise<ActionResult<InitialContext>> {
  const canManage = await requireManage(workspaceId);
  if (!canManage) return { success: false, error: "Sin permisos" };

  const context = await prepareInitialContext(workspaceId);
  return { success: true, data: context };
}

export async function runFullAutoResearchAction(
  formData: FormData
): Promise<ActionResult<{ sessionId: string }>> {
  if (!isCollectionEnabled()) return { success: false, error: COLLECTION_PAUSED_MESSAGE };
  const raw = {
    workspaceId: formData.get("workspaceId") as string,
    brandName: formData.get("brandName") as string,
    domain: formData.get("domain") as string,
    brandStatement: formData.get("brandStatement") as string,
    country: (formData.get("country") as string) || "ES",
    location: formData.get("location") as string,
    category: formData.get("category") as string,
    productsServices: formData.get("productsServices") as string,
    targetAudience: formData.get("targetAudience") as string,
    competitors:
      (formData.get("competitors") as string)
        ?.split(",")
        .map((s) => s.trim())
        .filter(Boolean) ?? [],
    differentiators: formData.get("differentiators") as string,
    numberOfPrompts: Number(formData.get("numberOfPrompts") || "30"),
  };

  const parsed = geoResearchInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  const { workspaceId, ...researchInput } = parsed.data;

  const canManage = await requireManage(workspaceId);
  if (!canManage) return { success: false, error: "Sin permisos" };

  const supabase = await createClient();

  // Obtener datos para el input canónico del caché
  const { data: workspace } = await supabase
    .from("workspaces")
    .select("slug, knowledge_revision")
    .eq("id", workspaceId)
    .single();

  const { data: brandProfile } = await supabase
    .from("brand_profiles")
    .select("updated_at")
    .eq("workspace_id", workspaceId)
    .maybeSingle();

  const sessionId = crypto.randomUUID();

  // Crear fila inicial en pipeline_runs para que el cliente pueda suscribirse inmediatamente
  await supabase.from("pipeline_runs").insert({
    workspace_id: workspaceId,
    session_id: sessionId,
    phase: "init",
    status: "queued",
    created_at: new Date().toISOString(),
  });

  // Disparar el pipeline Inngest de forma asíncrona (respuesta inmediata)
  try {
    await inngest.send({
      name: "geo/research.start",
      data: {
        workspaceId,
        workspaceSlug: workspace?.slug ?? "",
        sessionId,
        researchInput,
        kbRevision: (workspace?.knowledge_revision as string | null) ?? "v0",
        brandProfileRevision: brandProfile?.updated_at
          ? new Date(brandProfile.updated_at as string).toISOString().slice(0, 10)
          : "",
      },
    });
  } catch (err) {
    // En desarrollo, si Inngest no está disponible, loguear pero no fallar
    console.warn(
      "[runFullAutoResearch] Inngest send failed, continuing anyway:",
      err instanceof Error ? err.message : String(err)
    );
  }

  return { success: true, data: { sessionId } };
}

export async function cancelAutoResearchAction(
  workspaceId: string,
  sessionId: string
): Promise<ActionResult> {
  const canManage = await requireManage(workspaceId);
  if (!canManage) return { success: false, error: "Sin permisos" };

  try {
    await inngest.send({
      name: "geo/research.cancel",
      data: { sessionId },
    });
  } catch (err) {
    console.warn(
      "[cancelAutoResearchAction] Inngest send failed:",
      err instanceof Error ? err.message : String(err)
    );
  }

  return { success: true };
}
