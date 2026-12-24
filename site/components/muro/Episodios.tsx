"use client";

import { useRef, useState } from "react";
import { amassar, carregarLetras, COR, encher, imagem, type Letra } from "@/lib/cartaz";
import { EPISODIOS, video } from "@/lib/dados";
import { Papel } from "@/lib/papel";
import { usarPapel } from "./usarPapel";

const { noite: K, fita: Y, papel: P, verm: V, azul: A } = COR;
const ESTILO: { fundo: string; nome: string; num: string; bola: string; letra: Letra }[] = [
  { fundo: Y, nome: K, num: V, bola: V, letra: "arc" }, { fundo: V, nome: Y, num: P, bola: K, letra: "anton" }, { fundo: A, nome: P, num: Y, bola: Y, letra: "slab" }, { fundo: P, nome: V, num: K, bola: Y, letra: "anton" },
  { fundo: K, nome: Y, num: P, bola: V, letra: "arc" }, { fundo: Y, nome: V, num: K, bola: K, letra: "slab" }, { fundo: P, nome: A, num: V, bola: V, letra: "arc" },
];

/** Cada episódio é um cartaz inteiro. Arrancou, aparece o próximo, sem fim. */
export function Episodios() {
  const tela = useRef<HTMLCanvasElement>(null), papel = useRef<Papel | null>(null);
  const [i, setI] = useState(0), ep = EPISODIOS[i % EPISODIOS.length];

  usarPapel(tela, papel, async (el, calmo) => {
    const [tex, ...gente] = await Promise.all([imagem("/muro/papel.webp"), ...EPISODIOS.map((e) => imagem(`/muro/${e.foto}_ht.webp`))]);
    await carregarLetras(); Papel.textura = tex;
    return { p: new Papel(el, {
      camadas: 3, fio: matchMedia("(hover: hover)").matches, calmo, solta: 0.3, aoRasgar: (_, topo) => setI(topo),
      pintar: (n) => (g, w, h) => {
        const e = EPISODIOS[n % EPISODIOS.length], s = ESTILO[n % ESTILO.length], foto = gente[n % gente.length], deitado = w > h, direita = n % 2 === 0;
        g.fillStyle = s.fundo; g.fillRect(0, 0, w, h);
        const fh = deitado ? Math.min(h * 0.8, (w * 0.56 * foto.height) / foto.width) : Math.min(h * 0.5, (w * 1.12 * foto.height) / foto.width), fw = (fh * foto.width) / foto.height, fx = deitado ? (direita ? w - fw * 1.02 : -fw * 0.02) : (w - fw) / 2;
        // retícula crescendo atrás da pessoa
        g.fillStyle = s.bola; const cx = fx + fw / 2, cy = h - fh * 0.45, passo = Math.max(13, h / 52);
        for (let y = 0; y < h; y += passo) for (let x = (Math.round(y / passo) % 2) * passo * 0.5; x < w; x += passo) { const r = (1 - Math.hypot(x - cx, y - cy) / (fh * 0.95)) * passo * 0.72; if (r > 0.6) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
        const m = w * 0.028, topo = h * (deitado ? 0.05 : 0.04), alt = h * (deitado ? 0.6 : 0.4), linhas = e.linhas, lh = alt / linhas.length;
        linhas.forEach((t, k) => encher(g, t, s.letra, s.nome, m, topo + k * lh, w - 2 * m, lh - h * 0.018));
        const nw = deitado ? w * 0.27 : w * 0.42, nh = h * (deitado ? 0.13 : 0.07); encher(g, String(e.n), "anton", s.num, deitado && !direita ? w - nw - m : m, topo + alt + h * 0.015, nw, nh);
        g.save(); g.shadowColor = "#0007"; g.shadowBlur = 14; g.shadowOffsetY = 8; g.drawImage(foto, fx, h - fh + 2, fw, fh); g.restore();
        amassar(g, tex, w, h, 0.42, n + 1);
      },
    }) };
  });

  const arrancar = () => { const p = papel.current; if (!p) return; const c = tela.current!; p.rasgar(c.clientWidth * 0.92, c.clientHeight * 0.1, 2.5, Math.min(c.clientWidth, c.clientHeight) * 0.5, 0.45); setTimeout(() => p.proximo(), 480); };

  return (
    <section id="episodios" className="relative h-svh min-h-[540px] overflow-hidden bg-fita select-none" aria-label="Episódios">
      <h2 className="sr-only">Episódios</h2>
      <canvas ref={tela} aria-hidden className="absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing" />
      <p className="sr-only" aria-live="polite">{ep.nome}, episódio {ep.n}, {ep.tempo}</p>
      <div className={`absolute left-3 top-[54%] z-20 flex gap-1 md:top-auto md:bottom-24 md:gap-2 ${i % 2 ? "md:left-auto md:right-10" : "md:left-10"}`}>
        <a className="tira bg-verm text-papel" href={video(ep.id)} target="_blank" rel="noreferrer">Assistir {ep.nome}</a>
        <button className="tira tira-p bg-noite text-fita" onClick={arrancar}>Próximo</button>
      </div>
    </section>
  );
}
