import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type Client = { id: string; name: string; phone: string; notes?: string | undefined };
export type Order = {
  id: string; clientId: string; product: string; date: string; // yyyy-mm-dd
  days: number; value: number; contacted?: boolean;
};
export type Profile = { name: string; phone: string };
type Data = { clients: Client[]; orders: Order[]; profile: Profile };

const LEGACY_KEY = "nature-data-v1";
export const today = () => new Date().toISOString().slice(0, 10);
export const addDays = (d: string, n: number) => {
  const x = new Date(d + "T12:00:00"); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10);
};
export const diffDays = (a: string, b: string) =>
  Math.round((new Date(a + "T12:00:00").getTime() - new Date(b + "T12:00:00").getTime()) / 86400000);
export const reminderDate = (o: Pick<Order, "date" | "days">) => addDays(o.date, o.days);

let data: Data = { clients: [], orders: [], profile: { name: "", phone: "" } };
let loadedFor: string | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((s) => s());

async function uidOrThrow() {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) throw new Error("Faça login novamente");
  return u.user.id;
}

/** Brings the clients/orders saved only on this device into the signed-in account, once. */
async function importLegacy(userId: string) {
  if (typeof window === "undefined") return;
  const raw = localStorage.getItem(LEGACY_KEY);
  if (!raw) return;
  try {
    const old = JSON.parse(raw) as { clients: (Client & { id: string })[]; orders: Order[] };
    for (const c of old.clients ?? []) {
      const { data: row, error } = await supabase.from("clients")
        .insert({ user_id: userId, name: c.name, phone: c.phone, notes: c.notes ?? null }).select("id").single();
      if (error || !row) continue;
      const os = (old.orders ?? []).filter((o) => o.clientId === c.id).map((o) => ({
        user_id: userId, client_id: row.id, product: o.product, date: o.date, days: o.days, value: o.value, contacted: !!o.contacted,
      }));
      if (os.length) await supabase.from("orders").insert(os);
    }
  } finally {
    localStorage.removeItem(LEGACY_KEY);
  }
}

export async function refresh() {
  const userId = await uidOrThrow();
  if (loadedFor !== userId) {
    const { count } = await supabase.from("clients").select("id", { count: "exact", head: true });
    if (!count) await importLegacy(userId);
  }
  const [c, o, p] = await Promise.all([
    supabase.from("clients").select("*").order("name"),
    supabase.from("orders").select("*"),
    supabase.from("profiles").select("name, phone").eq("id", userId).maybeSingle(),
  ]);
  if (c.error) throw c.error;
  if (o.error) throw o.error;
  data = {
    clients: (c.data ?? []).map((r) => ({ id: r.id, name: r.name, phone: r.phone, notes: r.notes ?? undefined })),
    orders: (o.data ?? []).map((r) => ({ id: r.id, clientId: r.client_id, product: r.product, date: r.date, days: r.days, value: Number(r.value), contacted: r.contacted })),
    profile: { name: p.data?.name ?? "", phone: p.data?.phone ?? "" },
  };
  loadedFor = userId;
  emit();
}

export function resetStore() { data = { clients: [], orders: [], profile: { name: "", phone: "" } }; loadedFor = null; }

export function useData() {
  const [, force] = useState(0);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const s = () => force((n) => n + 1); subs.add(s);
    refresh().then(() => setReady(true)).catch((e) => { setError(e.message ?? "Erro ao carregar"); setReady(true); });
    return () => { subs.delete(s); };
  }, []);
  return { ...data, ready, error };
}

const run = async (p: PromiseLike<{ error: unknown }>) => {
  const { error } = await p; if (error) throw error; await refresh();
};

export const actions = {
  addClient: async (c: Omit<Client, "id">) => run(supabase.from("clients").insert({ user_id: await uidOrThrow(), name: c.name, phone: c.phone, notes: c.notes || null })),
  removeClient: (id: string) => run(supabase.from("clients").delete().eq("id", id)),
  addOrder: async (o: Omit<Order, "id">) => run(supabase.from("orders").insert({ user_id: await uidOrThrow(), client_id: o.clientId, product: o.product, date: o.date, days: o.days, value: o.value })),
  addOrders: async (orders: Omit<Order, "id">[]) => {
    if (orders.length === 0) throw new Error("Selecione pelo menos um produto");
    const userId = await uidOrThrow();
    return run(supabase.from("orders").insert(orders.map((o) => ({ user_id: userId, client_id: o.clientId, product: o.product, date: o.date, days: o.days, value: o.value }))));
  },
  toggleContacted: (id: string) => {
    const cur = data.orders.find((o) => o.id === id);
    return run(supabase.from("orders").update({ contacted: !cur?.contacted }).eq("id", id));
  },
  removeOrder: (id: string) => run(supabase.from("orders").delete().eq("id", id)),
  saveProfile: async (p: Profile) => run(supabase.from("profiles").upsert({ id: await uidOrThrow(), name: p.name, phone: p.phone })),
};

export function whatsappMessage(client: Client, order: Order, consultora = "") {
  const first = client.name.split(" ")[0];
  const dias = diffDays(today(), order.date);
  const quem = consultora ? `a ${consultora.split(" ")[0]}, sua consultora Naturê` : "a sua consultora Naturê";
  return `Oi, ${first}! Tudo bem? 🌿 Aqui é ${quem}. Já faz ${dias} ${dias === 1 ? "dia" : "dias"} que você levou o ${order.product} e ele deve estar acabando. Quer que eu separe um novo para você? ${client.notes ? `Lembrei que você ${client.notes.toLowerCase()}, e tenho novidades que combinam com você! ` : ""}Um beijo! 💚`;
}
export const waLink = (phone: string, msg: string) =>
  `https://wa.me/55${phone.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`;
