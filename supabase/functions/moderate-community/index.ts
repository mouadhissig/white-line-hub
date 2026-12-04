import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { AdminBody, validAdminKey } from "./validation.ts";

// Admin moderation for the Student Space, protected by SURVEY_ADMIN_KEY.
const hits = new Map<string, { count: number; reset: number }>();
function rateLimited(ip: string) {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || h.reset < now) { hits.set(ip, { count: 1, reset: now + 60_000 }); return false; }
  h.count++;
  return h.count > 30;
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  if (rateLimited(ip)) return json({ error: "Trop de requêtes, réessayez dans une minute." }, 429);

  try {
    let input: unknown;
    try { input = await req.json(); } catch { return json({ error: "Données invalides." }, 400); }
    const parsed = AdminBody.safeParse(input);
    if (!parsed.success) return json({ error: "Données invalides.", details: parsed.error.flatten() }, 400);
    const body = parsed.data;

    const expected = Deno.env.get("SURVEY_ADMIN_KEY");
    if (!validAdminKey(body.adminKey, expected)) return json({ error: "Mot de passe incorrect." }, 403);

    const url = Deno.env.get("SUPABASE_URL");
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !key) return json({ error: "Service temporairement indisponible." }, 503);
    const db = createClient(url, key);

    if (body.action === "list_pending" || body.action === "list_stories") {
      let query = db.from("chronicles").select("id, content, category, likes, status, created_at")
        .order("created_at", { ascending: false }).limit(100);
      if (body.action === "list_pending") query = query.eq("status", "pending");
      const { data, error } = await query;
      if (error) throw error;
      return json({ items: data });
    }
    if (body.action === "delete_story") {
      const { data, error } = await db.from("chronicles").delete().eq("id", body.id).select("id").maybeSingle();
      if (error) throw error;
      if (!data) return json({ error: "Cette histoire n’existe plus. Actualise la liste." }, 404);
      return json({ success: true });
    }
    if (body.action === "moderate") {
      const { data, error } = await db.from("chronicles").update({ status: body.decision }).eq("id", body.id).eq("status", "pending").select("id").maybeSingle();
      if (error) throw error;
      if (!data) return json({ error: "Cette histoire a déjà été traitée. Actualise la liste." }, 409);
      return json({ success: true });
    }
    const { error } = await db.from("clinical_cases").insert({
      title: body.title, scenario: body.scenario, vitals: body.vitals || null,
      options: body.options, correct_index: body.correctIndex,
      explanation: body.explanation, reveal_at: body.revealAt,
    });
    if (error) throw error;
    return json({ success: true });
  } catch (err) {
    console.error("moderate-community error:", err);
    return json({ error: "Erreur serveur." }, 500);
  }
});
