import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar — Naturê" },
      { name: "description", content: "Entre no seu painel de consultora Naturê." },
      { property: "og:title", content: "Entrar — Naturê" },
      { property: "og:description", content: "Acesse suas clientes e lembretes de recompra." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const G = () => (
  <svg aria-hidden="true" width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
);

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [pass, setPass] = useState("");
  const [msg, setMsg] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { if (data.session) navigate({ to: "/painel", replace: true }); });
    const { data } = supabase.auth.onAuthStateChange((e, s) => { if (e === "SIGNED_IN" && s) navigate({ to: "/painel", replace: true }); });
    return () => data.subscription.unsubscribe();
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setMsg(""); setBusy(true);
    try {
      if (mode === "up") {
        const { data, error } = await supabase.auth.signUp({ email, password: pass, options: { emailRedirectTo: window.location.origin, data: { name } } });
        if (error) throw error;
        if (!data.session) setMsg("Conta criada! Confira seu e-mail para confirmar a conta e, depois, entre.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
        if (error) throw new Error(error.message.includes("Invalid") ? "E-mail ou senha incorretos" : error.message);
      }
    } catch (e) { setErr(e instanceof Error ? e.message : "Erro"); } finally { setBusy(false); }
  };

  const google = async () => {
    setErr("");
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (r.error) setErr("Não foi possível entrar com o Google");
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-5 py-10">
      <h1 className="text-center font-display text-4xl text-primary">Naturê</h1>
      <p className="mb-6 text-center text-sm text-muted-foreground">{mode === "in" ? "Entre no seu painel de consultora" : "Crie sua conta de consultora"}</p>
      <button type="button" onClick={google} className="flex w-full items-center justify-center gap-[10px] rounded-xl border border-[#747775] bg-[#FFFFFF] px-3 py-3 text-sm font-medium text-[#1F1F1F]">
        <G />{mode === "in" ? "Entrar com o Google" : "Continuar com o Google"}
      </button>
      <p className="my-4 text-center text-xs text-muted-foreground">ou com e-mail</p>
      <form onSubmit={submit} className="space-y-2">
        {mode === "up" && <label className="block text-sm font-semibold">Seu nome<input className="field" autoComplete="name" placeholder="Seu nome" value={name} onChange={(e) => setName(e.target.value)} required /></label>}
        <label className="block text-sm font-semibold">E-mail<input className="field" type="email" autoComplete="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label className="block text-sm font-semibold">Senha<input className="field" type="password" autoComplete={mode === "in" ? "current-password" : "new-password"} placeholder="Senha (mín. 6)" minLength={6} value={pass} onChange={(e) => setPass(e.target.value)} required /></label>
        {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
        {msg && <p role="status" className="text-sm text-primary">{msg}</p>}
        <button disabled={busy} aria-busy={busy} className="btn-primary w-full">{busy ? "Aguarde..." : mode === "in" ? "Entrar" : "Criar conta"}</button>
      </form>
      <button onClick={() => { setMode(mode === "in" ? "up" : "in"); setErr(""); setMsg(""); }} type="button" className="mt-4 min-h-11 text-sm font-semibold text-primary">
        {mode === "in" ? "Ainda não tem conta? Criar conta" : "Já tem conta? Entrar"}
      </button>
      <footer className="mt-auto pt-10 text-center text-xs text-muted-foreground">© 2026 Vanessa Neres de Souza · Naturê</footer>
    </main>
  );
}
