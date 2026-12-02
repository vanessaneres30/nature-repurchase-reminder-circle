import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { isAdmin } from "@/lib/admin.functions";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { generateWhatsappMessage } from "@/lib/ai-message.functions";
import { viaLovable } from "@/lib/remote";
const generateAi = viaLovable(generateWhatsappMessage, "ai");
import { actions, diffDays, reminderDate, resetStore, today, useData, waLink, whatsappMessage, type Client, type Order, type Profile } from "@/lib/store";
import { toast } from "sonner";
import { Guide } from "@/components/Guide";

export const Route = createFileRoute("/_authenticated/painel")({
  head: () => ({
    meta: [
      { title: "Naturê — Meu painel" },
      { name: "description", content: "Clientes, pedidos e lembretes de recompra para consultoras Naturê." },
      { property: "og:title", content: "Naturê — Meu painel" },
      { property: "og:description", content: "Saiba em 10 segundos para quem ligar hoje." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: App,
});

type Tab = "hoje" | "clientes" | "pedidos" | "guia" | "perfil";
const fail = (e: unknown) => toast.error(e instanceof Error ? e.message : "Algo deu errado");
const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const fmt = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });

function App() {
  const { clients, orders, profile, ready, error } = useData();
  const [tab, setTab] = useState<Tab>("hoje");
  if (!ready) return <div className="min-h-dvh bg-background" role="status" aria-live="polite"><span className="sr-only">Carregando…</span></div>;
  const byId = Object.fromEntries(clients.map((c) => [c.id, c]));
  return (
    <>
    <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-xl focus:bg-card focus:p-3">Pular para o conteúdo</a>
    <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-background pb-24 md:max-w-3xl lg:max-w-5xl">
      <header className="bg-hero px-5 pb-6 pt-[max(2rem,env(safe-area-inset-top))] md:px-8 text-primary-foreground">
        <h1 className="font-display text-3xl">Naturê</h1>
        <p className="text-sm">Olá, {profile.name ? profile.name.split(" ")[0] : "consultora"} <span aria-hidden="true">🌿</span></p>
      </header>
      <main id="conteudo" tabIndex={-1} className="flex-1 px-4 py-4 md:px-8">
        {error && <p role="alert" className="mb-3 rounded-xl bg-destructive p-3 text-sm text-destructive-foreground">{error}</p>}
        {tab === "hoje" && <Today orders={orders} byId={byId} consultora={profile.name} />}
        {tab === "clientes" && <Clients clients={clients} orders={orders} />}
        {tab === "pedidos" && <Orders clients={clients} orders={orders} byId={byId} />}
        {tab === "guia" && <Guide />}
        {tab === "perfil" && <ProfileTab profile={profile} />}
      </main>
      <footer className="px-4 pb-2 pt-4 text-center text-xs text-muted-foreground md:px-8">© 2026 Vanessa Neres de Souza · Naturê</footer>
      <nav aria-label="Seções do painel" className="fixed inset-x-0 bottom-0 mx-auto grid max-w-md grid-cols-5 border-t bg-card pb-[env(safe-area-inset-bottom)] md:max-w-3xl lg:max-w-5xl">
        {([["hoje", "📞", "Hoje"], ["clientes", "👩", "Clientes"], ["pedidos", "🛍️", "Pedidos"], ["guia", "📖", "Guia"], ["perfil", "🌿", "Perfil"]] as const).map(([k, i, l]) => (
          <button key={k} type="button" aria-current={tab === k ? "page" : undefined} onClick={() => setTab(k)} className={`flex flex-col items-center py-3 text-sm font-semibold ${tab === k ? "text-primary" : "text-muted-foreground"}`}>
            <span aria-hidden="true" className="text-xl">{i}</span>{l}
          </button>
        ))}
      </nav>
    </div>
    </>
  );
}

function Today({ orders, byId, consultora }: { orders: Order[]; byId: Record<string, Client>; consultora: string }) {
  const t = today();
  const pend = orders.filter((o) => byId[o.clientId] && !o.contacted)
    .map((o) => ({ o, d: diffDays(reminderDate(o), t) }))
    .filter((x) => x.d <= 7).sort((a, b) => a.d - b.d);
  const now = pend.filter((x) => x.d <= 0);
  const week = pend.filter((x) => x.d > 0);
  return (
    <div className="space-y-5">
      <div aria-live="polite" className="rounded-2xl bg-accent p-5 text-accent-foreground shadow-soft">
        <h2 className="text-sm font-semibold uppercase tracking-wide">Ligar hoje</h2>
        <p className="font-display text-6xl leading-none">{now.length}</p>
        <p className="text-sm">{now.length === 1 ? "cliente precisa" : "clientes precisam"} repor · {week.length} na semana</p>
      </div>
      <Section title="🔥 Hoje e atrasadas" items={now} byId={byId} consultora={consultora} empty="Ninguém para hoje. 🎉" />
      <Section title="📅 Próximos 7 dias" items={week} byId={byId} consultora={consultora} empty="Nada previsto nesta semana." />
    </div>
  );
}

function Section({ title, items, byId, empty, consultora }: { title: string; items: { o: Order; d: number }[]; byId: Record<string, Client>; empty: string; consultora: string }) {
  return (
    <section>
      <h2 className="mb-2 font-display text-xl">{title}</h2>
      {items.length === 0 ? <p className="text-sm text-muted-foreground">{empty}</p> : (
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">{items.map(({ o, d }) => <ContactCard key={o.id} o={o} c={byId[o.clientId]!} d={d} consultora={consultora} />)}</ul>
      )}
    </section>
  );
}

function ContactCard({ o, c, d, consultora }: { o: Order; c: Client; d: number; consultora: string }) {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState(() => whatsappMessage(c, o, consultora));
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const ai = async () => {
    setOpen(true); setLoading(true); setErr("");
    try {
      const r = await generateAi({ data: { name: c.name, product: o.product, days: diffDays(today(), o.date), notes: c.notes } });
      setMsg(r.text);
    } catch (e) { setErr(e instanceof Error ? e.message : "Não foi possível gerar a mensagem"); }
    finally { setLoading(false); }
  };
  const label = d < 0 ? `${-d} dia(s) atrasada` : d === 0 ? "Hoje" : `em ${d} dia(s)`;
  return (
    <li className="rounded-2xl border bg-card p-4 shadow-soft">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold">{c.name}</h3>
          <p className="text-sm text-muted-foreground">{o.product}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${d < 0 ? "bg-destructive text-destructive-foreground" : d === 0 ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground"}`}>{label}</span>
      </div>
      {open && <button type="button" onClick={ai} disabled={loading} aria-busy={loading} className="btn-outline mt-3 w-full">{loading ? "✨ Escrevendo..." : "✨ Gerar mensagem com IA"}</button>}
      {err && <p role="alert" className="mt-2 text-sm text-destructive">{err}</p>}
      {open && <textarea aria-label={`Mensagem para ${c.name}`} value={msg} onChange={(e) => setMsg(e.target.value)} rows={5} className="mt-3 w-full rounded-xl border bg-background p-3 text-sm" />}
      <div className="mt-3 grid grid-cols-3 gap-2">
        <a href={`tel:${c.phone}`} className="btn-outline" aria-label={`Ligar para ${c.name}`}><span aria-hidden="true">📞</span>&nbsp;Ligar</a>
        {open ? <a href={waLink(c.phone, msg)} target="_blank" rel="noreferrer" className="btn-primary" aria-label={`Enviar mensagem no WhatsApp para ${c.name} (abre em nova janela)`}>Enviar</a>
          : <button type="button" onClick={() => setOpen(true)} className="btn-primary" aria-label={`Escrever mensagem de WhatsApp para ${c.name}`}><span aria-hidden="true">💬</span>&nbsp;Zap</button>}
        <button type="button" onClick={() => actions.toggleContacted(o.id).catch(fail)} className="btn-outline" aria-label={`Marcar ${c.name} como contatada`}><span aria-hidden="true">✓</span>&nbsp;Feito</button>
      </div>
    </li>
  );
}

function Clients({ clients, orders }: { clients: Client[]; orders: Order[] }) {
  const [q, setQ] = useState(""); const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [notes, setNotes] = useState("");
  const [show, setShow] = useState(false);
  const list = clients.filter((c) => c.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div className="space-y-4">
      <button type="button" aria-expanded={show} onClick={() => setShow(!show)} className="btn-primary w-full">{show ? "Fechar" : "+ Nova cliente"}</button>
      {show && (
        <form aria-label="Nova cliente" className="space-y-2 rounded-2xl border bg-card p-4" onSubmit={(e) => { e.preventDefault(); if (!name || !phone) return; actions.addClient({ name, phone, notes }).catch(fail); setName(""); setPhone(""); setNotes(""); setShow(false); }}>
          <label className="block text-sm font-semibold">Nome<input className="field" required autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className="block text-sm font-semibold">WhatsApp com DDD<input className="field" required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
          <label className="block text-sm font-semibold">Observações (opcional)<input className="field" value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
          <button className="btn-primary w-full">Salvar</button>
        </form>
      )}
      <input className="field" type="search" aria-label="Buscar cliente" placeholder="Buscar cliente" value={q} onChange={(e) => setQ(e.target.value)} />
      <p className="text-sm text-muted-foreground" aria-live="polite">{list.length} de {clients.length} clientes</p>
      <ul className="grid gap-2 md:grid-cols-2">{list.map((c) => (
        <li key={c.id} className="flex items-center justify-between rounded-2xl border bg-card p-4">
          <div className="min-w-0"><p className="font-bold">{c.name}</p><p className="text-sm text-muted-foreground">{c.phone} · {orders.filter((o) => o.clientId === c.id).length} pedidos</p></div>
          <button onClick={() => confirm(`Excluir ${c.name}?`) && actions.removeClient(c.id).catch(fail)} type="button" aria-label={`Excluir ${c.name}`} className="min-h-11 shrink-0 px-2 text-sm font-semibold text-destructive">Excluir</button>
        </li>))}</ul>
    </div>
  );
}

function Orders({ clients, orders, byId }: { clients: Client[]; orders: Order[]; byId: Record<string, Client> }) {
  const [clientId, setClientId] = useState(""); const [product, setProduct] = useState(""); const [date, setDate] = useState(today());
  const [days, setDays] = useState(30); const [value, setValue] = useState("");
  const list = [...orders].filter((o) => byId[o.clientId]).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <div className="space-y-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6 lg:space-y-0">
      <form className="space-y-2 rounded-2xl border bg-card p-4" onSubmit={(e) => { e.preventDefault(); if (!clientId || !product) return; actions.addOrder({ clientId, product, date, days, value: Number(value.replace(",", ".")) || 0 }).catch(fail); setProduct(""); setValue(""); }}>
        <h2 className="font-display text-xl">Novo pedido</h2>
        <label className="block text-sm font-semibold">Cliente<select className="field" required value={clientId} onChange={(e) => setClientId(e.target.value)}>
          <option value="">Escolha a cliente</option>
          {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select></label>
        <label className="block text-sm font-semibold">Produto<input className="field" required value={product} onChange={(e) => setProduct(e.target.value)} /></label>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-sm font-semibold">Data<input type="date" className="field" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label className="text-sm font-semibold">Valor (R$)<input className="field" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} /></label>
        </div>
        <p id="dur-label" className="text-sm font-semibold">Dura quantos dias?</p>
        <div role="group" aria-labelledby="dur-label" className="flex gap-2">{[15, 30, 45, 60, 90].map((n) => (
          <button type="button" key={n} aria-pressed={days === n} onClick={() => setDays(n)} className={`min-h-11 flex-1 rounded-xl border py-2 text-sm font-bold ${days === n ? "bg-primary text-primary-foreground" : "bg-background"}`}>{n}</button>))}</div>
        <p className="text-sm" aria-live="polite">Lembrete em <b>{fmt(addDaysSafe(date, days))}</b></p>
        <button className="btn-primary w-full">Registrar pedido</button>
      </form>
      <ul className="space-y-2" aria-label="Pedidos registrados">{list.map((o) => (
        <li key={o.id} className="rounded-2xl border bg-card p-4">
          <div className="flex justify-between"><p className="font-bold">{byId[o.clientId]!.name}</p><p className="font-semibold">{brl(o.value)}</p></div>
          <p className="text-sm text-muted-foreground">{o.product} · {fmt(o.date)} → repor {fmt(reminderDate(o))}{o.contacted ? " · ✓ contatada" : ""}</p>
          <button type="button" onClick={() => actions.removeOrder(o.id).catch(fail)} aria-label={`Excluir pedido ${o.product} de ${byId[o.clientId]!.name}`} className="mt-1 min-h-11 text-sm font-semibold text-destructive">Excluir</button>
        </li>))}</ul>
    </div>
  );
}
const addDaysSafe = (d: string, n: number) => reminderDate({ date: d || today(), days: n } as Order);

function ProfileTab({ profile }: { profile: Profile }) {
  const [name, setName] = useState(profile.name); const [phone, setPhone] = useState(profile.phone);
  const navigate = useNavigate(); const qc = useQueryClient();
  const check = viaLovable(useServerFn(isAdmin), "isAdmin"); const role = useQuery({ queryKey: ["is-admin"], queryFn: () => check() });
  const out = async () => { await qc.cancelQueries(); qc.clear(); resetStore(); await supabase.auth.signOut(); navigate({ to: "/auth", replace: true }); };
  return (
    <div className="space-y-4">
      <form className="space-y-2 rounded-2xl border bg-card p-4" onSubmit={(e) => { e.preventDefault(); actions.saveProfile({ name, phone }).then(() => toast.success("Perfil salvo")).catch(fail); }}>
        <h2 className="font-display text-xl">Meu perfil</h2>
        <label className="block text-sm font-semibold">Seu nome<input className="field" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="block text-sm font-semibold">Seu WhatsApp com DDD<input className="field" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
        <button className="btn-primary w-full">Salvar perfil</button>
      </form>
      {role.data?.admin && <Link to="/admin" className="btn-primary w-full">Administração</Link>}
      <button type="button" onClick={out} className="btn-outline w-full">Sair da conta</button>
    </div>
  );
}
