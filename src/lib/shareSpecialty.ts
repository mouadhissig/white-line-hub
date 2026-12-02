import { Specialty } from "./specialtyQuiz";
import logo from "@/assets/logo-white.png";

export async function specialtyImage(specialty: Specialty): Promise<Blob> {
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = 1080; canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Image indisponible.");
  const tokens = getComputedStyle(document.documentElement);
  const dark = `hsl(${tokens.getPropertyValue("--foreground")})`;
  const light = `hsl(${tokens.getPropertyValue("--background")})`;
  ctx.fillStyle = dark; ctx.fillRect(0, 0, 1080, 1350);
  ctx.strokeStyle = light; ctx.lineWidth = 2; ctx.strokeRect(48, 48, 984, 1254);
  const img = new Image();
  img.src = logo;
  await img.decode();
  ctx.drawImage(img, 415, 100, 250, 250 * img.height / img.width);
  ctx.fillStyle = light; ctx.textAlign = "center";
  ctx.font = "26px Inter, sans-serif";
  ctx.fillText("MON PROFIL INFIRMIER", 540, 465);
  ctx.font = "100px 'Bebas Neue', sans-serif";
  const words = specialty.title.toUpperCase().split(" ");
  let line = ""; const lines: string[] = [];
  for (const word of words) {
    if (ctx.measureText(`${line} ${word}`).width > 880) { lines.push(line); line = word; }
    else line = line ? `${line} ${word}` : word;
  }
  lines.push(line);
  lines.forEach((text, i) => ctx.fillText(text, 540, 620 + i * 110));
  ctx.font = "36px Inter, sans-serif";
  ctx.fillText(specialty.service, 540, 850);
  ctx.font = "26px Inter, sans-serif";
  specialty.traits.forEach((trait, i) => ctx.fillText(trait, 540, 940 + i * 46));
  ctx.fillRect(460, 1130, 160, 3);
  ctx.font = "24px Inter, sans-serif";
  ctx.fillText("ET TOI, QUEL SERVICE TE RESSEMBLE ?", 540, 1200);
  ctx.font = "20px Inter, sans-serif";
  ctx.fillText(`${window.location.host}/communaute`, 540, 1250);
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Image indisponible.")), "image/png"));
}
