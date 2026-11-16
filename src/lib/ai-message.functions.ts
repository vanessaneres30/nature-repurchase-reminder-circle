import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type Input = { name: string; product: string; days: number; notes?: string | undefined; history?: string[] | undefined };

export const generateWhatsappMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: Input) => {
    if (!d || typeof d.name !== "string" || typeof d.product !== "string") throw new Error("Dados inválidos");
    return {
      name: d.name.slice(0, 80), product: d.product.slice(0, 120), days: Number(d.days) || 0,
      notes: (d.notes ?? "").slice(0, 300), history: (d.history ?? []).slice(0, 10).map((h) => String(h).slice(0, 120)),
    };
  })
  .handler(async ({ data }) => {
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) throw new Error("IA não configurada");
    const { createOpenAI } = await import("@ai-sdk/openai");
    const { streamText } = await import("ai");
    const openai = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey: key,
      headers: { "Lovable-API-Key": key, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    });
    const result = streamText({
      model: openai.responses("openai/gpt-6-astra"),
      system: "Você é uma consultora de cosméticos naturais da marca Naturê escrevendo no WhatsApp para uma cliente. Escreva em português do Brasil, tom carinhoso e próximo, curto (até 4 frases), com 1 ou 2 emojis. Ofereça repor o produto. Responda só com a mensagem.",
      prompt: `Cliente: ${data.name}\nProduto comprado: ${data.product}, há ${data.days} dias (deve estar acabando)\nObservações: ${data.notes || "nenhuma"}\nOutros produtos que já comprou: ${data.history.join(", ") || "nenhum"}`,
      providerOptions: { openai: { forceReasoning: true, reasoningEffort: "low", store: false } },
    });
    const text = (await result.text).trim();
    if (!text) throw new Error("A IA não retornou mensagem");
    return { text };
  });
