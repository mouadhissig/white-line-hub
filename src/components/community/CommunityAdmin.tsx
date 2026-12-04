import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, LockKeyhole, LogOut, Plus, RefreshCw, ShieldCheck, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { adminAction, CATEGORIES, Category, Chronicle } from "@/lib/community";
import { toast } from "@/hooks/use-toast";

const STATUSES = { pending: "En attente", approved: "Publiées", rejected: "Refusées" } as const;
export default function CommunityAdmin() {
  const qc = useQueryClient();
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [stories, setStories] = useState<Chronicle[]>([]);
  const [filter, setFilter] = useState<keyof typeof STATUSES>("pending");
  const [deleting, setDeleting] = useState<Chronicle | null>(null);
  const [title, setTitle] = useState("");
  const [scenario, setScenario] = useState("");
  const [vitals, setVitals] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correct, setCorrect] = useState("0");
  const [explanation, setExplanation] = useState("");
  const [reveal, setReveal] = useState("");
  const load = useMutation({
    mutationFn: () => adminAction(password, { action: "list_stories" }),
    onSuccess: data => { setStories(data.items ?? []); setUnlocked(true); },
  });
  const moderate = useMutation({
    mutationFn: ({ id, decision }: { id: string; decision: "approved" | "rejected" }) => adminAction(password, { action: "moderate", id, decision }),
    onSuccess: (_, vars) => { setStories(prev => prev.map(s => s.id === vars.id ? { ...s, status: vars.decision } : s)); qc.invalidateQueries({ queryKey: ["community-chronicles"] }); toast({ title: vars.decision === "approved" ? "Histoire publiée" : "Histoire refusée" }); },
    onError: err => toast({ title: "Erreur", description: err.message, variant: "destructive" }),
  });
  const remove = useMutation({
    mutationFn: (id: string) => adminAction(password, { action: "delete_story", id }),
    onSuccess: (_, id) => {
      setStories(prev => prev.filter(s => s.id !== id)); setDeleting(null);
      qc.setQueryData<Chronicle[]>(["community-chronicles"], prev => prev?.filter(s => s.id !== id));
      qc.invalidateQueries({ queryKey: ["community-chronicles"] });
      toast({ title: "Histoire supprimée" });
    },
  });
  const create = useMutation({
    mutationFn: () => {
      const date = new Date(reveal);
      if (!reveal || Number.isNaN(date.getTime())) throw new Error("Choisis une date de révélation valide.");
      return adminAction(password, { action: "create_case", title, scenario, vitals, options, correctIndex: Number(correct), explanation, revealAt: date.toISOString() });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["community-case"] }); setTitle(""); setScenario(""); setVitals(""); setOptions(["", "", "", ""]); setCorrect("0"); setExplanation(""); setReveal(""); toast({ title: "Nouveau cas publié" }); },
  });
  const busy = load.isPending || moderate.isPending || remove.isPending || create.isPending;
  const visible = stories.filter(s => (s.status ?? "pending") === filter);
  function lock() { setUnlocked(false); setPassword(""); setStories([]); setDeleting(null); load.reset(); }
  return <section className="border-t-2 border-foreground pt-8 mb-12">
    <div className="flex items-center gap-3 mb-6"><ShieldCheck size={20} /><h2 className="font-display text-3xl">Administration de la communauté</h2></div>
    {!unlocked ? <form onSubmit={e => { e.preventDefault(); load.mutate(); }} className="max-w-md space-y-3">
      <Label htmlFor="community-password">Mot de passe admin du formulaire</Label>
      <div className="flex gap-2"><Input id="community-password" type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required /><Button type="submit" disabled={load.isPending || !password}><LockKeyhole />{load.isPending ? "…" : "Ouvrir"}</Button></div>
      {load.isError && <p role="alert" className="text-sm text-destructive">{load.error.message}</p>}
    </form> : <>
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div className="flex flex-wrap gap-2">{Object.entries(STATUSES).map(([key, label]) => <Button key={key} size="sm" variant={filter === key ? "default" : "outline"} onClick={() => setFilter(key as keyof typeof STATUSES)} aria-pressed={filter === key}>{label} · {stories.filter(s => (s.status ?? "pending") === key).length}</Button>)}</div>
        <div className="flex gap-2"><Button size="sm" variant="outline" disabled={busy} onClick={() => load.mutate()} aria-label="Actualiser les histoires" title="Actualiser"><RefreshCw className={load.isPending ? "animate-spin" : ""} /></Button><Button variant="ghost" size="sm" disabled={busy} onClick={lock}><LogOut /> Fermer</Button></div>
      </div>
      {load.isError && <p role="alert" className="text-sm text-destructive mb-5">{load.error.message}</p>}
      <p className="text-xs text-muted-foreground mb-5">Refuser tout récit contenant des noms, coordonnées ou détails permettant d’identifier un patient, un collègue ou un établissement.</p>
      <div className="space-y-5 mb-12">
        {visible.length === 0 && <p className="text-muted-foreground py-6 border-y border-border">Aucune histoire {filter === "pending" ? "en attente" : filter === "approved" ? "publiée" : "refusée"}.</p>}
        {visible.map(story => <article key={story.id} className="border border-border p-5 rounded-md min-w-0">
          <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground mb-3"><span>{CATEGORIES[story.category as Category] ?? story.category}</span><span>{new Date(story.created_at).toLocaleDateString("fr-FR")}</span></div>
          <p dir="auto" className="whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-start leading-relaxed">{story.content}</p>
          <div className="flex flex-wrap gap-3 mt-5">
            {filter === "pending" && <><Button size="sm" disabled={busy} onClick={() => moderate.mutate({ id: story.id, decision: "approved" })}><Check /> Approuver</Button><Button size="sm" variant="outline" disabled={busy} onClick={() => moderate.mutate({ id: story.id, decision: "rejected" })}><X /> Refuser</Button></>}
            <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive sm:ml-auto" disabled={busy} onClick={() => { remove.reset(); setDeleting(story); }}><Trash2 /> Supprimer</Button>
          </div>
        </article>)}
      </div>
      <div className="border-t border-border pt-6"><h3 className="font-display text-3xl mb-2">Publier le prochain cas</h3><p className="text-xs text-muted-foreground mb-6">Scénario fictif uniquement. Faire relire la réponse et l’explication par un encadrant avant publication. Le nouveau cas remplace celui affiché.</p>
        <form className="space-y-4 max-w-2xl" onSubmit={e => { e.preventDefault(); create.mutate(); }}>
          <div className="space-y-2"><Label htmlFor="case-title">Titre</Label><Input id="case-title" dir="auto" value={title} onChange={e => setTitle(e.target.value)} minLength={3} maxLength={150} required /></div>
          <div className="space-y-2"><Label htmlFor="case-scenario">Scénario</Label><Textarea id="case-scenario" dir="auto" value={scenario} onChange={e => setScenario(e.target.value)} minLength={10} maxLength={2000} required rows={4} /></div>
          <div className="space-y-2"><Label htmlFor="case-vitals">Constantes (facultatif)</Label><Input id="case-vitals" dir="auto" value={vitals} onChange={e => setVitals(e.target.value)} maxLength={300} /></div>
          <div className="grid sm:grid-cols-2 gap-4">{options.map((v, i) => <div className="space-y-2" key={i}><Label htmlFor={`case-option-${i}`}>Choix {String.fromCharCode(65 + i)}</Label><Input id={`case-option-${i}`} dir="auto" value={v} onChange={e => setOptions(prev => prev.map((s, n) => n === i ? e.target.value : s))} required maxLength={200} /></div>)}</div>
          <div className="space-y-2"><Label htmlFor="case-correct">Bonne réponse</Label><Select value={correct} onValueChange={setCorrect}><SelectTrigger id="case-correct"><SelectValue /></SelectTrigger><SelectContent>{options.map((_, i) => <SelectItem key={i} value={String(i)}>Choix {String.fromCharCode(65 + i)}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-2"><Label htmlFor="case-explanation">Explication pédagogique</Label><Textarea id="case-explanation" dir="auto" value={explanation} onChange={e => setExplanation(e.target.value)} minLength={10} maxLength={3000} required rows={4} /></div>
          <div className="space-y-2"><Label htmlFor="case-reveal">Date et heure de révélation (heure locale)</Label><Input id="case-reveal" type="datetime-local" value={reveal} onChange={e => setReveal(e.target.value)} required /></div>
          {create.isError && <p role="alert" className="text-sm text-destructive">{create.error.message}</p>}
          <Button type="submit" disabled={busy}><Plus />{create.isPending ? "Publication…" : "Publier le cas"}</Button>
        </form>
      </div>
    </>}
    <AlertDialog open={!!deleting} onOpenChange={value => { if (!value && !remove.isPending) setDeleting(null); }}>
      <AlertDialogContent className="w-[calc(100%_-_2rem)] sm:w-full">
        <AlertDialogHeader><AlertDialogTitle>Supprimer cette histoire ?</AlertDialogTitle><AlertDialogDescription>Cette action est définitive. L’histoire et ses réactions seront supprimées.</AlertDialogDescription></AlertDialogHeader>
        <p dir="auto" className="text-sm text-start whitespace-pre-wrap break-words line-clamp-4">{deleting?.content}</p>
        {remove.isError && <p role="alert" className="text-sm text-destructive">{remove.error.message}</p>}
        <AlertDialogFooter><Button variant="outline" disabled={remove.isPending} onClick={() => setDeleting(null)}>Annuler</Button><Button variant="destructive" disabled={remove.isPending} onClick={() => { if (deleting) remove.mutate(deleting.id); }}><Trash2 />{remove.isPending ? "Suppression…" : "Supprimer définitivement"}</Button></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </section>;
}
