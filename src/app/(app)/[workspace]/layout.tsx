import { notFound, redirect } from "next/navigation";
import { GuideProvider } from "@/components/guia/GuideContext";
import { GuideShell } from "@/components/guia/GuideShell";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { isMcpBlocked } from "@/lib/auth/mcpAccess";
import { isSuperAdmin } from "@/lib/auth/superAdmin";
import { loadGuideFiles } from "@/lib/guia/load";
import { createClient } from "@/lib/supabase/server";
import type { Workspace, WorkspaceMemberRole } from "@/types";

interface WorkspaceLayoutProps {
  children: React.ReactNode;
  params: Promise<{ workspace: string }>;
}

export default async function WorkspaceLayout({ children, params }: WorkspaceLayoutProps) {
  const { workspace: slug } = await params;
  const supabase = await createClient();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login");
  }

  const user = session.user;

  // Workspace + lista de workspaces del usuario en paralelo (no dependen entre sí)
  const [{ data: workspace, error: wsError }, { data: memberships }] = await Promise.all([
    supabase.from("workspaces").select("*").eq("slug", slug).single(),
    supabase
      .from("workspace_members")
      .select("workspace_id, workspaces(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true }),
  ]);

  if (wsError || !workspace) {
    notFound();
  }

  // Verificar membresía (necesita workspace.id, va después)
  const { data: membership } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", workspace.id)
    .eq("user_id", user.id)
    .single();

  if (!membership) {
    notFound();
  }

  const workspaces: Workspace[] =
    memberships?.map((m) => m.workspaces as unknown as Workspace).filter(Boolean) ?? [];

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <AppSidebar
        workspaces={workspaces}
        currentWorkspace={workspace as Workspace}
        userRole={membership.role as WorkspaceMemberRole}
        isSuperAdmin={isSuperAdmin(user.email)}
        hideMcp={isMcpBlocked(user.email)}
      />
      <GuideProvider files={loadGuideFiles()} workspaceSlug={slug}>
        <GuideShell>{children}</GuideShell>
      </GuideProvider>
    </div>
  );
}
