import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";

// Admin moderation for the Student Space, protected by SURVEY_ADMIN_KEY.
const hits = new Map<string, { count: number; reset: number }>();
function rateLimited(ip: string) {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || h.reset < now) { hits.set(ip, { count: 1, reset: now + 60_000 }); return false; }
  h.count++;
  return h.count > 30;
}

const clean = (s: string) => s.replace(/[<>]/g, "").trim();

const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("list_pending"), adminKey: z.string() }),
  z.object({ action: z.literal("moderate"), adminKey: z.string(), id: z.string().uuid(), decision: z.enum(["approved", "rejected"]) }),
  z.object({
    action: z.literal("create_case"), adminKey: z.string(),
    title: z.string().min(3).max(150), scenario: z.string().min(10).max(2000), vitals: z.string().max(300).optional(),
    options: z.array(z.string().min(1).max(200)).length(4), correctIndex: z.number().int().min(0).max(3),
    explanation: z.string().min(10).max(3000), revealAt: z.string().datetime(),
  }),
]);

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  if (rateLimited(ip)) return json({ error: "Trop de requêtes, réessayez dans une minute." }, 429);

  try {
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return json({ error: "Données invalides.", details: parsed.error.flatten() }, 400);
    const body = parsed.data;

    const expected = Deno.env.get("SURVEY_ADMIN_KEY");
    if (!expected || body.adminKey !== expected) return json({ error: "Mot de passe incorrect." }, 403);

    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    if (body.action === "list_pending") {
      const { data, error } = await db.from("chronicles").select("id, content, category, created_at")
        .eq("status", "pending").order("created_at", { ascending: true }).limit(100);
      if (error) throw error;
      return json({ items: data });
    }
    if (body.action === "moderate") {
      const { error } = await db.from("chronicles").update({ status: body.decision }).eq("id", body.id);
      if (error) throw error;
      return json({ success: true });
    }
    const { error } = await db.from("clinical_cases").insert({
      title: clean(body.title), scenario: clean(body.scenario), vitals: body.vitals ? clean(body.vitals) : null,
      options: body.options.map(clean), correct_index: body.correctIndex,
      explanation: clean(body.explanation), reveal_at: body.revealAt,
    });
    if (error) throw error;
    return json({ success: true });
  } catch (err) {
    console.error("moderate-community error:", err);
    return json({ error: "Erreur serveur." }, 500);
  }
});
