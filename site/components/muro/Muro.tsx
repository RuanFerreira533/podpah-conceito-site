"use client";

import { useRef, useState } from "react";
import { amassar, carregarLetras, cartaz, COR, encher, imagem, type Letra } from "@/lib/cartaz";
import { Papel, type Pintor } from "@/lib/papel";
import { usarPapel } from "./usarPapel";

const { noite: K, fita: Y, papel: P, verm: V } = COR;
type Peca = [t: string, x: number, y: number, w: number, h: number, graus: number, cor: string, letra: Letra, tinta: string, rasga: string];

// Uma letra por cartaz, em fração da tela: o mesmo muro serve em qualquer tamanho.
const DEITADO: Peca[] = [
  ["P", -0.01, -0.02, 0.185, 1.04, -0.6, Y, "slab", K, ""], ["O", 0.164, -0.02, 0.18, 1.04, 0.5, K, "anton", Y, "d"], ["D", 0.332, -0.02, 0.182, 1.04, -0.4, Y, "arc", K, ""],
  ["P", 0.501, -0.02, 0.18, 1.04, 0.6, K, "anton", Y, "e"], ["A", 0.667, -0.02, 0.185, 1.04, -0.5, Y, "arc", K, ""], ["H", 0.838, -0.02, 0.175, 1.04, 0.5, K, "slab", Y, "e"],
];
const EM_PE: Peca[] = [
  ["P", -0.02, -0.02, 0.53, 0.35, -0.8, Y, "slab", K, ""], ["O", 0.49, -0.02, 0.54, 0.35, 0.7, K, "anton", Y, "e"], ["D", -0.03, 0.315, 0.54, 0.32, 0.6, K, "arc", Y, "c"],
  ["P", 0.48, 0.31, 0.55, 0.325, -0.7, Y, "anton", K, "e"], ["A", -0.02, 0.62, 0.54, 0.4, -0.6, Y, "arc", K, "c"], ["H", 0.49, 0.615, 0.55, 0.405, 0.7, K, "slab", Y, "ce"],
];

export function Muro() {
  const tela = useRef<HTMLCanvasElement>(null), papel = useRef<Papel | null>(null);
  const [mexido, setMexido] = useState(false);

  usarPapel(tela, papel, async (el, calmo) => {
    const [tex, salaH, salaV, gente] = await Promise.all(["/muro/papel.webp", "/cena/h/foto.webp", "/cena/v/foto.webp", "/muro/tokiodk_ht.webp"].map(imagem));
    await carregarLetras();
    const letras: Pintor = (g, w, h) => {
      g.fillStyle = K; g.fillRect(0, 0, w, h);
      (w > h ? DEITADO : EM_PE).forEach(([t, x, y, lw, lh, graus, cor, letra, tinta, rasga], i) => {
        const W = lw * w, H = lh * h, m = Math.min(26, W * 0.08), my = m + h * 0.025;
        cartaz(g, x * w, y * h, W, H, graus, cor, tex, 3 + i * 3, rasga, (c) => encher(c, t, letra, tinta, m, my, W - 2 * m, H - 2 * my));
      });
    };
    const escondido: Pintor = (g, w, h) => {
      g.fillStyle = V; g.fillRect(0, 0, w, h);
      const fh = Math.max(h * 0.94, w > h ? (w * 0.62 * gente.height) / gente.width : 0), fw = (fh * gente.width) / gente.height;
      g.drawImage(gente, w * 0.5 - fw * 0.56, h - fh, fw, fh); amassar(g, tex, w, h, 0.3, 1);
    };
    const sala: Pintor = (g, w, h) => { const i = w > h ? salaH : salaV, e = Math.max(w / i.width, h / i.height); g.drawImage(i, (w - i.width * e) / 2, (h - i.height * e) / 2, i.width * e, i.height * e); };
    Papel.textura = tex;
    return {
      p: new Papel(el, { pintar: (i) => [letras, escondido, sala][i], camadas: 3, fio: matchMedia("(hover: hover)").matches, calmo, aoRasgar: () => setMexido(true) }),
      // o muro mostra o gesto uma vez, bem em cima do rosto escondido
      pronto: (primeira) => { if (primeira) setTimeout(() => abrir(el, papel.current), calmo ? 0 : 900); setMexido(false); },
    };
  });

  return (
    <section id="muro" className="relative h-svh min-h-[540px] overflow-hidden bg-noite select-none" aria-label="Muro">
      <h1 className="sr-only">Podpah</h1>
      <canvas ref={tela} aria-hidden className="absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing" />
      {/* quem usa teclado rasga por aqui; no mouse e no dedo o papel já responde */}
      <button className="tira tira-p absolute left-4 top-4 z-20 bg-verm text-papel not-focus-visible:sr-only!" onClick={() => abrir(tela.current!, papel.current)}>Rasgar</button>
      {mexido && <button className="tira tira-p absolute right-4 top-4 z-20 bg-papel text-noite md:right-8 md:top-7" onClick={() => { papel.current?.medir(); setMexido(false); }}>Colar de novo</button>}
    </section>
  );
}

function abrir(el: HTMLCanvasElement, p: Papel | null) {
  const w = el.clientWidth, h = el.clientHeight;
  if (w > h) p?.rasgar(w * 0.68, h * 0.12, 2.55, Math.min(w * 0.36, h * 0.62), 1); else p?.rasgar(w * 0.9, h * 0.2, 2.25, h * 0.32, 1);
}
