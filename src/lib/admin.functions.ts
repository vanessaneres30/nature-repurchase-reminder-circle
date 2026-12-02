import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  checkAdmin, parseClientFor, parseConsultora, runAddClientFor, runCreateConsultora, runListConsultoras,
  type ClientForInput, type ConsultoraInput,
} from "./actions.server";

export const isAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => ({ admin: await checkAdmin(context.supabase, context.userId) }));

export const listConsultoras = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => runListConsultoras(context.supabase, context.userId));

export const createConsultora = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: ConsultoraInput) => parseConsultora(d))
  .handler(async ({ data, context }) => runCreateConsultora(context.supabase, context.userId, data));

export const addClientFor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: ClientForInput) => parseClientFor(d))
  .handler(async ({ data, context }) => runAddClientFor(context.supabase, context.userId, data));
