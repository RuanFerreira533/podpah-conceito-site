import { dente } from "./lingua.ts";

export const COR = { noite: "#100e15", fita: "#ffca22", papel: "#f4efe4", verm: "#d9301f", azul: "#1f49c9" };
export type Letra = "arc" | "anton" | "slab";
type G = CanvasRenderingContext2D;

const familias: Record<string, string> = {};
export async function carregarLetras() {
  const css = getComputedStyle(document.documentElement);
  for (const [k, v] of [["arc", "--fonte"], ["anton", "--anton"], ["slab", "--slab"]]) familias[k] = css.getPropertyValue(v).split(",")[0].trim();
  await Promise.all(Object.keys(familias).map((k) => document.fonts.load(fonte(k as Letra), "PODAH")));
}
const fonte = (l: Letra) => `${l === "arc" ? "900" : "400"} 300px ${familias[l]}`;
export const imagem = (src: string) => new Promise<HTMLImageElement>((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });

/** Texto esticado até preencher a caixa, como letra de cartaz de rua. */
export function encher(g: G, t: string, l: Letra, cor: string, x: number, y: number, w: number, h: number) {
  g.save(); g.font = fonte(l); g.fillStyle = cor;
  const m = g.measureText(t), esq = m.actualBoundingBoxLeft, larg = m.actualBoundingBoxRight + esq, alt = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  g.translate(x, y); g.scale(w / larg, h / alt); g.fillText(t, esq, m.actualBoundingBoxAscent); g.restore();
}

export function amassar(g: G, tex: CanvasImageSource, w: number, h: number, forca = 0.5, s = 0) {
  g.save(); g.globalCompositeOperation = "hard-light"; g.globalAlpha = forca;
  const f = 0.55 + (s % 3) * 0.12; g.drawImage(tex, ((s * 137) % 400), ((s * 71) % 300), 1200 * f, 900 * f, 0, 0, w, h); g.restore();
}

/** Cartaz colado, com a borda rasgada mostrando o miolo branco. `rasga` diz quais lados: c, b, e, d. */
export function cartaz(g: G, x: number, y: number, w: number, h: number, graus: number, cor: string, tex: CanvasImageSource, s: number, rasga: string, dentro: (g: G) => void) {
  const passo = 13, lado = (n: number, k: string, f: number) => Array.from({ length: n }, (_, i) => (rasga.includes(k) ? f + (dente(i, s) + 1) * 6 + Math.sin(i / 3 + s) * 4 + 4 : 0));
  const forma = (f: number) => {
    const a = Math.ceil(w / passo), b = Math.ceil(h / passo), p: [number, number][] = [];
    lado(a, "c", f).forEach((v, i) => p.push([(i / a) * w, v])); lado(b, "d", f).forEach((v, i) => p.push([w - v, (i / b) * h]));
    lado(a, "b", f).forEach((v, i) => p.push([w - (i / a) * w, h - v])); lado(b, "e", f).forEach((v, i) => p.push([v, h - (i / b) * h]));
    g.beginPath(); p.forEach(([u, v], i) => (i ? g.lineTo(u, v) : g.moveTo(u, v))); g.closePath();
  };
  g.save(); g.translate(x + w / 2, y + h / 2); g.rotate((graus * Math.PI) / 180); g.translate(-w / 2, -h / 2);
  g.shadowColor = "#0009"; g.shadowBlur = 16; g.shadowOffsetY = 5; g.fillStyle = COR.papel; forma(0); g.fill(); g.shadowColor = "transparent"; g.clip();
  g.save(); forma(6); g.clip(); g.fillStyle = cor; g.fillRect(0, 0, w, h); dentro(g); g.restore();
  amassar(g, tex, w, h, 0.3, s); g.restore();
}
