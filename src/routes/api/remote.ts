// Lets the Vercel copy of the app use AI and admin actions that only run on the Lovable deployment.
import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import {
  checkAdmin, parseAi, parseClientFor, parseConsultora, runAddClientFor, runAi, runCreateConsultora, runListConsultoras,
} from "@/lib/actions.server";

const ALLOWED = /^https:\/\/([a-z0-9-]+\.)*vercel\.app$|^https:\/\/([a-z0-9-]+\.)*lovable\.app$|^http:\/\/localhost(:\d+)?$/;
const cors = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && ALLOWED.test(origin) ? origin : "null",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, content-type",
  "Access-Control-Max-Age": "86400",
  Vary: "Origin",
  "Cache-Control": "no-store",
});

export const Route = createFileRoute("/api/remote")({
  server: {
    handlers: {
      OPTIONS: async ({ request }) => new Response(null, { status: 204, headers: cors(request.headers.get("origin")) }),
      POST: async ({ request }) => {
        const headers = cors(request.headers.get("origin"));
        const reply = (body: unknown, status = 200) => Response.json(body, { status, headers });
        const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
        if (!token) return reply({ error: "Entre na sua conta" }, 401);
        const url = process.env["SUPABASE_URL"]!, key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
        const db = createClient<Database>(url, key, {
          global: { headers: { Authorization: `Bearer ${token}` } },
          auth: { persistSession: false, autoRefreshToken: false },
        });
        const { data: u, error: ue } = await db.auth.getUser(token);
        if (ue || !u.user) return reply({ error: "Sessão expirada, entre de novo" }, 401);
        const uid = u.user.id;
        let body: { action?: string; data?: unknown };
        try { body = await request.json(); } catch { return reply({ error: "Pedido inválido" }, 400); }
        try {
          switch (body.action) {
            case "ai": return reply(await runAi(parseAi(body.data as never)));
            case "isAdmin": return reply({ admin: await checkAdmin(db, uid) });
            case "listConsultoras": return reply(await runListConsultoras(db, uid));
            case "createConsultora": return reply(await runCreateConsultora(db, uid, parseConsultora(body.data as never)));
            case "addClientFor": return reply(await runAddClientFor(db, uid, parseClientFor(body.data as never)));
            default: return reply({ error: "Ação desconhecida" }, 400);
          }
        } catch (e) {
          const msg = e instanceof Error ? e.message : "Erro";
          return reply({ error: msg }, msg.startsWith("Acesso") ? 403 : 400);
        }
      },
    },
  },
});
