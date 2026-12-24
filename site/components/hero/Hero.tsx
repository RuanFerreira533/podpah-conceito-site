"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { projetar } from "@/lib/geometria";
import { DUPLA } from "@/lib/dados";
import { Faixas } from "@/lib/faixas";
import { baixar, Palco, type Luzes } from "@/lib/palco";

// Conferido no canal em 24/12/2026.
const CANAL = "https://www.youtube.com/@Podpah";
const EPISODIO = { nome: "TOKIODK", numero: "#1122", duracao: "2h35", link: `${CANAL}/streams` };

const ACESO: Luzes = { l1: 0.88, l2: 0.85, l3: 0.7, neon: 1, prat: 0.7, fill: 0.28, lant: 0.18 };
const APAGADO: Luzes = { l1: 0, l2: 0, l3: 0, neon: 0, prat: 0, fill: 0.4, lant: 0 };
const LAMPADAS = ["l1", "l2", "l3"] as const;
const NOME = ["Refletor da esquerda", "Luzes do teto", "Refletor da direita"];
const PULA = ["pointerdown", "keydown", "wheel", "touchmove"] as const;
const espera = (ms: number) => new Promise<void>((ok) => { setTimeout(ok, ms); });
const FIM = { z: 0.16, zoom: 0.94 };

/** Refletor ligando: falha antes de firmar. Espaçado para nunca passar de três piscadas por segundo. */
const acender = (luz: Luzes, chave: keyof Luzes, ate: number, em: number, tl: gsap.core.Timeline, falhas = 1) => {
  for (let i = 0; i < falhas; i++) { tl.to(luz, { [chave]: ate * 0.85, duration: 0.04, ease: "none" }, em).to(luz, { [chave]: ate * 0.06, duration: 0.06, ease: "none" }, em + 0.11); em += 0.32; }
  tl.to(luz, { [chave]: ate, duration: 0.14, ease: "none" }, em);
};

export function Hero() {
  const tela = useRef<HTMLCanvasElement>(null);
  const raiz = useRef<HTMLElement>(null);
  const pano = useRef<HTMLCanvasElement>(null);
  const portas = useRef<HTMLDivElement>(null);
  const alvos = useRef<(HTMLButtonElement | null)[]>([]);
  const tv = useRef<HTMLAnchorElement>(null);
  const palco = useRef<Palco | null>(null);
  const rever = useRef<HTMLButtonElement>(null);
  const voltar = useRef(false);
  const abrir = useRef<() => void>(() => {});
  const [fase, setFase] = useState<"carregando" | "abrindo" | "pronto" | "foto">("carregando");
  const [ligadas, setLigadas] = useState({ l1: true, l2: true, l3: true });
  const aceso = ligadas.l1 || ligadas.l2 || ligadas.l3;

  useEffect(() => {
    const el = tela.current!, caixa = raiz.current!;
    const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fino = matchMedia("(pointer: fine)").matches;
    let vivo = true, quadro = 0, antes = 0, tl: gsap.core.Timeline | null = null, visivel = true, lentos = 0, contados = 0, vez = 0, quadroFaixas = 0;
    let lay: "h" | "v" = innerWidth / innerHeight > 1 ? "h" : "v";
    const mouse = { x: 0, y: 0, em: -9 }, base = { z: FIM.z, zoom: FIM.zoom };
    let p: Palco | null = null;

    const mover = (e: PointerEvent) => { mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = (e.clientY / innerHeight) * 2 - 1; mouse.em = performance.now() / 1000; };

    const laco = (ms: number) => {
      quadro = requestAnimationFrame(laco);
      if (!p || !visivel) return;
      const t = ms / 1000, dt = Math.min(0.05, t - antes || 0.016); antes = t;
      // aparelho lento: baixa a resolução em vez de travar
      if (dt > 0.024) lentos++; if (++contados === 60) { if (lentos > 24 && p.escala > 0.5) p.escala *= 0.8; lentos = contados = 0; }
      const parado = !fino || t - mouse.em > 6;
      // a câmera nunca para: passeia sozinha e, com o mouse, soma os dois
      const dx = calmo ? 0 : Math.sin(t * 0.5) * 0.95, dy = calmo ? 0 : Math.sin(t * 0.37) * 0.8;
      const ax = calmo || parado ? dx : mouse.x * 0.65 + dx * 0.35, ay = calmo || parado ? dy : mouse.y * 0.65 + dy * 0.35;
      const k = 1 - Math.exp(-dt * 3.2), kl = 1 - Math.exp(-dt * 9);
      p.cam.x += (ax * (lay === "h" ? 0.085 : 0.035) - p.cam.x) * k;
      p.cam.y += (ay * (lay === "h" ? 0.03 : 0.015) - p.cam.y) * k;
      p.mira.x += ((parado ? ax * 0.9 : mouse.x) - p.mira.x) * kl; p.mira.y += ((parado ? ay * 0.6 : mouse.y) - p.mira.y) * kl;
      p.cam.z = base.z + (calmo ? 0 : Math.sin(t * 0.42) * 0.035); p.cam.zoom = base.zoom;
      p.desenhar(t);
      // os alvos clicáveis acompanham a câmera
      const w = el.clientWidth, h = el.clientHeight, a = w / h, em = (q: [number, number, number]) => { const [x, y] = projetar(p!.cena, q, p!.cam, a); return [x * w, y * h]; };
      const fora = (x: number, y: number) => x < 0 || y < 8 || x > w || y > h;
      p.cena.lampadas.forEach((q, i) => { const b = alvos.current[i]; if (!b) return; const [x, y] = em(q), r = Math.max(44, (0.42 / (q[2] - p!.cam.z) / (p!.cena.tan[1] * 2)) * h * (a > 1 ? 1 : 0.9)); b.style.cssText = `transform:translate(${x}px,${y}px);width:${r}px;height:${r}px;visibility:${fora(x, y) ? "hidden" : "visible"}`; });
      const cx = (b: HTMLElement | null, q: [number, number, number][]) => { if (!b) return; const [x0, y0] = em(q[0]), [x1, y1] = em(q[1]); b.style.cssText = `transform:translate(${x0}px,${y0}px);width:${x1 - x0}px;height:${y1 - y0}px;visibility:${fora((x0 + x1) / 2, (y0 + y1) / 2) ? "hidden" : "visible"}`; };
      cx(tv.current, p.cena.tv);
    };

    const doc = document.documentElement;
    const visto = () => { doc.dataset.visto = "1"; try { sessionStorage.setItem("visto", "1"); } catch {} };
    const limpar = () => { vez++; tl?.kill(); cancelAnimationFrame(quadroFaixas); PULA.forEach((n) => removeEventListener(n, final)); };
    const final = () => { limpar(); visto(); if (p) Object.assign(p.luz, ACESO); base.z = FIM.z; base.zoom = FIM.zoom; setLigadas({ l1: true, l2: true, l3: true }); setFase(p ? "pronto" : "foto"); };
    const perdeu = (e: Event) => { e.preventDefault(); cancelAnimationFrame(quadro); limpar(); visto(); p = null; setFase("foto"); };

    /** Igão e Mítico se encontram, põem os óculos e se abrem como porta; atrás, o estúdio lacrado: faixas caem, luzes acendem, a TV liga. */
    const abertura = async () => {
      limpar(); delete doc.dataset.visto; setFase("abrindo");
      const minha = vez, d = portas.current!, lados = [...d.querySelectorAll(".lado")];
      d.dataset.fase = "fora"; lados.forEach((l) => l.classList.remove("aberto"));
      PULA.forEach((n) => addEventListener(n, final, { passive: true }));
      const fita = new Image(); fita.src = "/cena/fita.webp";
      await Promise.race([Promise.allSettled([fita, ...d.querySelectorAll("img")].map((i) => i.decode())), espera(2500)]);
      if (minha !== vez) return;
      tl = gsap.timeline().add(() => { d.dataset.fase = "junto"; }, 0.05).add(() => lados[0].classList.add("aberto"), 1).add(() => lados[1].classList.add("aberto"), 1.35).to({}, { duration: 0.65 }, 1.35);
      await Promise.all([tl.then(), Promise.race([sala, espera(6000)])]);
      if (minha !== vez) return;
      if (!p || !fita.naturalWidth) { d.dataset.fase = "abre"; await espera(1000); if (minha === vez) final(); return; }
      const l = p.luz, f = new Faixas(pano.current!, fita, innerWidth, innerHeight);
      Object.assign(l, APAGADO); base.z = -0.02; base.zoom = 0.92;
      let ant = performance.now();
      const cair = (ms: number) => { const segue = f.quadro(Math.max(0, ms - ant) / 1000); ant = ms; if (segue) quadroFaixas = requestAnimationFrame(cair); };
      cair(ant);
      tl = gsap.timeline({ onComplete: final }).add(() => { d.dataset.fase = "abre"; }, 0.1);
      for (let i = 0; i < f.total; i++) tl.add(() => f.soltar(i), 1.1 + i * 0.17);
      acender(l, "l1", ACESO.l1, 2.15, tl, 2); acender(l, "l3", ACESO.l3, 3, tl); acender(l, "l2", ACESO.l2, 3.5, tl);
      tl.to(f, { luz: 1, duration: 0.4 }, 2.8)
        .to(l, { prat: ACESO.prat, fill: ACESO.fill, lant: ACESO.lant, duration: 0.4 }, 3.8)
        .to(base, { z: FIM.z, zoom: FIM.zoom, duration: 2.6, ease: "power2.inOut" }, 1.9)
        .to(l, { neon: ACESO.neon, duration: 0.35, ease: "power2.out" }, 4.2);
    };
    abrir.current = () => { if (calmo) final(); else abertura(); };

    const montar = async () => {
      const d = await baixar(lay);
      if (!vivo) return;
      p = new Palco(el, d); palco.current = p; Object.assign(p.luz, doc.dataset.visto ? ACESO : APAGADO);
      el.addEventListener("webglcontextlost", perdeu);
      quadro = requestAnimationFrame(laco);
      addEventListener("pointermove", mover, { passive: true }); addEventListener("pointerdown", mover, { passive: true }); addEventListener("resize", girar);
      if (doc.dataset.visto) setFase("pronto");
    };
    const vista = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }); vista.observe(caixa);
    // girou o celular: troca para a cena feita para o outro formato
    const girar = () => { if ((innerWidth / innerHeight > 1 ? "h" : "v") !== lay) location.reload(); };

    const sala = montar().catch(() => { p = null; if (vivo && doc.dataset.visto) setFase("foto"); });
    if (calmo) visto(); else if (!doc.dataset.visto) abertura();

    return () => {
      vivo = false; limpar(); cancelAnimationFrame(quadro); vista.disconnect(); el.removeEventListener("webglcontextlost", perdeu); p?.destruir(); palco.current = null;
      removeEventListener("pointermove", mover); removeEventListener("pointerdown", mover); removeEventListener("resize", girar);
    };
  }, []);

  const trocar = (novo: typeof ligadas) => {
    const l = palco.current?.luz;
    setLigadas(novo);
    if (!l) return;
    const algum = novo.l1 || novo.l2 || novo.l3, tl = gsap.timeline(), calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let atraso = 0;
    for (const k of LAMPADAS) if (novo[k] !== ligadas[k]) {
      gsap.killTweensOf(l, k);
      if (novo[k] && !calmo) acender(l, k, ACESO[k], atraso, tl); else tl.to(l, { [k]: novo[k] ? ACESO[k] : 0, duration: 0.22, ease: "power2.out" }, atraso);
      atraso += 0.13;
    }
    const quantas = LAMPADAS.filter((k) => novo[k]).length;
    // quanto menos refletor aceso, mais a lanterna trabalha
    tl.to(l, { prat: quantas ? ACESO.prat : 0, fill: algum ? ACESO.fill * (0.25 + quantas * 0.25) : 0.05, lant: algum ? ACESO.lant + (3 - quantas) * 0.3 : 1.5, duration: 0.5 }, 0.05);
  };

  // depois de rever a abertura, o teclado volta para onde estava
  useEffect(() => { if (fase === "pronto" && voltar.current) { voltar.current = false; rever.current?.focus({ preventScroll: true }); } }, [fase]);

  const dentro = fase !== "abrindo";
  const vem = `transition-[opacity,translate] duration-700 ease-out ${dentro ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`;

  return (
    <section ref={raiz} id="estudio" aria-label="Estúdio" className="relative h-svh min-h-[340px] w-full overflow-hidden bg-[#08070b] select-none">
      <picture><source media="(max-aspect-ratio: 1/1)" srcSet="/cena/v/foto.webp" /><img className="foto" src="/cena/h/foto.webp" alt="Estúdio de podcast com TV amarela do Podpah, fitas zebradas na parede, mesa comprida com microfones, estante de colecionáveis e cortina preta" fetchPriority="high" /></picture>
      <canvas ref={tela} aria-hidden="true" className={`absolute inset-0 size-full ${fase === "pronto" || fase === "abrindo" ? "" : "invisible"}`} />

      <div aria-hidden="true" className="entrada">
        <canvas ref={pano} />
        <div ref={portas} className="dupla" data-fase="fora">
          {DUPLA.map((q, i) => (
            <div key={q.nome} className={`lado lado-${i}`}>
              <span className="marca"><span className="toda">PODPAH</span><span className="meia">{i ? "PAH" : "POD"}</span></span>
              {q.fotos.map((f, k) => <img key={f.arq} src={`/dupla/${f.arq}.webp`} alt="" width={f.w} height={f.h} className={k ? "oculos" : "serio"} style={{ "--cx": f.cx, "--k": f.k } as CSSProperties} />)}
              <span className="ficha-d"><span className="nome-d">{q.nome}</span></span>
            </div>
          ))}
        </div>
      </div>

      {fase === "pronto" && <>
        {LAMPADAS.map((k, i) => <button key={k} ref={(b) => { alvos.current[i] = b; }} type="button" aria-pressed={ligadas[k]} aria-label={NOME[i]} onClick={() => trocar({ ...ligadas, [k]: !ligadas[k] })} className="alvo" />)}
        <a ref={tv} href={EPISODIO.link} target="_blank" rel="noreferrer" aria-label={`Assistir ${EPISODIO.nome} no canal`} className="absolute left-0 top-0" />
      </>}

      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-[linear-gradient(to_top,#08070bf2,#08070bb8_58%,transparent)] lg:h-[40%] lg:bg-[radial-gradient(75%_100%_at_0%_100%,#08070be6,transparent),radial-gradient(45%_90%_at_100%_100%,#08070bd9,transparent)] transition-opacity duration-1000 ${dentro ? "opacity-90" : "opacity-0"}`} />

      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 h-36 bg-linear-to-b from-[#08070bd9] via-[#08070b80] to-transparent transition-opacity duration-1000 ${dentro ? "opacity-100" : "opacity-0"}`} />
      <div inert={!dentro} className="pointer-events-none absolute inset-0 flex flex-col justify-between p-5 pb-[calc(var(--barra)+16px)] md:px-12 md:py-9">
        <header className={`flex justify-end md:pt-14 ${vem}`}>
          {fase !== "foto" && <button type="button" role="switch" aria-checked={aceso} onClick={() => trocar({ l1: !aceso, l2: !aceso, l3: !aceso })} className="pointer-events-auto flex shrink-0 cursor-pointer items-center gap-2 py-1.5 text-[min(3.9vw,15px)] md:gap-3 font-bold md:text-base">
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
