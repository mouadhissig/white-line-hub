import logo from "@/assets/logo-white.png";
import { CATEGORIES, Category, Chronicle } from "./community";

export function textDirection(text: string): "rtl" | "ltr" {
  for (const character of text) {
    if (/[\p{L}]/u.test(character)) return /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/u.test(character) ? "rtl" : "ltr";
  }
  return "ltr";
}

export function wrapStory(text: string, measure: (line: string) => number, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split(/\r?\n/)) {
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const candidate = line ? `${line} ${word}` : word;
      if (measure(candidate) <= maxWidth) { line = candidate; continue; }
      if (line) { lines.push(line); line = ""; }
      if (measure(word) <= maxWidth) { line = word; continue; }
      for (const char of Array.from(word)) {
        if (line && measure(line + char) > maxWidth) { lines.push(line); line = ""; }
        line += char;
      }
    }
    lines.push(line);
  }
  return lines;
}

export async function chronicleStoryImage(story: Chronicle): Promise<Blob> {
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = 1080; canvas.height = 1920;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Image indisponible.");
  const tokens = getComputedStyle(document.documentElement);
  const dark = `hsl(${tokens.getPropertyValue("--primary")})`;
  const light = `hsl(${tokens.getPropertyValue("--primary-foreground")})`;
  ctx.fillStyle = dark; ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = light; ctx.lineWidth = 2; ctx.strokeRect(55, 90, 970, 1740);
  const img = new Image(); img.src = logo; await img.decode();
  const height = 175; const width = height * img.width / img.height;
  ctx.drawImage(img, (1080 - width) / 2, 175, width, height);
  ctx.fillStyle = light; ctx.textAlign = "center";
  ctx.font = "26px Inter, sans-serif"; ctx.fillText("WHITE LINE CLUB · ISSIG", 540, 415);
  ctx.font = "76px 'Bebas Neue', sans-serif"; ctx.fillText("CHRONIQUES DE GARDE", 540, 530);
  ctx.font = "26px Inter, sans-serif"; ctx.fillText(CATEGORIES[story.category as Category] ?? story.category, 540, 595);
  ctx.font = "180px Georgia, serif"; ctx.fillText("“", 540, 790);
  let size = 52; let lines: string[] = [];
  do {
    ctx.font = `${size}px Inter, Arial, sans-serif`;
    lines = wrapStory(story.content, line => ctx.measureText(line).width, 820);
    if (lines.length * size * 1.55 <= 650) break;
    size -= 2;
  } while (size >= 18);
  const lineHeight = size * 1.55;
  ctx.direction = textDirection(story.content); ctx.textAlign = ctx.direction === "rtl" ? "right" : "left";
  const start = 845 + (650 - lines.length * lineHeight) / 2;
  lines.forEach((line, i) => ctx.fillText(line, ctx.direction === "rtl" ? 950 : 130, start + i * lineHeight));
  ctx.direction = "ltr"; ctx.textAlign = "center";
  ctx.fillRect(475, 1540, 130, 2);
  ctx.font = "25px Inter, sans-serif"; ctx.fillText("UNE BLOUSE ANONYME", 540, 1605);
  ctx.font = "22px Inter, sans-serif"; ctx.fillText("Derrière chaque blouse, une histoire.", 540, 1680);
  ctx.font = "22px Inter, sans-serif"; ctx.fillText(`${window.location.host}/communaute`, 540, 1755);
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Image indisponible.")), "image/png"));
}
