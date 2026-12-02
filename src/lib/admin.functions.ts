import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const str = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

async function adminClient(supabase: { rpc: (fn: "has_role", args: { _user_id: string; _role: "admin" }) => PromiseLike<{ data: boolean | null }> }, userId: string) {
  const { data } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (!data) throw new Error("Acesso só para administradoras");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export const isAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    return { admin: !!data };
  });

export const listConsultoras = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = await adminClient(context.supabase, context.userId);
    const { data: users, error } = await db.auth.admin.listUsers({ perPage: 1000 });
    if (error) throw new Error(error.message);
    const { data: profiles } = await db.from("profiles").select("id,name,phone");
    const { data: clients } = await db.from("clients").select("user_id");
    return users.users.map((u) => {
      const p = profiles?.find((x) => x.id === u.id);
      return { id: u.id, email: u.email ?? "", name: p?.name ?? "", phone: p?.phone ?? "", clients: clients?.filter((c) => c.user_id === u.id).length ?? 0 };
    }).sort((a, b) => a.name.localeCompare(b.name));
  });

export const createConsultora = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { name: string; email: string; phone: string; password: string }) => {
    const r = { name: str(d?.name, 80), email: str(d?.email, 120).toLowerCase(), phone: str(d?.phone, 20), password: String(d?.password ?? "") };
    if (!r.name || !/^\S+@\S+\.\S+$/.test(r.email)) throw new Error("Informe nome e e-mail válidos");
    if (r.password.length < 8) throw new Error("A senha precisa ter pelo menos 8 caracteres");
    return r;
  })
  .handler(async ({ data, context }) => {
    const db = await adminClient(context.supabase, context.userId);
    const { data: created, error } = await db.auth.admin.createUser({ email: data.email, password: data.password, email_confirm: true, user_metadata: { name: data.name } });
    if (error) throw new Error(error.message.includes("already") ? "Já existe uma conta com esse e-mail" : error.message);
    const { error: pe } = await db.from("profiles").upsert({ id: created.user.id, name: data.name, phone: data.phone });
    if (pe) throw new Error(pe.message);
    return { id: created.user.id };
  });

export const addClientFor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { userId: string; name: string; phone: string; notes?: string }) => {
    const r = { userId: str(d?.userId, 40), name: str(d?.name, 80), phone: str(d?.phone, 20), notes: str(d?.notes, 300) };
    if (!r.userId || !r.name || !r.phone) throw new Error("Informe consultora, nome e WhatsApp");
    return r;
  })
  .handler(async ({ data, context }) => {
    const db = await adminClient(context.supabase, context.userId);
    const { error } = await db.from("clients").insert({ user_id: data.userId, name: data.name, phone: data.phone, notes: data.notes });
    if (error) throw new Error(error.message);
    return { ok: true };
  });
