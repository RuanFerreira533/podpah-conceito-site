"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { carregarLetras, cartaz, COR, encher, imagem, type Letra } from "@/lib/cartaz";
import { Papel, type Pintor } from "@/lib/papel";
import { usarPapel } from "./usarPapel";
import { Porta } from "./Porta";

const { noite: K, fita: Y, papel: P, verm: V, azul: A } = COR;
type Peca = [t: string, x: number, y: number, w: number, h: number, graus: number, cor: string, letra: Letra, tinta: string, rasga: string];

// Frações da tela: o mesmo muro serve em qualquer tamanho.
const FUNDO: Peca[] = [
  ["RANGO", -0.03, -0.04, 0.36, 0.3, -2, A, "anton", P, "bd"], ["BRABO", 0.28, -0.05, 0.36, 0.3, 1.5, P, "slab", V, "be"], ["QUEBRADA", 0.6, -0.04, 0.44, 0.3, 2, V, "anton", Y, "e"],
  ["VISITA", -0.03, 0.74, 0.4, 0.3, 1.5, K, "anton", P, "cd"], ["RESENHA", 0.33, 0.77, 0.42, 0.27, -1.5, P, "arc", K, "ce"], ["AO VIVO", 0.7, 0.75, 0.34, 0.3, 2, Y, "slab", K, "ce"],
];
const LETRAS_H: Peca[] = [
  ["P", -0.005, 0.17, 0.185, 0.6, -2, Y, "slab", K, "b"], ["O", 0.161, 0.15, 0.181, 0.635, 1.4, K, "anton", Y, ""], ["D", 0.331, 0.175, 0.183, 0.61, -1.1, P, "arc", V, "b"],
  ["P", 0.5, 0.145, 0.181, 0.635, 1.8, V, "anton", P, "e"], ["A", 0.666, 0.17, 0.188, 0.615, -1.6, Y, "arc", K, ""], ["H", 0.837, 0.15, 0.173, 0.62, 1.4, P, "slab", K, ""],
];
const LETRAS_V: Peca[] = [
  ["P", -0.02, 0.09, 0.53, 0.28, -1.5, Y, "slab", K, "b"], ["O", 0.49, 0.075, 0.54, 0.29, 1.4, K, "anton", Y, "e"], ["D", -0.03, 0.345, 0.54, 0.275, 1.2, P, "arc", V, "c"],
  ["P", 0.48, 0.34, 0.55, 0.285, -1.4, V, "anton", P, "e"], ["A", -0.02, 0.6, 0.54, 0.28, -1.2, A, "arc", P, "c"], ["H", 0.49, 0.605, 0.55, 0.275, 1.3, Y, "slab", K, "ce"],
];
// o que aparece quando a primeira pele sai
const SEGUNDA_H: Peca[] = [["IZA", -0.02, -0.03, 0.42, 0.56, -1.5, V, "anton", Y, "bd"], ["GABIGOL", 0.37, -0.04, 0.66, 0.4, 1, K, "slab", P, "b"], ["TOKIODK", -0.02, 0.5, 0.62, 0.54, 1.2, Y, "arc", K, "cd"], ["FONTINNELE", 0.56, 0.33, 0.47, 0.34, -1.4, P, "anton", A, "ce"], ["DEBORAH", 0.57, 0.63, 0.46, 0.42, 1.5, A, "slab", P, "ce"]];
const SEGUNDA_V: Peca[] = [["IZA", -0.03, -0.02, 1.06, 0.3, -1.5, V, "anton", Y, "b"], ["GABIGOL", -0.03, 0.26, 1.06, 0.2, 1, K, "slab", P, "b"], ["TOKIODK", -0.03, 0.44, 1.06, 0.22, 1.2, Y, "arc", K, "c"], ["DEBORAH", -0.03, 0.64, 1.06, 0.18, -1.4, P, "anton", A, "c"], ["PAULO", -0.03, 0.79, 1.06, 0.24, 1.2, A, "slab", P, "c"]];

const colar = (g: CanvasRenderingContext2D, pecas: Peca[], w: number, h: number, tex: CanvasImageSource, s: number) =>
  pecas.forEach(([t, x, y, lw, lh, graus, cor, letra, tinta, rasga], i) => {
    const W = lw * w, H = lh * h, m = Math.min(26, W * 0.08);
    cartaz(g, x * w, y * h, W, H, graus, cor, tex, s + i * 3, rasga, (c) => encher(c, t, letra, tinta, m, m, W - 2 * m, H - 2 * m));
  });

export function Muro() {
  const raiz = useRef<HTMLElement>(null), tela = useRef<HTMLCanvasElement>(null), papel = useRef<Papel | null>(null);
  const [mexido, setMexido] = useState(false);

  usarPapel(tela, papel, async (el, calmo) => {
    const [tex, salaH, salaV, fita] = await Promise.all(["/muro/papel.webp", "/cena/h/foto.webp", "/cena/v/foto.webp", "/cena/fita.webp"].map(imagem));
    await carregarLetras();
    const frente: Pintor = (g, w, h) => {
      const deitado = w > h; g.fillStyle = K; g.fillRect(0, 0, w, h);
      colar(g, FUNDO, w, h, tex, 40); colar(g, deitado ? LETRAS_H : LETRAS_V, w, h, tex, 3);
      const alt = Math.min(62, Math.max(38, h * 0.062)), comp = (fita.width / fita.height) * alt;
      g.save(); g.translate(0, h * (deitado ? 0.075 : 0.045)); g.rotate(deitado ? 0.05 : 0.09); g.shadowColor = "#000a"; g.shadowBlur = 12; g.shadowOffsetY = 6;
      for (let x = -80; x < w * 1.1; x += comp - 1) g.drawImage(fita, x, 0, comp, alt); g.restore();
    };
    const meio: Pintor = (g, w, h) => { g.fillStyle = Y; g.fillRect(0, 0, w, h); colar(g, w > h ? SEGUNDA_H : SEGUNDA_V, w, h, tex, 71); };
    const fundo: Pintor = (g, w, h) => {
      const i = w > h ? salaH : salaV, fx = 0.5, fy = w > h ? 0.41 : 0.42, cx = w * 0.5, cy = h * (w > h ? 0.6 : 0.5);
      const e = Math.max((cx / fx) / i.width, ((w - cx) / (1 - fx)) / i.width, (cy / fy) / i.height, ((h - cy) / (1 - fy)) / i.height);
      g.drawImage(i, cx - fx * i.width * e, cy - fy * i.height * e, i.width * e, i.height * e); 
    };
    Papel.textura = tex;
    const p = new Papel(el, { pintar: (i) => [frente, meio, fundo][i], camadas: 3, fio: matchMedia("(hover: hover)").matches, calmo, aoRasgar: () => setMexido(true) });
    return { p, pronto: (primeira) => {
      buraco(el, p);
      // o próprio muro mostra o gesto uma vez
      if (primeira && !calmo) { const w = el.clientWidth, h = el.clientHeight; setTimeout(() => p.rasgar(w * 0.97, h * (w > h ? 0.2 : 0.16), Math.PI * 0.8, Math.min(w, h) * 0.36, 0.9), 1100); }
      setMexido(false);
    } };
  });

  useEffect(() => {
    gsap.registerPlugin(Draggable);
    const el = raiz.current!, calmo = matchMedia("(prefers-reduced-motion: reduce)").matches, fino = matchMedia("(pointer: fine)").matches;
    const ctx = gsap.context(() => {
      const r = gsap.utils.toArray<HTMLElement>(".recorte");
      if (!calmo) gsap.fromTo(r, { scale: 1.5, autoAlpha: 0, rotation: 16 }, { scale: 1, autoAlpha: 1, rotation: 0, duration: 0.42, stagger: 0.13, delay: 0.35, ease: "power4.in" });
      Draggable.create(fino ? r : ".recorte-toque", { type: "x,y", bounds: el, zIndexBoost: true, onPress() { gsap.to(this.target.firstChild, { scale: 1.06, rotation: 3, duration: 0.18 }); }, onRelease() { gsap.to(this.target.firstChild, { scale: 1, rotation: 0, duration: 0.5, ease: "elastic.out(1,.5)" }); } });
      if (calmo || !fino) return;
      const segue = gsap.utils.toArray<HTMLElement>(".fundura").map((e) => ({ k: Number(e.dataset.k), x: gsap.quickTo(e, "x", { duration: 0.7, ease: "power3" }), y: gsap.quickTo(e, "y", { duration: 0.7, ease: "power3" }) }));
      const mover = (e: PointerEvent) => segue.forEach((s) => { s.x((e.clientX / innerWidth - 0.5) * s.k); s.y((e.clientY / innerHeight - 0.5) * s.k * 0.6); });
      el.addEventListener("pointermove", mover); return () => el.removeEventListener("pointermove", mover);
    }, el);
    return () => ctx.revert();
  }, []);

  const rasgarUm = () => { const c = tela.current!, w = c.clientWidth, h = c.clientHeight, x = w * (0.12 + Math.random() * 0.76), y = h * (0.14 + Math.random() * 0.5); papel.current?.rasgar(x, y, x > w / 2 ? 2.5 : 0.6, Math.min(w, h) * 0.34); };

  return (
    <section ref={raiz} id="muro" className="relative h-svh min-h-[540px] overflow-hidden bg-noite select-none" aria-label="Muro">
      <h1 className="sr-only">Podpah</h1>
      <canvas ref={tela} aria-hidden className="absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing" />
      <Recorte src="tokiodk_ht" alt="TOKIODK" w={1024} h={720} k={26} className="bottom-[7.5%] left-[-9%] w-[54%] origin-bottom md:bottom-0 md:left-[-1.5%] md:w-[min(27vw,56svh)]" />
      <Recorte src="mic" alt="" w={420} h={659} k={44} toque className="bottom-[27%] right-[2%] w-[15%] rotate-12 md:bottom-[9%] md:left-[30%] md:right-auto md:w-[min(7vw,14svh)] md:-rotate-12" />
      <Recorte src="megafone" alt="" w={512} h={610} k={36} className="hidden md:block md:bottom-[15%] md:right-[9%] md:w-[min(11.5vw,23svh)] rotate-6" />
      <div className="absolute right-4 bottom-[84px] z-20 flex flex-col items-end gap-2 lg:right-8 lg:bottom-7">
        <div className="flex gap-2">
          {mexido && <button className="tira tira-p bg-papel text-noite" onClick={() => { papel.current?.medir(); buraco(tela.current!, papel.current!); setMexido(false); }}>Colar de novo</button>}
          <button className="tira tira-p bg-noite text-fita max-md:hidden!" onClick={rasgarUm}>Rasgar</button>
        </div>
        <Porta href="/estudio" className="tira bg-verm text-papel">Entrar no estúdio</Porta>
      </div>
    </section>
  );
}

const buraco = (el: HTMLCanvasElement, p: Papel) => { const w = el.clientWidth, h = el.clientHeight; if (w > h) p.furar(w * 0.5, h * 0.63, Math.min(w * 0.155, h * 0.3), h * 0.2); else p.furar(w * 0.5, h * 0.5, w * 0.3, h * 0.105); };

function Recorte({ src, alt, w, h, k, className, toque }: { src: string; alt: string; w: number; h: number; k: number; className: string; toque?: boolean }) {
  return (
    <div className={`fundura pointer-events-none absolute z-10 ${className}`} data-k={k}>
      <div className={`recorte md:pointer-events-auto md:cursor-grab ${toque ? "recorte-toque pointer-events-auto" : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/muro/${src}.webp`} alt={alt} width={w} height={h} draggable={false} className="h-auto w-full drop-shadow-[0_10px_9px_#0009]" />
      </div>
    </div>
  );
}
