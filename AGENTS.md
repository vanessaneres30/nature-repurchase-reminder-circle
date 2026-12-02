<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- AI calls live in src/lib/*.functions.ts (createServerFn); src/server/ is import-protected from client code.
- Consultant data (clients, orders, profiles) lives in Lovable Cloud tables scoped per user by RLS on user_id; src/lib/store.ts is the only data access layer — keeps each consultant's data private.
- Product selections live in a separate catalog; batch order inserts retain one row per product, and client reports sum stored prices in cents — preserves individual reminders and historical totals when catalog prices change.
- The signed-in app lives under src/routes/_authenticated/ (panel at /painel); /auth is the public sign-in page — the gate is client-only because the session is in browser storage.
- External builds target Nitro's Vercel preset on Node.js 22 without SPA rewrites or an output-directory override; Lovable retains its managed target so both hosting paths remain compatible.
- Admin features check public.has_role(uid,'admin') in server functions (src/lib/admin.functions.ts) before using the service-role client — roles live in user_roles, never on profiles.
- On *.vercel.app the client sends AI/admin actions to the Lovable deployment's /api/remote (src/lib/remote.ts) with the user's bearer token; shared logic lives in src/lib/actions.server.ts — Vercel lacks the AI and service-role keys.
