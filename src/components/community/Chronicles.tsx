import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Heart, MessageCircle, PenLine, RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { getDeviceId } from "@/lib/deviceId";
import { CATEGORIES, Category, Chronicle, checkResult, loadChronicles } from "@/lib/community";
import { toast } from "@/hooks/use-toast";
import StoryShare from "./StoryShare";

export default function Chronicles() {
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const requestedFilter = params.get("category");
  const filter = requestedFilter && Object.prototype.hasOwnProperty.call(CATEGORIES, requestedFilter) ? requestedFilter : "all";
  const query = useQuery({ queryKey: ["community-chronicles"], queryFn: loadChronicles, refetchInterval: 30000, staleTime: 15000, retry: 1 });
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<Category>("PremiereGarde");
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const submit = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("submit_chronicle", { p_content: content.trim(), p_category: category, p_device_id: getDeviceId() });
      if (error) throw new Error("L’histoire n’a pas pu être envoyée. Veuillez réessayer.");
      checkResult(data);
    }, onSuccess: () => { setSubmitted(true); setContent(""); setConsent(false); },
  });
  const like = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase.rpc("like_chronicle", { p_chronicle_id: id, p_device_id: getDeviceId() });
      if (error) throw new Error("Réaction non enregistrée.");
      checkResult(data);
    },
    onMutate: async id => {
      await qc.cancelQueries({ queryKey: ["community-chronicles"] });
      const previous = qc.getQueryData<Chronicle[]>(["community-chronicles"]);
      qc.setQueryData<Chronicle[]>(["community-chronicles"], prev => prev?.map(s => s.id === id ? { ...s, liked: true, likes: s.likes + 1 } : s));
      return { previous };
    },
    onError: (err, _, context) => {
      if (context?.previous) qc.setQueryData(["community-chronicles"], context.previous);
      toast({ title: "Erreur", description: err.message, variant: "destructive" });
    },
    onSettled: () => { qc.invalidateQueries({ queryKey: ["community-chronicles"] }); },
  });
  const stories = (query.data ?? []).filter(s => filter === "all" || s.category === filter);
  function openForm() { setSubmitted(false); submit.reset(); setOpen(true); }
  return <div className="py-8">
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-8">
      <div><p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Derrière chaque blouse, une histoire.</p><h2 className="font-display text-4xl sm:text-5xl">Chroniques de garde</h2><p className="text-muted-foreground mt-3">Les petits moments qui font nos stages.</p></div>
      <Button onClick={openForm}><PenLine /> Raconter mon histoire</Button>
    </div>
    <div className="flex flex-wrap gap-2 mb-8">
      {[["all", "Tout"], ...Object.entries(CATEGORIES)].map(([k, label]) => <Button size="sm" variant={filter === k ? "default" : "outline"} key={k} onClick={() => setParams(prev => { if (k === "all") prev.delete("category"); else prev.set("category", k); return prev; })}>{label}</Button>)}
    </div>
    {query.isLoading && <p role="status" className="py-12 text-muted-foreground">Les histoires arrivent…</p>}
    {query.isError && <div role="alert"><p className="mb-4">{query.error.message}</p><Button variant="outline" onClick={() => query.refetch()}><RefreshCw /> Réessayer</Button></div>}
    {!query.isLoading && !query.isError && stories.length === 0 && <div className="border-y border-border py-16 text-center">
      <MessageCircle size={40} strokeWidth={1} className="mx-auto mb-5" />
      <h3 className="font-display text-3xl">{filter === "all" ? "La première page est à toi." : "Pas encore d’histoire dans cette catégorie."}</h3>
      <p className="text-muted-foreground mt-3 mb-6">Un sourire, un conseil, un souvenir de stage…</p><Button variant="outline" onClick={openForm}><PenLine /> Écrire une chronique</Button>
    </div>}
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {stories.map(story => <article key={story.id} className="border border-border rounded-md p-6 flex flex-col min-w-0">
        <p className="text-xs uppercase tracking-wider text-muted-foreground mb-6">#{CATEGORIES[story.category as Category] ?? story.category}</p>
        <p dir="auto" className="leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-start flex-1">{story.content}</p>
        <div className="flex justify-between gap-2 items-center mt-8 pt-4 border-t border-border">
          <span className="text-xs text-muted-foreground">Une blouse anonyme · {new Date(story.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</span>
          <div className="flex items-center shrink-0"><StoryShare story={story} /><Button variant="ghost" size="sm" aria-label={story.liked ? "Histoire déjà aimée" : "Aimer cette histoire"} title={story.liked ? "Déjà aimé" : "Aimer"} disabled={story.liked || like.isPending} onClick={() => like.mutate(story.id)} className="disabled:opacity-100 shrink-0"><Heart className={story.liked ? "fill-current" : ""} />{story.likes}</Button></div>
        </div>
      </article>)}
    </div>
    <p className="mt-8 text-xs text-muted-foreground flex items-center gap-2"><ShieldCheck size={15} /> Histoires anonymes, relues avant publication. Aucun détail permettant d’identifier un patient.</p>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto w-[calc(100%_-_2rem)] sm:w-full">
        {submitted ? <div className="py-8 text-center">
          <DialogHeader><CheckCircle2 size={44} strokeWidth={1} className="mx-auto mb-5" /><DialogTitle className="font-display text-3xl text-center">Merci pour ton histoire !</DialogTitle><DialogDescription className="text-center pt-3">Elle sera visible après validation par l’équipe du club.</DialogDescription></DialogHeader>
          <Button className="mt-8" onClick={() => setOpen(false)}>C’est noté</Button>
        </div> : <>
          <DialogHeader><DialogTitle className="font-display text-3xl">Ta chronique de garde</DialogTitle><DialogDescription>Sans nom, lieu précis, date de soin ni détail identifiable sur un patient, un collègue ou un service.</DialogDescription></DialogHeader>
          <form className="space-y-5" onSubmit={e => { e.preventDefault(); if (consent) submit.mutate(); }}>
            <div className="space-y-2"><Label htmlFor="story-category">Catégorie</Label><Select value={category} onValueChange={v => setCategory(v as Category)}><SelectTrigger id="story-category"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(CATEGORIES).map(([k, label]) => <SelectItem key={k} value={k}>{label}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label htmlFor="story">Ton histoire · بأي لغة</Label><Textarea id="story" dir="auto" value={content} onChange={e => setContent(e.target.value)} minLength={20} maxLength={600} required rows={6} placeholder="Pendant mon premier stage… / خلال أول تربص…" className="resize-none text-start" /><p className="text-xs text-muted-foreground text-right tabular-nums">{content.length} / 600 · minimum 20</p></div>
            <div className="flex gap-3 items-start"><Checkbox id="privacy" checked={consent} onCheckedChange={v => setConsent(v === true)} /><Label htmlFor="privacy" className="text-xs leading-relaxed font-normal">Mon histoire respecte la confidentialité, ne permet d’identifier personne et peut être publiée anonymement après modération.</Label></div>
            {submit.isError && <p role="alert" className="text-sm text-destructive">{submit.error.message}</p>}
            <Button type="submit" className="w-full" disabled={!consent || content.trim().length < 20 || submit.isPending}>{submit.isPending ? "Envoi…" : "Envoyer pour validation"}</Button>
          </form>
        </>}
      </DialogContent>
    </Dialog>
  </div>;
}
