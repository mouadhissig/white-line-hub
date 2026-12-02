import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Download, HeartPulse, RotateCcw, Share2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/hooks/use-toast";
import { QUESTIONS, SPECIALTIES, SpecialtyKey, computeResult } from "@/lib/specialtyQuiz";
import { specialtyImage } from "@/lib/shareSpecialty";
import logo from "@/assets/logo-white.png";

export default function SpecialtyQuiz() {
  const [params, setParams] = useSearchParams();
  const key = params.get("result");
  const result = key && Object.prototype.hasOwnProperty.call(SPECIALTIES, key) ? SPECIALTIES[key as SpecialtyKey] : null;
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<SpecialtyKey[]>([]);
  const [busy, setBusy] = useState(false);
  const question = QUESTIONS[step];
  function choose(specialty: SpecialtyKey) {
    setAnswers(prev => { const next = [...prev]; next[step] = specialty; return next; });
  }
  function next() {
    if (!answers[step]) return;
    if (step < QUESTIONS.length - 1) setStep(s => s + 1);
    else setParams(prev => { prev.set("result", computeResult(answers)); return prev; });
  }
  function restart() {
    setParams(prev => { prev.delete("result"); return prev; });
    setAnswers([]); setStep(0); setStarted(true);
  }
  async function download() {
    if (!result) return;
    setBusy(true);
    try {
      const blob = await specialtyImage(result);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = `white-line-${result.key}.png`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { toast({ title: "Image indisponible", description: "Veuillez réessayer.", variant: "destructive" }); }
    finally { setBusy(false); }
  }
  async function share() {
    if (!result) return;
    const data = { title: `Mon profil : ${result.title}`, text: `Je suis « ${result.title} » ! Et toi, quel service hospitalier te ressemble ?`, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); toast({ title: "Lien copié !", description: "À partager avec tes amis." }); }
    } catch (err) { if (!(err instanceof DOMException && err.name === "AbortError")) toast({ title: "Partage indisponible", description: "Tu peux copier l'adresse de cette page." }); }
  }
  if (result) return <div className="grid gap-10 lg:grid-cols-2 items-center py-8">
    <div className="bg-foreground text-background p-8 sm:p-12 text-center relative overflow-hidden min-h-[450px] flex flex-col items-center justify-center">
      <img src={logo} alt="White Line Club" className="h-20 w-auto mb-8" />
      <p className="text-xs uppercase tracking-wider text-background/60 mb-5">Ton profil infirmier</p>
      <HeartPulse className="h-12 w-12 mb-5" strokeWidth={1} />
      <h3 className="font-display text-5xl sm:text-6xl leading-tight">{result.title}</h3>
      <p className="mt-4 text-lg text-background/80">{result.service}</p>
      <div className="flex flex-wrap gap-x-4 gap-y-2 justify-center mt-8 text-xs text-background/60">{result.traits.map(t => <span key={t}>{t}</span>)}</div>
    </div>
    <div>
      <p className="text-xs uppercase tracking-wider text-muted-foreground mb-4">Il y a une place pour chaque personnalité.</p>
      <h2 className="font-display text-4xl mb-5">Voilà ton côté soignant.</h2>
      <p className="text-muted-foreground leading-relaxed mb-8">{result.description}</p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={share}><Share2 /> Partager mon profil</Button>
        <Button variant="outline" onClick={download} disabled={busy}><Download /> {busy ? "Préparation…" : "Enregistrer l'image"}</Button>
      </div>
      <Button variant="ghost" className="mt-5 px-0" onClick={restart}><RotateCcw /> Faire le quiz</Button>
      <p className="text-xs text-muted-foreground mt-8">Un quiz pour s’amuser, pas une évaluation de compétences ni un conseil d’orientation.</p>
    </div>
  </div>;
  if (!started) return <div className="grid lg:grid-cols-[1.2fr_1fr] gap-12 py-8 items-center">
    <div>
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground mb-5"><Sparkles size={16} /> 6 questions · 2 minutes</div>
      <h2 className="text-5xl sm:text-6xl font-display leading-tight max-w-xl">Quel service hospitalier est fait pour toi ?</h2>
      <p className="text-muted-foreground mt-6 mb-8 max-w-lg leading-relaxed">L’énergie des urgences, la précision du bloc ou la douceur de la pédiatrie… quel côté de toi prend le relais en blouse ?</p>
      <Button size="lg" onClick={() => setStarted(true)}>Découvrir mon profil <ArrowRight /></Button>
      <p className="text-xs text-muted-foreground mt-5">Juste pour le plaisir. Tous les profils ont leur place.</p>
    </div>
    <div className="border-y border-border divide-y divide-border">
      {Object.values(SPECIALTIES).map((s, i) => <div key={s.key} className="flex gap-5 py-5 items-center">
        <span className="font-display text-3xl text-muted-foreground/50 w-8">0{i + 1}</span>
        <div><p className="font-medium">{s.title}</p><p className="text-sm text-muted-foreground mt-1">{s.service}</p></div>
      </div>)}
    </div>
  </div>;
  return <div className="max-w-2xl mx-auto py-8">
    <div className="flex justify-between mb-3 text-xs uppercase tracking-wider text-muted-foreground"><span>Ton profil infirmier</span><span>Question {step + 1} / {QUESTIONS.length}</span></div>
    <Progress value={((step + 1) / QUESTIONS.length) * 100} className="h-1 rounded-none mb-10" />
    <h2 className="font-display text-3xl sm:text-4xl leading-tight mb-8">{question.question}</h2>
    <div role="group" aria-label="Réponses" className="space-y-3">
      {question.answers.map((a, i) => <Button key={a.specialty} variant="outline" aria-pressed={answers[step] === a.specialty} onClick={() => choose(a.specialty)}
        className={`w-full justify-start h-auto min-h-16 py-4 px-5 text-left whitespace-normal leading-relaxed ${answers[step] === a.specialty ? "bg-foreground text-background hover:bg-foreground/90 hover:text-background border-foreground" : ""}`}>
        <span className="shrink-0 text-xs opacity-50 w-5">{String.fromCharCode(65 + i)}</span><span className="flex-1">{a.label}</span>{answers[step] === a.specialty && <Check size={16} />}
      </Button>)}
    </div>
    <div className="flex justify-between mt-8">
      <Button variant="ghost" disabled={step === 0} onClick={() => setStep(s => s - 1)}><ArrowLeft /> Précédent</Button>
      <Button disabled={!answers[step]} onClick={next}>{step === QUESTIONS.length - 1 ? "Voir mon profil" : "Suivant"}<ArrowRight /></Button>
    </div>
  </div>;
}
