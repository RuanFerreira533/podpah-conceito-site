"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { mergulho, projetar } from "@/lib/geometria";
import { abrirMoldura, passar, Vinheta } from "./Vinheta";
import { video } from "@/lib/dados";
import { data, limpar as limparTitulo, type Episodio } from "@/lib/feed";
import { contar, ouvir } from "@/lib/junto";
import { baixar, Palco, type Luzes } from "@/lib/palco";

const ACESO: Luzes = { l1: 0.88, l2: 0.85, l3: 0.7, neon: 1, prat: 0.7, fill: 0.28, lant: 0.18 };
const APAGADO: Luzes = { l1: 0, l2: 0, l3: 0, neon: 0, prat: 0, fill: 0.4, lant: 0 };
const LAMPADAS = ["l1", "l2", "l3"] as const;
const NOME = ["Refletor da esquerda", "Luzes do teto", "Refletor da direita"];
const PULA = ["pointerdown", "keydown", "wheel", "touchmove"] as const;
const espera = (ms: number) => new Promise<void>((ok) => { setTimeout(ok, ms); });
const FIM = { z: 0.16, zoom: 0.94 };

/** Luz ligando: falha antes de firmar. Espaçado para nunca passar de três piscadas por segundo. */
const acender = (luz: Luzes, chave: keyof Luzes, ate: number, em: number, tl: gsap.core.Timeline, falhas = 1, subida = 0.14) => {
  for (let i = 0; i < falhas; i++, em += 0.36) tl.to(luz, { [chave]: ate * 0.85, duration: 0.04, ease: "none" }, em).to(luz, { [chave]: ate * 0.06, duration: 0.07, ease: "none" }, em + 0.12);
  tl.to(luz, { [chave]: ate, duration: subida, ease: "none" }, em);
};

export function Hero({ novo }: { novo: Episodio }) {
  const { titulo } = limparTitulo(novo.titulo);
  const tela = useRef<HTMLCanvasElement>(null);
  const raiz = useRef<HTMLElement>(null);
  const vinheta = useRef<HTMLDivElement>(null);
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
    const el = tela.current!, caixa = raiz.current!, cova = caixa.closest<HTMLElement>(".mergulho")!, preso = cova.querySelector<HTMLElement>(".preso")!, canais = cova.querySelector<HTMLElement>(".canais")!;
    const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let fino = matchMedia("(pointer: fine)").matches;
    let vivo = true, quadro = 0, antes = 0, tl: gsap.core.Timeline | null = null, visivel = true, lentos = 0, contados = 0, vez = 0, desce = -1;
    let lay: "h" | "v" = innerWidth / innerHeight > 1 ? "h" : "v";
    const mouse = { x: 0, y: 0, em: -9 }, base = { z: FIM.z, zoom: FIM.zoom };
    let p: Palco | null = null;

    const mover = (e: PointerEvent) => { mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = (e.clientY / innerHeight) * 2 - 1; mouse.em = performance.now() / 1000; if (e.pointerType === "mouse") contar({ x: +mouse.x.toFixed(3), y: +mouse.y.toFixed(3) }); };
    // no link /junto, a lanterna do celular segue o mouse do PC
    const surdo = ouvir((e) => { if (e.x === undefined && e.y === undefined) return; mouse.x = e.x ?? mouse.x; mouse.y = e.y ?? mouse.y; mouse.em = performance.now() / 1000; fino = true; });

    const laco = (ms: number) => {
      quadro = requestAnimationFrame(laco);
      if (!visivel) return;
      const t = ms / 1000, dt = Math.min(0.05, t - antes || 0.016); antes = t;
      // quanto a rolagem já entrou na TV; no fim sobra um pouco de rolagem com os canais parados
      const alvo = calmo ? 0 : Math.min(1, Math.max(0, -cova.getBoundingClientRect().top / ((cova.offsetHeight - preso.offsetHeight) * 0.88)));
      desce = desce < 0 || Math.abs(alvo - desce) < 0.002 ? alvo : desce + (alvo - desce) * (1 - Math.exp(-dt * 11));
      const q = desce * desce * (3 - 2 * desce), W = caixa.clientWidth, H = caixa.clientHeight;
      preso.style.setProperty("--p", desce.toFixed(4)); preso.dataset.dentro = desce > 0.45 ? "tv" : desce > 0.08 ? "indo" : "sala";
      // os canais moram dentro da tela da TV e crescem junto com ela
      const recortar = (x0: number, y0: number, x1: number, y1: number) => {
        const s = Math.min(1, Math.max((x1 - x0) / W, (y1 - y0) / H));
        canais.style.clipPath = desce === 1 ? "" : `inset(${Math.max(0, y0)}px ${Math.max(0, W - x1)}px ${Math.max(0, H - y1)}px ${Math.max(0, x0)}px)`;
        (canais.firstElementChild as HTMLElement).style.transform = s === 1 ? "" : `translate(${(x0 + x1 - W) / 2}px,${(y0 + y1 - H) / 2}px) scale(${s})`;
      };
      if (!p) { if (!calmo) recortar((W / 2) * (1 - q), (H / 2) * (1 - q), (W / 2) * (1 + q), (H / 2) * (1 + q)); return; }
      if (desce === 1) { recortar(0, 0, W, H); return; }
      // aparelho lento: baixa a resolução em vez de travar
      if (dt > 0.024) lentos++; if (++contados === 60) { if (lentos > 24 && p.escala > 0.5) p.escala *= 0.8; lentos = contados = 0; }
      const parado = !fino || t - mouse.em > 6;
      // a câmera nunca para: passeia sozinha e, com o mouse, soma os dois
      const dx = calmo ? 0 : Math.sin(t * 0.5) * 0.95, dy = calmo ? 0 : Math.sin(t * 0.37) * 0.8;
      const solto = 1 - q, ax = solto * (calmo || parado ? dx : mouse.x * 0.65 + dx * 0.35), ay = solto * (calmo || parado ? dy : mouse.y * 0.65 + dy * 0.35);
      const k = 1 - Math.exp(-dt * 3.2), kl = 1 - Math.exp(-dt * 9);
      p.cam.x += (ax * (lay === "h" ? 0.085 : 0.035) - p.cam.x) * k;
      p.cam.y += (ay * (lay === "h" ? 0.03 : 0.015) - p.cam.y) * k;
      p.mira.x += ((parado ? ax * 0.9 : mouse.x) - p.mira.x) * kl; p.mira.y += ((parado ? ay * 0.6 : mouse.y) - p.mira.y) * kl;
      p.cam.z = base.z + (calmo ? 0 : Math.sin(t * 0.42) * 0.035) + q * 0.5; p.cam.zoom = base.zoom; p.cam.desvio = undefined;
      if (q) Object.assign(p.cam, mergulho(p.cena, p.cam, el.clientWidth / el.clientHeight, q));
      p.desenhar(t);
      // os alvos clicáveis acompanham a câmera
      const w = el.clientWidth, h = el.clientHeight, a = w / h, em = (q: [number, number, number]): [number, number] => { const [x, y] = projetar(p!.cena, q, p!.cam, a); return [x * w, y * h]; };
      const fora = (x: number, y: number) => x < 0 || y < 8 || x > w || y > h;
      p.cena.lampadas.forEach((q, i) => { const b = alvos.current[i]; if (!b) return; const [x, y] = em(q), r = Math.max(44, (0.42 / (q[2] - p!.cam.z) / (p!.cena.tan[1] * 2)) * h * (a > 1 ? 1 : 0.9)); b.style.cssText = `transform:translate(${x}px,${y}px);width:${r}px;height:${r}px;visibility:${fora(x, y) ? "hidden" : "visible"}`; });
      const cx = (b: HTMLElement | null, q: [number, number, number][]) => { if (!b) return; const [x0, y0] = em(q[0]), [x1, y1] = em(q[1]); b.style.cssText = `transform:translate(${x0}px,${y0}px);width:${x1 - x0}px;height:${y1 - y0}px;visibility:${fora((x0 + x1) / 2, (y0 + y1) / 2) ? "hidden" : "visible"}`; };
      cx(tv.current, p.cena.tv);
      if (!calmo) recortar(...em(p.cena.tv[0]), ...em(p.cena.tv[1]));
    };

    const doc = document.documentElement;
    const visto = () => { doc.dataset.visto = "1"; try { sessionStorage.setItem("visto", "1"); } catch {} };
    const limpar = () => { vez++; tl?.kill(); delete doc.dataset.ligando; PULA.forEach((n) => removeEventListener(n, final)); };
    const final = () => { limpar(); visto(); if (p) Object.assign(p.luz, ACESO); base.z = FIM.z; base.zoom = FIM.zoom; setLigadas({ l1: true, l2: true, l3: true }); setFase(p ? "pronto" : "foto"); };
    const perdeu = (e: Event) => { e.preventDefault(); limpar(); visto(); p = null; setFase("foto"); };

    /** A tela de espera do Podpah enquanto carrega; a moldura abre e o estúdio já vem piscando. */
    const abertura = async () => {
      const painel = vinheta.current!;
      limpar(); delete doc.dataset.visto; setFase("abrindo");
      const minha = vez;
      PULA.forEach((n) => addEventListener(n, final, { passive: true }));
      await passar(painel, Promise.race([sala, espera(8000)]), () => minha === vez);
      if (minha !== vez) return;
      if (!p) return final();
      const l = p.luz;
      Object.assign(l, APAGADO); base.z = -0.04; base.zoom = 0.92;
      tl = gsap.timeline({ onComplete: final });
      abrirMoldura(painel, tl);
      tl.add(() => { doc.dataset.ligando = "1"; }, 1.55).to(base, { z: FIM.z, zoom: FIM.zoom, duration: 3.6, ease: "sine.inOut" }, 0.6);
      acender(l, "l1", ACESO.l1, 0.5, tl, 2, 0.4); acender(l, "l3", ACESO.l3, 1.6, tl, 2, 0.4); acender(l, "l2", ACESO.l2, 2.5, tl, 2, 0.4);
      tl.to(l, { prat: ACESO.prat, fill: ACESO.fill, lant: ACESO.lant, duration: 0.5, ease: "sine.inOut" }, 3.2);
      acender(l, "neon", ACESO.neon, 3.6, tl, 1, 0.3);
    };
    abrir.current = () => { if (calmo) final(); else abertura(); };

    const montar = async () => {
      const d = await baixar(lay);
      if (!vivo) return;
      p = new Palco(el, d); palco.current = p; Object.assign(p.luz, doc.dataset.visto ? ACESO : APAGADO);
      el.addEventListener("webglcontextlost", perdeu);
      addEventListener("pointermove", mover, { passive: true }); addEventListener("pointerdown", mover, { passive: true }); addEventListener("resize", girar);
      if (doc.dataset.visto) setFase("pronto");
    };
    const vista = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }); vista.observe(caixa);
    // girou o celular: troca para a cena feita para o outro formato
    const girar = () => { if ((innerWidth / innerHeight > 1 ? "h" : "v") !== lay) location.reload(); };

    // pelo teclado: o foco leva a rolagem para onde o item está
    const focar = (e: FocusEvent) => {
      if (calmo) return;
      const nosCanais = canais.contains(e.target as Node);
      if (nosCanais ? desce < 0.9 : desce > 0.08) (nosCanais ? document.getElementById("canais")! : cova).scrollIntoView({ behavior: "instant" });
    };
    preso.addEventListener("focusin", focar);

    quadro = requestAnimationFrame(laco);
    const sala = montar().catch(() => { p = null; if (vivo && doc.dataset.visto) setFase("foto"); });
    if (calmo) visto(); else if (!doc.dataset.visto) abertura();

    return () => {
      vivo = false; limpar(); surdo(); cancelAnimationFrame(quadro); vista.disconnect(); preso.removeEventListener("focusin", focar); el.removeEventListener("webglcontextlost", perdeu); p?.destruir(); palco.current = null;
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

  // no link /junto, os refletores do PC valem também no celular; se a cena dele ainda não abriu, espera ela abrir
  const pedida = useRef<number | null>(null), aplicar = useRef(() => {});
  useEffect(() => { contar({ l: LAMPADAS.reduce((n, k, i) => n + (ligadas[k] ? 1 << i : 0), 0) }); }, [ligadas]);
  useEffect(() => {
    aplicar.current = () => { const l = pedida.current; if (l === null || fase !== "pronto") return; pedida.current = null; trocar({ l1: !!(l & 1), l2: !!(l & 2), l3: !!(l & 4) }); };
    aplicar.current();
  });
  useEffect(() => ouvir((e) => { if (e.l !== undefined) { pedida.current = e.l; aplicar.current(); } }), []);

  // no link /junto, rever a abertura no PC revê também no celular
  const revistas = useRef(0);
  useEffect(() => ouvir((e) => { if (e.a !== undefined) abrir.current(); }), []);

  // depois de rever a abertura, o teclado volta para onde estava
  useEffect(() => { if (fase === "pronto" && voltar.current) { voltar.current = false; rever.current?.focus({ preventScroll: true }); } }, [fase]);

  const dentro = fase !== "abrindo";
  const vem = `chega ease-out ${dentro ? "transition-[opacity,translate] duration-700 opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`;

  return (
    <section ref={raiz} aria-label="Estúdio" className="relative h-svh min-h-[340px] w-full overflow-hidden bg-[#08070b] select-none">
      <picture><source media="(max-aspect-ratio: 1/1)" srcSet="/cena/v/foto.webp" /><img className="foto" src="/cena/h/foto.webp" alt="Estúdio de podcast com TV amarela do Podpah, fitas zebradas na parede, mesa comprida com microfones, estante de colecionáveis e cortina preta" /></picture>
      <canvas ref={tela} aria-hidden="true" className={`absolute inset-0 size-full ${fase === "pronto" || fase === "abrindo" ? "" : "invisible"}`} />

      <Vinheta ref={vinheta} />

      {fase === "pronto" && <>
        {LAMPADAS.map((k, i) => <button key={k} ref={(b) => { alvos.current[i] = b; }} type="button" aria-pressed={ligadas[k]} aria-label={NOME[i]} onClick={() => trocar({ ...ligadas, [k]: !ligadas[k] })} className="alvo" />)}
        <a ref={tv} href={video(novo.id)} target="_blank" rel="noreferrer" aria-label={`Assistir ${titulo}`} className="absolute left-0 top-0" />
      </>}

      <div className="sai pointer-events-none absolute inset-0">
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-[linear-gradient(to_top,#08070bf2,#08070bb8_58%,transparent)] lg:h-[40%] lg:bg-[radial-gradient(75%_100%_at_0%_100%,#08070be6,transparent),radial-gradient(45%_90%_at_100%_100%,#08070bd9,transparent)] transition-opacity duration-1000 ${dentro ? "opacity-90" : "opacity-0"}`} />

      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 h-36 bg-linear-to-b from-[#08070bd9] via-[#08070b80] to-transparent transition-opacity duration-1000 ${dentro ? "opacity-100" : "opacity-0"}`} />
      <div inert={!dentro} className="pointer-events-none absolute inset-0 flex flex-col justify-between p-5 pb-[calc(var(--barra)+16px)] md:px-12 md:py-9">
        <header className={`flex justify-end md:pt-14 ${vem}`}>
          {fase !== "foto" && <button type="button" role="switch" aria-checked={aceso} onClick={() => trocar({ l1: !aceso, l2: !aceso, l3: !aceso })} className="pointer-events-auto flex shrink-0 cursor-pointer items-center gap-2 py-1.5 text-[min(3.9vw,15px)] md:gap-3 font-bold md:text-base">
            <span>Luz</span>
            <span aria-hidden="true" className="relative block h-9 w-6 rounded-[4px] border border-black/60 bg-[#1b1a1f] shadow-[inset_0_1px_0_#ffffff26,0_2px_8px_#000a]"><span className={`absolute inset-x-[4px] h-[13px] rounded-[2px] transition-all duration-150 ${aceso ? "top-[4px] bg-fita shadow-[0_0_14px_#ffca22aa]" : "top-[17px] bg-[#56525c]"}`} /></span>
          </button>}
        </header>

        <div className={`flex flex-col gap-4 md:flex-row md:items-end md:justify-between ${vem} ${dentro ? "delay-150" : ""}`}>
          <h1 className="grito whitespace-nowrap text-[clamp(1.4rem,7.9vw,2.4rem)] text-papel md:text-[clamp(1.8rem,3.7vw,4.4rem)]"><span className="sr-only">Podpah. </span>O canal mais zika<br />da internet</h1>
          <div className="flex flex-col gap-4 md:items-end md:text-right">
            <a href={video(novo.id)} target="_blank" rel="noreferrer" className="botao-fita novo pointer-events-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="novo-capa"><img src={`https://i.ytimg.com/vi/${novo.id}/mqdefault.jpg`} alt="" width={320} height={180} referrerPolicy="no-referrer" /><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" /><path d="M9.5 7v10l8-5Z" /></svg></span>
              <span className="novo-texto"><span className="grito">Saiu agora</span><span className="novo-nome">{titulo}</span><time dateTime={novo.dia}>{data(novo.dia)}</time></span>
            </a>
            <p className="rodape text-[13px] leading-snug">Conceito da CODING, sem vínculo com o Podpah. {fase !== "foto" && <button ref={rever} type="button" onClick={() => { voltar.current = true; contar({ a: ++revistas.current }); abrir.current(); }} className="pointer-events-auto cursor-pointer py-1 font-bold underline underline-offset-4 motion-reduce:hidden">Rever abertura</button>}</p>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
