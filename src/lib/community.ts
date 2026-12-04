import { supabase } from "@/integrations/supabase/client";
import { getDeviceId } from "@/lib/deviceId";

export const CATEGORIES = {
  PremiereGarde: "Première garde",
  FousRires: "Fous rires",
  ConseilsDeStage: "Conseils de stage",
  MomentTouchant: "Moment touchant",
} as const;
export type Category = keyof typeof CATEGORIES;
export interface ClinicalCase {
  id: string; title: string; scenario: string; vitals: string | null;
  options: string[]; reveal_at: string; revealed: boolean;
  correct_index: number | null; explanation: string | null;
  counts: { option: number; total: number }[]; my_vote: number | null;
}
export interface Chronicle {
  id: string; content: string; category: string; likes: number;
  created_at: string; liked?: boolean; status?: "pending" | "approved" | "rejected";
}
export function checkResult(data: unknown) {
  if (data && typeof data === "object" && "error" in data && typeof data.error === "string") {
    throw new Error(data.error);
  }
}
export async function loadCase(): Promise<ClinicalCase | null> {
  const { data, error } = await supabase.rpc("get_active_case", { p_device_id: getDeviceId() });
  if (error) throw new Error("Le cas n'a pas pu être chargé.");
  return data as unknown as ClinicalCase | null;
}
export async function loadChronicles(): Promise<Chronicle[]> {
  const { data, error } = await supabase.rpc("get_chronicles", { p_device_id: getDeviceId() });
  if (error) throw new Error("Les histoires n'ont pas pu être chargées.");
  return data ?? [];
}
export async function adminAction(adminKey: string, body: Record<string, unknown>) {
  let response: Response;
  try { response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/moderate-community`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
    body: JSON.stringify({ ...body, adminKey }),
  }); } catch { throw new Error("Connexion impossible. Vérifie ta connexion puis réessaie."); }
  let data;
  try { data = await response.json(); } catch { throw new Error("Réponse du service indisponible. Veuillez réessayer."); }
  if (!response.ok) throw new Error(data.error ?? "Action impossible. Veuillez réessayer.");
  return data as { items?: Chronicle[]; success?: boolean };
}
