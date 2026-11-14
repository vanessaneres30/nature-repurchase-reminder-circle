import { useEffect, useState } from "react";

export type Client = { id: string; name: string; phone: string; notes?: string };
export type Order = {
  id: string; clientId: string; product: string; date: string; // yyyy-mm-dd
  days: number; value: number; contacted?: boolean;
};
type Data = { clients: Client[]; orders: Order[] };

const KEY = "nature-data-v1";
export const uid = () => Math.random().toString(36).slice(2, 10);
export const today = () => new Date().toISOString().slice(0, 10);
export const addDays = (d: string, n: number) => {
  const x = new Date(d + "T12:00:00"); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10);
};
export const diffDays = (a: string, b: string) =>
  Math.round((new Date(a + "T12:00:00").getTime() - new Date(b + "T12:00:00").getTime()) / 86400000);
export const reminderDate = (o: Order) => addDays(o.date, o.days);

function seed(): Data {
  const t = today();
  const c = [
    { id: "c1", name: "Maria das Graças", phone: "81988887777", notes: "Prefere fragrâncias florais" },
    { id: "c2", name: "Joana Lima", phone: "81977776666" },
    { id: "c3", name: "Carla Souza", phone: "81966665555", notes: "Pele oleosa" },
  ];
  const o: Order[] = [
    { id: uid(), clientId: "c1", product: "Hidratante Corporal Ervas", date: addDays(t, -30), days: 30, value: 59.9 },
    { id: uid(), clientId: "c2", product: "Shampoo Camomila", date: addDays(t, -40), days: 35, value: 39.9 },
    { id: uid(), clientId: "c3", product: "Sabonete Facial Argila", date: addDays(t, -20), days: 24, value: 44.9 },
  ];
  return { clients: c, orders: o };
}

let data: Data = { clients: [], orders: [] };
let loaded = false;
const subs = new Set<() => void>();
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  const raw = localStorage.getItem(KEY);
  data = raw ? JSON.parse(raw) : seed();
  localStorage.setItem(KEY, JSON.stringify(data));
}
function set(fn: (d: Data) => Data) {
  data = fn(data); localStorage.setItem(KEY, JSON.stringify(data)); subs.forEach((s) => s());
}

export function useData() {
  const [, force] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    load(); setReady(true);
    const s = () => force((n) => n + 1); subs.add(s); return () => { subs.delete(s); };
  }, []);
  return { ...data, ready };
}

export const actions = {
  addClient: (c: Omit<Client, "id">) => set((d) => ({ ...d, clients: [...d.clients, { ...c, id: uid() }] })),
  removeClient: (id: string) => set((d) => ({ clients: d.clients.filter((c) => c.id !== id), orders: d.orders.filter((o) => o.clientId !== id) })),
  addOrder: (o: Omit<Order, "id">) => set((d) => ({ ...d, orders: [...d.orders, { ...o, id: uid() }] })),
  toggleContacted: (id: string) => set((d) => ({ ...d, orders: d.orders.map((o) => (o.id === id ? { ...o, contacted: !o.contacted } : o)) })),
  removeOrder: (id: string) => set((d) => ({ ...d, orders: d.orders.filter((o) => o.id !== id) })),
};

export function whatsappMessage(client: Client, order: Order) {
  const first = client.name.split(" ")[0];
  const dias = diffDays(today(), order.date);
  return `Oi, ${first}! Tudo bem? 🌿 Aqui é a sua consultora Naturê. Já faz ${dias} dias que você levou o ${order.product} e ele deve estar acabando. Quer que eu separe um novo para você? ${client.notes ? `Lembrei que você ${client.notes.toLowerCase()}, e tenho novidades que combinam com você! ` : ""}Um beijo! 💚`;
}
export const waLink = (phone: string, msg: string) =>
  `https://wa.me/55${phone.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`;
