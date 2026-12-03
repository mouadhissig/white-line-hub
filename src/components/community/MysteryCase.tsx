import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Activity, Check, Clock, LockKeyhole, RefreshCw, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { getDeviceId } from "@/lib/deviceId";
import { checkResult, loadCase } from "@/lib/community";

function Countdown({ date }: { date: string }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const seconds = Math.max(0, Math.floor((new Date(date).getTime() - now) / 1000));
  const days = Math.floor(seconds / 86400), hours = Math.floor(seconds % 86400 / 3600), minutes = Math.floor(seconds % 3600 / 60);
  return <span className="tabular-nums">{days}j {hours}h {minutes}m {seconds % 60}s</span>;
}
export default function MysteryCase() {
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ["community-case"], queryFn: loadCase, refetchInterval: 10000 });
  const [selected, setSelected] = useState<number | null>(null);
  const vote = useMutation({
    mutationFn: async () => {
      if (!query.data || selected === null) return;
      const { data, error } = await supabase.rpc("vote_case", { p_case_id: query.data.id, p_option: selected, p_device_id: getDeviceId() });
      if (error) throw new Error("Votre vote n'a pas pu être enregistré.");
      checkResult(data);
    }, onSuccess: () => qc.invalidateQueries({ queryKey: ["community-case"] }),
  });
  const c = query.data;
  if (query.isLoading) return <p role="status" className="py-16 text-muted-foreground">Ouverture du dossier…</p>;
  if (query.isError) return <div role="alert" className="py-12"><p className="mb-4">{query.error.message}</p><Button variant="outline" onClick={() => query.refetch()}><RefreshCw /> Réessayer</Button></div>;
  if (!c) return <div className="py-16 text-center"><Activity size={36} className="mx-auto mb-4" /><h2 className="font-display text-3xl">Le prochain dossier se prépare.</h2><p className="text-muted-foreground mt-3">Reviens bientôt pour le prochain défi.</p></div>;
  const voted = c.my_vote !== null;
  const total = c.counts.reduce((n, v) => n + Number(v.total), 0);
  return <div className="py-8">
    <div className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between mb-8">
      <div><p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Le dossier du moment</p><h2 className="font-display text-4xl sm:text-5xl">{c.title}</h2></div>
      <div className="flex items-center gap-3 text-sm border-l-2 border-foreground pl-4"><Clock size={18} /><div><p className="text-xs text-muted-foreground mb-1">{c.revealed ? "Les votes sont clos" : "Révélation dans"}</p>{c.revealed ? new Date(c.reveal_at).toLocaleDateString("fr-FR") : <Countdown date={c.reveal_at} />}</div></div>
    </div>
    <div className="grid lg:grid-cols-[1.1fr_1fr] gap-10">
      <div>
        <p className="leading-relaxed text-lg mb-6">{c.scenario}</p>
        {c.vitals && <div className="border-y border-border py-5 flex gap-4"><Activity className="shrink-0 mt-1" size={20} /><div><p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Constantes à l’admission</p><p className="leading-relaxed font-medium">{c.vitals}</p></div></div>}
        <div className="flex items-center gap-2 mt-6 text-sm text-muted-foreground"><Users size={16} /> {total} vote{total > 1 ? "s" : ""}</div>
        <p className="text-xs text-muted-foreground mt-6">Cas fictif à visée pédagogique. Ne remplace ni les protocoles locaux ni l’avis d’un professionnel.</p>
      </div>
      <div>
        <p className="font-medium mb-4">Quelle hypothèse privilégies-tu ?</p>
        <div className="space-y-3">
          {c.options.map((option, i) => {
            const count = Number(c.counts.find(v => v.option === i)?.total ?? 0);
            const pct = total ? Math.round(count / total * 100) : 0;
            const active = voted ? c.my_vote === i : selected === i;
            return <div key={i}>
              <Button variant="outline" disabled={voted || c.revealed || vote.isPending} onClick={() => setSelected(i)} aria-pressed={active}
                className={`w-full min-h-14 h-auto py-4 px-4 justify-start text-left whitespace-normal disabled:opacity-100 ${active ? "border-foreground border-2" : ""}`}>
                <span className="text-xs text-muted-foreground w-5 shrink-0">{String.fromCharCode(65 + i)}</span>
                <span className="flex-1">{option}</span>{active && <Check className="shrink-0" />}
                {(voted || c.revealed) && <span className="tabular-nums text-xs shrink-0">{pct}%</span>}
              </Button>
              {(voted || c.revealed) && <div role="progressbar" aria-label={`Votes pour ${option}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="h-1 bg-muted"><div className="h-full bg-foreground transition-all" style={{ width: `${pct}%` }} /></div>}
            </div>;
          })}
        </div>
        {!voted && !c.revealed && <Button className="mt-5 w-full" disabled={selected === null || vote.isPending} onClick={() => vote.mutate()}>{vote.isPending ? "Enregistrement…" : "Valider mon vote"}</Button>}
        {voted && <p role="status" className="text-sm mt-5 flex gap-2 items-center"><Check size={16} /> Ton vote est enregistré.</p>}
        {vote.isError && <p role="alert" className="text-sm text-destructive mt-4">{vote.error.message}</p>}
      </div>
    </div>
    {c.revealed ? <div className="mt-10 border-t-2 border-foreground pt-7"><p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">La réponse</p><h3 className="font-display text-3xl mb-4">{c.correct_index !== null ? c.options[c.correct_index] : ""}</h3><p className="leading-relaxed text-muted-foreground max-w-3xl">{c.explanation}</p></div> : <p className="mt-10 flex items-center gap-2 text-xs text-muted-foreground border-t border-border pt-5"><LockKeyhole size={14} /> Réponse et explication le {new Date(c.reveal_at).toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" })}.</p>}
  </div>;
}
