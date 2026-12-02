import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { addClientFor, createConsultora, isAdmin, listConsultoras } from "@/lib/admin.functions";
import { viaLovable } from "@/lib/remote";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [
    { title: "Naturê — Administração" },
    { name: "description", content: "Administração de consultoras e clientes da Naturê." },
    { property: "og:title", content: "Naturê — Administração" },
    { property: "og:description", content: "Área administrativa de consultoras e clientes da Naturê." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: Admin,
});

const fail = (e: unknown) => toast.error(e instanceof Error ? e.message : "Algo deu errado");

function Admin() {
  const check = viaLovable(useServerFn(isAdmin), "isAdmin"); const list = viaLovable(useServerFn(listConsultoras), "listConsultoras");
  const role = useQuery({ queryKey: ["is-admin"], queryFn: () => check() });
  const cons = useQuery({ queryKey: ["consultoras"], queryFn: () => list(), enabled: !!role.data?.admin });
  return (
    <div className="mx-auto min-h-dvh max-w-md bg-background pb-10 md:max-w-3xl">
      <header className="bg-hero px-5 pb-6 pt-8 text-primary-foreground md:px-8">
        <h1 className="font-display text-3xl">Administração</h1>
        <Link to="/painel" className="text-sm underline">← Voltar ao painel</Link>
      </header>
      <main className="space-y-5 px-4 py-4 md:px-8">
        {role.isPending ? <p role="status">Carregando…</p> : !role.data?.admin ? <p role="alert">Esta área é só para administradoras.</p> : (
          <>
            <NewConsultora />
            <NewClient consultoras={cons.data ?? []} />
            <section>
              <h2 className="mb-2 font-display text-xl">Consultoras</h2>
              {cons.isPending ? <p role="status">Carregando…</p> : cons.error ? <p role="alert" className="text-destructive">{cons.error.message}</p> : (
                <ul className="grid gap-2 md:grid-cols-2">{cons.data!.map((c) => (
                  <li key={c.id} className="rounded-2xl border bg-card p-4">
                    <p className="font-bold">{c.name || "(sem nome)"}</p>
                    <p className="break-all text-sm text-muted-foreground">{c.email}{c.phone ? ` · ${c.phone}` : ""}</p>
                    <p className="text-sm">{c.clients} {c.clients === 1 ? "cliente" : "clientes"}</p>
                  </li>))}</ul>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

function NewConsultora() {
  const qc = useQueryClient(); const create = viaLovable(useServerFn(createConsultora), "createConsultora");
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "" });
  const m = useMutation({ mutationFn: create, onSuccess: () => { toast.success("Consultora cadastrada"); setF({ name: "", email: "", phone: "", password: "" }); qc.invalidateQueries({ queryKey: ["consultoras"] }); }, onError: fail });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  return (
    <form aria-label="Nova consultora" className="space-y-2 rounded-2xl border bg-card p-4" onSubmit={(e) => { e.preventDefault(); m.mutate({ data: f }); }}>
      <h2 className="font-display text-xl">Nova consultora</h2>
      <label className="block text-sm font-semibold">Nome<input className="field" required value={f.name} onChange={set("name")} /></label>
      <label className="block text-sm font-semibold">E-mail<input className="field" required type="email" autoComplete="off" value={f.email} onChange={set("email")} /></label>
      <label className="block text-sm font-semibold">WhatsApp com DDD<input className="field" type="tel" value={f.phone} onChange={set("phone")} /></label>
      <label className="block text-sm font-semibold">Senha inicial (mín. 8)<input className="field" required minLength={8} type="text" autoComplete="new-password" value={f.password} onChange={set("password")} /></label>
      <p className="text-xs text-muted-foreground">Passe o e-mail e a senha para a consultora entrar.</p>
      <button className="btn-primary w-full" disabled={m.isPending} aria-busy={m.isPending}>{m.isPending ? "Salvando…" : "Cadastrar consultora"}</button>
    </form>
  );
}

function NewClient({ consultoras }: { consultoras: { id: string; name: string; email: string }[] }) {
  const qc = useQueryClient(); const add = viaLovable(useServerFn(addClientFor), "addClientFor");
  const [f, setF] = useState({ userId: "", name: "", phone: "", notes: "" });
  const m = useMutation({ mutationFn: add, onSuccess: () => { toast.success("Cliente cadastrada"); setF({ ...f, name: "", phone: "", notes: "" }); qc.invalidateQueries({ queryKey: ["consultoras"] }); }, onError: fail });
  return (
    <form aria-label="Nova cliente para consultora" className="space-y-2 rounded-2xl border bg-card p-4" onSubmit={(e) => { e.preventDefault(); m.mutate({ data: f }); }}>
      <h2 className="font-display text-xl">Nova cliente</h2>
      <label className="block text-sm font-semibold">Consultora<select className="field" required value={f.userId} onChange={(e) => setF({ ...f, userId: e.target.value })}>
        <option value="">Escolha a consultora</option>
        {consultoras.map((c) => <option key={c.id} value={c.id}>{c.name || c.email}</option>)}
      </select></label>
      <label className="block text-sm font-semibold">Nome da cliente<input className="field" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      <label className="block text-sm font-semibold">WhatsApp com DDD<input className="field" required type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
      <label className="block text-sm font-semibold">Observações (opcional)<input className="field" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></label>
      <button className="btn-primary w-full" disabled={m.isPending} aria-busy={m.isPending}>{m.isPending ? "Salvando…" : "Cadastrar cliente"}</button>
    </form>
  );
}
