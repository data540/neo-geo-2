"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

/** Cierra la sesión de Supabase y vuelve al login. */
export function SignOutButton({ collapsed = false }: { collapsed?: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const signOut = async () => {
    setPending(true);
    await createClient().auth.signOut();
    router.replace("/login");
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={pending}
      title={collapsed ? "Cerrar sesión" : undefined}
      className={cn(
        "flex w-full items-center gap-3 rounded-md px-2 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50",
        collapsed && "justify-center"
      )}
    >
      <LogOut className="w-4 h-4 shrink-0 text-slate-400" aria-hidden="true" />
      {!collapsed && <span>{pending ? "Cerrando sesión…" : "Cerrar sesión"}</span>}
    </button>
  );
}
