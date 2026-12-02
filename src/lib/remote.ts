// On the Vercel copy, AI and admin actions are sent to the Lovable deployment (it holds the AI and admin keys).
import { supabase } from "@/integrations/supabase/client";

export const LOVABLE_ORIGIN = "https://nature-repurchase-reminder-circle.lovable.app";
export const isExternalHost = () => typeof window !== "undefined" && window.location.hostname.endsWith(".vercel.app");

export function viaLovable<A extends { data?: unknown } | undefined, R>(fn: (o: A) => Promise<R>, action: string) {
  return async (o?: A): Promise<R> => {
    if (!isExternalHost()) return fn(o as A);
    const { data: { session } } = await supabase.auth.getSession();
    const res = await fetch(`${LOVABLE_ORIGIN}/api/remote`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${session?.access_token ?? ""}` },
      body: JSON.stringify({ action, data: o?.data }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((json as { error?: string }).error || "Não foi possível falar com o servidor");
    return json as R;
  };
}
