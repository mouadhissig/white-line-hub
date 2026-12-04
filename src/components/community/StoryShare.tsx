import { useEffect, useState } from "react";
import { Download, Instagram, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Chronicle } from "@/lib/community";
import { chronicleStoryImage } from "@/lib/chronicleStory";
import { toast } from "@/hooks/use-toast";

export default function StoryShare({ story }: { story: Chronicle }) {
  const [open, setOpen] = useState(false);
  const [image, setImage] = useState<{ blob: Blob; url: string } | null>(null);
  const [error, setError] = useState(false);
  const [sharing, setSharing] = useState(false);
  useEffect(() => {
    if (!open) return;
    let active = true; let url: string | undefined;
    setImage(null); setError(false);
    chronicleStoryImage(story).then(blob => {
      if (!active) return;
      url = URL.createObjectURL(blob); setImage({ blob, url });
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; if (url) URL.revokeObjectURL(url); };
  }, [open, story]);
  function download() {
    if (!image) return;
    const a = document.createElement("a"); a.href = image.url; a.download = `white-line-chronique-${story.id}.png`; a.click();
  }
  async function share() {
    if (!image) return;
    const file = new File([image.blob], "white-line-story.png", { type: "image/png" });
    if (!navigator.canShare?.({ files: [file] })) { download(); toast({ title: "Image enregistrée", description: "Ajoute-la à ta story depuis Instagram." }); return; }
    setSharing(true);
    try { await navigator.share({ files: [file], title: "Chroniques de garde · White Line Club" }); }
    catch (err) { if (!(err instanceof DOMException && err.name === "AbortError")) toast({ title: "Partage indisponible", description: "Tu peux enregistrer l’image et l’ajouter dans Instagram.", variant: "destructive" }); }
    finally { setSharing(false); }
  }
  return <>
    <Button size="sm" variant="ghost" aria-label="Partager en story Instagram" title="Partager en story Instagram" onClick={() => setOpen(true)}><Instagram size={16} /></Button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-sm max-h-[92dvh] overflow-y-auto">
        <DialogHeader><DialogTitle className="font-display text-3xl">Une histoire à partager</DialogTitle><DialogDescription>Chroniques de garde · White Line Club</DialogDescription></DialogHeader>
        <div className="aspect-[9/16] w-full max-w-[230px] mx-auto bg-primary text-primary-foreground flex items-center justify-center overflow-hidden">
          {image ? <img src={image.url} alt="Aperçu de la chronique pour une story Instagram" className="w-full h-full object-contain" /> : <p role={error ? "alert" : "status"} className="text-sm text-center p-5">{error ? "L’image n’a pas pu être créée. Ferme puis réessaie." : "Préparation de l’image…"}</p>}
        </div>
        <div className="flex gap-2"><Button className="flex-1" onClick={share} disabled={!image || sharing}><Share2 />{sharing ? "Partage…" : "Partager"}</Button><Button variant="outline" disabled={!image} onClick={download} aria-label="Enregistrer l’image" title="Enregistrer l’image"><Download /></Button></div>
      </DialogContent>
    </Dialog>
  </>;
}
