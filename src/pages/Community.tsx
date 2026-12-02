import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Brain, MessageCircle, Stethoscope } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MandalaDecor from "@/components/MandalaDecor";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import SpecialtyQuiz from "@/components/community/SpecialtyQuiz";
import MysteryCase from "@/components/community/MysteryCase";
import Chronicles from "@/components/community/Chronicles";
import CommunityAdmin from "@/components/community/CommunityAdmin";

export default function Community() {
  const [params, setParams] = useSearchParams();
  const requested = params.get("tab");
  const tab = requested === "case" || requested === "stories" ? requested : "quiz";
  useEffect(() => {
    const previous = document.title;
    document.title = "Espace Étudiant | White Line Club ISSIG";
    return () => { document.title = previous; };
  }, []);
  return <div className="bg-background text-foreground min-h-screen">
    <Navbar />
    <header className="bg-foreground text-background pt-28 pb-10 sm:pt-32 sm:pb-12 relative overflow-hidden">
      <MandalaDecor theme="dark" variant="a" />
      <div className="max-w-6xl mx-auto px-5 sm:px-8 relative z-10">
        <Button asChild variant="link" className="p-0 h-auto text-background/60 hover:text-background mb-6"><Link to="/"><ArrowLeft /> Le club</Link></Button>
        <p className="text-xs uppercase tracking-wider text-background/60 mb-4">White Line Club · ISSIG Gabès</p>
        <h1 className="font-display text-6xl sm:text-7xl leading-none">Espace étudiant</h1>
        <p className="text-background/70 mt-5 text-base sm:text-lg">Un peu de défi. Beaucoup d’histoires. Toujours ensemble.</p>
      </div>
    </header>
    <main className="relative overflow-hidden">
      <MandalaDecor theme="light" variant="c" />
      <div className="max-w-6xl mx-auto px-5 sm:px-8 relative z-10 pb-16">
        <Tabs value={tab} onValueChange={v => setParams(prev => { prev.set("tab", v); return prev; })}>
          <TabsList className="grid grid-cols-3 w-full h-auto rounded-none bg-transparent p-0 border-b border-border text-muted-foreground">
            {[["quiz", "Le quiz", Brain], ["case", "Le défi", Stethoscope], ["stories", "Les chroniques", MessageCircle]].map(([value, label, Icon]) => {
              const Symbol = Icon as typeof Brain;
              return <TabsTrigger key={String(value)} value={String(value)} className="flex gap-2 rounded-none px-1 sm:px-5 py-5 text-xs sm:text-sm data-[state=active]:shadow-none border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent"><Symbol className="w-4 h-4 shrink-0" /><span>{String(label)}</span></TabsTrigger>;
            })}
          </TabsList>
          <TabsContent value="quiz" className="mt-4"><SpecialtyQuiz /></TabsContent>
          <TabsContent value="case" className="mt-4"><MysteryCase /></TabsContent>
          <TabsContent value="stories" className="mt-4"><Chronicles /></TabsContent>
        </Tabs>
        {params.get("admin") === "true" && <CommunityAdmin />}
      </div>
    </main>
    <Footer />
  </div>;
}
