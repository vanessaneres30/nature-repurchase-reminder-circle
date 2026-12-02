import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { parseAi, runAi, type AiInput } from "./actions.server";

export const generateWhatsappMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: AiInput) => parseAi(d))
  .handler(async ({ data }) => runAi(data));
