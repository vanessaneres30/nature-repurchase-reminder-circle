import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Naturê — Painel das consultoras" },
      { name: "description", content: "Clientes, pedidos e lembretes de recompra para consultoras Naturê, cada uma com sua conta." },
      { property: "og:title", content: "Naturê — Painel das consultoras" },
      { property: "og:description", content: "Saiba em 10 segundos para quem ligar hoje." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Home,
});

function Home() {
  const navigate = useNavigate();
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { if (data.session) navigate({ to: "/painel", replace: true }); });
  }, [navigate]);
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-hero px-6 text-center text-primary-foreground">
      <h1 className="font-display text-5xl">Naturê</h1>
      <p className="mt-3 max-w-xs ">Suas clientes, seus pedidos e para quem ligar hoje — tudo no seu painel de consultora. <span aria-hidden="true">🌿</span></p>
      <Link to="/auth" className="btn-outline mt-8 w-full max-w-xs">Entrar ou criar conta</Link>
      <footer className="mt-auto pt-10 text-xs">© 2026 Vanessa Neres de Souza · Naturê</footer>
    </main>
  );
}
