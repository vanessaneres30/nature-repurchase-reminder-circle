// Shared server logic for AI and admin actions, used by server functions and by /api/remote (Vercel copy).
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

type Db = SupabaseClient<Database>;
const str = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

export type AiInput = { name: string; product: string; days: number; notes?: string | undefined; history?: string[] | undefined };
export function parseAi(d: AiInput) {
  if (!d || typeof d.name !== "string" || typeof d.product !== "string") throw new Error("Dados inválidos");
  return {
    name: d.name.slice(0, 80), product: d.product.slice(0, 120), days: Number(d.days) || 0,
    notes: (d.notes ?? "").slice(0, 300), history: (d.history ?? []).slice(0, 10).map((h) => String(h).slice(0, 120)),
  };
}
export async function runAi(data: ReturnType<typeof parseAi>) {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) throw new Error("IA não configurada");
  const { createOpenAI } = await import("@ai-sdk/openai");
  const { streamText } = await import("ai");
  const openai = createOpenAI({
    baseURL: "https://ai.gateway.lovable.dev/v1",
    apiKey: key,
    headers: { "Lovable-API-Key": key, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
  });
  const result = streamText({
    model: openai.responses("openai/gpt-6-astra"),
    system: "Você é uma consultora de cosméticos naturais da marca Naturê escrevendo no WhatsApp para uma cliente. Escreva em português do Brasil, tom carinhoso e próximo, curto (até 4 frases), com 1 ou 2 emojis. Ofereça repor o produto. Responda só com a mensagem.",
    prompt: `Cliente: ${data.name}\nProduto comprado: ${data.product}, há ${data.days} dias (deve estar acabando)\nObservações: ${data.notes || "nenhuma"}\nOutros produtos que já comprou: ${data.history.join(", ") || "nenhum"}`,
    providerOptions: { openai: { forceReasoning: true, reasoningEffort: "low", store: false } },
  });
  const text = (await result.text).trim();
  if (!text) throw new Error("A IA não retornou mensagem");
  return { text };
}

export async function checkAdmin(db: Db, userId: string) {
  const { data } = await db.rpc("has_role", { _user_id: userId, _role: "admin" });
  return !!data;
}
async function adminClient(db: Db, userId: string) {
  if (!(await checkAdmin(db, userId))) throw new Error("Acesso só para administradoras");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export async function runListConsultoras(db0: Db, userId: string) {
  const db = await adminClient(db0, userId);
  const { data: users, error } = await db.auth.admin.listUsers({ perPage: 1000 });
  if (error) throw new Error(error.message);
  const { data: profiles } = await db.from("profiles").select("id,name,phone");
  const { data: clients } = await db.from("clients").select("user_id");
  return users.users.map((u) => {
    const p = profiles?.find((x) => x.id === u.id);
    return { id: u.id, email: u.email ?? "", name: p?.name ?? "", phone: p?.phone ?? "", clients: clients?.filter((c) => c.user_id === u.id).length ?? 0 };
  }).sort((a, b) => a.name.localeCompare(b.name));
}

export type ConsultoraInput = { name: string; email: string; phone: string; password: string };
export function parseConsultora(d: ConsultoraInput) {
  const r = { name: str(d?.name, 80), email: str(d?.email, 120).toLowerCase(), phone: str(d?.phone, 20), password: String(d?.password ?? "") };
  if (!r.name || !/^\S+@\S+\.\S+$/.test(r.email)) throw new Error("Informe nome e e-mail válidos");
  if (r.password.length < 8) throw new Error("A senha precisa ter pelo menos 8 caracteres");
  return r;
}
export async function runCreateConsultora(db0: Db, userId: string, data: ReturnType<typeof parseConsultora>) {
  const db = await adminClient(db0, userId);
  const { data: created, error } = await db.auth.admin.createUser({ email: data.email, password: data.password, email_confirm: true, user_metadata: { name: data.name } });
  if (error) throw new Error(error.message.includes("already") ? "Já existe uma conta com esse e-mail" : error.message);
  const { error: pe } = await db.from("profiles").upsert({ id: created.user.id, name: data.name, phone: data.phone });
  if (pe) throw new Error(pe.message);
  return { id: created.user.id };
}

export type ClientForInput = { userId: string; name: string; phone: string; notes?: string };
export function parseClientFor(d: ClientForInput) {
  const r = { userId: str(d?.userId, 40), name: str(d?.name, 80), phone: str(d?.phone, 20), notes: str(d?.notes, 300) };
  if (!r.userId || !r.name || !r.phone) throw new Error("Informe consultora, nome e WhatsApp");
  return r;
}
export async function runAddClientFor(db0: Db, userId: string, data: ReturnType<typeof parseClientFor>) {
  const db = await adminClient(db0, userId);
  const { error } = await db.from("clients").insert({ user_id: data.userId, name: data.name, phone: data.phone, notes: data.notes });
  if (error) throw new Error(error.message);
  return { ok: true };
}
