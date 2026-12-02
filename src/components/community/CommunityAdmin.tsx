import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, LockKeyhole, LogOut, Plus, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { adminAction, CATEGORIES, Category, Chronicle } from "@/lib/community";
import { toast } from "@/hooks/use-toast";

export default function CommunityAdmin() {
  const qc = useQueryClient();
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [pending, setPending] = useState<Chronicle[]>([]);
  const [title, setTitle] = useState("");
  const [scenario, setScenario] = useState("");
  const [vitals, setVitals] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correct, setCorrect] = useState("0");
  const [explanation, setExplanation] = useState("");
  const [reveal, setReveal] = useState("");
  const load = useMutation({
    mutationFn: () => adminAction(password, { action: "list_pending" }),
    onSuccess: data => { setPending(data.items ?? []); setUnlocked(true); },
  });
  const moderate = useMutation({
    mutationFn: ({ id, decision }: { id: string; decision: "approved" | "rejected" }) => adminAction(password, { action: "moderate", id, decision }),
    onSuccess: (_, vars) => { setPending(prev => prev.filter(s => s.id !== vars.id)); qc.invalidateQueries({ queryKey: ["community-chronicles"] }); },
    onError: err => toast({ title: "Erreur", description: err.message, variant: "destructive" }),
  });
  const create = useMutation({
    mutationFn: () => adminAction(password, { action: "create_case", title, scenario, vitals, options, correctIndex: Number(correct), explanation, revealAt: new Date(reveal).toISOString() }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["community-case"] }); setTitle(""); setScenario(""); setVitals(""); setOptions(["", "", "", ""]); setExplanation(""); setReveal(""); toast({ title: "Nouveau cas publié" }); },
  });
  return <section className="border-t-2 border-foreground pt-8 mb-12">
    <div className="flex items-center gap-3 mb-6"><ShieldCheck size={20} /><h2 className="font-display text-3xl">Administration de la communauté</h2></div>
    {!unlocked ? <form onSubmit={e => { e.preventDefault(); load.mutate(); }} className="max-w-md space-y-3">
      <Label htmlFor="community-password">Mot de passe admin du formulaire</Label>
      <div className="flex gap-2"><Input id="community-password" type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required /><Button type="submit" disabled={load.isPending || !password}><LockKeyhole />{load.isPending ? "…" : "Ouvrir"}</Button></div>
      {load.isError && <p role="alert" className="text-sm text-destructive">{load.error.message}</p>}
    </form> : <>
      <div className="flex flex-wrap justify-between gap-3 mb-6"><p className="text-muted-foreground">{pending.length} histoire{pending.length > 1 ? "s" : ""} en attente</p><div className="flex gap-2"><Button size="sm" variant="outline" disabled={load.isPending} onClick={() => load.mutate()}>Actualiser</Button><Button variant="ghost" size="sm" onClick={() => { setUnlocked(false); setPassword(""); setPending([]); }}><LogOut /> Fermer</Button></div></div>
      <p className="text-xs text-muted-foreground mb-5">Refuser tout récit contenant des noms, coordonnées ou détails permettant d’identifier un patient, un collègue ou un établissement.</p>
      <div className="space-y-5 mb-12">{pending.map(story => <article key={story.id} className="border border-border p-5 rounded-md">
        <p className="text-xs text-muted-foreground mb-3">{CATEGORIES[story.category as Category] ?? story.category}</p><p className="whitespace-pre-wrap break-words leading-relaxed">{story.content}</p>
        <div className="flex gap-3 mt-5"><Button size="sm" disabled={moderate.isPending} onClick={() => moderate.mutate({ id: story.id, decision: "approved" })}><Check /> Approuver</Button><Button size="sm" variant="outline" disabled={moderate.isPending} onClick={() => moderate.mutate({ id: story.id, decision: "rejected" })}><X /> Refuser</Button></div>
      </article>)}</div>
      <div className="border-t border-border pt-6"><h3 className="font-display text-3xl mb-2">Publier le prochain cas</h3><p className="text-xs text-muted-foreground mb-6">Scénario fictif uniquement. Faire relire la réponse et l’explication par un encadrant avant publication. Le nouveau cas remplace celui affiché.</p>
        <form className="space-y-4 max-w-2xl" onSubmit={e => { e.preventDefault(); create.mutate(); }}>
          <div className="space-y-2"><Label htmlFor="case-title">Titre</Label><Input id="case-title" value={title} onChange={e => setTitle(e.target.value)} minLength={3} maxLength={150} required /></div>
          <div className="space-y-2"><Label htmlFor="case-scenario">Scénario</Label><Textarea id="case-scenario" value={scenario} onChange={e => setScenario(e.target.value)} minLength={10} maxLength={2000} required rows={4} /></div>
          <div className="space-y-2"><Label htmlFor="case-vitals">Constantes (facultatif)</Label><Input id="case-vitals" value={vitals} onChange={e => setVitals(e.target.value)} maxLength={300} /></div>
          <div className="grid sm:grid-cols-2 gap-4">{options.map((v, i) => <div className="space-y-2" key={i}><Label htmlFor={`case-option-${i}`}>Choix {String.fromCharCode(65 + i)}</Label><Input id={`case-option-${i}`} value={v} onChange={e => setOptions(prev => prev.map((s, n) => n === i ? e.target.value : s))} required maxLength={200} /></div>)}</div>
          <div className="space-y-2"><Label htmlFor="case-correct">Bonne réponse</Label><Select value={correct} onValueChange={setCorrect}><SelectTrigger id="case-correct"><SelectValue /></SelectTrigger><SelectContent>{options.map((_, i) => <SelectItem key={i} value={String(i)}>Choix {String.fromCharCode(65 + i)}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-2"><Label htmlFor="case-explanation">Explication pédagogique</Label><Textarea id="case-explanation" value={explanation} onChange={e => setExplanation(e.target.value)} minLength={10} maxLength={3000} required rows={4} /></div>
          <div className="space-y-2"><Label htmlFor="case-reveal">Date et heure de révélation (heure locale)</Label><Input id="case-reveal" type="datetime-local" value={reveal} onChange={e => setReveal(e.target.value)} required /></div>
          {create.isError && <p role="alert" className="text-sm text-destructive">{create.error.message}</p>}
          <Button type="submit" disabled={create.isPending}><Plus />{create.isPending ? "Publication…" : "Publier le cas"}</Button>
        </form>
      </div>
    </>}
  </section>;
}
