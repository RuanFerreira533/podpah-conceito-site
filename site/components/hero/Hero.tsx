"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { projetar } from "@/lib/geometria";
import { Fita } from "@/lib/fita";
import { baixar, Palco, type Luzes } from "@/lib/palco";

// Conferido no canal em 24/12/2026.
const CANAL = "https://www.youtube.com/@Podpah";
const EPISODIO = { nome: "TOKIODK", numero: "#1122", duracao: "2h35", link: `${CANAL}/streams` };
const MENU = [["Episódios", `${CANAL}/streams`], ["Programas", `${CANAL}/playlists`], ["Shorts", `${CANAL}/shorts`]];

const ACESO: Luzes = { l1: 0.88, l2: 0.85, l3: 0.7, neon: 1, prat: 0.44, fill: 0.28, lant: 0.18 };
const APAGADO: Luzes = { l1: 0, l2: 0, l3: 0, neon: 0, prat: 0, fill: 0.05, lant: 1.5 };
const LAMPADAS = ["l1", "l2", "l3"] as const;
const LADO = ["esquerda", "do fundo", "direita"];
const FIM = { z: 0.16, zoom: 0.94 };

/** Lâmpada antiga: falha duas vezes e firma. */
const acender = (luz: Luzes, chave: keyof Luzes, ate: number, em: number | string, tl: gsap.core.Timeline) =>
  tl.to(luz, { keyframes: [{ [chave]: ate * 0.7, duration: 0.05 }, { [chave]: ate * 0.08, duration: 0.07 }, { [chave]: ate * 0.9, duration: 0.06 }, { [chave]: ate * 0.35, duration: 0.06 }, { [chave]: ate * 1.25, duration: 0.1 }, { [chave]: ate, duration: 0.55 }], ease: "none" }, em);

export function Hero() {
  const tela = useRef<HTMLCanvasElement>(null);
  const raiz = useRef<HTMLElement>(null);
  const breve = useRef<HTMLParagraphElement>(null);
  const alvos = useRef<(HTMLButtonElement | null)[]>([]);
  const letreiro = useRef<HTMLButtonElement>(null);
  const tv = useRef<HTMLAnchorElement>(null);
  const palco = useRef<Palco | null>(null);
  const rever = useRef<HTMLButtonElement>(null);
  const voltar = useRef(false);
  const abrir = useRef<() => void>(() => {});
  const [fase, setFase] = useState<"carregando" | "abrindo" | "pronto" | "foto">("carregando");
  const [ligadas, setLigadas] = useState({ l1: true, l2: true, l3: true, neon: true });
  const aceso = ligadas.l1 || ligadas.l2 || ligadas.l3 || ligadas.neon;

  useEffect(() => {
    const el = tela.current!, caixa = raiz.current!;
    const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fino = matchMedia("(pointer: fine)").matches;
    let vivo = true, quadro = 0, antes = 0, tl: gsap.core.Timeline | null = null, visivel = true, lentos = 0, contados = 0;
    let lay: "h" | "v" = innerWidth / innerHeight > 1 ? "h" : "v";
    const mouse = { x: 0, y: 0, em: -9 }, base = { z: 0, zoom: 1, tremor: 0 };
    let p: Palco | null = null;

    const mover = (e: PointerEvent) => { mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = (e.clientY / innerHeight) * 2 - 1; mouse.em = performance.now() / 1000; };

    const laco = (ms: number) => {
      quadro = requestAnimationFrame(laco);
      if (!p || !visivel) return;
      const t = ms / 1000, dt = Math.min(0.05, t - antes || 0.016); antes = t;
      // aparelho lento: baixa a resolução em vez de travar
      if (dt > 0.024) lentos++; if (++contados === 60) { if (lentos > 24 && p.escala > 0.5) p.escala *= 0.8; lentos = contados = 0; }
      const parado = !fino || t - mouse.em > 6;
      const ax = calmo ? 0 : parado ? Math.sin(t * 0.32) * 0.5 : mouse.x, ay = calmo ? 0 : parado ? Math.sin(t * 0.23) * 0.35 : mouse.y;
      const k = 1 - Math.exp(-dt * 3.2), kl = 1 - Math.exp(-dt * 9);
      p.cam.x += (ax * (lay === "h" ? 0.085 : 0.035) - p.cam.x) * k;
      p.cam.y += (ay * (lay === "h" ? 0.03 : 0.015) + (calmo ? 0 : Math.sin(t * 0.9) * 0.0025) - p.cam.y) * k;
      p.mira.x += ((parado ? ax * 0.9 : mouse.x) - p.mira.x) * kl; p.mira.y += ((parado ? ay * 0.6 : mouse.y) - p.mira.y) * kl;
      p.cam.z = base.z; p.cam.zoom = base.zoom;
      const tx = base.tremor * Math.sin(t * 91) * 0.05, ty = base.tremor * Math.sin(t * 73) * 0.04;
      p.cam.x += tx; p.cam.y += ty;
      p.desenhar(t, dt);
      p.cam.x -= tx; p.cam.y -= ty;
      // os alvos clicáveis acompanham a câmera
      const w = el.clientWidth, h = el.clientHeight, a = w / h, em = (q: [number, number, number]) => { const [x, y] = projetar(p!.cena, q, p!.cam, a); return [x * w, y * h]; };
      const fora = (x: number, y: number) => x < 0 || y < 8 || x > w || y > h;
      p.cena.lampadas.forEach((q, i) => { const b = alvos.current[i]; if (!b) return; const [x, y] = em(q), r = Math.max(44, (0.42 / (q[2] - p!.cam.z) / (p!.cena.tan[1] * 2)) * h * (a > 1 ? 1 : 0.9)); b.style.cssText = `transform:translate(${x}px,${y}px);width:${r}px;height:${r}px;visibility:${fora(x, y) ? "hidden" : "visible"}`; });
      const cx = (b: HTMLElement | null, q: [number, number, number][]) => { if (!b) return; const [x0, y0] = em(q[0]), [x1, y1] = em(q[1]); b.style.cssText = `transform:translate(${x0}px,${y0}px);width:${x1 - x0}px;height:${y1 - y0}px;visibility:${fora((x0 + x1) / 2, (y0 + y1) / 2) ? "hidden" : "visible"}`; };
      cx(letreiro.current, p.cena.logo); cx(tv.current, p.cena.tv);
      if (breve.current) { const [x0] = em(p.cena.logo[0]), [x1, y1] = em(p.cena.logo[1]); breve.current.style.translate = `calc(${(x0 + x1) / 2}px - 50%) ${y1 + h * 0.03}px`; }
    };

    const final = () => { if (!p) return; gsap.killTweensOf(p.luz); Object.assign(p.luz, ACESO); base.z = FIM.z; base.zoom = FIM.zoom; base.tremor = 0; p.fita = null; setLigadas({ l1: true, l2: true, l3: true, neon: true }); gsap.set(breve.current, { autoAlpha: 0 }); setFase("pronto"); };
    const perdeu = (e: Event) => { e.preventDefault(); cancelAnimationFrame(quadro); tl?.kill(); setFase("foto"); };

    const abertura = () => {
      if (!p) return;
      tl?.kill(); gsap.killTweensOf(p.luz); setFase("abrindo");
      setLigadas({ l1: true, l2: true, l3: true, neon: true });
      Object.assign(p.luz, { ...APAGADO, fill: 0, lant: 0 }); base.z = -0.03; base.zoom = 0.92; base.tremor = 0; p.avanco = 0; p.tensao = 0; p.fita = new Fita(p.aspecto);
      const l = p.luz, q = p;
      tl = gsap.timeline({ onComplete: () => setFase("pronto") });
      tl.set(breve.current, { autoAlpha: 0 });
      acender(l, "neon", 0.8, 0.15, tl);
      tl.set(breve.current, { autoAlpha: 1 }, 0.62)
        .to(q, { avanco: 1, duration: 0.36, ease: "power2.out" }, 1.25)
        .to(q, { tensao: 1, duration: 0.55, ease: "power2.in" }, 1.6)
        .to(base, { z: -0.05, duration: 0.55, ease: "power1.in" }, 1.6)
        .add(() => q.fita?.romper(), 2.16)
        .fromTo(breve.current, { clipPath: "inset(0 0 0 0%)" }, { clipPath: "inset(0 0 0 100%)", duration: 0.05, ease: "none" }, 1.3)
        .set(breve.current, { autoAlpha: 0 }, 1.36)
        .fromTo(base, { tremor: 1 }, { tremor: 0, duration: 0.45, ease: "power3.out" }, 2.16)
        .to(base, { z: FIM.z, zoom: FIM.zoom, duration: 2.7, ease: "power3.inOut" }, 2.16);
      acender(l, "l1", ACESO.l1, 2.3, tl); acender(l, "l3", ACESO.l3, 2.62, tl); acender(l, "l2", ACESO.l2, 2.94, tl);
      acender(l, "prat", ACESO.prat, 3.24, tl);
      tl.to(l, { neon: ACESO.neon, fill: ACESO.fill, lant: ACESO.lant, duration: 0.9, ease: "power1.out" }, 3.1)
        .add(() => setFase("pronto"), 3.95);
    };
    let revisto = -9;
    abrir.current = () => { revisto = performance.now(); if (calmo) final(); else abertura(); };
    const pular = (e: Event) => { if (tl?.isActive() && tl.time() < 3.9 && performance.now() - revisto > 1200 && !(e instanceof KeyboardEvent && e.key === "Shift")) { tl.kill(); final(); } };

    const montar = async () => {
      const d = await baixar(lay);
      if (!vivo) return;
      p?.destruir(); p = new Palco(el, d); palco.current = p;
    };
    const vista = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }); vista.observe(caixa);
    // girou o celular: troca para a cena feita para o outro formato
    const girar = async () => { const n = innerWidth / innerHeight > 1 ? "h" : "v"; if (n === lay || !p) return; lay = n; setFase("foto"); tl?.kill(); location.reload(); };

    montar().then(() => {
      if (!vivo || !p) return;
      if (lay !== (innerWidth / innerHeight > 1 ? "h" : "v")) return location.reload();
      el.addEventListener("webglcontextlost", perdeu);
      quadro = requestAnimationFrame(laco);
      let visto = false; try { visto = sessionStorage.getItem("abertura") === "1"; sessionStorage.setItem("abertura", "1"); } catch {}
      if (calmo || visto) final(); else abertura();
      addEventListener("pointermove", mover, { passive: true }); addEventListener("pointerdown", mover, { passive: true });
      caixa.addEventListener("click", pular); addEventListener("keydown", pular); addEventListener("resize", girar);
    }).catch(() => vivo && setFase("foto"));

    return () => {
      vivo = false; cancelAnimationFrame(quadro); tl?.kill(); vista.disconnect(); el.removeEventListener("webglcontextlost", perdeu); p?.destruir(); palco.current = null;
      removeEventListener("pointermove", mover); removeEventListener("pointerdown", mover); caixa.removeEventListener("click", pular); removeEventListener("keydown", pular); removeEventListener("resize", girar);
    };
  }, []);

  const trocar = (novo: typeof ligadas) => {
    const l = palco.current?.luz;
    setLigadas(novo);
    if (!l) return;
    const algum = novo.l1 || novo.l2 || novo.l3 || novo.neon, tl = gsap.timeline(), calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let atraso = 0;
    for (const k of [...LAMPADAS, "neon"] as const) if (novo[k] !== ligadas[k]) {
      gsap.killTweensOf(l, k);
      if (novo[k] && !calmo) acender(l, k, ACESO[k], atraso, tl); else tl.to(l, { [k]: novo[k] ? ACESO[k] : 0, duration: 0.22, ease: "power2.out" }, atraso);
      atraso += 0.13;
    }
    const f = algum ? ACESO : APAGADO, quantas = LAMPADAS.filter((k) => novo[k]).length;
    // quanto menos lâmpada acesa, mais a lanterna trabalha
    tl.to(l, { prat: quantas ? f.prat : 0, fill: algum ? ACESO.fill * (0.25 + quantas * 0.25) : APAGADO.fill, lant: algum ? ACESO.lant + (3 - quantas) * 0.3 : APAGADO.lant, duration: 0.5 }, 0.05);
  };

  // depois de rever a abertura, o teclado volta para onde estava
  useEffect(() => { if (fase === "pronto" && voltar.current) { voltar.current = false; rever.current?.focus({ preventScroll: true }); } }, [fase]);

  const dentro = fase === "pronto" || fase === "foto";
  const vem = `transition-[opacity,translate] duration-700 ease-out ${dentro ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`;

  return (
    <section ref={raiz} aria-label="Abertura" className="relative h-svh min-h-[340px] w-full overflow-hidden bg-[#08070b] select-none">
      <canvas ref={tela} aria-hidden="true" className={`absolute inset-0 size-full ${fase === "foto" ? "hidden" : ""}`} />
      {fase === "foto" && <picture><source media="(max-aspect-ratio: 1/1)" srcSet="/cena/v/foto.webp" /><img className="foto" src="/cena/h/foto.webp" alt="Estúdio de podcast com parede de tijolos, letreiro amarelo do Podpah aceso, microfones na mesa e fitas zebradas" /></picture>}
      <noscript>
        <style>{".espera{display:none!important}"}</style>
        <picture><source media="(max-aspect-ratio: 1/1)" srcSet="/cena/v/foto.webp" /><img className="foto" src="/cena/h/foto.webp" alt="Estúdio de podcast com letreiro amarelo do Podpah" /></picture>
        <a href={EPISODIO.link} className="botao-fita grito absolute inset-x-5 bottom-8 p-6 text-center text-2xl">Dar o play</a>
      </noscript>

      <p ref={breve} aria-hidden="true" className="breve invisible absolute left-0 top-0 whitespace-nowrap text-[clamp(1.5rem,3.4vw,3.6rem)] text-fita">EM BREVE...</p>

      {fase === "pronto" && <>
        <button ref={letreiro} type="button" aria-pressed={ligadas.neon} aria-label="Letreiro Podpah" onClick={() => trocar({ ...ligadas, neon: !ligadas.neon })} className="absolute left-0 top-0 cursor-pointer rounded-[50%]" />
        {LAMPADAS.map((k, i) => <button key={k} ref={(b) => { alvos.current[i] = b; }} type="button" aria-pressed={ligadas[k]} aria-label={`Lâmpada ${LADO[i]}`} onClick={() => trocar({ ...ligadas, [k]: !ligadas[k] })} className="alvo" />)}
        <a ref={tv} href={EPISODIO.link} target="_blank" rel="noreferrer" aria-label={`Assistir ${EPISODIO.nome} no canal`} className="absolute left-0 top-0 max-md:hidden" />
      </>}

      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-[linear-gradient(to_top,#08070bee,#08070b99_45%,transparent)] lg:h-[40%] lg:bg-[radial-gradient(75%_100%_at_0%_100%,#08070be6,transparent),radial-gradient(45%_90%_at_100%_100%,#08070bd9,transparent)] transition-opacity duration-1000 ${dentro ? "opacity-90" : "opacity-0"}`} />

      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 h-36 bg-linear-to-b from-[#08070bd9] via-[#08070b80] to-transparent transition-opacity duration-1000 ${dentro ? "opacity-100" : "opacity-0"}`} />
      {fase === "carregando" && <p className="espera absolute inset-0 grid place-items-center text-lg font-bold text-fita">Abrindo o estúdio</p>}

      <div inert={!dentro} className="pointer-events-none absolute inset-0 flex flex-col justify-between p-5 md:px-12 md:py-9">
        <header className={`flex items-center justify-between gap-3 ${vem}`}>
          <nav aria-label="Principal"><ul className="flex gap-[min(5vw,1.25rem)] text-[min(3.9vw,15px)] font-bold md:gap-8 md:text-base">
            {MENU.map(([n, h]) => <li key={n}><a href={h} target="_blank" rel="noreferrer" className="pointer-events-auto block py-2 underline-offset-8 decoration-fita decoration-[3px] hover:underline">{n}</a></li>)}
          </ul></nav>
          {fase !== "foto" && <button type="button" role="switch" aria-checked={aceso} onClick={() => trocar({ l1: !aceso, l2: !aceso, l3: !aceso, neon: !aceso })} className="pointer-events-auto flex shrink-0 cursor-pointer items-center gap-2 py-1.5 text-[min(3.9vw,15px)] md:gap-3 font-bold md:text-base">
            <span>Luz</span>
            <span aria-hidden="true" className="relative block h-9 w-6 rounded-[4px] border border-black/60 bg-[#1b1a1f] shadow-[inset_0_1px_0_#ffffff26,0_2px_8px_#000a]"><span className={`absolute inset-x-[4px] h-[13px] rounded-[2px] transition-all duration-150 ${aceso ? "top-[4px] bg-fita shadow-[0_0_14px_#ffca22aa]" : "top-[17px] bg-[#56525c]"}`} /></span>
          </button>}
        </header>

        <div className={`flex flex-col gap-4 md:flex-row md:items-end md:justify-between ${vem} delay-150`}>
          <h1 className="grito whitespace-nowrap text-[clamp(1.4rem,7.9vw,2.4rem)] text-papel md:text-[clamp(1.8rem,3.7vw,4.4rem)]"><span className="sr-only">Podpah. </span>O canal mais zika<br />da internet</h1>
          <div className="flex flex-col gap-4 md:items-end md:text-right">
            <a href={EPISODIO.link} target="_blank" rel="noreferrer" className="botao-fita pointer-events-auto block px-8 py-4 text-center"><span className="grito block text-2xl md:text-[1.7rem]">Dar o play</span><span className="mt-1 block text-[15px] font-bold">{EPISODIO.nome} {EPISODIO.numero}, {EPISODIO.duracao}</span></a>
            <p className="rodape text-[13px] leading-snug">Conceito da CODING, sem vínculo com o Podpah. {fase !== "foto" && <button ref={rever} type="button" onClick={() => { voltar.current = true; abrir.current(); }} className="pointer-events-auto cursor-pointer py-1 font-bold underline underline-offset-4 motion-reduce:hidden">Rever abertura</button>}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
